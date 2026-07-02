'use client'

import { isOnboardingComplete, markOnboardingComplete } from '@/lib/onboarding'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/locale-context'
import { api } from '@/lib/api'

const SAMPLE_STORY = {
  tg: {
    words: [
      { word: 'Салом', translation: 'Hello', context: 'Салом, ман Дилҳом ҳастам.' },
      { word: 'Хушҳол', translation: 'Happy', context: 'Ман хушҳолам, ки шуморо мебинам.' },
      { word: 'Мактаб', translation: 'School', context: 'Ман ҳар рӯз ба мактаб меравам.' },
      { word: 'Дӯст', translation: 'Friend', context: 'Дӯсти ман Алиҷон аст.' },
    ],
    story: `Салом! Ман Дилҳом ҳастам. Ман дар Душанбе зиндагӣ мекунам. Ман хушҳолам, ки шуморо мебинам.

Ман ҳар рӯз ба мактаб меравам. Дӯсти ман Алиҷон низ дар ҳамон мактаб таҳсил мекунад.

Мо якҷоя дарс мегӯзем ва якҷона бозӣ мекунем. Ман забони англисиро меомӯзам.`,
  },
  ru: {
    words: [
      { word: 'Привет', translation: 'Hello', context: 'Привет, меня зовут Али.' },
      { word: 'Радостный', translation: 'Happy', context: 'Я радостный сегодня.' },
      { word: 'Школа', translation: 'School', context: 'Я каждый день хожу в школу.' },
      { word: 'Друг', translation: 'Friend', context: 'Мой друг — это Али.' },
    ],
    story: `Привет! Меня зовут Али. Я живу в Душанбе. Я радостный сегодня.

Я каждый день хожу в школу. Мой друг Али учится в той же школе.

Мы вместе учимся и играем. Я изучаю английский язык.`,
  },
  en: {
    words: [
      { word: 'Hello', translation: 'Salom', context: 'Hello, my name is Ali.' },
      { word: 'Happy', translation: 'Xushhól', context: 'I am happy today.' },
      { word: 'School', translation: 'Maktáb', context: 'I go to school every day.' },
      { word: 'Friend', translation: 'Dúst', context: 'My friend is Alisher.' },
    ],
    story: `Hello! My name is Ali. I live in Dushanbe. I am happy today.

I go to school every day. My friend Alisher studies at the same school.

We study together and play together. I am learning English.`,
  },
}

const REVIEW_CARDS = [
  { front: 'Салом', back: 'Hello', example: 'Салом, ман Дилҳом ҳастам.' },
]

export default function FirstLessonPage() {
  const router = useRouter()
  const { locale, t } = useLocale()
  const [step, setStep] = useState<'read' | 'deck' | 'complete'>('read')
  const [selectedWord, setSelectedWord] = useState<{ word: string; translation: string } | null>(null)
  const [addedWords, setAddedWords] = useState<Set<string>>(new Set())
  const [deckRevealed, setDeckRevealed] = useState(false)
  const [deckRated, setDeckRated] = useState(false)

  const storyData = SAMPLE_STORY[locale as keyof typeof SAMPLE_STORY] || SAMPLE_STORY.en

  const handleWordTap = (word: string, translation: string) => {
    setSelectedWord(selectedWord?.word === word ? null : { word, translation })
  }

  const handleAddToDeck = async (word: string, translation: string) => {
    setAddedWords(new Set([...addedWords, word]))
    setSelectedWord(null)
    await api.post('/api/learning/deck/add/', {
      word,
      translation,
      language: locale,
      source: 'story',
    })
  }

  const handleRate = () => {
    setDeckRated(true)
  }

  const GOLD = 'oklch(0.72 0.12 65)'
  const BG = 'oklch(0.07 0.008 265)'
  const CARD = 'oklch(0.09 0.008 265)'
  const BORDER = 'oklch(0.18 0.01 265)'
  const TEXT = 'oklch(0.92 0.010 82)'
  const TEXT_DIM = 'oklch(0.55 0.012 82)'

  const renderStory = () => {
    const words = storyData.words.map((w) => w.word).sort((a, b) => b.length - a.length)
    const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
    const parts = storyData.story.split(pattern)

    return (
      <div style={{ lineHeight: 2, fontSize: '18px' }}>
        {parts.map((part, i) => {
          const match = storyData.words.find((w) => w.word.toLowerCase() === part.toLowerCase())
          if (match) {
            return (
              <span
                key={i}
                onClick={() => handleWordTap(match.word, match.translation)}
                style={{
                  color: selectedWord?.word === match.word ? BG : GOLD,
                  background: selectedWord?.word === match.word ? GOLD : `${GOLD}15`,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  borderBottom: `2px solid ${GOLD}60`,
                  transition: 'all 0.15s',
                }}
              >
                {part}
              </span>
            )
          }
          return <span key={i}>{part}</span>
        })}
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: BG, color: TEXT, fontFamily: 'var(--font-cormorant)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        {step === 'read' && (
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            {/* Left panel - Story */}
            <div style={{ flex: '1 1 60%', minWidth: '300px' }}>
              <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: '8px', padding: '32px' }}>
                {renderStory()}
              </div>
              {selectedWord && (
                <div style={{
                  marginTop: '16px',
                  background: `${GOLD}10`,
                  border: `1px solid ${GOLD}40`,
                  borderRadius: '8px',
                  padding: '20px',
                  animation: 'fadeIn 0.2s ease',
                }}>
                  <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '24px', fontWeight: 700, color: GOLD, marginBottom: '4px' }}>
                    {selectedWord.word}
                  </div>
                  <div style={{ fontSize: '16px', color: TEXT_DIM, marginBottom: '16px', fontStyle: 'italic' }}>
                    {selectedWord.translation}
                  </div>
                  <button
                    onClick={() => handleAddToDeck(selectedWord.word, selectedWord.translation)}
                    disabled={addedWords.has(selectedWord.word)}
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: '14px',
                      letterSpacing: '0.1em',
                      color: addedWords.has(selectedWord.word) ? 'oklch(0.72 0.15 155)' : BG,
                      background: addedWords.has(selectedWord.word) ? 'oklch(0.72 0.15 155 / 0.15)' : GOLD,
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '4px',
                      cursor: addedWords.has(selectedWord.word) ? 'default' : 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    {addedWords.has(selectedWord.word) ? `✓ ${t('first_lesson.added')}` : t('first_lesson.addToDeck')}
                  </button>
                </div>
              )}
            </div>

            {/* Right panel - Instruction */}
            <div style={{ flex: '1 1 30%', minWidth: '250px' }}>
              <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: '8px', padding: '32px', position: 'sticky', top: '40px' }}>
                <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: '24px', fontWeight: 700, marginBottom: '16px' }}>
                  {t('first_lesson.readTitle')}
                </h2>
                <p style={{ fontSize: '16px', color: TEXT_DIM, lineHeight: 1.6, marginBottom: '24px', fontStyle: 'italic' }}>
                  {t('first_lesson.readDesc')}
                </p>
                <button
                  onClick={() => setStep('deck')}
                  disabled={addedWords.size === 0}
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '16px',
                    letterSpacing: '0.14em',
                    color: addedWords.size > 0 ? BG : TEXT_DIM,
                    background: addedWords.size > 0 ? GOLD : BORDER,
                    border: 'none',
                    padding: '14px 32px',
                    borderRadius: '4px',
                    cursor: addedWords.size > 0 ? 'pointer' : 'not-allowed',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    width: '100%',
                    transition: 'all 0.2s',
                  }}
                >
                  {t('onboarding.next')}
                </button>
                {addedWords.size === 0 && (
                  <p style={{ fontSize: '12px', color: TEXT_DIM, marginTop: '8px', textAlign: 'center', fontStyle: 'italic' }}>
                    {t('stories.clickWords')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 'deck' && (
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            {/* Left panel - Card */}
            <div style={{ flex: '1 1 60%', minWidth: '300px' }}>
              <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: '8px', padding: '32px', maxWidth: '400px', margin: '0 auto' }}>
                {!deckRevealed ? (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '48px', fontWeight: 700, color: GOLD, marginBottom: '24px' }}>
                      {REVIEW_CARDS[0].front}
                    </div>
                    <button
                      onClick={() => setDeckRevealed(true)}
                      style={{
                        fontFamily: 'var(--font-cormorant)',
                        fontSize: '16px',
                        letterSpacing: '0.14em',
                        color: BG,
                        background: GOLD,
                        border: 'none',
                        padding: '14px 40px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {t('first_lesson.reveal')}
                    </button>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '36px', fontWeight: 700, color: GOLD, marginBottom: '8px' }}>
                      {REVIEW_CARDS[0].front}
                    </div>
                    <div style={{ fontSize: '24px', color: TEXT, marginBottom: '8px' }}>
                      {REVIEW_CARDS[0].back}
                    </div>
                    <div style={{ fontSize: '14px', color: TEXT_DIM, marginBottom: '24px', fontStyle: 'italic' }}>
                      &ldquo;{REVIEW_CARDS[0].example}&rdquo;
                    </div>
                    {!deckRated ? (
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {['again', 'hard', 'good', 'easy'].map((rating) => (
                          <button
                            key={rating}
                            onClick={handleRate}
                            style={{
                              fontFamily: 'var(--font-cormorant)',
                              fontSize: '14px',
                              letterSpacing: '0.1em',
                              color: TEXT,
                              background: CARD,
                              border: `1px solid ${BORDER}`,
                              padding: '10px 20px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              textTransform: 'uppercase',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = GOLD
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = BORDER
                            }}
                          >
                            {t(`first_lesson.${rating}`)}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: GOLD, fontSize: '16px', fontStyle: 'italic' }}>
                        ✓ {t('learning.sessionComplete')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right panel - Instruction */}
            <div style={{ flex: '1 1 30%', minWidth: '250px' }}>
              <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: '8px', padding: '32px', position: 'sticky', top: '40px' }}>
                <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: '24px', fontWeight: 700, marginBottom: '16px' }}>
                  {t('first_lesson.deckTitle')}
                </h2>
                <p style={{ fontSize: '16px', color: TEXT_DIM, lineHeight: 1.6, marginBottom: '24px', fontStyle: 'italic' }}>
                  {t('first_lesson.deckDesc')}
                </p>
                <button
                  onClick={() => setStep('complete')}
                  disabled={!deckRated}
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '16px',
                    letterSpacing: '0.14em',
                    color: deckRated ? BG : TEXT_DIM,
                    background: deckRated ? GOLD : BORDER,
                    border: 'none',
                    padding: '14px 32px',
                    borderRadius: '4px',
                    cursor: deckRated ? 'pointer' : 'not-allowed',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    width: '100%',
                    transition: 'all 0.2s',
                  }}
                >
                  {t('onboarding.next')}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <div style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${GOLD}, oklch(0.82 0.12 65))`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 32px',
              fontSize: '36px',
              animation: 'scalePop 0.5s ease',
            }}>
              🎉
            </div>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 800, marginBottom: '16px' }}>
              {t('first_lesson.completeTitle')}
            </h1>
            <p style={{ fontSize: '20px', color: TEXT_DIM, maxWidth: '500px', margin: '0 auto 40px', lineHeight: 1.6, fontStyle: 'italic' }}>
              {t('first_lesson.completeDesc')}
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  markOnboardingComplete()
                  router.push('/dashboard')
                }}
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '16px',
                  letterSpacing: '0.14em',
                  color: BG,
                  background: GOLD,
                  border: 'none',
                  padding: '16px 40px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  transition: 'all 0.2s',
                }}
              >
                {t('first_lesson.goToDashboard')}
              </button>
              <button
                onClick={() => router.push('/stories')}
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '16px',
                  letterSpacing: '0.14em',
                  color: TEXT,
                  background: 'none',
                  border: `1px solid ${BORDER}`,
                  padding: '16px 40px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  transition: 'all 0.2s',
                }}
              >
                {t('first_lesson.readMore')}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scalePop {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
