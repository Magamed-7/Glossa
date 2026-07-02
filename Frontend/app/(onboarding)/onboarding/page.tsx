'use client'

import { isOnboardingComplete, markOnboardingComplete } from '@/lib/onboarding'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/locale-context'
import { api } from '@/lib/api'

const LANGUAGES = [
  { code: 'tg', name: 'Тоҷикӣ', flag: '🇹🇯', nativeName: 'Tajik' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', nativeName: 'Russian' },
  { code: 'en', name: 'English', flag: '🇬🇧', nativeName: 'English' },
]

const TOUR_SLIDES = [
  { titleKey: 'tour.slide1Title', descKey: 'tour.slide1Desc', icon: '📖' },
  { titleKey: 'tour.slide2Title', descKey: 'tour.slide2Desc', icon: '📚' },
  { titleKey: 'tour.slide3Title', descKey: 'tour.slide3Desc', icon: '📝' },
  { titleKey: 'tour.slide4Title', descKey: 'tour.slide4Desc', icon: '⚔️' },
  { titleKey: 'tour.slide5Title', descKey: 'tour.slide5Desc', icon: '🏆' },
  { titleKey: 'tour.slide6Title', descKey: 'tour.slide6Desc', icon: '🔔' },
]

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const LEVEL_DESCRIPTIONS: Record<string, string> = {
  A1: 'onboarding.levelA1',
  A2: 'onboarding.levelA2',
  B1: 'onboarding.levelB1',
  B2: 'onboarding.levelB2',
  C1: 'onboarding.levelC1',
  C2: 'onboarding.levelC2',
}

const PLACEMENT_QUESTIONS: Record<string, { question: string; options: string[]; correct: number }[]> = {
  en: [
    { question: 'What does "beautiful" mean?', options: ['Handsome', 'Ugly', 'Smart', 'Fast'], correct: 0 },
    { question: 'Choose the correct form: "She ___ to school every day."', options: ['go', 'goes', 'going', 'went'], correct: 1 },
    { question: 'What is the opposite of "hot"?', options: ['Warm', 'Cold', 'Cool', 'Mild'], correct: 1 },
    { question: 'Which is a fruit?', options: ['Carrot', 'Potato', 'Apple', 'Onion'], correct: 2 },
    { question: 'What does "enormous" mean?', options: ['Tiny', 'Huge', 'Normal', 'Thin'], correct: 1 },
    { question: 'Complete: "I have ___ homework to do."', options: ['a', 'an', 'the', 'some'], correct: 3 },
    { question: 'What is the past tense of "run"?', options: ['Runned', 'Ran', 'Runed', 'Running'], correct: 1 },
    { question: 'Which word means "happy"?', options: ['Sad', 'Angry', 'Joyful', 'Tired'], correct: 2 },
    { question: 'What does "curious" mean?', options: ['Bored', 'Interested', 'Angry', 'Sleepy'], correct: 1 },
    { question: 'Choose: "The cat is ___ the table."', options: ['on', 'in', 'at', 'by'], correct: 0 },
  ],
  ru: [
    { question: 'Что означает "красивый"?', options: ['Уродливый', 'Приятный', 'Быстрый', 'Медленный'], correct: 1 },
    { question: 'Выберите правильную форму: "Он ___ в школу каждый день."', options: ['ходит', 'ходил', 'ходя', 'ходил'], correct: 0 },
    { question: 'Какое антоним слова "горячий"?', options: ['Тёплый', 'Холодный', 'Прохладный', 'Мягкий'], correct: 1 },
    { question: 'Какое из этих — фрукт?', options: ['Морковь', 'Картошка', 'Яблоко', 'Лук'], correct: 2 },
    { question: 'Что означает "огромный"?', options: ['Маленький', 'Большой', 'Обычный', 'Тонкий'], correct: 1 },
    { question: 'Вставьте: "У меня ___ домашнее задание."', options: ['а', 'у', 'в', 'нет'], correct: 3 },
    { question: 'Какая прошедшая форма глагола "бежать"?', options: ['Бежал', 'Бежала', 'Бежит', 'Бег'], correct: 0 },
    { question: 'Какое слово означает "весёлый"?', options: ['Грустный', 'Злой', 'Радостный', 'Уставший'], correct: 2 },
    { question: 'Что означает "любопытный"?', options: ['Скучный', 'Заинтересованный', 'Злой', 'Сонный'], correct: 1 },
    { question: 'Вставьте: "Кошка ___ столом."', options: ['на', 'под', 'за', 'над'], correct: 1 },
  ],
  tg: [
    { question: '"Зебо" чӣ маъно дорад?', options: ['Зишт', 'Хушҳол', 'Тез', 'Кӯҳна'], correct: 1 },
    { question: 'Шакли дурустро интихоб кунед: "Ӯ ҳар рӯз ба мактаб ___."', options: ['меравад', 'рафт', 'равон', 'равед'], correct: 0 },
    { question: 'Мухолифи "гарм" кадом аст?', options: ['Тобнок', 'Сард', 'Хунук', 'Мулоим'], correct: 1 },
    { question: 'Кадомаш мева аст?', options: ['Сабзавот', 'Картофел', 'Себ', 'Пиёз'], correct: 2 },
    { question: '"Бузург" чӣ маъно дорад?', options: ['Хурд', 'Калон', 'Оддӣ', 'Тунук'], correct: 1 },
    { question: 'Пурра кунед: "Ман ___ вазифаи хонагӣ дорам."', options: ['як', 'якчанд', 'ҳама', 'нест'], correct: 3 },
    { question: 'Гузаштаи "давидан" кадом аст?', options: ['Давида', 'Давид', 'Давон', 'Давида'], correct: 0 },
    { question: 'Кадом калима "хурсанд" маъно дорад?', options: ['Ғамгин', 'Хашмгин', 'Шод', 'Хаста'], correct: 2 },
    { question: '"Кунёз" чӣ маъно дорад?', options: ['Безарурат', 'Манфиқат', 'Хашмгин', 'Хоболуд'], correct: 1 },
    { question: 'Пурра кунед: "Гурба ___ миз аст."', options: ['дар', 'зери', 'паҳлӯ', 'болои'], correct: 1 },
  ],
}

function computeLevel(score: number): string {
  if (score <= 2) return 'A1'
  if (score <= 4) return 'A2'
  if (score <= 6) return 'B1'
  if (score <= 8) return 'B2'
  if (score === 9) return 'C1'
  return 'C2'
}

export default function OnboardingPage() {
  const router = useRouter()
  const { locale, setLocale, t } = useLocale()
  const [step, setStep] = useState(1)
  const [nativeLang, setNativeLang] = useState('')
  const [targetLang, setTargetLang] = useState('')
  const [tourIndex, setTourIndex] = useState(0)
  const [placementMode, setPlacementMode] = useState<'test' | 'self' | null>(null)
  const [selectedLevel, setSelectedLevel] = useState('')
  const [testIndex, setTestIndex] = useState(0)
  const [testAnswers, setTestAnswers] = useState<number[]>([])
  const [testComplete, setTestComplete] = useState(false)
  const [saving, setSaving] = useState(false)
  const [userLanguageId, setUserLanguageId] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && isOnboardingComplete() ? 'true' : null) {
      router.replace('/dashboard')
    }
  }, [router])

  const availableTargetLangs = LANGUAGES.filter((l) => l.code !== nativeLang)

  const saveProfile = async (field: string, value: string) => {
    await api.patch('/api/users/me/profile/', { [field]: value })
  }

  const handleNativeSelect = (code: string) => {
    setNativeLang(code)
    setLocale(code as any)
  }

  const handleNativeConfirm = async () => {
    if (!nativeLang) return
    await saveProfile('native_language', nativeLang)
    setStep(2)
  }

  const handleTargetConfirm = async () => {
    if (!targetLang) return
    try {
      const res = await api.post('/api/users/me/languages/', {
        language_code: targetLang,
        level: 'A1',
        show_level: true,
      })
      if (res.ok && res.data) {
        setUserLanguageId(res.data.id)
      } else {
        setUserLanguageId(null)
      }
    } catch {
      setUserLanguageId(null)
    }
    setStep(3)
  }

  const handleTestAnswer = (answerIndex: number) => {
    const newAnswers = [...testAnswers, answerIndex]
    setTestAnswers(newAnswers)
    if (testIndex < 9) {
      setTestIndex(testIndex + 1)
    } else {
      setTestComplete(true)
    }
  }

  const handleLevelConfirm = async () => {
    setSaving(true)
    if (userLanguageId && selectedLevel) {
      try {
        const res = await api.patch(`/api/users/me/languages/${userLanguageId}/`, {
          level: selectedLevel,
        })
        if (!res.ok) {
          console.error('Failed to save level:', res.error)
        }
      } catch (e) {
        console.error('Level save failed:', e)
      }
    }
    markOnboardingComplete()
    setSaving(false)
    router.push('/onboarding/first-lesson')
  }

  const testScore = testAnswers.filter((a, i) => {
    const questions = PLACEMENT_QUESTIONS[targetLang] || PLACEMENT_QUESTIONS.en
    return a === questions[i]?.correct
  }).length
  const computedLevel = computeLevel(testScore)

  const GOLD = 'oklch(0.72 0.12 65)'
  const BG = 'oklch(0.07 0.008 265)'
  const CARD = 'oklch(0.09 0.008 265)'
  const BORDER = 'oklch(0.18 0.01 265)'
  const TEXT = 'oklch(0.92 0.010 82)'
  const TEXT_DIM = 'oklch(0.55 0.012 82)'

  return (
    <div style={{ minHeight: '100vh', background: BG, color: TEXT, fontFamily: 'var(--font-cormorant)' }}>
      {/* Progress dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', paddingTop: '40px', paddingBottom: '20px' }}>
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: s <= step ? GOLD : BORDER,
              transition: 'background 0.3s',
            }}
          />
        ))}
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px' }}>
        {/* Step 1: Native Language */}
        {step === 1 && (
          <div style={{ animation: 'fadeIn 0.4s ease' }}>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', textAlign: 'center', marginBottom: '8px' }}>
              {t('onboarding.step1Title')}
            </h1>
            <p style={{ textAlign: 'center', color: TEXT_DIM, fontSize: '18px', marginBottom: '40px', fontStyle: 'italic' }}>
              {t('onboarding.step1Desc')}
            </p>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleNativeSelect(lang.code)}
                  style={{
                    width: '220px',
                    padding: '32px 24px',
                    background: nativeLang === lang.code ? `${GOLD}15` : CARD,
                    border: nativeLang === lang.code ? `2px solid ${GOLD}` : `1px solid ${BORDER}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <span style={{ fontSize: '48px' }}>{lang.flag}</span>
                  <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700, color: TEXT }}>
                    {lang.name}
                  </span>
                  <span style={{ fontSize: '14px', color: TEXT_DIM, fontStyle: 'italic' }}>
                    {lang.nativeName}
                  </span>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
              <button
                onClick={handleNativeConfirm}
                disabled={!nativeLang}
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '16px',
                  letterSpacing: '0.14em',
                  color: nativeLang ? BG : TEXT_DIM,
                  background: nativeLang ? GOLD : BORDER,
                  border: 'none',
                  padding: '14px 40px',
                  borderRadius: '4px',
                  cursor: nativeLang ? 'pointer' : 'not-allowed',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  transition: 'all 0.2s',
                }}
              >
                {t('onboarding.next')}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Target Language */}
        {step === 2 && (
          <div style={{ animation: 'fadeIn 0.4s ease' }}>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', textAlign: 'center', marginBottom: '8px' }}>
              {t('onboarding.step2Title')}
            </h1>
            <p style={{ textAlign: 'center', color: TEXT_DIM, fontSize: '18px', marginBottom: '40px', fontStyle: 'italic' }}>
              {t('onboarding.step2Desc')}
            </p>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {availableTargetLangs.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setTargetLang(lang.code)}
                  style={{
                    width: '220px',
                    padding: '32px 24px',
                    background: targetLang === lang.code ? `${GOLD}15` : CARD,
                    border: targetLang === lang.code ? `2px solid ${GOLD}` : `1px solid ${BORDER}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <span style={{ fontSize: '48px' }}>{lang.flag}</span>
                  <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: 700, color: TEXT }}>
                    {lang.name}
                  </span>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '40px' }}>
              <button
                onClick={() => setStep(1)}
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '16px',
                  letterSpacing: '0.14em',
                  color: TEXT_DIM,
                  background: 'none',
                  border: `1px solid ${BORDER}`,
                  padding: '14px 32px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                {t('onboarding.back')}
              </button>
              <button
                onClick={handleTargetConfirm}
                disabled={!targetLang}
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '16px',
                  letterSpacing: '0.14em',
                  color: targetLang ? BG : TEXT_DIM,
                  background: targetLang ? GOLD : BORDER,
                  border: 'none',
                  padding: '14px 40px',
                  borderRadius: '4px',
                  cursor: targetLang ? 'pointer' : 'not-allowed',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  transition: 'all 0.2s',
                }}
              >
                {t('onboarding.next')}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Tour */}
        {step === 3 && (
          <div style={{ animation: 'fadeIn 0.4s ease' }}>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', textAlign: 'center', marginBottom: '8px' }}>
              {t('onboarding.step3Title')}
            </h1>
            <p style={{ textAlign: 'center', color: TEXT_DIM, fontSize: '18px', marginBottom: '40px', fontStyle: 'italic' }}>
              {t('onboarding.step3Desc')}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontSize: '64px', marginBottom: '24px' }}>
                {TOUR_SLIDES[tourIndex].icon}
              </div>
              <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: 700, marginBottom: '16px', textAlign: 'center' }}>
                {t(TOUR_SLIDES[tourIndex].titleKey)}
              </h2>
              <p style={{ fontSize: '18px', color: TEXT_DIM, textAlign: 'center', maxWidth: '500px', lineHeight: 1.6, marginBottom: '24px', fontStyle: 'italic' }}>
                {t(TOUR_SLIDES[tourIndex].descKey)}
              </p>
              <p style={{ color: TEXT_DIM, fontSize: '14px', marginBottom: '32px', fontStyle: 'italic' }}>
                {tourIndex + 1} {t('onboarding.slide')} {TOUR_SLIDES.length}
              </p>
              <div style={{ display: 'flex', gap: '16px' }}>
                {tourIndex > 0 && (
                  <button
                    onClick={() => setTourIndex(tourIndex - 1)}
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: '16px',
                      letterSpacing: '0.14em',
                      color: TEXT_DIM,
                      background: 'none',
                      border: `1px solid ${BORDER}`,
                      padding: '14px 32px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                    }}
                  >
                    {t('onboarding.back')}
                  </button>
                )}
                <button
                  onClick={() => {
                    if (tourIndex < TOUR_SLIDES.length - 1) {
                      setTourIndex(tourIndex + 1)
                    } else {
                      setStep(4)
                    }
                  }}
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
                    transition: 'all 0.2s',
                  }}
                >
                  {tourIndex < TOUR_SLIDES.length - 1 ? t('onboarding.next') : t('onboarding.gotIt')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Level Placement */}
        {step === 4 && (
          <div style={{ animation: 'fadeIn 0.4s ease' }}>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 'clamp(28px, 4vw, 42px)', textAlign: 'center', marginBottom: '8px' }}>
              {t('onboarding.step4Title')}
            </h1>
            <p style={{ textAlign: 'center', color: TEXT_DIM, fontSize: '18px', marginBottom: '40px', fontStyle: 'italic' }}>
              {t('onboarding.step4Desc')}
            </p>

            {!placementMode && (
              <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setPlacementMode('test')}
                  style={{
                    width: '280px',
                    padding: '32px 24px',
                    background: CARD,
                    border: `1px solid ${BORDER}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <span style={{ fontSize: '36px' }}>📝</span>
                  <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700, color: TEXT }}>
                    {t('onboarding.placementTitle')}
                  </span>
                  <span style={{ fontSize: '14px', color: TEXT_DIM, fontStyle: 'italic' }}>
                    {t('onboarding.placementDesc')}
                  </span>
                </button>
                <button
                  onClick={() => setPlacementMode('self')}
                  style={{
                    width: '280px',
                    padding: '32px 24px',
                    background: CARD,
                    border: `1px solid ${BORDER}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <span style={{ fontSize: '36px' }}>🎯</span>
                  <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700, color: TEXT }}>
                    {t('onboarding.selfReportTitle')}
                  </span>
                  <span style={{ fontSize: '14px', color: TEXT_DIM, fontStyle: 'italic' }}>
                    {t('onboarding.selfReportDesc')}
                  </span>
                </button>
              </div>
            )}

            {/* Self-report */}
            {placementMode === 'self' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '32px' }}>
                  {CEFR_LEVELS.map((level) => (
                    <button
                      key={level}
                      onClick={() => setSelectedLevel(level)}
                      style={{
                        width: '120px',
                        padding: '20px 16px',
                        background: selectedLevel === level ? `${GOLD}15` : CARD,
                        border: selectedLevel === level ? `2px solid ${GOLD}` : `1px solid ${BORDER}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: 700, color: GOLD }}>
                        {level}
                      </span>
                      <span style={{ fontSize: '12px', color: TEXT_DIM, fontStyle: 'italic' }}>
                        {t(LEVEL_DESCRIPTIONS[level])}
                      </span>
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button
                    onClick={() => setPlacementMode(null)}
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: '16px',
                      letterSpacing: '0.14em',
                      color: TEXT_DIM,
                      background: 'none',
                      border: `1px solid ${BORDER}`,
                      padding: '14px 32px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                    }}
                  >
                    {t('onboarding.back')}
                  </button>
                  <button
                    onClick={() => { setSelectedLevel(selectedLevel); handleLevelConfirm() }}
                    disabled={!selectedLevel || saving}
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: '16px',
                      letterSpacing: '0.14em',
                      color: selectedLevel ? BG : TEXT_DIM,
                      background: selectedLevel ? GOLD : BORDER,
                      border: 'none',
                      padding: '14px 40px',
                      borderRadius: '4px',
                      cursor: selectedLevel ? 'pointer' : 'not-allowed',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      transition: 'all 0.2s',
                    }}
                  >
                    {saving ? '...' : t('onboarding.confirmLevel')}
                  </button>
                </div>
              </div>
            )}

            {/* Placement test */}
            {placementMode === 'test' && !testComplete && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '100%', maxWidth: '600px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: TEXT_DIM, fontSize: '14px', fontStyle: 'italic' }}>
                    <span>{t('onboarding.testQuestion')} {testIndex + 1} {t('onboarding.testOf')} 10</span>
                    <span>{Math.round(((testIndex) / 10) * 100)}%</span>
                  </div>
                  <div style={{ width: '100%', height: '4px', background: BORDER, borderRadius: '2px', marginBottom: '32px' }}>
                    <div style={{ width: `${(testIndex / 10) * 100}%`, height: '100%', background: GOLD, borderRadius: '2px', transition: 'width 0.3s' }} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', textAlign: 'center', marginBottom: '24px' }}>
                    {(PLACEMENT_QUESTIONS[targetLang] || PLACEMENT_QUESTIONS.en)[testIndex]?.question}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {(PLACEMENT_QUESTIONS[targetLang] || PLACEMENT_QUESTIONS.en)[testIndex]?.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleTestAnswer(i)}
                        style={{
                          fontFamily: 'var(--font-cormorant)',
                          fontSize: '16px',
                          color: TEXT,
                          background: CARD,
                          border: `1px solid ${BORDER}`,
                          padding: '16px 24px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={(e) => {
                          const el = e.currentTarget
                          el.style.borderColor = GOLD
                          el.style.background = `${GOLD}10`
                        }}
                        onMouseLeave={(e) => {
                          const el = e.currentTarget
                          el.style.borderColor = BORDER
                          el.style.background = CARD
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Test complete */}
            {placementMode === 'test' && testComplete && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
                <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', marginBottom: '8px' }}>
                  {t('onboarding.testResult')}: <span style={{ color: GOLD }}>{computedLevel}</span>
                </h3>
                <p style={{ color: TEXT_DIM, fontSize: '18px', marginBottom: '32px', fontStyle: 'italic' }}>
                  {t('onboarding.testScore')} {testScore}/10 {t('onboarding.testCorrect')}
                </p>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button
                    onClick={() => { setPlacementMode(null); setTestIndex(0); setTestAnswers([]); setTestComplete(false) }}
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: '16px',
                      letterSpacing: '0.14em',
                      color: TEXT_DIM,
                      background: 'none',
                      border: `1px solid ${BORDER}`,
                      padding: '14px 32px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                    }}
                  >
                    {t('onboarding.back')}
                  </button>
                  <button
                    onClick={() => { setSelectedLevel(computedLevel); handleLevelConfirm() }}
                    disabled={saving}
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
                      transition: 'all 0.2s',
                    }}
                  >
                    {saving ? '...' : t('onboarding.confirmLevel')}
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
              <button
                onClick={() => setStep(3)}
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '14px',
                  letterSpacing: '0.14em',
                  color: TEXT_DIM,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                {t('onboarding.skip')}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
