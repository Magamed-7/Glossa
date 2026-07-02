'use client'

import { api } from '@/lib/api'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/lib/locale-context'

interface GrammarExample {
  id: string
  sentence: string
  translation: string
  note: string
}

interface GrammarQuestion {
  id: string
  question_text: string
  question_type: string
  options: { id: string; text: string }[]
  correct_answer: string
  explanation: string
}

interface GrammarLesson {
  id: string
  title: string
  description: string
  cefr_level: string
  language: string
  language_name: string
  topic: string
  examples: GrammarExample[]
  questions: GrammarQuestion[]
  completion_status: 'in_progress' | 'completed' | 'none'
  progress_percentage: number
}

interface QuizAnswers {
  [questionId: string]: string
}

interface TestResult {
  score: number
  total: number
  correct_count: number
  results: {
    question_id: string
    is_correct: boolean
    correct_answer: string
    explanation: string
  }[]
}

export default function GrammarLessonDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { t } = useLocale()

  const [lesson, setLesson] = useState<GrammarLesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Quiz state
  const [quizActive, setQuizActive] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)

  useEffect(() => {
    async function fetchLesson() {
      const token = typeof window !== 'undefined' ? localStorage.getItem('glossa_access') : null

      try {
        const res = await api.get(`/api/grammar/lessons/${id}/`)

        if (res.status === 401) {
          setError(t('grammar.pleaseLogIn'))
          setLoading(false)
          return
        }

        if (res.status === 404) {
          setError(t('grammar.lessonNotFound'))
          setLoading(false)
          return
        }

        if (!res.ok) throw new Error('Failed to fetch lesson')

        const data = res.data
        setLesson(data)
      } catch {
        setError(t('grammar.loadError'))
      } finally {
        setLoading(false)
      }
    }
    fetchLesson()
  }, [id])

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'A1': 'oklch(0.72 0.12 65)',
      'A2': 'oklch(0.75 0.11 65)',
      'B1': 'oklch(0.80 0.10 72)',
      'B2': 'oklch(0.82 0.09 72)',
      'C1': 'oklch(0.88 0.06 80)',
      'C2': 'oklch(0.72 0.12 65)',
    }
    return colors[level] || 'oklch(0.72 0.12 65)'
  }

  const startQuiz = () => {
    setQuizActive(true)
    setCurrentQuestionIndex(0)
    setAnswers({})
    setSelectedOption(null)
    setTestResult(null)
  }

  const handleOptionSelect = (optionId: string) => {
    setSelectedOption(optionId)
  }

  const handleNext = () => {
    if (!lesson || !selectedOption) return

    const currentQuestion = lesson.questions[currentQuestionIndex]
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: selectedOption }))
    setSelectedOption(null)

    if (currentQuestionIndex < lesson.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
      const prevQuestion = lesson!.questions[currentQuestionIndex - 1]
      setSelectedOption(answers[prevQuestion.id] || null)
    }
  }

  const handleSubmitQuiz = async () => {
    if (!lesson || !selectedOption) return

    const finalAnswers = {
      ...answers,
      [lesson.questions[currentQuestionIndex].id]: selectedOption,
    }

    setSubmitting(true)
    try {
      const res = await api.post(`/api/grammar/lessons/${id}/submit/`, { answers: finalAnswers })

      if (!res.ok) throw new Error(t('grammar.failedSubmitTest'))

      const data = res.data
      setTestResult(data)
    } catch {
      setError(t('grammar.submitError'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: 'oklch(0.07 0.008 265)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: '40px', height: '40px', border: '2px solid oklch(1 0 0 / 0.08)',
          borderTop: '2px solid oklch(0.72 0.12 65)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (error && !lesson) {
    return (
      <div style={{
        minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          padding: '32px', background: 'oklch(0.09 0.008 265)',
          border: '1px solid oklch(1 0 0 / 0.08)', borderRadius: '6px',
          textAlign: 'center', maxWidth: '500px',
        }}>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '17px',
            color: 'oklch(0.78 0.14 22)', marginBottom: '20px',
          }}>
            {error}
          </p>
          <Link href="/grammar" style={{
            display: 'inline-block', padding: '12px 24px',
            fontFamily: 'var(--font-playfair)', fontSize: '14px',
            letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
            color: 'oklch(0.95 0.012 82)', background: 'transparent',
            border: '1px solid oklch(0.72 0.12 65 / 0.40)', borderRadius: '4px',
            textDecoration: 'none',
          }}>
            {t('grammar.backToLessons')}
          </Link>
        </div>
      </div>
    )
  }

  if (!lesson) return null

  // Quiz Results View
  if (testResult) {
    const percentage = Math.round((testResult.correct_count / testResult.total) * 100)

    return (
      <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <Link href={`/grammar/${id}`} style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.10em',
            textTransform: 'uppercase', color: 'oklch(0.50 0.012 82)', textDecoration: 'none',
            marginBottom: '32px', transition: 'color 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.80 0.10 72)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.50 0.012 82)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
            </svg>
            {t('grammar.backToLesson')}
          </Link>

          {/* Score Card */}
          <div style={{
            background: 'oklch(0.09 0.008 265)', border: '1px solid oklch(1 0 0 / 0.08)',
            borderRadius: '6px', padding: '48px', textAlign: 'center', marginBottom: '40px',
          }}>
            <div style={{
              width: '120px', height: '120px', borderRadius: '50%',
              border: `3px solid ${percentage >= 70 ? 'oklch(0.72 0.55 145)' : 'oklch(0.72 0.12 65)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <span style={{
                fontFamily: 'var(--font-playfair)', fontSize: '36px', fontWeight: 800,
                color: percentage >= 70 ? 'oklch(0.72 0.55 145)' : 'oklch(0.72 0.12 65)',
              }}>
                {percentage}%
              </span>
            </div>
            <h2 style={{
              fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: 700,
              color: 'oklch(0.95 0.012 82)', marginBottom: '8px',
            }}>
              {percentage >= 90 ? t('grammar.excellent') : percentage >= 70 ? t('grammar.wellDone') : percentage >= 50 ? t('grammar.goodEffort') : t('grammar.keepPracticing')}
            </h2>
            <p style={{
              fontFamily: 'var(--font-cormorant)', fontSize: '18px',
              color: 'oklch(0.50 0.012 82)', marginBottom: '24px',
            }}>
              {t('grammar.youGot')} {testResult.correct_count} {t('grammar.outOf')} {testResult.total} {t('grammar.questionsCorrect')}
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => { setTestResult(null); startQuiz() }} style={{
                padding: '14px 28px', fontFamily: 'var(--font-playfair)', fontSize: '14px',
                letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
                color: 'oklch(0.06 0.008 265)', background: 'oklch(0.72 0.12 65)',
                border: 'none', borderRadius: '4px', cursor: 'pointer',
                transition: 'background 0.2s',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'oklch(0.80 0.10 65)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'oklch(0.72 0.12 65)' }}
              >
                {t('grammar.retakeTest')}
              </button>
              <Link href="/grammar" style={{
                padding: '14px 28px', fontFamily: 'var(--font-playfair)', fontSize: '14px',
                letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
                color: 'oklch(0.95 0.012 82)', background: 'transparent',
                border: '1px solid oklch(0.72 0.12 65 / 0.40)', borderRadius: '4px',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
              }}>
                {t('grammar.allLessons')}
              </Link>
            </div>
          </div>

          {/* Detailed Results */}
          <h3 style={{
            fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700,
            color: 'oklch(0.95 0.012 82)', marginBottom: '24px',
          }}>
            {t('grammar.reviewAnswers')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {testResult.results.map((result, idx) => {
              const question = lesson.questions.find(q => q.id === result.question_id)
              return (
                <div key={result.question_id} style={{
                  background: 'oklch(0.09 0.008 265)',
                  border: result.is_correct
                    ? '1px solid oklch(0.72 0.55 145 / 0.30)'
                    : '1px solid oklch(0.65 0.20 22 / 0.30)',
                  borderRadius: '6px', padding: '24px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'start', gap: '12px', marginBottom: '12px' }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                      background: result.is_correct ? 'oklch(0.72 0.55 145 / 0.15)' : 'oklch(0.65 0.20 22 / 0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginTop: '2px',
                    }}>
                      {result.is_correct ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="oklch(0.72 0.55 145)" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="oklch(0.65 0.20 22)" strokeWidth="3">
                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '13px', letterSpacing: '0.20em',
                        textTransform: 'uppercase', color: 'oklch(0.50 0.012 82)', marginBottom: '6px',
                        margin: '0 0 6px 0',
                      }}>
                        {t('grammar.question')} {idx + 1}
                      </p>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '16px', lineHeight: 1.6,
                        color: 'oklch(0.95 0.012 82)', margin: 0,
                      }}>
                        {question?.question_text}
                      </p>
                    </div>
                  </div>
                  {!result.is_correct && (
                    <div style={{
                      marginLeft: '40px', padding: '12px 16px',
                      background: 'oklch(1 0 0 / 0.04)', borderRadius: '4px',
                      marginBottom: '8px',
                    }}>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '14px',
                        color: 'oklch(0.50 0.012 82)', margin: '0 0 4px 0',
                      }}>
                        {t('grammar.correctAnswer')} <span style={{ color: 'oklch(0.72 0.55 145)', fontWeight: 600 }}>{result.correct_answer}</span>
                      </p>
                    </div>
                  )}
                  {result.explanation && (
                    <div style={{ marginLeft: '40px', marginTop: '8px' }}>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '13px', letterSpacing: '0.20em',
                        textTransform: 'uppercase', fontStyle: 'italic',
                        color: 'oklch(0.50 0.012 82)', margin: '0 0 4px 0',
                      }}>
                        {t('grammar.explanation')}
                      </p>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '14px', lineHeight: 1.6,
                        color: 'oklch(0.55 0.010 82)', margin: 0,
                      }}>
                        {result.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // Active Quiz View
  if (quizActive && lesson.questions.length > 0) {
    const currentQuestion = lesson.questions[currentQuestionIndex]
    const totalQuestions = lesson.questions.length
    const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100
    const isLastQuestion = currentQuestionIndex === totalQuestions - 1

    return (
      <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          {/* Quiz Header */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: '32px', flexWrap: 'wrap', gap: '16px',
          }}>
            <button onClick={() => setQuizActive(false)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.10em',
              textTransform: 'uppercase', color: 'oklch(0.50 0.012 82)', padding: 0,
              transition: 'color 0.2s',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.80 0.10 72)' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.50 0.012 82)' }}
            >
              {t('grammar.exitQuiz')}
            </button>
            <span style={{
              fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.20em',
              textTransform: 'uppercase', color: 'oklch(0.50 0.012 82)',
            }}>
              {currentQuestionIndex + 1} / {totalQuestions}
            </span>
          </div>

          {/* Progress Bar */}
          <div style={{
            width: '100%', height: '3px', background: 'oklch(1 0 0 / 0.08)',
            borderRadius: '2px', marginBottom: '40px', overflow: 'hidden',
          }}>
            <div style={{
              width: `${progress}%`, height: '100%', background: 'oklch(0.72 0.12 65)',
              borderRadius: '2px', transition: 'width 0.4s ease',
            }} />
          </div>

          {/* Question Card */}
          <div style={{
            background: 'oklch(0.09 0.008 265)', border: '1px solid oklch(1 0 0 / 0.08)',
            borderRadius: '6px', padding: '40px', marginBottom: '32px',
          }}>
            <div style={{
              display: 'inline-block', padding: '5px 12px',
              background: 'oklch(0.72 0.12 65 / 0.12)', borderRadius: '3px',
              fontFamily: 'var(--font-cormorant)', fontSize: '12px', fontWeight: 600,
              letterSpacing: '0.28em', textTransform: 'uppercase', fontStyle: 'italic',
              color: 'oklch(0.72 0.12 65)', marginBottom: '20px',
            }}>
              {currentQuestion.question_type}
            </div>

            <h2 style={{
              fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700,
              lineHeight: 1.4, color: 'oklch(0.95 0.012 82)', marginBottom: '32px',
            }}>
              {currentQuestion.question_text}
            </h2>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {currentQuestion.options.map((option) => {
                const isSelected = selectedOption === option.id
                return (
                  <button
                    key={option.id}
                    onClick={() => handleOptionSelect(option.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '16px',
                      padding: '16px 20px', background: isSelected
                        ? 'oklch(0.72 0.12 65 / 0.12)' : 'oklch(0.07 0.008 265)',
                      border: isSelected
                        ? '1px solid oklch(0.72 0.12 65 / 0.50)'
                        : '1px solid oklch(1 0 0 / 0.08)',
                      borderRadius: '4px', cursor: 'pointer', textAlign: 'left',
                      transition: 'border-color 0.2s, background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.30)'
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.08)'
                    }}
                  >
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                      border: isSelected
                        ? '2px solid oklch(0.72 0.12 65)'
                        : '2px solid oklch(1 0 0 / 0.20)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'border-color 0.2s',
                    }}>
                      {isSelected && (
                        <div style={{
                          width: '10px', height: '10px', borderRadius: '50%',
                          background: 'oklch(0.72 0.12 65)',
                        }} />
                      )}
                    </div>
                    <span style={{
                      fontFamily: 'var(--font-cormorant)', fontSize: '16px',
                      color: isSelected ? 'oklch(0.95 0.012 82)' : 'oklch(0.70 0.012 82)',
                      transition: 'color 0.2s',
                    }}>
                      {option.text}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
            <button onClick={handlePrev} disabled={currentQuestionIndex === 0} style={{
              padding: '14px 28px', fontFamily: 'var(--font-playfair)', fontSize: '14px',
              letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
              color: 'oklch(0.95 0.012 82)', background: 'transparent',
              border: '1px solid oklch(1 0 0 / 0.15)', borderRadius: '4px',
              cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer',
              opacity: currentQuestionIndex === 0 ? 0.4 : 1,
              transition: 'border-color 0.2s',
            }}
              onMouseEnter={(e) => {
                if (currentQuestionIndex > 0) e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.50)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.15)'
              }}
            >
              {t('grammar.previous')}
            </button>

            {isLastQuestion ? (
              <button onClick={handleSubmitQuiz} disabled={!selectedOption || submitting} style={{
                padding: '14px 28px', fontFamily: 'var(--font-playfair)', fontSize: '14px',
                letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
                color: 'oklch(0.06 0.008 265)', background: 'oklch(0.72 0.12 65)',
                border: 'none', borderRadius: '4px', cursor: !selectedOption || submitting ? 'not-allowed' : 'pointer',
                opacity: !selectedOption || submitting ? 0.5 : 1,
                transition: 'background 0.2s, opacity 0.2s',
              }}
                onMouseEnter={(e) => {
                  if (selectedOption && !submitting) e.currentTarget.style.background = 'oklch(0.80 0.10 65)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'oklch(0.72 0.12 65)'
                }}
              >
                {submitting ? t('grammar.submitting') : t('grammar.submitTest')}
              </button>
            ) : (
              <button onClick={handleNext} disabled={!selectedOption} style={{
                padding: '14px 28px', fontFamily: 'var(--font-playfair)', fontSize: '14px',
                letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
                color: 'oklch(0.06 0.008 265)', background: 'oklch(0.72 0.12 65)',
                border: 'none', borderRadius: '4px', cursor: !selectedOption ? 'not-allowed' : 'pointer',
                opacity: !selectedOption ? 0.5 : 1,
                transition: 'background 0.2s, opacity 0.2s',
              }}
                onMouseEnter={(e) => {
                  if (selectedOption) e.currentTarget.style.background = 'oklch(0.80 0.10 65)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'oklch(0.72 0.12 65)'
                }}
              >
                {t('grammar.next')}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Lesson Detail View
  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: 'clamp(24px, 6vw, 80px)' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Back Link */}
        <Link href="/grammar" style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          fontFamily: 'var(--font-cormorant)', fontSize: '14px', letterSpacing: '0.10em',
          textTransform: 'uppercase', color: 'oklch(0.50 0.012 82)', textDecoration: 'none',
          marginBottom: '32px', transition: 'color 0.2s',
        }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.80 0.10 72)' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.50 0.012 82)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
          {t('grammar.backToLessons')}
        </Link>

        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{
              padding: '6px 14px', background: `${getLevelColor(lesson.cefr_level)} / 0.12`,
              borderRadius: '3px', fontFamily: 'var(--font-cormorant)', fontSize: '12px',
              fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase',
              fontStyle: 'italic', color: getLevelColor(lesson.cefr_level),
            }}>
              {lesson.cefr_level}
            </div>
            <div style={{
              padding: '6px 14px', background: 'oklch(1 0 0 / 0.08)',
              borderRadius: '3px', fontFamily: 'var(--font-cormorant)', fontSize: '12px',
              fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase',
              fontStyle: 'italic', color: 'oklch(0.50 0.012 82)',
            }}>
              {lesson.language_name}
            </div>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-playfair)', fontSize: 'clamp(32px, 4.5vw, 52px)',
            fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.01em',
            color: 'oklch(0.95 0.012 82)', marginBottom: '12px',
          }}>
            {lesson.title}
          </h1>

          {lesson.topic && (
            <p style={{
              fontFamily: 'var(--font-cormorant)', fontSize: '16px', fontStyle: 'italic',
              color: 'oklch(0.50 0.012 82)', marginBottom: '16px',
            }}>
              {t('grammar.topic')} {lesson.topic}
            </p>
          )}

          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '18px', lineHeight: 1.7,
            color: 'oklch(0.55 0.010 82)', maxWidth: '700px',
          }}>
            {lesson.description}
          </p>

          <div style={{
            width: '32px', height: '1px', background: 'oklch(0.72 0.12 65)', marginTop: '24px',
          }} />
        </div>

        {/* Examples Section */}
        {lesson.examples && lesson.examples.length > 0 && (
          <div style={{ marginBottom: '48px' }}>
            <h2 style={{
              fontFamily: 'var(--font-playfair)', fontSize: '24px', fontWeight: 700,
              color: 'oklch(0.95 0.012 82)', marginBottom: '24px',
            }}>
              {t('grammar.examples')}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {lesson.examples.map((example, idx) => (
                <div key={example.id} style={{
                  background: 'oklch(0.09 0.008 265)', border: '1px solid oklch(1 0 0 / 0.08)',
                  borderRadius: '6px', padding: '24px',
                  transition: 'border-color 0.2s',
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'oklch(0.72 0.12 65 / 0.30)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'oklch(1 0 0 / 0.08)' }}
                >
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'start' }}>
                    <span style={{
                      fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700,
                      color: 'oklch(0.72 0.12 65)', flexShrink: 0, lineHeight: 1.4,
                    }}>
                      {idx + 1}.
                    </span>
                    <div style={{ flex: 1 }}>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '17px', lineHeight: 1.6,
                        color: 'oklch(0.95 0.012 82)', marginBottom: '8px', margin: '0 0 8px 0',
                      }}>
                        {example.sentence}
                      </p>
                      <p style={{
                        fontFamily: 'var(--font-cormorant)', fontSize: '15px', lineHeight: 1.5,
                        color: 'oklch(0.50 0.012 82)', fontStyle: 'italic',
                        margin: '0 0 8px 0',
                      }}>
                        {example.translation}
                      </p>
                      {example.note && (
                        <p style={{
                          fontFamily: 'var(--font-cormorant)', fontSize: '14px', lineHeight: 1.5,
                          color: 'oklch(0.72 0.12 65)', margin: 0,
                          padding: '8px 12px', background: 'oklch(0.72 0.12 65 / 0.06)',
                          borderRadius: '4px',
                        }}>
                          {example.note}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Start Test Button */}
        <div style={{
          textAlign: 'center', padding: '48px 32px',
          background: 'oklch(0.09 0.008 265)', border: '1px solid oklch(1 0 0 / 0.08)',
          borderRadius: '6px',
        }}>
          <h3 style={{
            fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700,
            color: 'oklch(0.95 0.012 82)', marginBottom: '8px',
          }}>
            {t('grammar.readyToTest')}
          </h3>
          <p style={{
            fontFamily: 'var(--font-cormorant)', fontSize: '16px',
            color: 'oklch(0.50 0.012 82)', marginBottom: '24px',
          }}>
            {lesson.questions.length} {t('grammar.questionsToAnswer')}
          </p>
          <button onClick={startQuiz} style={{
            padding: '16px 40px', fontFamily: 'var(--font-playfair)', fontSize: '15px',
            letterSpacing: '0.18em', fontWeight: 700, textTransform: 'uppercase',
            color: 'oklch(0.06 0.008 265)', background: 'oklch(0.72 0.12 65)',
            border: 'none', borderRadius: '4px', cursor: 'pointer',
            transition: 'background 0.2s, transform 0.2s',
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'oklch(0.80 0.10 65)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'oklch(0.72 0.12 65)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            {t('grammar.startTest')}
          </button>
        </div>

        {error && (
          <div style={{
            marginTop: '24px', padding: '16px 20px',
            background: 'oklch(0.65 0.20 22 / 0.08)', border: '1px solid oklch(0.65 0.20 22 / 0.40)',
            borderRadius: '6px', color: 'oklch(0.78 0.14 22)',
            fontFamily: 'var(--font-cormorant)', fontSize: '15px', textAlign: 'center',
          }}>
            {error}
          </div>
        )}
      </div>
    </div>
  )
}
