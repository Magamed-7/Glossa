'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/lib/locale-context';

// ── Animated counter hook ──────────────────────────────────────────────
function useAnimatedCounter(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (target === 0) { setValue(0); return; }
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return value;
}

// ── Types ──────────────────────────────────────────────────────────────

interface User {
  id: number;
  username: string;
  email: string;
  streak_days: number;
  total_xp: number;
  level: number;
}

interface Language {
  id: number;
  name: string;
  flag: string;
  progress: number;
  is_active: boolean;
}

interface GrammarLesson {
  id: number;
  title: string;
  level: string;
  completed: boolean;
}

interface DeckWord {
  id: number;
  word: string;
  translation: string;
  language: string;
  difficulty: string;
}

interface Story {
  id: number;
  title: string;
  language: string;
  level: string;
  read: boolean;
}

interface DuelHistory {
  id: number;
  opponent: string;
  result: string;
  score: number;
  language: string;
  date: string;
}

const API_BASE = '';

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useLocale();

  // Check onboarding status
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const onboardingComplete = localStorage.getItem('glossa_onboarding_complete')
      if (!onboardingComplete) {
        router.replace('/onboarding')
      }
    }
  }, [router]);
  const [user, setUser] = useState<User | null>(null);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [grammarLessons, setGrammarLessons] = useState<GrammarLesson[]>([]);
  const [deckWords, setDeckWords] = useState<DeckWord[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [duels, setDuels] = useState<DuelHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = useCallback(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('glossa_access') : null;
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, []);

  const fetchWithAuth = useCallback(async (url: string) => {
    const response = await fetch(`${API_BASE}${url}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }
    return response.json();
  }, [getAuthHeaders]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError(null);

      try {
        const userData = await fetchWithAuth('/api/users/me/');
        setUser(userData);

        const results = await Promise.allSettled([
          fetchWithAuth('/api/users/me/languages/'),
          fetchWithAuth('/api/grammar/lessons/'),
          fetchWithAuth('/api/learning/deck/'),
          fetchWithAuth('/api/stories/'),
          fetchWithAuth('/api/duels/history/'),
        ]);

        if (results[0].status === 'fulfilled') {
          const langData = results[0].value;
          setLanguages(Array.isArray(langData) ? langData : langData.results || []);
        }
        if (results[1].status === 'fulfilled') {
          const grammarData = results[1].value;
          setGrammarLessons(Array.isArray(grammarData) ? grammarData : grammarData.results || []);
        }
        if (results[2].status === 'fulfilled') {
          const deckData = results[2].value;
          setDeckWords(Array.isArray(deckData) ? deckData : deckData.results || []);
        }
        if (results[3].status === 'fulfilled') {
          const storyData = results[3].value;
          setStories(Array.isArray(storyData) ? storyData : storyData.results || []);
        }
        if (results[4].status === 'fulfilled') {
          const duelData = results[4].value;
          setDuels(Array.isArray(duelData) ? duelData : duelData.results || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [fetchWithAuth]);

  const activeLanguages = languages.filter((l) => l.is_active);
  const completedLessons = grammarLessons.filter((l) => l.completed);
  const unreadStories = stories.filter((s) => !s.read);
  const recentDuels = duels.slice(0, 5);
  const wins = duels.filter((d) => d.result === 'win').length;

  const animatedXP = useAnimatedCounter(user?.total_xp ?? 0, 1400);
  const animatedLevel = useAnimatedCounter(user?.level ?? 1, 800);
  const animatedStreak = useAnimatedCounter(user?.streak_days ?? 0, 1000);
  const animatedLangCount = useAnimatedCounter(activeLanguages.length, 600);

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.loadingContainer}>
          <div style={styles.loadingShimmerGroup}>
            <div style={{ ...styles.loadingShimmer, animationDelay: '0s' }} />
            <div style={{ ...styles.loadingShimmer, animationDelay: '0.15s' }} />
            <div style={{ ...styles.loadingShimmer, animationDelay: '0.3s' }} />
          </div>
          <p style={styles.loadingText}>{t('dashboard.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorIcon}>⚠</div>
        <h2 style={styles.errorTitle}>{t('dashboard.error')}</h2>
        <p style={styles.errorMessage}>{error}</p>
        <button
          onClick={() => window.location.reload()}
          style={styles.retryButton}
        >
          {t('dashboard.retry')}
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.greetingSection}>
          <h1 style={styles.greeting}>
            {t('dashboard.welcome')} <span style={styles.username}>{user?.username || t('dashboard.learner')}</span>
          </h1>
          <p style={styles.subtitle}>{t('dashboard.subtitle')}</p>
        </div>
      </header>

      {/* Streak & Stats */}
      <section style={styles.streakSection}>
        <div style={styles.streakCard}>
          <div style={styles.streakFlame}>🔥</div>
          <div style={styles.streakInfo}>
            <span style={styles.streakNumber}>{animatedStreak}</span>
            <span style={styles.streakLabel}>{t('dashboard.dayStreak')}</span>
          </div>
          {animatedStreak > 0 && (
            <div style={styles.streakBadge}>
              <span style={styles.streakBadgeText}>{t('dashboard.keepGoing')}</span>
            </div>
          )}
        </div>
        <div style={styles.statsRow}>
          <div style={styles.statItem}>
            <span style={styles.statValue}>{animatedXP.toLocaleString()}</span>
            <span style={styles.statLabel}>{t('dashboard.totalXP')}</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statValue}>Lv. {animatedLevel}</span>
            <span style={styles.statLabel}>{t('dashboard.currentLevel')}</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statValue}>{animatedLangCount}</span>
            <span style={styles.statLabel}>{t('dashboard.languages')}</span>
          </div>
        </div>
      </section>

      {/* Roadmap Title */}
      <section style={styles.roadmapSection}>
        <h2 style={styles.sectionTitle}>{t('dashboard.roadmap')}</h2>
        <p style={styles.sectionSubtitle}>{t('dashboard.roadmapSub')}</p>

        {/* Cards Grid */}
        <div style={styles.cardsGrid}>
          {/* Languages Card */}
          <Link href="/languages" style={styles.cardLink}>
            <div
              style={{ ...styles.card, animation: 'card-enter 0.6s cubic-bezier(0.16, 1, 0.3, 1) both', animationDelay: '0.1s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65)';
                e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, backgroundColor: 'oklch(0.18 0.02 265)' }}>
                <span style={styles.cardEmoji}>🌍</span>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{t('dashboard.cardLanguages')}</h3>
                <div style={styles.cardFlags}>
                  {activeLanguages.slice(0, 3).map((lang) => (
                    <span key={lang.id} style={styles.flagEmoji}>
                      {lang.flag || '🏳'}
                    </span>
                  ))}
                </div>
                <p style={styles.cardStat}>
                  {activeLanguages.length} {activeLanguages.length === 1 ? t('dashboard.activeLangs') : t('dashboard.activeLangsPlural')}
                </p>
              </div>
              <div style={styles.cardArrow}>→</div>
            </div>
          </Link>

          {/* Grammar Lessons Card */}
          <Link href="/grammar" style={styles.cardLink}>
            <div
              style={{ ...styles.card, animation: 'card-enter 0.6s cubic-bezier(0.16, 1, 0.3, 1) both', animationDelay: '0.2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65)';
                e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, backgroundColor: 'oklch(0.18 0.02 265)' }}>
                <span style={styles.cardEmoji}>📖</span>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{t('dashboard.grammarLessons')}</h3>
                <p style={styles.cardStat}>
                  {completedLessons.length} / {grammarLessons.length} {t('dashboard.completed')}
                </p>
                <div style={styles.progressBar}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: grammarLessons.length
                        ? `${(completedLessons.length / grammarLessons.length) * 100}%`
                        : '0%',
                      animation: 'progress-fill 1.2s cubic-bezier(0.16, 1, 0.3, 1) both',
                      animationDelay: '0.5s',
                    }}
                  />
                </div>
              </div>
              <div style={styles.cardArrow}>→</div>
            </div>
          </Link>

          {/* Learning Deck Card */}
          <Link href="/learning" style={styles.cardLink}>
            <div
              style={{ ...styles.card, animation: 'card-enter 0.6s cubic-bezier(0.16, 1, 0.3, 1) both', animationDelay: '0.3s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65)';
                e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, backgroundColor: 'oklch(0.18 0.02 265)' }}>
                <span style={styles.cardEmoji}>🧠</span>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{t('dashboard.learningDeck')}</h3>
                <p style={styles.cardStat}>
                  {deckWords.length} {deckWords.length === 1 ? t('dashboard.wordsToReview') : t('dashboard.wordsToReviewPlural')}
                </p>
                {deckWords.length > 0 && (
                  <div style={styles.difficultyDots}>
                    <span style={{ ...styles.dot, backgroundColor: 'oklch(0.7 0.15 145)' }} />
                    <span style={{ ...styles.dot, backgroundColor: 'oklch(0.8 0.12 85)' }} />
                    <span style={{ ...styles.dot, backgroundColor: 'oklch(0.65 0.15 25)' }} />
                    <span style={styles.dotLabel}>{t('dashboard.diffLevels')}</span>
                  </div>
                )}
              </div>
              <div style={styles.cardArrow}>→</div>
            </div>
          </Link>

          {/* Stories Card */}
          <Link href="/stories" style={styles.cardLink}>
            <div
              style={{ ...styles.card, animation: 'card-enter 0.6s cubic-bezier(0.16, 1, 0.3, 1) both', animationDelay: '0.4s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65)';
                e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, backgroundColor: 'oklch(0.18 0.02 265)' }}>
                <span style={styles.cardEmoji}>📚</span>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{t('dashboard.stories')}</h3>
                <p style={styles.cardStat}>
                  {unreadStories.length} {t('dashboard.unread')} / {stories.length} {t('dashboard.total')}
                </p>
              </div>
              <div style={styles.cardArrow}>→</div>
            </div>
          </Link>

          {/* Duels Card */}
          <Link href="/duels" style={styles.cardLink}>
            <div
              style={{ ...styles.card, animation: 'card-enter 0.6s cubic-bezier(0.16, 1, 0.3, 1) both', animationDelay: '0.5s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65)';
                e.currentTarget.style.boxShadow = '0 12px 40px oklch(0.72 0.12 65 / 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, backgroundColor: 'oklch(0.18 0.02 265)' }}>
                <span style={styles.cardEmoji}>⚔️</span>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{t('dashboard.duels')}</h3>
                <p style={styles.cardStat}>
                  {wins} {wins === 1 ? t('dashboard.wins') : t('dashboard.winsPlural')} / {duels.length} {t('dashboard.total')}
                </p>
                {recentDuels.length > 0 && (
                  <div style={styles.recentDuel}>
                    <span style={styles.recentDuelText}>
                      {t('dashboard.recentDuel')} {recentDuels[0].opponent} — {recentDuels[0].result === 'win' ? `🏆 ${t('dashboard.won')}` : `❌ ${t('dashboard.lost')}`}
                    </span>
                  </div>
                )}
              </div>
              <div style={styles.cardArrow}>→</div>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Activity */}
      {recentDuels.length > 0 && (
        <section style={styles.recentSection}>
          <h2 style={styles.sectionTitle}>{t('dashboard.recentActivity')}</h2>
          <div style={styles.activityList}>
            {recentDuels.map((duel, i) => (
              <div
                key={duel.id}
                style={{
                  ...styles.activityItem,
                  animation: `slide-in-left 0.5s cubic-bezier(0.16, 1, 0.3, 1) both`,
                  animationDelay: `${0.1 + i * 0.08}s`,
                }}
              >
                <span style={styles.activityIcon}>
                  {duel.result === 'win' ? '🏆' : '⚔️'}
                </span>
                <div style={styles.activityInfo}>
                  <span style={styles.activityText}>
                    {t('dashboard.duelVs')} <strong>{duel.opponent}</strong> {t('dashboard.in')} {duel.language}
                  </span>
                  <span style={styles.activityMeta}>
                    {duel.score} {t('dashboard.points')} · {new Date(duel.date).toLocaleDateString()}
                  </span>
                </div>
                <span
                  style={{
                    ...styles.activityBadge,
                    backgroundColor:
                      duel.result === 'win' ? 'oklch(0.25 0.06 145)' : 'oklch(0.25 0.05 25)',
                    color:
                      duel.result === 'win' ? 'oklch(0.8 0.12 145)' : 'oklch(0.75 0.1 25)',
                  }}
                >
                  {duel.result === 'win' ? t('dashboard.won') : t('dashboard.lost')}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: 'oklch(0.07 0.008 265)',
    color: 'oklch(0.88 0.01 265)',
    fontFamily: "'Cormorant Garamond', serif",
    padding: '2rem 1.5rem',
    maxWidth: '1200px',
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
  loadingShimmerGroup: {
    display: 'flex',
    gap: '12px',
  },
  loadingShimmer: {
    width: '80px',
    height: '80px',
    borderRadius: '12px',
    background: 'linear-gradient(90deg, oklch(0.09 0.008 265) 25%, oklch(0.15 0.01 265) 50%, oklch(0.09 0.008 265) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s ease-in-out infinite',
  },
  loadingText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1.125rem',
    color: 'oklch(0.6 0.01 265)',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '1rem',
  },
  errorIcon: {
    fontSize: '2.5rem',
  },
  errorTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.5rem',
    color: 'oklch(0.85 0.02 65)',
  },
  errorMessage: {
    fontSize: '1rem',
    color: 'oklch(0.55 0.01 265)',
    textAlign: 'center',
    maxWidth: '400px',
  },
  retryButton: {
    marginTop: '1rem',
    padding: '0.75rem 2rem',
    backgroundColor: 'oklch(0.72 0.12 65)',
    color: 'oklch(0.07 0.008 265)',
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  header: {
    marginBottom: '2.5rem',
  },
  greetingSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  greeting: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '2rem',
    fontWeight: 700,
    color: 'oklch(0.92 0.01 265)',
    lineHeight: 1.2,
  },
  username: {
    color: 'oklch(0.72 0.12 65)',
  },
  subtitle: {
    fontSize: '1.05rem',
    color: 'oklch(0.55 0.01 265)',
  },
  streakSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    marginBottom: '3rem',
  },
  streakCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.25rem 1.5rem',
    backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '12px',
    border: '1px solid oklch(0.72 0.12 65 / 0.20)',
    animation: 'glow-pulse 3s ease-in-out infinite',
    position: 'relative',
    overflow: 'hidden',
  },
  streakFlame: {
    fontSize: '2.5rem',
    animation: 'flame-pulse 2s ease-in-out infinite',
  },
  streakInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  streakNumber: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '2rem',
    fontWeight: 700,
    color: 'oklch(0.72 0.12 65)',
    lineHeight: 1,
  },
  streakLabel: {
    fontSize: '0.875rem',
    color: 'oklch(0.55 0.01 265)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  },
  streakBadge: {
    marginLeft: 'auto',
    padding: '4px 12px',
    backgroundColor: 'oklch(0.72 0.12 65 / 0.12)',
    borderRadius: '20px',
    border: '1px solid oklch(0.72 0.12 65 / 0.25)',
  },
  streakBadgeText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '0.8rem',
    color: 'oklch(0.72 0.12 65)',
    fontWeight: 600,
    letterSpacing: '0.04em',
  },
  statsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2rem',
    padding: '1rem 1.5rem',
    backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '12px',
    border: '1px solid oklch(0.15 0.01 265)',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.25rem',
  },
  statValue: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'oklch(0.88 0.01 265)',
  },
  statLabel: {
    fontSize: '0.8rem',
    color: 'oklch(0.5 0.01 265)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  },
  statDivider: {
    width: '1px',
    height: '32px',
    backgroundColor: 'oklch(0.2 0.01 265)',
  },
  roadmapSection: {
    marginBottom: '3rem',
  },
  sectionTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'oklch(0.92 0.01 265)',
    marginBottom: '0.5rem',
  },
  sectionSubtitle: {
    fontSize: '0.95rem',
    color: 'oklch(0.5 0.01 265)',
    marginBottom: '2rem',
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.25rem',
  },
  cardLink: {
    textDecoration: 'none',
    color: 'inherit',
  },
  card: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.25rem 1.5rem',
    backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '12px',
    border: '2px solid transparent',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
  },
  cardIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '52px',
    height: '52px',
    borderRadius: '12px',
    flexShrink: 0,
  },
  cardEmoji: {
    fontSize: '1.5rem',
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'oklch(0.92 0.01 265)',
    marginBottom: '0.25rem',
  },
  cardStat: {
    fontSize: '0.9rem',
    color: 'oklch(0.6 0.01 265)',
  },
  cardFlags: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '0.25rem',
  },
  flagEmoji: {
    fontSize: '1.25rem',
  },
  cardArrow: {
    fontSize: '1.25rem',
    color: 'oklch(0.4 0.01 265)',
    flexShrink: 0,
  },
  progressBar: {
    width: '100%',
    height: '4px',
    backgroundColor: 'oklch(0.15 0.01 265)',
    borderRadius: '2px',
    marginTop: '0.5rem',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'oklch(0.72 0.12 65)',
    borderRadius: '2px',
    transition: 'width 0.5s ease',
  },
  difficultyDots: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    marginTop: '0.5rem',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  dotLabel: {
    fontSize: '0.75rem',
    color: 'oklch(0.45 0.01 265)',
    marginLeft: '0.25rem',
  },
  recentDuel: {
    marginTop: '0.375rem',
  },
  recentDuelText: {
    fontSize: '0.8rem',
    color: 'oklch(0.5 0.01 265)',
  },
  recentSection: {
    marginBottom: '2rem',
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  activityItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 1.25rem',
    backgroundColor: 'oklch(0.09 0.008 265)',
    borderRadius: '10px',
    border: '1px solid oklch(0.15 0.01 265)',
  },
  activityIcon: {
    fontSize: '1.25rem',
    flexShrink: 0,
  },
  activityInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
    minWidth: 0,
  },
  activityText: {
    fontSize: '0.95rem',
    color: 'oklch(0.8 0.01 265)',
  },
  activityMeta: {
    fontSize: '0.8rem',
    color: 'oklch(0.45 0.01 265)',
  },
  activityBadge: {
    padding: '0.3rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
    flexShrink: 0,
  },
};
