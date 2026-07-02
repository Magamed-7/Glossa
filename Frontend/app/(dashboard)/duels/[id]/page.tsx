'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useLocale } from '@/lib/locale-context';

interface RoundAnswer {
  question: string;
  correct_answer: string;
  player_answer: string;
  opponent_answer: string;
  is_correct: boolean;
  opponent_correct: boolean;
  word?: string;
  translation?: string;
}

interface DuelDetail {
  id: string;
  language_code: string;
  language_name: string;
  cefr_level: string;
  mode: string;
  status: string;
  opponent: string;
  opponent_username?: string;
  my_score: number;
  opponent_score: number;
  result: string;
  rating_change: number;
  rounds: RoundAnswer[];
  recommendation: string;
  current_round: number;
  total_rounds: number;
  created_at: string;
  finished_at?: string;
}

export default function DuelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { t } = useLocale();

  const [duel, setDuel] = useState<DuelDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/duels/${id}/`);
        if (res.ok) {
          setDuel(res.data);
        } else {
          setError(res.error || t('duelDetail.failedToLoad'));
        }
      } catch {
        setError(t('duelDetail.networkError'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const fetchDuel = useCallback(async () => {
    if (!id) return;
    const res = await api.get(`/api/duels/${id}/`);
    if (res.ok) setDuel(res.data);
  }, [id]);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>{t('duelDetail.loading')}</p>
      </div>
    );
  }

  if (error || !duel) {
    return (
      <div style={styles.errorContainer}>
        <p style={styles.errorText}>{error || t('duelDetail.notFound')}</p>
        <Link href="/duels" style={styles.backLink}>{t('duelDetail.backToDuels')}</Link>
      </div>
    );
  }

  const isFinished = duel.status === 'finished';
  const isInProgress = duel.status === 'in_progress';

  return (
    <div style={styles.page}>
      <Link href="/duels" style={styles.backLink}>{t('duelDetail.backToDuels')}</Link>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerTop}>
          <h1 style={styles.title}>
            {t('duelDetail.vs')} {duel.opponent_username || duel.opponent || t('duelDetail.unknown')}
          </h1>
          <span style={getStatusStyle(duel.status)}>{duel.status}</span>
        </div>
        <div style={styles.metaRow}>
          <span>{duel.language_name}</span>
          <span style={styles.dotSep}>·</span>
          <span>{duel.cefr_level}</span>
          <span style={styles.dotSep}>·</span>
          <span style={{ textTransform: 'capitalize' }}>{duel.mode}</span>
          <span style={styles.dotSep}>·</span>
          <span>{new Date(duel.created_at).toLocaleDateString()}</span>
        </div>
      </header>

      {/* Scoreboard */}
      <section style={styles.scoreboard}>
        <div style={styles.scoreSide}>
          <span style={styles.scoreLabel}>{t('duelDetail.you')}</span>
          <span style={styles.scoreValue}>{duel.my_score}</span>
        </div>
        <span style={styles.scoreDash}>–</span>
        <div style={styles.scoreSide}>
          <span style={styles.scoreLabel}>{t('duelDetail.opponent')}</span>
          <span style={styles.scoreValue}>{duel.opponent_score}</span>
        </div>
      </section>

      {/* Rating Change */}
      {isFinished && duel.rating_change !== undefined && (
        <div style={styles.ratingRow}>
          <span style={styles.ratingLabel}>{t('duelDetail.rating')}</span>
          <span
            style={{
              ...styles.ratingValue,
              color: duel.rating_change >= 0 ? 'oklch(0.8 0.12 145)' : 'oklch(0.75 0.1 25)',
            }}
          >
            {duel.rating_change >= 0 ? '+' : ''}{duel.rating_change}
          </span>
        </div>
      )}

      {/* In Progress Prompt */}
      {isInProgress && (
        <div style={styles.activeBanner}>
          <p style={styles.activeText}>
            {t('duelDetail.roundOf')} {duel.current_round} / {duel.total_rounds} — {t('duelDetail.duelInProgress')}
          </p>
        </div>
      )}

      {/* Rounds */}
      {duel.rounds && duel.rounds.length > 0 && (
        <section style={styles.roundsSection}>
          <h2 style={styles.sectionTitle}>{t('duelDetail.rounds')}</h2>
          <div style={styles.roundsList}>
            {duel.rounds.map((round, i) => (
              <div
                key={i}
                style={{
                  ...styles.roundCard,
                  borderLeftColor:
                    round.is_correct ? 'oklch(0.72 0.12 65)' : 'oklch(0.6 0.1 25)',
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                <div style={styles.roundHeader}>
                  <span style={styles.roundNumber}>{t('duelDetail.round')} {i + 1}</span>
                  <div style={styles.roundWinners}>
                    <span
                      style={{
                        ...styles.roundResult,
                        color: round.is_correct ? 'oklch(0.8 0.12 145)' : 'oklch(0.75 0.1 25)',
                      }}
                    >
                      {round.is_correct ? '✓' : '✗'}
                    </span>
                    <span style={styles.roundVs}>{t('duelDetail.vs')}</span>
                    <span
                      style={{
                        ...styles.roundResult,
                        color: round.opponent_correct ? 'oklch(0.8 0.12 145)' : 'oklch(0.75 0.1 25)',
                      }}
                    >
                      {round.opponent_correct ? '✓' : '✗'}
                    </span>
                  </div>
                </div>
                <div style={styles.roundBody}>
                  <p style={styles.roundQuestion}>{round.question}</p>
                  <div style={styles.roundAnswers}>
                    <div style={styles.answerCol}>
                      <span style={styles.answerLabel}>{t('duelDetail.you')}</span>
                      <span style={{
                        ...styles.answerText,
                        color: round.is_correct ? 'oklch(0.85 0.02 145)' : 'oklch(0.75 0.1 25)',
                      }}>
                        {round.player_answer}
                      </span>
                    </div>
                    <div style={styles.answerCol}>
                      <span style={styles.answerLabel}>{t('duelDetail.opponent')}</span>
                      <span style={{
                        ...styles.answerText,
                        color: round.opponent_correct ? 'oklch(0.85 0.02 145)' : 'oklch(0.75 0.1 25)',
                      }}>
                        {round.opponent_answer}
                      </span>
                    </div>
                  </div>
                  <div style={styles.correctAnswer}>
                    {t('duelDetail.correct')} <strong>{round.correct_answer}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendation */}
      {duel.recommendation && (
        <section style={styles.recommendationSection}>
          <h2 style={styles.sectionTitle}>{t('duelDetail.recommendation')}</h2>
          <p style={styles.recommendationText}>{duel.recommendation}</p>
        </section>
      )}
    </div>
  );
}

function getStatusStyle(status: string): React.CSSProperties {
  const colors: Record<string, { bg: string; fg: string }> = {
    waiting: { bg: 'oklch(0.72 0.12 65 / 0.12)', fg: 'oklch(0.72 0.12 65)' },
    in_progress: { bg: 'oklch(0.75 0.12 85 / 0.12)', fg: 'oklch(0.82 0.1 85)' },
    finished: { bg: 'oklch(0.15 0.01 265)', fg: 'oklch(0.5 0.01 265)' },
  };
  const c = colors[status] ?? colors.finished;
  return {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    backgroundColor: c.bg,
    color: c.fg,
  };
}

const gold = 'oklch(0.72 0.12 65)';
const bg = 'oklch(0.07 0.008 265)';
const card = 'oklch(0.09 0.008 265)';
const border = 'oklch(0.15 0.01 265)';
const text = 'oklch(0.88 0.01 265)';
const muted = 'oklch(0.5 0.01 265)';

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: bg,
    color: text,
    fontFamily: "'Cormorant Garamond', serif",
    padding: '2rem 1.5rem',
    maxWidth: '900px',
    margin: '0 auto',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '1.5rem',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: `3px solid ${border}`,
    borderTopColor: gold,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1.125rem',
    color: muted,
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '1rem',
  },
  errorText: {
    fontSize: '1.1rem',
    color: 'oklch(0.75 0.1 25)',
  },
  backLink: {
    display: 'inline-block',
    marginBottom: '1.5rem',
    color: gold,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '0.95rem',
    textDecoration: 'none',
  },
  header: { marginBottom: '2rem' },
  headerTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.75rem',
    fontWeight: 700,
    color: text,
  },
  metaRow: {
    fontSize: '0.95rem',
    color: muted,
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  dotSep: { color: 'oklch(0.3 0.01 265)' },
  scoreboard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2rem',
    padding: '1.5rem 2rem',
    backgroundColor: card,
    border: `1px solid ${border}`,
    borderRadius: '10px',
    marginBottom: '1rem',
  },
  scoreSide: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.25rem',
  },
  scoreLabel: {
    fontSize: '0.85rem',
    color: muted,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
  },
  scoreValue: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '2.5rem',
    fontWeight: 700,
    color: gold,
  },
  scoreDash: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '2rem',
    color: 'oklch(0.3 0.01 265)',
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    marginBottom: '2rem',
  },
  ratingLabel: {
    fontSize: '0.9rem',
    color: muted,
  },
  ratingValue: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  activeBanner: {
    padding: '1rem 1.5rem',
    backgroundColor: 'oklch(0.72 0.12 65 / 0.08)',
    border: `1px solid oklch(0.72 0.12 65 / 0.2)`,
    borderRadius: '8px',
    marginBottom: '2rem',
    textAlign: 'center' as const,
  },
  activeText: {
    fontSize: '1rem',
    color: gold,
  },
  roundsSection: { marginBottom: '2rem' },
  sectionTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.25rem',
    fontWeight: 700,
    color: gold,
    marginBottom: '1rem',
  },
  roundsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  roundCard: {
    backgroundColor: card,
    border: `1px solid ${border}`,
    borderLeft: '3px solid',
    borderRadius: '8px',
    overflow: 'hidden',
    animation: 'fadeUp 0.4s ease both',
  },
  roundHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    borderBottom: `1px solid ${border}`,
  },
  roundNumber: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.95rem',
    fontWeight: 700,
    color: text,
  },
  roundWinners: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  roundResult: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1rem',
    fontWeight: 700,
  },
  roundVs: {
    fontSize: '0.75rem',
    color: muted,
  },
  roundBody: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  roundQuestion: {
    fontSize: '1rem',
    color: text,
    lineHeight: 1.5,
  },
  roundAnswers: {
    display: 'flex',
    gap: '1.5rem',
  },
  answerCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
  },
  answerLabel: {
    fontSize: '0.75rem',
    color: muted,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
  },
  answerText: {
    fontSize: '0.95rem',
    fontWeight: 600,
  },
  correctAnswer: {
    fontSize: '0.85rem',
    color: 'oklch(0.6 0.01 265)',
    marginTop: '0.25rem',
  },
  correctAnswerStrong: {
    color: gold,
  },
  recommendationSection: {
    backgroundColor: card,
    border: `1px solid ${border}`,
    borderRadius: '10px',
    padding: '1.5rem',
  },
  recommendationText: {
    fontSize: '1.05rem',
    color: text,
    lineHeight: 1.65,
  },
};

// Inject keyframes
if (typeof document !== 'undefined') {
  const id = 'duel-detail-keyframes';
  if (!document.getElementById(id)) {
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(12px); }
        to   { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(style);
  }
}
