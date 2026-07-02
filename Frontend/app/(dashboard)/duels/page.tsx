'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useLocale } from '@/lib/locale-context';

interface Language {
  code: string;
  name: string;
}

interface Level {
  id: string;
  level: string;
  title: string;
  description: string;
}

interface Duel {
  id: string;
  language_code: string;
  language_name: string;
  cefr_level: string;
  mode: string;
  status: string;
  opponent: string;
  score: string;
  my_score: number;
  opponent_score: number;
  result: string;
  created_at: string;
}

export default function DuelsPage() {
  const { t } = useLocale();
  const [languages, setLanguages] = useState<Language[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [selectedLang, setSelectedLang] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [mode, setMode] = useState<'casual' | 'rated'>('casual');
  const [history, setHistory] = useState<Duel[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdDuel, setCreatedDuel] = useState<Duel | null>(null);
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [langsRes, histRes] = await Promise.all([
          api.get('/api/languages/'),
          api.get('/api/duels/history/'),
        ]);
        if (langsRes.ok) {
          const d = langsRes.data;
          setLanguages(Array.isArray(d) ? d : d.results ?? []);
        }
        if (histRes.ok) {
          const d = histRes.data;
          setHistory(Array.isArray(d) ? d : d.results ?? []);
        }
      } catch {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedLang) { setLevels([]); return; }
    const loadLevels = async () => {
      try {
        const res = await api.get(`/api/languages/${selectedLang}/levels/`);
        if (res.ok) {
          const d = res.data;
          setLevels(Array.isArray(d) ? d : d.results ?? []);
        }
      } catch { /* ignore */ }
    };
    loadLevels();
  }, [selectedLang]);

  const createDuel = useCallback(async (endpoint: string) => {
    if (!selectedLang || !selectedLevel) return;
    setCreating(true);
    setError(null);
    setCreatedDuel(null);
    try {
      const res = await api.post(`/api/duels/${endpoint}/`, {
        language_code: selectedLang,
        cefr_level: selectedLevel,
        mode,
      });
      if (res.ok) {
        setCreatedDuel(res.data);
      } else {
        setError(res.error || 'Failed to create duel');
      }
    } catch {
      setError('Network error');
    } finally {
      setCreating(false);
    }
  }, [selectedLang, selectedLevel, mode]);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>{t('duels.loading')}</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>{t('duels.title')}</h1>
        <p style={styles.subtitle}>{t('duels.subtitle')}</p>
      </header>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('create')}
          style={{
            ...styles.tab,
            ...(activeTab === 'create' ? styles.tabActive : {}),
          }}
        >
          {t('duels.createDuel')}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            ...styles.tab,
            ...(activeTab === 'history' ? styles.tabActive : {}),
          }}
        >
          {t('duels.history')}
        </button>
      </div>

      {error && (
        <div style={styles.errorBanner}>{error}</div>
      )}

      {activeTab === 'create' ? (
        <section style={styles.section}>
          {createdDuel ? (
            <div style={{ ...styles.successCard, animation: 'scale-pop 0.5s cubic-bezier(0.16, 1, 0.3, 1) both' }}>
              <p style={styles.successLabel}>{t('duels.duelCreated')}</p>
              <h3 style={styles.successTitle}>
                {t('duels.vs')} {createdDuel.opponent || t('duels.waiting')}
              </h3>
              <div style={styles.successMeta}>
                <span>{createdDuel.language_name}</span>
                <span style={styles.dotSep}>·</span>
                <span>{createdDuel.cefr_level}</span>
                <span style={styles.dotSep}>·</span>
                <span style={{ textTransform: 'capitalize' }}>{createdDuel.mode}</span>
              </div>
              <div style={styles.successStatus}>
                {t('duels.status')} <span style={getStatusStyle(createdDuel.status)}>{createdDuel.status}</span>
              </div>
              <Link href={`/duels/${createdDuel.id}`} style={styles.goButton}>
                {t('duels.goToDuel')}
              </Link>
              <button
                onClick={() => setCreatedDuel(null)}
                style={styles.backButton}
              >
                {t('duels.createAnother')}
              </button>
            </div>
          ) : (
            <div style={styles.createCard}>
              <label style={styles.label}>{t('duels.language')}</label>
              <select
                value={selectedLang}
                onChange={(e) => { setSelectedLang(e.target.value); setSelectedLevel(''); }}
                style={styles.select}
              >
                <option value="">{t('duels.selectLanguage')}</option>
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>

              <label style={styles.label}>{t('duels.cefrLevel')}</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                style={styles.select}
                disabled={!selectedLang}
              >
                <option value="">{t('duels.selectLevel')}</option>
                {levels.map((l) => (
                  <option key={l.id} value={l.level}>{l.title || l.level}</option>
                ))}
              </select>

              <label style={styles.label}>{t('duels.mode')}</label>
              <div style={styles.modeRow}>
                <button
                  onClick={() => setMode('casual')}
                  style={{
                    ...styles.modeBtn,
                    ...(mode === 'casual' ? styles.modeBtnActive : {}),
                  }}
                >
                  {t('duels.casual')}
                </button>
                <button
                  onClick={() => setMode('rated')}
                  style={{
                    ...styles.modeBtn,
                    ...(mode === 'rated' ? styles.modeBtnActive : {}),
                  }}
                >
                  {t('duels.rated')}
                </button>
              </div>

              <div style={styles.actionRow}>
                <button
                  onClick={() => createDuel('create')}
                  disabled={creating || !selectedLang || !selectedLevel}
                  style={{
                    ...styles.primaryBtn,
                    ...((creating || !selectedLang || !selectedLevel) ? styles.btnDisabled : {}),
                    animation: (!creating && selectedLang && selectedLevel) ? 'battle-pulse 2s ease-in-out infinite' : undefined,
                  }}
                >
                  {creating ? t('duels.creating') : t('duels.findOpponent')}
                </button>
                <button
                  onClick={() => createDuel('ai')}
                  disabled={creating || !selectedLang || !selectedLevel}
                  style={{
                    ...styles.secondaryBtn,
                    ...((creating || !selectedLang || !selectedLevel) ? styles.btnDisabled : {}),
                  }}
                >
                  {creating ? t('duels.creating') : t('duels.duelWithAI')}
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section style={styles.section}>
          {history.length === 0 ? (
            <p style={styles.emptyText}>{t('duels.noDuels')}</p>
          ) : (
            <div style={styles.historyGrid}>
              {history.map((d, i) => (
                <Link key={d.id} href={`/duels/${d.id}`} style={styles.duelCardLink}>
                  <div
                    style={{
                      ...styles.duelCard,
                      animationDelay: `${i * 0.06}s`,
                      animation: `fadeUp 0.4s ease ${i * 0.06}s both`,
                      borderLeft: d.result === 'win'
                        ? '3px solid oklch(0.7 0.15 145)'
                        : d.result === 'loss'
                        ? '3px solid oklch(0.65 0.15 25)'
                        : undefined,
                    }}
                  >
                    <div style={styles.duelCardHeader}>
                      <span style={styles.opponentName}>{d.opponent || t('duels.unknown')}</span>
                      <span style={getStatusStyle(d.status)}>{d.status}</span>
                    </div>
                    <div style={styles.duelCardMeta}>
                      <span>{d.language_name}</span>
                      <span style={styles.dotSep}>·</span>
                      <span>{d.cefr_level}</span>
                      <span style={styles.dotSep}>·</span>
                      <span style={{ textTransform: 'capitalize' }}>{d.mode}</span>
                    </div>
                    <div style={styles.duelCardFooter}>
                      <span style={styles.duelScore}>
                        {d.my_score} – {d.opponent_score}
                      </span>
                      <span
                        style={{
                          ...styles.resultBadge,
                          color:
                            d.result === 'win' ? 'oklch(0.8 0.12 145)' :
                            d.result === 'loss' ? 'oklch(0.75 0.1 25)' :
                            'oklch(0.6 0.01 265)',
                          backgroundColor:
                            d.result === 'win' ? 'oklch(0.25 0.06 145 / 0.2)' :
                            d.result === 'loss' ? 'oklch(0.25 0.05 25 / 0.2)' :
                            'oklch(0.15 0.01 265)',
                        }}
                      >
                        {d.result === 'win' ? t('duels.won') : d.result === 'loss' ? t('duels.lost') : d.result}
                      </span>
                    </div>
                    <span style={styles.duelDate}>
                      {new Date(d.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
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
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: { marginBottom: '2rem' },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '2rem',
    fontWeight: 700,
    color: gold,
    marginBottom: '0.25rem',
  },
  subtitle: { fontSize: '1.05rem', color: muted },
  tabs: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
  },
  tab: {
    padding: '0.6rem 1.5rem',
    backgroundColor: 'transparent',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: border,
    borderRadius: '6px',
    color: muted,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  tabActive: {
    borderColor: gold,
    color: gold,
    backgroundColor: 'oklch(0.72 0.12 65 / 0.08)',
  },
  section: {},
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
    borderWidth: '3px',
    borderStyle: 'solid',
    borderColor: border,
    borderTopColor: gold,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1.125rem',
    color: muted,
  },
  errorBanner: {
    padding: '0.75rem 1rem',
    backgroundColor: 'oklch(0.25 0.05 25 / 0.15)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'oklch(0.6 0.15 25 / 0.3)',
    borderRadius: '6px',
    color: 'oklch(0.75 0.1 25)',
    marginBottom: '1.5rem',
    fontFamily: "'Cormorant Garamond', serif",
  },
  createCard: {
    backgroundColor: card,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: border,
    borderRadius: '10px',
    padding: '2rem',
    maxWidth: '480px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '0.85rem',
    fontWeight: 600,
    color: gold,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.12em',
    marginTop: '0.75rem',
    marginBottom: '0.25rem',
  },
  select: {
    padding: '0.65rem 0.75rem',
    backgroundColor: bg,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: border,
    borderRadius: '6px',
    color: text,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    outline: 'none',
  },
  modeRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  modeBtn: {
    flex: 1,
    padding: '0.6rem',
    backgroundColor: 'transparent',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: border,
    borderRadius: '6px',
    color: muted,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  modeBtnActive: {
    borderColor: gold,
    color: gold,
    backgroundColor: 'oklch(0.72 0.12 65 / 0.08)',
  },
  actionRow: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '1rem',
  },
  primaryBtn: {
    flex: 1,
    padding: '0.75rem 1.25rem',
    backgroundColor: gold,
    color: bg,
    border: 'none',
    borderRadius: '6px',
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.95rem',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.06em',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  secondaryBtn: {
    flex: 1,
    padding: '0.75rem 1.25rem',
    backgroundColor: 'transparent',
    color: gold,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: gold,
    borderRadius: '6px',
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.95rem',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.06em',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  btnDisabled: { opacity: 0.4, cursor: 'not-allowed' },
  successCard: {
    backgroundColor: card,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: border,
    borderRadius: '10px',
    padding: '2rem',
    maxWidth: '480px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  successLabel: {
    fontSize: '0.8rem',
    color: gold,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.12em',
  },
  successTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.5rem',
    color: text,
  },
  successMeta: {
    fontSize: '1rem',
    color: muted,
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  dotSep: { color: 'oklch(0.3 0.01 265)' },
  successStatus: {
    fontSize: '0.9rem',
    color: muted,
    marginTop: '0.5rem',
  },
  goButton: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: gold,
    color: bg,
    border: 'none',
    borderRadius: '6px',
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.95rem',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.06em',
    textAlign: 'center' as const,
    textDecoration: 'none',
    cursor: 'pointer',
  },
  backButton: {
    marginTop: '0.5rem',
    padding: '0.5rem',
    backgroundColor: 'transparent',
    border: 'none',
    color: muted,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '0.9rem',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  emptyText: {
    color: muted,
    fontSize: '1.1rem',
    textAlign: 'center' as const,
    padding: '3rem 0',
  },
  historyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1rem',
  },
  duelCardLink: {
    textDecoration: 'none',
    color: 'inherit',
  },
  duelCard: {
    backgroundColor: card,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: border,
    borderRadius: '10px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    animation: 'fadeUp 0.4s ease both',
  },
  duelCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  opponentName: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.1rem',
    fontWeight: 700,
    color: text,
  },
  duelCardMeta: {
    fontSize: '0.85rem',
    color: muted,
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  },
  duelCardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '0.25rem',
  },
  duelScore: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.15rem',
    fontWeight: 700,
    color: text,
  },
  resultBadge: {
    padding: '0.2rem 0.6rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  duelDate: {
    fontSize: '0.8rem',
    color: 'oklch(0.35 0.01 265)',
    marginTop: '0.25rem',
  },
};

function getStatusStyle(status: string): React.CSSProperties {
  const colors: Record<string, { bg: string; fg: string }> = {
    waiting: { bg: 'oklch(0.72 0.12 65 / 0.12)', fg: 'oklch(0.72 0.12 65)' },
    in_progress: { bg: 'oklch(0.75 0.12 85 / 0.12)', fg: 'oklch(0.82 0.1 85)' },
    finished: { bg: 'oklch(0.15 0.01 265)', fg: 'oklch(0.5 0.01 265)' },
  };
  const c = colors[status] ?? colors.finished;
  return {
    padding: '0.2rem 0.6rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    backgroundColor: c.bg,
    color: c.fg,
  };
}

// Inject keyframes via a small style tag
if (typeof document !== 'undefined') {
  const id = 'duels-keyframes';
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
