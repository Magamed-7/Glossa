'use client';

import { api } from '@/lib/api';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useLocale } from '@/lib/locale-context';

// ── Types ──────────────────────────────────────────────────────────────────

interface DeckWord {
  id: number;
  word: string;
  translation: string;
  language: string;
  language_name?: string;
  category: string;
  note: string;
  status: 'active' | 'mastered' | 'new';
  next_review: string | null;
  ease_factor: number;
  interval: number;
  repetitions: number;
}

interface DeckStats {
  total: number;
  due: number;
  mastered: number;
  in_progress: number;
}

interface ReviewResult {
  next_review: string;
  interval: number;
  ease_factor: number;
  status: string;
}

interface Language {
  id: number;
  name: string;
  flag: string;
}

type View = 'stats' | 'review' | 'add' | 'list';
type Rating = 'again' | 'hard' | 'good' | 'easy';
type StatusFilter = 'all' | 'active' | 'mastered';

// ── Constants ──────────────────────────────────────────────────────────────

const API_BASE = '';

const RATING_LABELS: Record<Rating, { labelKey: string; color: string; descKey: string }> = {
  again: { labelKey: 'learning.again', color: 'oklch(0.65 0.20 22)', descKey: 'learning.forgot' },
  hard: { labelKey: 'learning.hard', color: 'oklch(0.70 0.12 45)', descKey: 'learning.struggled' },
  good: { labelKey: 'learning.good', color: 'oklch(0.70 0.15 145)', descKey: 'learning.recalled' },
  easy: { labelKey: 'learning.easy', color: 'oklch(0.72 0.12 65)', descKey: 'learning.instant' },
};

// ── Component ──────────────────────────────────────────────────────────────

export default function LearningDeckPage() {
  const { t } = useLocale();
  // Data
  const [words, setWords] = useState<DeckWord[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [stats, setStats] = useState<DeckStats>({ total: 0, due: 0, mastered: 0, in_progress: 0 });

  // UI state
  const [view, setView] = useState<View>('stats');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review state
  const [reviewQueue, setReviewQueue] = useState<DeckWord[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastReviewResult, setLastReviewResult] = useState<ReviewResult | null>(null);
  const [sessionStats, setSessionStats] = useState({ reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 });

  // Add word form
  const [addForm, setAddForm] = useState({ word: '', translation: '', language: '', category: '', note: '' });
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  // List filters
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [langFilter, setLangFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');

  // ── Auth helpers ───────────────────────────────────────────────────────

  const apiFetch = useCallback(async (url: string, options?: { method?: string; body?: unknown }) => {
    let result;
    if (options?.method === 'POST') {
      result = await api.post(url, options.body);
    } else if (options?.method === 'PATCH') {
      result = await api.patch(url, options.body);
    } else if (options?.method === 'DELETE') {
      result = await api.delete(url);
    } else {
      result = await api.get(url);
    }
    if (!result.ok) {
      throw new Error(result.error || `Request failed (${result.status})`);
    }
    return result.data;
  }, []);

  // ── Data loading ──────────────────────────────────────────────────────

  const loadDeck = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [deckData, langData] = await Promise.all([
        apiFetch('/api/learning/deck/').catch(() => []),
        apiFetch('/api/users/me/languages/').catch(() => []),
      ]);

      const wordList: DeckWord[] = Array.isArray(deckData) ? deckData : deckData?.results || [];
      setWords(wordList);
      setLanguages(Array.isArray(langData) ? langData : langData?.results || []);

      const now = new Date();
      const mastered = wordList.filter((w) => w.status === 'mastered').length;
      const due = wordList.filter(
        (w) => w.status !== 'mastered' && (!w.next_review || new Date(w.next_review) <= now)
      ).length;
      const inProgress = wordList.filter((w) => w.status === 'active').length;

      setStats({ total: wordList.length, due, mastered, in_progress: inProgress });
    } catch (err) {
      setWords([]);
      setStats({ total: 0, due: 0, mastered: 0, in_progress: 0 });
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => { loadDeck(); }, [loadDeck]);

  // ── Review logic ──────────────────────────────────────────────────────

  const startReview = useCallback(() => {
    const now = new Date();
    const due = words.filter(
      (w) => w.status !== 'mastered' && (!w.next_review || new Date(w.next_review) <= now)
    );
    if (due.length === 0) return;
    setReviewQueue(due);
    setReviewIndex(0);
    setIsFlipped(false);
    setLastReviewResult(null);
    setSessionStats({ reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 });
    setView('review');
  }, [words]);

  const submitRating = useCallback(async (rating: Rating) => {
    if (submitting || reviewQueue.length === 0) return;
    const word = reviewQueue[reviewIndex];
    setSubmitting(true);
    try {
      const result: ReviewResult = await apiFetch(`/api/learning/review/${word.id}/submit/`, {
        method: 'POST',
        body: JSON.stringify({ result: rating }),
      });
      setLastReviewResult(result);
      setSessionStats((prev) => ({ ...prev, reviewed: prev.reviewed + 1, [rating]: prev[rating] + 1 }));

      // Update word in local state
      setWords((prev) =>
        prev.map((w) =>
          w.id === word.id
            ? { ...w, next_review: result.next_review, ease_factor: result.ease_factor, interval: result.interval, status: result.status as DeckWord['status'] }
            : w
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  }, [submitting, reviewQueue, reviewIndex, apiFetch]);

  const nextCard = useCallback(() => {
    setIsFlipped(false);
    setLastReviewResult(null);
    if (reviewIndex < reviewQueue.length - 1) {
      setReviewIndex((i) => i + 1);
    } else {
      setView('stats');
      loadDeck();
    }
  }, [reviewIndex, reviewQueue.length, loadDeck]);

  // ── Add word ──────────────────────────────────────────────────────────

  const handleAddWord = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.word.trim() || !addForm.translation.trim() || !addForm.language) return;
    setAddSubmitting(true);
    setAddSuccess(false);
    try {
      await apiFetch('/api/learning/deck/add/', {
        method: 'POST',
        body: JSON.stringify(addForm),
      });
      setAddSuccess(true);
      setAddForm({ word: '', translation: '', language: '', category: '', note: '' });
      loadDeck();
      setTimeout(() => setAddSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add word');
    } finally {
      setAddSubmitting(false);
    }
  }, [addForm, apiFetch, loadDeck]);

  // ── Restart mastered word ─────────────────────────────────────────────

  const restartWord = useCallback(async (id: number) => {
    try {
      await apiFetch(`/api/learning/mastered/${id}/restart/`, { method: 'POST' });
      setWords((prev) =>
        prev.map((w) => (w.id === id ? { ...w, status: 'active', next_review: null, repetitions: 0 } : w))
      );
      setStats((prev) => ({ ...prev, mastered: Math.max(0, prev.mastered - 1), in_progress: prev.in_progress + 1 }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restart word');
    }
  }, [apiFetch]);

  // ── Filtered list ─────────────────────────────────────────────────────

  const filteredWords = useMemo(() => {
    return words.filter((w) => {
      if (statusFilter === 'active' && w.status === 'mastered') return false;
      if (statusFilter === 'mastered' && w.status !== 'mastered') return false;
      if (langFilter !== 'all' && w.language !== langFilter && w.language_name !== langFilter) return false;
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      return true;
    });
  }, [words, statusFilter, langFilter, catFilter]);

  const uniqueCategories = useMemo(() => Array.from(new Set(words.map((w) => w.category).filter(Boolean))), [words]);

  // ── Keyboard shortcuts for review ─────────────────────────────────────

  useEffect(() => {
    if (view !== 'review') return;
    const handler = (e: KeyboardEvent) => {
      if (submitting) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!isFlipped) {
          setIsFlipped(true);
        } else if (lastReviewResult) {
          nextCard();
        }
      }
      if (isFlipped && !lastReviewResult && !submitting) {
        if (e.key === '1') submitRating('again');
        if (e.key === '2') submitRating('hard');
        if (e.key === '3') submitRating('good');
        if (e.key === '4') submitRating('easy');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [view, isFlipped, lastReviewResult, submitting, submitRating, nextCard]);

  // ── Render ────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div style={s.page}>
        <div style={s.loadingCenter}>
          <div style={s.spinner} />
          <p style={s.loadingText}>{t('learning.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={s.page}>
        <div style={s.loadingCenter}>
          <div style={{ fontSize: '2.5rem' }}>⚠</div>
          <h2 style={{ ...s.heading, fontSize: '1.5rem' }}>{t('dashboard.error')}</h2>
          <p style={s.muted}>{error}</p>
          <button
            style={s.btnPrimary}
            onClick={() => { setError(null); loadDeck(); }}
          >
            {t('dashboard.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* Global keyframes */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes cardEnter { from { opacity: 0; transform: scale(0.95) translateY(12px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100%{ opacity:1; } 50%{ opacity:.5; } }
      `}</style>

      {view === 'stats' && (
        <div style={{ animation: 'cardEnter 0.4s ease both' }}>
          {/* ── Header ── */}
          <header style={s.header}>
            <h1 style={s.heading}>{t('learning.title')}</h1>
            <p style={s.muted}>{t('learning.desc')}</p>
          </header>

          {/* ── Stats Grid ── */}
          <div style={s.statsGrid}>
            <StatCard label={t('learning.totalWords')} value={stats.total} emoji="📚" />
            <StatCard label={t('learning.dueReview')} value={stats.due} emoji="⏰" accent />
            <StatCard label={t('learning.mastered')} value={stats.mastered} emoji="✨" />
            <StatCard label={t('learning.inProgress')} value={stats.in_progress} emoji="📖" />
          </div>

          {/* ── Actions ── */}
          {stats.total === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'oklch(0.09 0.008 265)', borderRadius: '12px', border: '1px solid oklch(0.15 0.01 265)', marginBottom: '2rem' }}>
              <p style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</p>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.25rem', color: 'oklch(0.92 0.01 265)', marginBottom: '0.5rem' }}>{t('learning.noWordsTitle')}</h3>
              <p style={{ color: 'oklch(0.55 0.01 265)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>{t('learning.noWordsDesc')}</p>
              <button style={s.btnPrimary} onClick={() => setView('add')}>
                {t('learning.addWord')}
              </button>
            </div>
          ) : (
            <div style={s.actionsRow}>
              <button
                style={{ ...s.btnPrimary, opacity: stats.due === 0 ? 0.5 : 1 }}
                onClick={startReview}
                disabled={stats.due === 0}
                title={stats.due === 0 ? 'No words due for review' : undefined}
              >
                {t('learning.startReview')} ({stats.due} {t('learning.due')})
              </button>
              <button style={s.btnSecondary} onClick={() => setView('add')}>
                {t('learning.addWord')}
              </button>
              <button style={s.btnOutline} onClick={() => setView('list')}>
                {t('learning.browseAll')}
              </button>
            </div>
          )}

          {/* ── Next up preview ── */}
          {stats.due > 0 && (
            <div style={{ ...s.duePreview, animation: 'card-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both', animationDelay: '0.3s' }}>
              <p style={s.duePreviewTitle}>{t('learning.wordsDueNow')}</p>
              <div style={s.dueChips}>
                {words
                  .filter((w) => w.status !== 'mastered' && (!w.next_review || new Date(w.next_review) <= new Date()))
                  .slice(0, 8)
                  .map((w, i) => (
                    <span
                      key={w.id}
                      style={{
                        ...s.dueChip,
                        animation: `slide-in-left 0.4s cubic-bezier(0.16, 1, 0.3, 1) both`,
                        animationDelay: `${0.4 + i * 0.05}s`,
                      }}
                    >
                      {w.word}
                      <span style={s.dueChipLang}>{w.language_name || w.language}</span>
                    </span>
                  ))}
                {stats.due > 8 && <span style={s.dueChipMore}>+{stats.due - 8} {t('learning.more')}</span>}
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'review' && (
        <ReviewMode
          word={reviewQueue[reviewIndex]}
          index={reviewIndex}
          total={reviewQueue.length}
          isFlipped={isFlipped}
          setIsFlipped={setIsFlipped}
          lastReviewResult={lastReviewResult}
          submitting={submitting}
          sessionStats={sessionStats}
          onSubmitRating={submitRating}
          onNext={nextCard}
          t={t}
        />
      )}

      {view === 'add' && (
        <AddWordForm
          languages={languages}
          form={addForm}
          setForm={setAddForm}
          onSubmit={handleAddWord}
          submitting={addSubmitting}
          success={addSuccess}
          onBack={() => setView('stats')}
          t={t}
        />
      )}

      {view === 'list' && (
        <WordList
          words={filteredWords}
          allWords={words}
          languages={languages}
          categories={uniqueCategories}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          langFilter={langFilter}
          setLangFilter={setLangFilter}
          catFilter={catFilter}
          setCatFilter={setCatFilter}
          onRestart={restartWord}
          onBack={() => setView('stats')}
          t={t}
        />
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatCard({ label, value, emoji, accent }: { label: string; value: number; emoji: string; accent?: boolean }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value === 0) { setDisplayValue(0); return; }
    const duration = 1000;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value]);

  return (
    <div
      style={{
        ...s.statCard,
        borderColor: accent ? 'oklch(0.72 0.12 65 / 0.3)' : undefined,
        animation: 'card-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        animationDelay: accent ? '0.1s' : '0s',
      }}
    >
      <div style={s.statEmoji}>{emoji}</div>
      <span style={{ ...s.statValue, color: accent ? 'oklch(0.72 0.12 65)' : 'oklch(0.92 0.01 265)' }}>
        {displayValue}
      </span>
      <span style={s.statLabel}>{label}</span>
      {accent && value > 0 && (
        <div style={{
          position: 'absolute', top: '8px', right: '8px',
          width: '8px', height: '8px', borderRadius: '50%',
          backgroundColor: 'oklch(0.72 0.12 65)',
          animation: 'battle-pulse 2s ease-in-out infinite',
        }} />
      )}
    </div>
  );
}

function ReviewMode({
  word, index, total, isFlipped, setIsFlipped, lastReviewResult, submitting, sessionStats,
  onSubmitRating, onNext, t,
}: {
  word: DeckWord; index: number; total: number;
  isFlipped: boolean; setIsFlipped: (v: boolean) => void;
  lastReviewResult: ReviewResult | null; submitting: boolean;
  sessionStats: { reviewed: number; again: number; hard: number; good: number; easy: number };
  onSubmitRating: (r: Rating) => void; onNext: () => void;
  t: (key: string) => string;
}) {
  const progress = ((index + 1) / total) * 100;
  const isComplete = index >= total;

  if (isComplete) {
    return (
      <div style={{ animation: 'scale-pop 0.5s cubic-bezier(0.16, 1, 0.3, 1) both' }}>
        {/* Confetti particles */}
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999, overflow: 'hidden' }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: '-20px',
                left: `${Math.random() * 100}%`,
                width: `${6 + Math.random() * 8}px`,
                height: `${6 + Math.random() * 8}px`,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                backgroundColor: [
                  'oklch(0.72 0.12 65)',
                  'oklch(0.7 0.15 145)',
                  'oklch(0.75 0.12 85)',
                  'oklch(0.65 0.20 22)',
                  'oklch(0.80 0.10 72)',
                ][i % 5],
                animation: `confetti-fall ${2 + Math.random() * 2}s linear ${Math.random() * 0.5}s both`,
                opacity: 0.8,
              }}
            />
          ))}
        </div>

        <div style={s.completeCard}>
          <div style={{ ...s.completeIcon, animation: 'float 2s ease-in-out infinite' }}>🎉</div>
          <h2 style={{ ...s.heading, fontSize: '1.75rem', marginBottom: '0.5rem' }}>{t('learning.sessionComplete')}</h2>
          <p style={{ ...s.muted, marginBottom: '2rem' }}>
            {t('learning.reviewed')} {sessionStats.reviewed} {sessionStats.reviewed === 1 ? t('learning.day') : t('learning.days')} — {t('learning.greatWork')}
          </p>
          <div style={s.sessionStatsGrid}>
            <SessionStat label={t('learning.again')} value={sessionStats.again} color={RATING_LABELS.again.color} />
            <SessionStat label={t('learning.hard')} value={sessionStats.hard} color={RATING_LABELS.hard.color} />
            <SessionStat label={t('learning.good')} value={sessionStats.good} color={RATING_LABELS.good.color} />
            <SessionStat label={t('learning.easy')} value={sessionStats.easy} color={RATING_LABELS.easy.color} />
          </div>
          <button style={s.btnPrimary} onClick={onNext}>{t('learning.backToDeck')}</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ animation: 'card-enter 0.3s ease both' }}>
      {/* Progress bar */}
      <div style={s.progressContainer}>
        <div style={s.progressBar}>
          <div style={{
            ...s.progressFill,
            width: `${progress}%`,
            transition: 'width 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }} />
        </div>
        <span style={s.progressLabel}>{index + 1} / {total}</span>
      </div>

      {/* Flashcard */}
      <div
        style={s.flashcardWrapper}
        onClick={() => {
          if (!lastReviewResult && !submitting) setIsFlipped(!isFlipped);
        }}
      >
        <div style={{
          ...s.flashcard,
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          filter: isFlipped ? 'drop-shadow(0 0 20px oklch(0.72 0.12 65 / 0.15))' : 'none',
          transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), filter 0.4s ease',
        }}>
          {/* Front */}
          <div style={{ ...s.flashcardFace, ...s.flashcardFront, backfaceVisibility: 'hidden' }}>
            <span style={s.flashcardLang}>{word.language_name || word.language}</span>
            <h2 style={s.flashcardWord}>{word.word}</h2>
            {word.category && <span style={s.flashcardCategory}>{word.category}</span>}
            <p style={s.flashcardHint}>{t('learning.tapToReveal')}</p>
          </div>
          {/* Back */}
          <div style={{ ...s.flashcardFace, ...s.flashcardBack, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <span style={s.flashcardLang}>{word.language_name || word.language}</span>
            <h2 style={s.flashcardTranslation}>{word.translation}</h2>
            {word.note && <p style={s.flashcardNote}>&ldquo;{word.note}&rdquo;</p>}
            <p style={s.flashcardHint}>{t('learning.rateRecall')}</p>
          </div>
        </div>
      </div>

      {/* Rating buttons */}
      {isFlipped && !lastReviewResult && (
        <div style={{ ...s.ratingRow, animation: 'fadeUp 0.25s ease both' }}>
          {(Object.keys(RATING_LABELS) as Rating[]).map((key, i) => (
            <button
              key={key}
              style={{
                ...s.ratingBtn,
                backgroundColor: RATING_LABELS[key].color,
                animation: `card-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1) both`,
                animationDelay: `${i * 0.05}s`,
              }}
              onClick={(e) => { e.stopPropagation(); onSubmitRating(key); }}
              disabled={submitting}
            >
              <span style={s.ratingKey}>{i + 1}</span>
              <span style={s.ratingLabel}>{t(RATING_LABELS[key].labelKey)}</span>
              <span style={s.ratingDesc}>{t(RATING_LABELS[key].descKey)}</span>
            </button>
          ))}
        </div>
      )}

      {/* Review result */}
      {lastReviewResult && (
        <div style={{ ...s.reviewResult, animation: 'fadeUp 0.25s ease both' }}>
          <p style={s.reviewResultText}>
            {t('learning.nextReview')} <strong>{formatNextReview(lastReviewResult.next_review, t)}</strong>
          </p>
          <p style={s.reviewResultSub}>
            {t('learning.interval')} {lastReviewResult.interval} {lastReviewResult.interval === 1 ? t('learning.day') : t('learning.days')}
          </p>
          <button style={{ ...s.btnPrimary, marginTop: '1rem' }} onClick={onNext}>
            {index < total - 1 ? t('learning.nextCard') : t('learning.finishSession')}
          </button>
        </div>
      )}
    </div>
  );
}

function SessionStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={s.sessionStat}>
      <span style={{ ...s.sessionStatValue, color }}>{value}</span>
      <span style={s.sessionStatLabel}>{label}</span>
    </div>
  );
}

function AddWordForm({
  languages, form, setForm, onSubmit, submitting, success, onBack, t,
}: {
  languages: Language[];
  form: { word: string; translation: string; language: string; category: string; note: string };
  setForm: React.Dispatch<React.SetStateAction<{ word: string; translation: string; language: string; category: string; note: string }>>;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  success: boolean;
  onBack: () => void;
  t: (key: string) => string;
}) {
  const inputStyle: React.CSSProperties = { ...s.input };
  return (
    <div style={{ animation: 'cardEnter 0.4s ease both' }}>
      <button style={s.backBtn} onClick={onBack}>{t('learning.back')}</button>
      <h2 style={{ ...s.heading, marginBottom: '1.5rem' }}>{t('learning.addNewWord')}</h2>

      {success && (
        <div style={s.successBanner}>{t('learning.wordAdded')}</div>
      )}

      <form onSubmit={onSubmit} style={s.form}>
        <div style={s.formGroup}>
          <label style={s.label}>{t('learning.wordLabel')} *</label>
          <input
            style={inputStyle}
            value={form.word}
            onChange={(e) => setForm((f) => ({ ...f, word: e.target.value }))}
            placeholder={t('learning.wordPlaceholder')}
            required
          />
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>{t('learning.translationLabel')} *</label>
          <input
            style={inputStyle}
            value={form.translation}
            onChange={(e) => setForm((f) => ({ ...f, translation: e.target.value }))}
            placeholder={t('learning.translationPlaceholder')}
            required
          />
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>{t('learning.languageLabel')} *</label>
          <select
            style={inputStyle}
            value={form.language}
            onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
            required
          >
            <option value="">{t('learning.selectLanguage')}</option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>{l.flag} {l.name}</option>
            ))}
          </select>
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>{t('learning.categoryLabel')}</label>
          <input
            style={inputStyle}
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            placeholder={t('learning.categoryPlaceholder')}
          />
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>{t('learning.noteLabel')}</label>
          <textarea
            style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' as const }}
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            placeholder={t('learning.notePlaceholder')}
          />
        </div>
        <button
          type="submit"
          style={{ ...s.btnPrimary, width: '100%', marginTop: '0.5rem' }}
          disabled={submitting || !form.word.trim() || !form.translation.trim() || !form.language}
        >
          {submitting ? t('learning.adding') : t('learning.addToDeck')}
        </button>
      </form>
    </div>
  );
}

function WordList({
  words, allWords, languages, categories, statusFilter, setStatusFilter,
  langFilter, setLangFilter, catFilter, setCatFilter, onRestart, onBack, t,
}: {
  words: DeckWord[]; allWords: DeckWord[]; languages: Language[]; categories: string[];
  statusFilter: StatusFilter; setStatusFilter: (v: StatusFilter) => void;
  langFilter: string; setLangFilter: (v: string) => void;
  catFilter: string; setCatFilter: (v: string) => void;
  onRestart: (id: number) => void; onBack: () => void;
  t: (key: string) => string;
}) {
  return (
    <div style={{ animation: 'cardEnter 0.4s ease both' }}>
      <button style={s.backBtn} onClick={onBack}>{t('learning.back')}</button>
      <h2 style={{ ...s.heading, marginBottom: '1.5rem' }}>{t('learning.allWords')} ({words.length})</h2>

      {/* Filters */}
      <div style={s.filterBar}>
        <div style={s.filterGroup}>
          <label style={s.filterLabel}>{t('learning.filterStatus')}</label>
          <div style={s.filterPills}>
            {(['all', 'active', 'mastered'] as StatusFilter[]).map((f) => (
              <button
                key={f}
                style={{ ...s.filterPill, ...(statusFilter === f ? s.filterPillActive : {}) }}
                onClick={() => setStatusFilter(f)}
              >
                {f === 'all' ? t('learning.filterAll') : f === 'active' ? t('learning.filterActive') : t('learning.filterMastered')}
              </button>
            ))}
          </div>
        </div>
        <div style={s.filterGroup}>
          <label style={s.filterLabel}>{t('learning.filterLanguage')}</label>
          <select style={s.filterSelect} value={langFilter} onChange={(e) => setLangFilter(e.target.value)}>
            <option value="all">{t('learning.allLanguages')}</option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>{l.flag} {l.name}</option>
            ))}
          </select>
        </div>
        <div style={s.filterGroup}>
          <label style={s.filterLabel}>{t('learning.filterCategory')}</label>
          <select style={s.filterSelect} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">{t('learning.allCategories')}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Word cards */}
      {words.length === 0 ? (
        <div style={s.emptyState}>
          <p style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</p>
          <p style={s.muted}>{t('learning.noWordsMatch')}</p>
        </div>
      ) : (
        <div style={s.wordGrid}>
          {words.map((w) => (
            <div key={w.id} style={s.wordCard}>
              <div style={s.wordCardHeader}>
                <span style={s.wordCardWord}>{w.word}</span>
                <span style={{
                  ...s.statusBadge,
                  backgroundColor: w.status === 'mastered' ? 'oklch(0.25 0.06 145)' : 'oklch(0.20 0.06 65)',
                  color: w.status === 'mastered' ? 'oklch(0.8 0.12 145)' : 'oklch(0.85 0.10 65)',
                }}>
                  {w.status === 'mastered' ? `✦ ${t('learning.mastered')}` : `● ${t('learning.active')}`}
                </span>
              </div>
              <p style={s.wordCardTranslation}>{w.translation}</p>
              <div style={s.wordCardMeta}>
                <span>{w.language_name || w.language}</span>
                {w.category && <><span style={s.metaDot}>·</span><span>{w.category}</span></>}
              </div>
              {w.next_review && (
                <p style={s.wordCardNext}>
                  {t('learning.nextReviewLabel')} {formatNextReview(w.next_review, t)}
                </p>
              )}
              {w.status === 'mastered' && (
                <button
                  style={s.restartBtn}
                  onClick={() => onRestart(w.id)}
                >
                  ↻ {t('learning.restart')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function formatNextReview(dateStr: string, t: (key: string) => string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return t('learning.now');
  if (diffDays === 1) return t('learning.tomorrow');
  if (diffDays < 7) return `${t('learning.inDays')} ${diffDays} ${t('learning.days')}`;
  if (diffDays < 30) {
    const weeks = Math.ceil(diffDays / 7);
    return `${t('learning.inWeek')} ${weeks} ${t('learning.week')}${weeks > 1 ? 's' : ''}`;
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ── Styles ─────────────────────────────────────────────────────────────────

const s: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: 'oklch(0.07 0.008 265)',
    color: 'oklch(0.88 0.01 265)',
    fontFamily: "'Cormorant Garamond', serif",
    padding: '2rem 1.5rem',
    maxWidth: '960px',
    margin: '0 auto',
  },

  loadingCenter: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    minHeight: '50vh', gap: '1rem',
  },
  spinner: {
    width: '44px', height: '44px',
    border: '3px solid oklch(0.15 0.01 265)', borderTopColor: 'oklch(0.72 0.12 65)',
    borderRadius: '50%', animation: 'spin 0.8s linear infinite',
  },
  loadingText: { fontSize: '1.1rem', color: 'oklch(0.55 0.01 265)' },
  muted: { fontSize: '0.95rem', color: 'oklch(0.55 0.01 265)' },

  header: { marginBottom: '2rem' },
  heading: {
    fontFamily: "'Playfair Display', serif", fontSize: '1.75rem', fontWeight: 700,
    color: 'oklch(0.92 0.01 265)', lineHeight: 1.2, marginBottom: '0.25rem',
  },

  statsGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem',
  },
  statCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.375rem',
    padding: '1.25rem', backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '12px', border: '1px solid oklch(0.15 0.01 265)',
    position: 'relative' as const,
    transition: 'border-color 0.3s, box-shadow 0.3s',
  },
  statEmoji: { fontSize: '1.5rem' },
  statValue: {
    fontFamily: "'Playfair Display', serif", fontSize: '2rem', fontWeight: 700, lineHeight: 1,
  },
  statLabel: { fontSize: '0.8rem', color: 'oklch(0.5 0.01 265)', textTransform: 'uppercase' as const, letterSpacing: '0.05em' },

  actionsRow: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' as const, marginBottom: '2rem' },

  btnPrimary: {
    padding: '0.75rem 1.75rem', backgroundColor: 'oklch(0.72 0.12 65)',
    color: 'oklch(0.07 0.008 265)', border: 'none', borderRadius: '8px',
    fontFamily: "'Cormorant Garamond', serif", fontSize: '1rem', fontWeight: 700,
    cursor: 'pointer', transition: 'all 0.2s',
  },
  btnSecondary: {
    padding: '0.75rem 1.75rem', backgroundColor: 'oklch(0.14 0.008 265)',
    color: 'oklch(0.88 0.01 265)', border: '1px solid oklch(0.2 0.01 265)',
    borderRadius: '8px', fontFamily: "'Cormorant Garamond', serif", fontSize: '1rem',
    fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
  },
  btnOutline: {
    padding: '0.75rem 1.75rem', backgroundColor: 'transparent',
    color: 'oklch(0.72 0.12 65)', border: '1px solid oklch(0.72 0.12 65 / 0.4)',
    borderRadius: '8px', fontFamily: "'Cormorant Garamond', serif", fontSize: '1rem',
    fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
  },
  backBtn: {
    background: 'none', border: 'none', color: 'oklch(0.55 0.01 265)',
    fontFamily: "'Cormorant Garamond', serif", fontSize: '0.95rem',
    cursor: 'pointer', marginBottom: '1rem', padding: '0.25rem 0',
  },

  duePreview: {
    padding: '1.25rem', backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '12px', border: '1px solid oklch(0.15 0.01 265)',
  },
  duePreviewTitle: {
    fontSize: '0.85rem', color: 'oklch(0.5 0.01 265)',
    textTransform: 'uppercase' as const, letterSpacing: '0.05em', marginBottom: '0.75rem',
  },
  dueChips: { display: 'flex', flexWrap: 'wrap' as const, gap: '0.5rem' },
  dueChip: {
    display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
    padding: '0.35rem 0.75rem', backgroundColor: 'oklch(0.14 0.008 265)',
    borderRadius: '20px', fontSize: '0.9rem', color: 'oklch(0.85 0.01 265)',
    border: '1px solid oklch(0.2 0.01 265)',
  },
  dueChipLang: { fontSize: '0.75rem', color: 'oklch(0.5 0.01 265)' },
  dueChipMore: {
    fontSize: '0.85rem', color: 'oklch(0.5 0.01 265)', fontStyle: 'italic',
  },

  // ── Review ──
  progressContainer: {
    display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem',
  },
  progressBar: {
    flex: 1, height: '6px', backgroundColor: 'oklch(0.15 0.01 265)',
    borderRadius: '3px', overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: 'oklch(0.72 0.12 65)',
    borderRadius: '3px', transition: 'width 0.4s ease',
  },
  progressLabel: { fontSize: '0.85rem', color: 'oklch(0.5 0.01 265)', flexShrink: 0 },

  flashcardWrapper: {
    perspective: '1000px', cursor: 'pointer', marginBottom: '1.5rem',
  },
  flashcard: {
    width: '100%', minHeight: '340px', position: 'relative',
    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
    transformStyle: 'preserve-3d',
  },
  flashcardFace: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '2rem', borderRadius: '16px',
    backfaceVisibility: 'hidden',
  },
  flashcardFront: {
    backgroundColor: 'oklch(0.09 0.008 265)',
    border: '2px solid oklch(0.72 0.12 65 / 0.3)',
  },
  flashcardBack: {
    backgroundColor: 'oklch(0.09 0.008 265)',
    border: '2px solid oklch(0.72 0.12 65)',
    transform: 'rotateY(180deg)',
  },
  flashcardLang: {
    fontSize: '0.8rem', color: 'oklch(0.5 0.01 265)',
    textTransform: 'uppercase' as const, letterSpacing: '0.1em', marginBottom: '1rem',
  },
  flashcardWord: {
    fontFamily: "'Playfair Display', serif", fontSize: '2.75rem', fontWeight: 700,
    color: 'oklch(0.95 0.01 82)', textAlign: 'center', lineHeight: 1.2, marginBottom: '0.5rem',
  },
  flashcardTranslation: {
    fontFamily: "'Playfair Display', serif", fontSize: '2.75rem', fontWeight: 700,
    color: 'oklch(0.72 0.12 65)', textAlign: 'center', lineHeight: 1.2, marginBottom: '0.5rem',
  },
  flashcardCategory: {
    fontSize: '0.85rem', color: 'oklch(0.65 0.06 65)', padding: '0.25rem 0.75rem',
    backgroundColor: 'oklch(0.72 0.12 65 / 0.1)', borderRadius: '12px',
  },
  flashcardNote: {
    fontSize: '1rem', color: 'oklch(0.6 0.01 265)', fontStyle: 'italic',
    textAlign: 'center', marginTop: '0.75rem', maxWidth: '80%',
  },
  flashcardHint: {
    fontSize: '0.8rem', color: 'oklch(0.4 0.01 265)', marginTop: 'auto', paddingTop: '1rem',
  },

  ratingRow: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem',
  },
  ratingBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
    padding: '1rem 0.5rem', border: 'none', borderRadius: '10px',
    color: 'oklch(0.07 0.008 265)', cursor: 'pointer', transition: 'all 0.2s',
    fontFamily: "'Cormorant Garamond', serif",
  },
  ratingKey: {
    fontSize: '0.7rem', opacity: 0.6,
  },
  ratingLabel: { fontSize: '1rem', fontWeight: 700 },
  ratingDesc: { fontSize: '0.75rem', opacity: 0.7 },

  reviewResult: {
    textAlign: 'center' as const, padding: '1.5rem',
    backgroundColor: 'oklch(0.09 0.008 265)', borderRadius: '12px',
    border: '1px solid oklch(0.15 0.01 265)',
  },
  reviewResultText: { fontSize: '1rem', color: 'oklch(0.85 0.01 265)' },
  reviewResultSub: { fontSize: '0.85rem', color: 'oklch(0.5 0.01 265)', marginTop: '0.25rem' },

  completeCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '3rem 2rem', backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '16px', border: '1px solid oklch(0.15 0.01 265)',
    textAlign: 'center' as const,
  },
  completeIcon: { fontSize: '3rem', marginBottom: '1rem' },
  sessionStatsGrid: {
    display: 'flex', gap: '2rem', marginBottom: '2rem',
  },
  sessionStat: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
  },
  sessionStatValue: {
    fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', fontWeight: 700,
  },
  sessionStatLabel: {
    fontSize: '0.8rem', color: 'oklch(0.5 0.01 265)', textTransform: 'uppercase' as const,
  },

  // ── Add form ──
  form: {
    display: 'flex', flexDirection: 'column', gap: '1rem',
    maxWidth: '480px',
  },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.375rem' },
  label: {
    fontSize: '0.85rem', color: 'oklch(0.6 0.01 265)',
    textTransform: 'uppercase' as const, letterSpacing: '0.04em',
  },
  input: {
    padding: '0.75rem 1rem', backgroundColor: 'oklch(0.09 0.008 265)',
    border: '1px solid oklch(0.2 0.01 265)', borderRadius: '8px',
    color: 'oklch(0.92 0.01 265)', fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s',
  },
  successBanner: {
    padding: '0.75rem 1rem', marginBottom: '1rem',
    backgroundColor: 'oklch(0.25 0.06 145 / 0.2)',
    border: '1px solid oklch(0.7 0.12 145 / 0.3)', borderRadius: '8px',
    color: 'oklch(0.8 0.12 145)', fontSize: '0.95rem',
  },

  // ── Word list ──
  filterBar: {
    display: 'flex', gap: '1.5rem', flexWrap: 'wrap' as const, marginBottom: '1.5rem',
    padding: '1rem', backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '10px', border: '1px solid oklch(0.15 0.01 265)',
  },
  filterGroup: { display: 'flex', flexDirection: 'column', gap: '0.375rem' },
  filterLabel: {
    fontSize: '0.75rem', color: 'oklch(0.5 0.01 265)',
    textTransform: 'uppercase' as const, letterSpacing: '0.05em',
  },
  filterPills: { display: 'flex', gap: '0.375rem' },
  filterPill: {
    padding: '0.35rem 0.75rem', border: '1px solid oklch(0.2 0.01 265)',
    borderRadius: '20px', backgroundColor: 'transparent',
    color: 'oklch(0.65 0.01 265)', fontSize: '0.8rem', cursor: 'pointer',
    fontFamily: "'Cormorant Garamond', serif", transition: 'all 0.15s',
  },
  filterPillActive: {
    backgroundColor: 'oklch(0.72 0.12 65 / 0.15)',
    borderColor: 'oklch(0.72 0.12 65 / 0.4)',
    color: 'oklch(0.72 0.12 65)',
  },
  filterSelect: {
    padding: '0.35rem 0.75rem', backgroundColor: 'oklch(0.12 0.008 265)',
    border: '1px solid oklch(0.2 0.01 265)', borderRadius: '6px',
    color: 'oklch(0.88 0.01 265)', fontSize: '0.85rem',
    fontFamily: "'Cormorant Garamond', serif",
  },

  emptyState: {
    textAlign: 'center' as const, padding: '3rem',
  },

  wordGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem',
  },
  wordCard: {
    padding: '1rem 1.25rem', backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '10px', border: '1px solid oklch(0.15 0.01 265)',
    transition: 'border-color 0.2s',
  },
  wordCardHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.375rem',
  },
  wordCardWord: {
    fontFamily: "'Playfair Display', serif", fontSize: '1.15rem', fontWeight: 700,
    color: 'oklch(0.92 0.01 265)',
  },
  statusBadge: {
    padding: '0.2rem 0.6rem', borderRadius: '12px',
    fontSize: '0.7rem', fontWeight: 600, flexShrink: 0,
    whiteSpace: 'nowrap' as const,
  },
  wordCardTranslation: {
    fontSize: '1rem', color: 'oklch(0.72 0.12 65)', marginBottom: '0.375rem',
  },
  wordCardMeta: {
    display: 'flex', alignItems: 'center', gap: '0.375rem',
    fontSize: '0.8rem', color: 'oklch(0.5 0.01 265)',
  },
  metaDot: { opacity: 0.4 },
  wordCardNext: {
    fontSize: '0.8rem', color: 'oklch(0.5 0.01 265)', marginTop: '0.5rem', fontStyle: 'italic',
  },
  restartBtn: {
    marginTop: '0.5rem', padding: '0.3rem 0.75rem',
    backgroundColor: 'oklch(0.14 0.008 265)',
    border: '1px solid oklch(0.2 0.01 265)', borderRadius: '6px',
    color: 'oklch(0.65 0.01 265)', fontSize: '0.8rem', cursor: 'pointer',
    fontFamily: "'Cormorant Garamond', serif",
  },
};
