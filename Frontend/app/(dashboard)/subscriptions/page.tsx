'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/locale-context'
import { api } from '@/lib/api'

const DEFAULT_TELEGRAM_LINK = 'https://t.me/6080339142'

interface SubscriptionPlan {
  id: string
  name: string
  price: string
  period: string
  currency: string
  description: string
  stories_per_day: number
  phrases_per_day: number
  stories_per_week: number
  rated_duels_access: boolean
  global_leaderboard: boolean
  ai_access: boolean
  full_catalog_access: boolean
  ai_story_assist: boolean
}

interface MySubscription {
  id: string
  plan: SubscriptionPlan
  status: string
  is_trial: boolean
  is_active: boolean
  started_at: string
  expires_at: string
  auto_renew: boolean
}

interface PaymentRequest {
  id: string
  plan_name: string
  amount: string
  currency: string
  status: 'pending' | 'confirmed' | 'rejected'
  created_at: string
}

const PLAN_FEATURE_KEYS = [
  'subs.planStories',
  'subs.planWords',
  'subs.planAiExplain',
  'subs.planAiStories',
  'subs.planAiCoach',
  'subs.planRatedDuels',
  'subs.planLeaderboard',
  'subs.planAnalytics',
]

const PLAN_FEATURE_KEYS_ANNUAL = [
  ...PLAN_FEATURE_KEYS,
  'subs.planSave25',
]

export default function SubscriptionsPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [mySub, setMySub] = useState<MySubscription | null>(null)
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingPlan, setProcessingPlan] = useState<string | null>(null)
  const [activatingTrial, setActivatingTrial] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [telegramLink, setTelegramLink] = useState(DEFAULT_TELEGRAM_LINK)

  const fetchAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [subRes, plansRes, prRes] = await Promise.all([
        api.get<{ subscription: MySubscription | null }>('/api/subscriptions/my/'),
        api.get<SubscriptionPlan[]>('/api/subscriptions/plans/'),
        api.get<{ payment_request: PaymentRequest | null; telegram_link: string }>('/api/subscriptions/payment-request/my/'),
      ])

      if (subRes.ok && subRes.data?.subscription) {
        setMySub(subRes.data.subscription)
      }

      if (plansRes.ok) {
        const data = plansRes.data
        const fetched = Array.isArray(data) ? data : (data as any)?.results ?? []
        if (fetched.length > 0) {
          setPlans(fetched)
        } else {
          setPlans([
            { id: 'monthly', name: 'Pro Monthly', price: '100', period: 'monthly', currency: 'TJS', description: '', stories_per_day: 5, phrases_per_day: 20, stories_per_week: 3, rated_duels_access: true, global_leaderboard: true, ai_access: true, full_catalog_access: true, ai_story_assist: true },
            { id: 'annual', name: 'Pro Annual', price: '89', period: 'annual', currency: 'TJS', description: '', stories_per_day: 5, phrases_per_day: 20, stories_per_week: 3, rated_duels_access: true, global_leaderboard: true, ai_access: true, full_catalog_access: true, ai_story_assist: true },
          ])
        }
      } else {
        setPlans([
          { id: 'monthly', name: 'Pro Monthly', price: '100', period: 'monthly', currency: 'TJS', description: '', stories_per_day: 5, phrases_per_day: 20, stories_per_week: 3, rated_duels_access: true, global_leaderboard: true, ai_access: true, full_catalog_access: true, ai_story_assist: true },
          { id: 'annual', name: 'Pro Annual', price: '89', period: 'annual', currency: 'TJS', description: '', stories_per_day: 5, phrases_per_day: 20, stories_per_week: 3, rated_duels_access: true, global_leaderboard: true, ai_access: true, full_catalog_access: true, ai_story_assist: true },
        ])
      }

      if (prRes.ok && prRes.data?.payment_request) {
        setPaymentRequest(prRes.data.payment_request)
      }
      if (prRes.ok && prRes.data?.telegram_link) {
        setTelegramLink(prRes.data.telegram_link)
      }
    } catch (e: any) {
      setError(e.message || t('subs.somethingWrong'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  const handleBuyPro = async (planId: string) => {
    setProcessingPlan(planId)
    setSuccessMsg('')
    setError('')
    try {
      const result = await api.post<{
        detail: string
        payment_request_id: string
        telegram_link: string
        amount: string
        currency: string
        plan_name: string
      }>('/api/subscriptions/payment-request/', { plan_id: planId })

      if (!result.ok) {
        throw new Error(result.error || t('subs.requestFailed'))
      }

      setPaymentRequest({
        id: result.data!.payment_request_id,
        plan_name: result.data!.plan_name,
        amount: result.data!.amount,
        currency: result.data!.currency,
        status: 'pending',
        created_at: new Date().toISOString(),
      })

      const link = result.data!.telegram_link || telegramLink
      if (result.data!.telegram_link) {
        setTelegramLink(result.data!.telegram_link)
      }
      window.open(link, '_blank')
      setSuccessMsg(t('subscriptions.requestCreated') || 'Запрос создан. Оплатите в Telegram.')
    } catch (e: any) {
      if (e.message?.includes('уже есть запрос')) {
        window.open(telegramLink, '_blank')
        setSuccessMsg(t('subscriptions.alreadyPending') || 'У вас уже есть запрос. Оплатите в Telegram.')
      } else {
        setError(e.message || t('subs.somethingWrong'))
      }
    } finally {
      setProcessingPlan(null)
    }
  }

  const handleActivateTrial = async () => {
    setActivatingTrial(true)
    setSuccessMsg('')
    try {
      const result = await api.post('/api/subscriptions/trial/activate/')
      if (!result.ok) {
        throw new Error(result.error || t('subs.trialFailed'))
      }
      setSuccessMsg(t('subscriptions.trialActivated') || 'Триал активирован!')
      fetchAll()
    } catch (e: any) {
      setError(e.message || t('subs.trialFailed'))
    } finally {
      setActivatingTrial(false)
    }
  }

  const statusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'oklch(0.72 0.12 65)',
      trial: 'oklch(0.60 0.12 265)',
      expired: 'oklch(0.65 0.20 22)',
      cancelled: 'oklch(0.50 0.012 82)',
      pending: '#fbbf24',
    }
    return colors[status?.toLowerCase()] ?? 'oklch(0.50 0.012 82)'
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Cormorant Garamond", serif' }}>
        <div style={{ color: 'oklch(0.72 0.12 65)', fontSize: '1.3rem' }}>{t('subscriptions.loading')}</div>
      </div>
    )
  }

  const pendingRequest = paymentRequest?.status === 'pending' ? paymentRequest : null

  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', padding: '2rem', fontFamily: '"Cormorant Garamond", serif' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '2.5rem', color: 'oklch(0.95 0.010 82)', margin: '0 0 2rem 0' }}>
          {t('subscriptions.title')}
        </h1>

        {error && (
          <div style={{ padding: '1rem 1.25rem', background: '#f8717122', border: '1px solid #f8717144', color: 'oklch(0.65 0.20 22)', borderRadius: '6px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error}</span>
            <button onClick={() => setError('')} style={{ background: 'none', border: 'none', color: 'oklch(0.65 0.20 22)', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
          </div>
        )}
        {successMsg && (
          <div style={{ padding: '1rem 1.25rem', background: '#4ade8022', border: '1px solid #4ade8044', color: 'oklch(0.72 0.12 65)', borderRadius: '6px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', color: 'oklch(0.72 0.12 65)', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
          </div>
        )}

        {/* Pending Payment Request Banner */}
        {pendingRequest && (
          <div style={{
            background: 'linear-gradient(135deg, oklch(0.72 0.12 65 / 0.12), oklch(0.72 0.12 65 / 0.05))',
            border: '1px solid oklch(0.72 0.12 65 / 0.3)',
            borderRadius: '6px',
            padding: '1.5rem',
            marginBottom: '2rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '1.5rem' }}>⏳</span>
              <div>
                <div style={{ color: 'oklch(0.95 0.010 82)', fontWeight: 700, fontSize: '1.1rem' }}>
                  {t('subscriptions.paymentPending') || 'Ожидает подтверждения'}
                </div>
                <div style={{ color: 'oklch(0.50 0.012 82)', fontSize: '0.9rem' }}>
                  {pendingRequest.plan_name} — {pendingRequest.amount} {pendingRequest.currency}
                </div>
              </div>
            </div>
            <p style={{ color: 'oklch(0.82 0.010 82)', margin: '0 0 1rem 0', fontSize: '0.95rem', lineHeight: 1.5 }}>
              {t('subscriptions.paymentPendingDesc') || 'Откройте Telegram, напишите нам и отправьте сумму на карту. После подтверждения менеджером подписка активируется автоматически.'}
            </p>
            <a
              href={telegramLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.5rem',
                background: '#2AABEE',
                color: '#fff',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '1rem',
                textDecoration: 'none',
                fontFamily: '"Cormorant Garamond", serif',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              {t('subscriptions.openTelegram') || 'Открыть Telegram'}
            </a>
          </div>
        )}

        {/* My Subscription */}
        <section style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.6rem', color: 'oklch(0.95 0.010 82)', margin: '0 0 1.25rem 0' }}>
            {t('subscriptions.mySubscription')}
          </h2>

          {mySub ? (
            <div style={{ background: 'oklch(0.09 0.008 265)', border: '1px solid oklch(0.18 0.01 265)', borderRadius: '6px', padding: '1.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div>
                <div style={{ color: 'oklch(0.45 0.010 265)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>{t('subscriptions.plan')}</div>
                <div style={{ color: mySub.plan?.period === 'annual' ? 'oklch(0.72 0.12 65)' : 'oklch(0.60 0.12 265)', fontSize: '1.2rem', fontWeight: 700 }}>{mySub.plan?.name || '—'}</div>
              </div>
              <div>
                <div style={{ color: 'oklch(0.45 0.010 265)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>{t('subscriptions.status')}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor(mySub.status), display: 'inline-block' }} />
                  <span style={{ color: statusColor(mySub.status), fontWeight: 700, textTransform: 'capitalize' }}>{mySub.status}</span>
                </div>
              </div>
              <div>
                <div style={{ color: 'oklch(0.45 0.010 265)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>{t('subscriptions.started')}</div>
                <div style={{ color: 'oklch(0.82 0.010 82)' }}>{mySub.started_at ? new Date(mySub.started_at).toLocaleDateString() : '—'}</div>
              </div>
              <div>
                <div style={{ color: 'oklch(0.45 0.010 265)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>{t('subscriptions.expires')}</div>
                <div style={{ color: 'oklch(0.82 0.010 82)' }}>{mySub.expires_at ? new Date(mySub.expires_at).toLocaleDateString() : '—'}</div>
              </div>
            </div>
          ) : (
            <div style={{ background: 'oklch(0.09 0.008 265)', border: '1px solid oklch(0.18 0.01 265)', borderRadius: '6px', padding: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'oklch(0.50 0.012 82)', margin: '0 0 1rem 0', fontSize: '1.1rem' }}>{t('subscriptions.noActive')}</p>
              {!pendingRequest && (
                <button
                  onClick={handleActivateTrial}
                  disabled={activatingTrial}
                  style={{
                    padding: '0.75rem 2rem',
                    background: 'oklch(0.72 0.12 65)',
                    color: 'oklch(0.07 0.008 265)',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 700,
                    fontSize: '1rem',
                    cursor: activatingTrial ? 'not-allowed' : 'pointer',
                    opacity: activatingTrial ? 0.6 : 1,
                    fontFamily: '"Cormorant Garamond", serif'
                  }}
                >
                  {activatingTrial ? t('subscriptions.activating') : t('subscriptions.freeTrial')}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Available Plans */}
        <section style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.6rem', color: 'oklch(0.95 0.010 82)', margin: '0 0 1.25rem 0' }}>
            {t('subscriptions.availablePlans')}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {plans.filter(p => p.period !== 'free').map(plan => {
              const isAnnual = plan.period === 'annual'
              const featureKeys = isAnnual ? PLAN_FEATURE_KEYS_ANNUAL : PLAN_FEATURE_KEYS

              return (
                <div
                  key={plan.id}
                  style={{
                    background: isAnnual
                      ? 'linear-gradient(145deg, oklch(0.09 0.008 265), oklch(0.11 0.012 65))'
                      : 'oklch(0.09 0.008 265)',
                    border: `1px solid ${isAnnual ? 'oklch(0.72 0.12 65 / 0.4)' : 'oklch(0.18 0.01 265)'}`,
                    borderRadius: '6px',
                    padding: '2rem',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {isAnnual && (
                    <div style={{
                      position: 'absolute',
                      top: '-12px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'oklch(0.72 0.12 65)',
                      color: 'oklch(0.07 0.008 265)',
                      padding: '0.25rem 1rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}>
                      {t('subscriptions.mostPopular') || 'Выгоднее'}
                    </div>
                  )}

                  <div style={{ textAlign: 'center', marginBottom: '1.5rem', paddingTop: isAnnual ? '0.5rem' : 0 }}>
                    <h3 style={{
                      fontFamily: '"Playfair Display", serif',
                      fontSize: '1.4rem',
                      color: isAnnual ? 'oklch(0.72 0.12 65)' : 'oklch(0.60 0.12 265)',
                      margin: '0 0 0.5rem 0',
                    }}>
                      {plan.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '0.25rem' }}>
                      <span style={{ fontFamily: '"Playfair Display", serif', fontSize: '2.5rem', color: 'oklch(0.95 0.010 82)', fontWeight: 700 }}>
                        {plan.price}
                      </span>
                      <span style={{ color: 'oklch(0.45 0.010 265)', fontSize: '0.9rem' }}> {plan.currency}</span>
                    </div>
                    <div style={{ color: 'oklch(0.45 0.010 265)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                      {isAnnual ? t('subscriptions.perMonthAnnual') : t('subscriptions.perMonth')}
                    </div>
                  </div>

                  <div style={{ flex: 1, marginBottom: '1.5rem' }}>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {featureKeys.map((key, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: 'oklch(0.82 0.010 82)', fontSize: '0.95rem' }}>
                          <span style={{ color: 'oklch(0.72 0.12 65)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                          <span>{t(key)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {pendingRequest ? (
                    <a
                      href={telegramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '0.85rem',
                        background: '#2AABEE',
                        color: '#fff',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '1rem',
                        textAlign: 'center',
                        textDecoration: 'none',
                        fontFamily: '"Cormorant Garamond", serif',
                      }}
                    >
                      {t('subscriptions.openTelegram') || 'Открыть Telegram'}
                    </a>
                  ) : (
                    <button
                      onClick={() => handleBuyPro(plan.id)}
                      disabled={processingPlan === plan.id}
                      style={{
                        width: '100%',
                        padding: '0.85rem',
                        background: isAnnual ? 'oklch(0.72 0.12 65)' : 'oklch(0.72 0.12 65 / 0.15)',
                        color: isAnnual ? '#1a1a1a' : 'oklch(0.72 0.12 65)',
                        border: isAnnual ? 'none' : '1px solid oklch(0.72 0.12 65 / 0.3)',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '1rem',
                        cursor: processingPlan === plan.id ? 'not-allowed' : 'pointer',
                        opacity: processingPlan === plan.id ? 0.6 : 1,
                        fontFamily: '"Cormorant Garamond", serif',
                        transition: 'opacity 0.2s',
                      }}
                    >
                      {processingPlan === plan.id
                        ? (t('subscriptions.processing') || 'Создание запроса...')
                        : (t('subscriptions.buyPro') || 'Купить Pro')}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.3rem', color: 'oklch(0.95 0.010 82)', margin: '0 0 1.25rem 0' }}>
            {t('subscriptions.howItWorks') || 'Как это работает'}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {[
              { step: '1', text: t('subscriptions.step1') || 'Нажмите "Купить Pro"' },
              { step: '2', text: t('subscriptions.step2') || 'Откройте Telegram и напишите нам' },
              { step: '3', text: t('subscriptions.step3') || 'Отправьте сумму на карту' },
              { step: '4', text: t('subscriptions.step4') || 'Менеджер подтвердит — подписка активна!' },
            ].map((item) => (
              <div key={item.step} style={{
                background: 'oklch(0.09 0.008 265)',
                border: '1px solid oklch(0.18 0.01 265)',
                borderRadius: '6px',
                padding: '1.25rem',
                textAlign: 'center',
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'oklch(0.72 0.12 65 / 0.15)',
                  color: 'oklch(0.72 0.12 65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  margin: '0 auto 0.75rem',
                }}>
                  {item.step}
                </div>
                <div style={{ color: 'oklch(0.82 0.010 82)', fontSize: '0.95rem' }}>{item.text}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Telegram contact */}
        <section style={{ textAlign: 'center', padding: '2rem', background: 'linear-gradient(135deg, oklch(0.09 0.008 265), oklch(0.11 0.012 65))', border: '1px solid oklch(0.18 0.01 265)', borderRadius: '6px', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>💬</div>
          <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.2rem', color: 'oklch(0.95 0.010 82)', margin: '0 0 0.5rem 0' }}>
            {t('subscriptions.questionsTitle') || 'Есть вопросы?'}
          </h3>
          <p style={{ color: 'oklch(0.50 0.012 82)', margin: '0 0 1.25rem 0', fontSize: '0.95rem' }}>
            {t('subscriptions.questionsDesc') || 'Напишите нам в Telegram — ответим за 5 минут'}
          </p>
          <a
            href={telegramLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.85rem 2rem',
              background: '#2AABEE',
              color: '#fff',
              borderRadius: '6px',
              fontWeight: 700,
              fontSize: '1.05rem',
              textDecoration: 'none',
              fontFamily: '"Cormorant Garamond", serif',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
            {t('subscriptions.writeTelegram') || 'Написать в Telegram'}
          </a>
        </section>
      </div>
    </div>
  )
}
