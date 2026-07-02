'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { useLocale } from '@/lib/locale-context'
import { LOCALES } from '@/lib/i18n'
import {
  Camera,
  Save,
  X,
  Plus,
  Trash2,
  Globe,
  UserPlus,
  Check,
  XCircle,
  Key,
  CreditCard,
  ChevronDown,
  Loader2,
} from 'lucide-react'

/* ------------------------------------------------------------------ */
/*  Design tokens                                                      */
/* ------------------------------------------------------------------ */
const GOLD = 'oklch(0.72 0.12 65)'
const BG = 'oklch(0.07 0.008 265)'
const CARD = 'oklch(0.09 0.008 265)'
const CARD_HOVER = 'oklch(0.12 0.008 265)'
const TEXT = 'oklch(0.92 0.010 82)'
const TEXT_DIM = 'oklch(0.55 0.012 82)'
const BORDER = 'oklch(1 0 0 / 0.06)'
const INPUT_BG = 'oklch(0.06 0.006 265)'
const ERROR = 'oklch(0.65 0.20 22)'
const SUCCESS = 'oklch(0.72 0.15 155)'

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface UserProfile {
  id: number
  username: string
  email: string
  bio: string
  avatar: string | null
  native_language: string
  learning_languages: string[]
}

interface UserLanguage {
  id: string
  language_code: string
  name: string
  flag: string
  level: string
  show_level: boolean
}

interface Friend {
  id: string
  username: string
  avatar: string | null
  status: string
}

interface FriendRequest {
  id: string
  from_user: { username: string; avatar: string | null }
  to_user: string
  status: string
  created_at: string
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
const COMMON_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪' },
]

/* ------------------------------------------------------------------ */
/*  Tab definitions                                                    */
/* ------------------------------------------------------------------ */
const TABS = ['Profile', 'Account', 'Languages', 'Friends'] as const
type Tab = (typeof TABS)[number]

/* ------------------------------------------------------------------ */
/*  Page component                                                     */
/* ------------------------------------------------------------------ */
export default function ProfilePage() {
  const { locale, setLocale, t } = useLocale()
  /* ── state ──────────────────────────────────────────────────────── */
  const [activeTab, setActiveTab] = useState<Tab>('Profile')

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [languages, setLanguages] = useState<UserLanguage[]>([])
  const [friends, setFriends] = useState<Friend[]>([])
  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([])

  /* profile form */
  const [bio, setBio] = useState('')
  const [nativeLanguage, setNativeLanguage] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  /* password form */
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  /* add language form */
  const [showLangForm, setShowLangForm] = useState(false)
  const [newLangCode, setNewLangCode] = useState('')
  const [newLangLevel, setNewLangLevel] = useState('A1')
  const [newLangShow, setNewLangShow] = useState(true)
  const [langSaving, setLangSaving] = useState(false)

  /* friends */
  const [friendUsername, setFriendUsername] = useState('')
  const [friendSending, setFriendSending] = useState(false)
  const [friendMsg, setFriendMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  /* avatar */
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /* ── data fetching ─────────────────────────────────────────────── */
  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)

    const profileResult = await api.get<UserProfile>('/api/users/me/')
    if (profileResult.ok) {
      setProfile(profileResult.data)
      setBio(profileResult.data.bio ?? '')
      setNativeLanguage(profileResult.data.native_language ?? '')
      setAvatarPreview(profileResult.data.avatar ?? null)
    } else {
      setError(profileResult.error)
      setLoading(false)
      return
    }

    const [langRes, friendsRes, incomingRes] = await Promise.allSettled([
      api.get<UserLanguage[] | { results: UserLanguage[] }>('/api/users/me/languages/'),
      api.get<Friend[] | { results: Friend[] }>('/api/users/friends/'),
      api.get<FriendRequest[] | { results: FriendRequest[] }>('/api/users/friends/incoming/'),
    ])

    if (langRes.status === 'fulfilled' && langRes.value.ok) {
      const d = langRes.value.data
      setLanguages(Array.isArray(d) ? d : (d as any).results ?? [])
    }
    if (friendsRes.status === 'fulfilled' && friendsRes.value.ok) {
      const d = friendsRes.value.data
      setFriends(Array.isArray(d) ? d : (d as any).results ?? [])
    }
    if (incomingRes.status === 'fulfilled' && incomingRes.value.ok) {
      const d = incomingRes.value.data
      setIncomingRequests(Array.isArray(d) ? d : (d as any).results ?? [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  /* ── avatar upload ─────────────────────────────────────────────── */
  const handleAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setProfileMsg({ type: 'err', text: t('profile.imageSize') })
      return
    }

    setAvatarUploading(true)
    const fd = new FormData()
    fd.append('avatar', file)

    const result = await api.patch('/api/users/me/profile/', fd)
    if (result.ok) {
      const url = URL.createObjectURL(file)
      setAvatarPreview(url)
      setProfileMsg({ type: 'ok', text: t('profile.avatarUpdated') })
    } else {
      setProfileMsg({ type: 'err', text: result.error })
    }
    setAvatarUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  /* ── profile save ──────────────────────────────────────────────── */
  const saveProfile = async () => {
    setProfileSaving(true)
    setProfileMsg(null)

    const result = await api.patch('/api/users/me/profile/', {
      bio,
      native_language: nativeLanguage,
    })

    if (result.ok) {
      setProfileMsg({ type: 'ok', text: t('profile.profileSaved') })
      if (result.data) {
        setProfile((p) => (p ? { ...p, ...result.data } : p))
      }
    } else {
      setProfileMsg({ type: 'err', text: result.error })
    }
    setProfileSaving(false)
  }

  /* ── password change ───────────────────────────────────────────── */
  const changePassword = async () => {
    setPwMsg(null)
    if (!oldPassword || !newPassword) {
      setPwMsg({ type: 'err', text: t('profile.bothFieldsRequired') })
      return
    }
    if (newPassword.length < 8) {
      setPwMsg({ type: 'err', text: t('profile.passwordMinLength') })
      return
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'err', text: t('profile.passwordsNoMatch') })
      return
    }

    setPwSaving(true)
    const result = await api.post('/api/users/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    })

    if (result.ok) {
      setPwMsg({ type: 'ok', text: t('profile.passwordChanged') })
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } else {
      setPwMsg({ type: 'err', text: result.error })
    }
    setPwSaving(false)
  }

  /* ── add language ──────────────────────────────────────────────── */
  const addLanguage = async () => {
    if (!newLangCode) return
    setLangSaving(true)

    const result = await api.post('/api/users/me/languages/', {
      language_code: newLangCode,
      level: newLangLevel,
      show_level: newLangShow,
    })

    if (result.ok) {
      const lang = COMMON_LANGUAGES.find((l) => l.code === newLangCode)
      setLanguages((prev) => [
        ...prev,
        {
          id: result.data?.id ?? String(Date.now()),
          language_code: newLangCode,
          name: lang?.name ?? newLangCode,
          flag: lang?.flag ?? '🏳',
          level: newLangLevel,
          show_level: newLangShow,
        },
      ])
      setNewLangCode('')
      setNewLangLevel('A1')
      setNewLangShow(true)
      setShowLangForm(false)
    } else {
      setProfileMsg({ type: 'err', text: result.error })
    }
    setLangSaving(false)
  }

  /* ── remove language ───────────────────────────────────────────── */
  const removeLanguage = async (id: string) => {
    const result = await api.delete(`/api/users/me/languages/${id}/`)
    if (result.ok) {
      setLanguages((prev) => prev.filter((l) => l.id !== id))
    } else {
      setProfileMsg({ type: 'err', text: result.error })
    }
  }

  /* ── send friend request ───────────────────────────────────────── */
  const sendFriendRequest = async () => {
    if (!friendUsername.trim()) return
    setFriendSending(true)
    setFriendMsg(null)

    const result = await api.post('/api/users/friends/', {
      to_user: friendUsername.trim(),
    })

    if (result.ok) {
      setFriendMsg({ type: 'ok', text: `${t('profile.friendRequestSent')} ${friendUsername.trim()}.` })
      setFriendUsername('')
    } else {
      setFriendMsg({ type: 'err', text: result.error })
    }
    setFriendSending(false)
  }

  /* ── respond to friend request ─────────────────────────────────── */
  const respondRequest = async (id: string, action: 'accept' | 'reject') => {
    const result = await api.patch(`/api/users/friends/${id}/action/`, { action })
    if (result.ok) {
      setIncomingRequests((prev) => prev.filter((r) => r.id !== id))
      if (action === 'accept') {
        loadAll()
      }
    } else {
      setProfileMsg({ type: 'err', text: result.error })
    }
  }

  /* ── remove friend ─────────────────────────────────────────────── */
  const removeFriend = async (id: string) => {
    const result = await api.delete(`/api/users/friends/${id}/delete/`)
    if (result.ok) {
      setFriends((prev) => prev.filter((f) => f.id !== id))
    } else {
      setProfileMsg({ type: 'err', text: result.error })
    }
  }

  /* ── loading / error screens ───────────────────────────────────── */
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>{t('profile.loading')}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <span style={{ fontSize: '2.5rem' }}>⚠</span>
        <h2 style={styles.errorTitle}>{t('profile.errorTitle')}</h2>
        <p style={styles.errorMsg}>{error}</p>
        <button onClick={loadAll} style={styles.retryBtn}>
          {t('profile.tryAgain')}
        </button>
      </div>
    )
  }

  /* ── render ────────────────────────────────────────────────────── */
  return (
    <div style={styles.page}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideDown { from { opacity: 0; max-height: 0; } to { opacity: 1; max-height: 600px; } }
        .profile-input:focus { outline: none; border-color: ${GOLD}; box-shadow: 0 0 0 2px oklch(0.72 0.12 65 / 0.15); }
        .profile-btn-gold:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); }
        .profile-btn-ghost:hover { background: ${CARD_HOVER}; }
        .profile-tab:hover { color: ${TEXT}; }
        .profile-lang-card:hover { border-color: oklch(1 0 0 / 0.12); background: ${CARD_HOVER}; }
        .profile-friend-card:hover { border-color: oklch(1 0 0 / 0.12); }
        .profile-remove:hover { color: ${ERROR}; }
      `}</style>

      {/* ── Page header ── */}
      <header style={styles.header}>
        <h1 style={styles.title}>{t('profile.title')}</h1>
        <p style={styles.subtitle}>{t('profile.subtitle')}</p>
      </header>

      {/* ── Tabs ── */}
      <nav style={styles.tabBar}>
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="profile-tab"
            style={{
              ...styles.tab,
              ...(activeTab === tab ? styles.tabActive : {}),
            }}
          >
            {t(`profile.tab${tab}`)}
            {activeTab === tab && <div style={styles.tabIndicator} />}
          </button>
        ))}
      </nav>

      {/* ── Toast ── */}
      {profileMsg && (
        <div
          style={{
            ...styles.toast,
            background: profileMsg.type === 'ok' ? 'oklch(0.20 0.05 155)' : 'oklch(0.22 0.06 22)',
            color: profileMsg.type === 'ok' ? SUCCESS : ERROR,
          }}
        >
          {profileMsg.type === 'ok' ? <Check size={16} /> : <XCircle size={16} />}
          <span>{profileMsg.text}</span>
          <button onClick={() => setProfileMsg(null)} style={styles.toastClose}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/*  PROFILE TAB                                               */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeTab === 'Profile' && (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          {/* Avatar + identity strip */}
          <section style={styles.card}>
            <div style={styles.avatarSection}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarSelect}
                style={{ display: 'none' }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                style={styles.avatarWrap}
                title={t('profile.changeAvatar') || 'Change avatar'}
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    style={styles.avatarImg}
                  />
                ) : (
                  <div style={styles.avatarPlaceholder}>
                    <span style={styles.avatarInitials}>
                      {profile?.username?.slice(0, 2).toUpperCase() ?? '??'}
                    </span>
                  </div>
                )}
                <div style={styles.avatarOverlay}>
                  {avatarUploading ? (
                    <Loader2 size={20} style={{ animation: 'spin 0.8s linear infinite' }} />
                  ) : (
                    <Camera size={20} />
                  )}
                </div>
              </button>
              <div style={styles.identityBlock}>
                <h2 style={styles.identityName}>{profile?.username}</h2>
                <p style={styles.identityEmail}>{profile?.email}</p>
              </div>
            </div>
          </section>

          {/* Bio & native language */}
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>{t('profile.aboutYou')}</h3>

            <label style={styles.label}>{t('profile.bio')}</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder={t('profile.bioPlaceholder')}
              className="profile-input"
              style={styles.textarea}
            />
            <div style={styles.charCount}>{bio.length} / 500</div>

            <label style={styles.label}>{t('profile.nativeLanguage')}</label>
            <div style={styles.selectWrap}>
              <select
                value={nativeLanguage}
                onChange={(e) => setNativeLanguage(e.target.value)}
                className="profile-input"
                style={styles.select}
              >
                <option value="">{t('profile.select')}</option>
                {COMMON_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} style={styles.selectChevron} />
            </div>

            {/* Display Language */}
            <label style={styles.label}>{t('profile.displayLanguage')}</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              {LOCALES.map((loc) => (
                <button
                  key={loc.value}
                  onClick={() => {
                    setLocale(loc.value)
                    setProfileMsg({ type: 'ok', text: t('profile.languageUpdated') })
                    setTimeout(() => setProfileMsg(null), 2000)
                  }}
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '14px',
                    fontStyle: 'italic',
                    letterSpacing: '0.3em',
                    color: loc.value === locale ? GOLD : TEXT_DIM,
                    background: loc.value === locale ? `${GOLD}12` : 'transparent',
                    border: loc.value === locale ? `1px solid ${GOLD}` : `1px solid ${BORDER}`,
                    cursor: 'pointer',
                    padding: '8px 16px',
                    textTransform: 'uppercase',
                    fontWeight: loc.value === locale ? 700 : 500,
                    borderRadius: '4px',
                    transition: 'all 0.2s',
                  }}
                >
                  {loc.flag} {loc.value.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              onClick={saveProfile}
              disabled={profileSaving}
              className="profile-btn-gold"
              style={styles.btnPrimary}
            >
              {profileSaving ? (
                <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <Save size={16} />
              )}
              {profileSaving ? t('profile.saving') : t('profile.saveChanges')}
            </button>
          </section>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/*  ACCOUNT TAB                                               */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeTab === 'Account' && (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>{t('profile.accountDetails')}</h3>
            <div style={styles.fieldRow}>
              <span style={styles.fieldLabel}>{t('profile.username')}</span>
              <span style={styles.fieldValue}>{profile?.username}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.fieldLabel}>{t('profile.email')}</span>
              <span style={styles.fieldValue}>{profile?.email}</span>
            </div>
          </section>

          <section style={styles.card}>
            <h3 style={styles.cardTitle}>
              <Key size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: GOLD }} />
              {t('profile.changePassword')}
            </h3>

            {pwMsg && (
              <div
                style={{
                  ...styles.inlineMsg,
                  background: pwMsg.type === 'ok' ? 'oklch(0.20 0.05 155)' : 'oklch(0.22 0.06 22)',
                  color: pwMsg.type === 'ok' ? SUCCESS : ERROR,
                }}
              >
                {pwMsg.text}
              </div>
            )}

            <label style={styles.label}>{t('profile.currentPassword')}</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="profile-input"
              style={styles.input}
              placeholder={t('profile.currentPasswordPlaceholder')}
            />

            <label style={styles.label}>{t('profile.newPassword')}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="profile-input"
              style={styles.input}
              placeholder={t('profile.newPasswordPlaceholder')}
            />

            <label style={styles.label}>{t('profile.confirmPassword')}</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="profile-input"
              style={styles.input}
              placeholder={t('profile.confirmPasswordPlaceholder')}
            />

            <button
              onClick={changePassword}
              disabled={pwSaving}
              className="profile-btn-gold"
              style={styles.btnPrimary}
            >
              {pwSaving ? (
                <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <Key size={16} />
              )}
              {pwSaving ? t('profile.updating') : t('profile.updatePassword')}
            </button>
          </section>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/*  LANGUAGES TAB                                             */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeTab === 'Languages' && (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}>
                <Globe size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: GOLD }} />
                {t('profile.yourLanguages')}
              </h3>
              <button
                onClick={() => setShowLangForm((v) => !v)}
                className="profile-btn-ghost"
                style={styles.btnOutline}
              >
                {showLangForm ? <X size={16} /> : <Plus size={16} />}
                {showLangForm ? t('profile.cancel') : t('profile.addLanguage')}
              </button>
            </div>

            {/* Add language form */}
            {showLangForm && (
              <div style={styles.langForm}>
                <div style={styles.langFormRow}>
                  <div style={{ flex: 2 }}>
                    <label style={styles.label}>{t('profile.language')}</label>
                    <div style={styles.selectWrap}>
                      <select
                        value={newLangCode}
                        onChange={(e) => setNewLangCode(e.target.value)}
                        className="profile-input"
                        style={styles.select}
                      >
                        <option value="">{t('profile.chooseLanguage')}</option>
                        {COMMON_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.flag} {l.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} style={styles.selectChevron} />
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={styles.label}>{t('profile.level')}</label>
                    <div style={styles.selectWrap}>
                      <select
                        value={newLangLevel}
                        onChange={(e) => setNewLangLevel(e.target.value)}
                        className="profile-input"
                        style={styles.select}
                      >
                        {LEVELS.map((lv) => (
                          <option key={lv} value={lv}>{lv}</option>
                        ))}
                      </select>
                      <ChevronDown size={16} style={styles.selectChevron} />
                    </div>
                  </div>
                </div>
                <div style={styles.showLevelRow}>
                  <label style={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={newLangShow}
                      onChange={(e) => setNewLangShow(e.target.checked)}
                      style={styles.checkbox}
                    />
                    {t('profile.showLevel')}
                  </label>
                </div>
                <button
                  onClick={addLanguage}
                  disabled={langSaving || !newLangCode}
                  className="profile-btn-gold"
                  style={styles.btnPrimary}
                >
                  {langSaving ? (
                    <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {langSaving ? t('profile.adding') : t('profile.addLanguage')}
                </button>
              </div>
            )}

            {/* Language list */}
            <div style={styles.langGrid}>
              {languages.length === 0 ? (
                <p style={styles.emptyText}>{t('profile.noLanguages')}</p>
              ) : (
                languages.map((lang) => (
                  <div key={lang.id} className="profile-lang-card" style={styles.langCard}>
                    <div style={styles.langCardLeft}>
                      <span style={styles.langFlag}>{lang.flag}</span>
                      <div>
                        <span style={styles.langName}>{lang.name}</span>
                        {lang.show_level && (
                          <span style={styles.langLevel}>{lang.level}</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeLanguage(lang.id)}
                      className="profile-remove"
                      style={styles.iconBtn}
                      title={`${t('profile.removeLanguage')} ${lang.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/*  FRIENDS TAB                                               */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeTab === 'Friends' && (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          {/* Send request */}
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>
              <UserPlus size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: GOLD }} />
              {t('profile.addFriend')}
            </h3>

            {friendMsg && (
              <div
                style={{
                  ...styles.inlineMsg,
                  background: friendMsg.type === 'ok' ? 'oklch(0.20 0.05 155)' : 'oklch(0.22 0.06 22)',
                  color: friendMsg.type === 'ok' ? SUCCESS : ERROR,
                }}
              >
                {friendMsg.text}
              </div>
            )}

            <div style={styles.friendInputRow}>
              <input
                type="text"
                value={friendUsername}
                onChange={(e) => setFriendUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendFriendRequest()}
                className="profile-input"
                style={{ ...styles.input, flex: 1 }}
                placeholder={t('profile.enterUsername')}
              />
              <button
                onClick={sendFriendRequest}
                disabled={friendSending || !friendUsername.trim()}
                className="profile-btn-gold"
                style={styles.btnPrimary}
              >
                {friendSending ? (
                  <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <UserPlus size={16} />
                )}
                {t('profile.send')}
              </button>
            </div>
          </section>

          {/* Incoming requests */}
          {incomingRequests.length > 0 && (
            <section style={styles.card}>
              <h3 style={styles.cardTitle}>{t('profile.incomingRequests')}</h3>
              <div style={styles.friendList}>
                {incomingRequests.map((req) => (
                  <div key={req.id} className="profile-friend-card" style={styles.friendCard}>
                    <div style={styles.friendLeft}>
                      {req.from_user.avatar ? (
                        <img src={req.from_user.avatar} alt="" style={styles.friendAvatar} />
                      ) : (
                        <div style={styles.friendAvatarPlaceholder}>
                          {req.from_user.username.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <span style={styles.friendName}>{req.from_user.username}</span>
                        <span style={styles.friendMeta}>
                          {t('profile.sentOn')} {new Date(req.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div style={styles.friendActions}>
                      <button
                        onClick={() => respondRequest(req.id, 'accept')}
                        style={styles.actionBtnAccept}
                        title={t('profile.accept')}
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => respondRequest(req.id, 'reject')}
                        style={styles.actionBtnReject}
                        title={t('profile.reject')}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Friend list */}
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>{t('profile.friends')} ({friends.length})</h3>
            {friends.length === 0 ? (
              <p style={styles.emptyText}>{t('profile.noFriends')}</p>
            ) : (
              <div style={styles.friendList}>
                {friends.map((f) => (
                  <div key={f.id} className="profile-friend-card" style={styles.friendCard}>
                    <div style={styles.friendLeft}>
                      {f.avatar ? (
                        <img src={f.avatar} alt="" style={styles.friendAvatar} />
                      ) : (
                        <div style={styles.friendAvatarPlaceholder}>
                          {f.username.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span style={styles.friendName}>{f.username}</span>
                    </div>
                    <button
                      onClick={() => removeFriend(f.id)}
                      className="profile-remove"
                      style={styles.iconBtn}
                      title={t('profile.remove')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ── Subscription quick link ── */}
      <section style={styles.subLink}>
        <Link href="/subscriptions" style={styles.subLinkInner}>
          <CreditCard size={18} style={{ color: GOLD }} />
          <span>{t('profile.manageSubscription')}</span>
          <span style={styles.subArrow}>→</span>
        </Link>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: BG,
    color: TEXT,
    fontFamily: "'Cormorant Garamond', serif",
    padding: '2rem 1.5rem',
    maxWidth: '860px',
    margin: '0 auto',
    paddingBottom: '6rem',
  },

  /* loading / error */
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
    border: '3px solid oklch(0.15 0.01 265)',
    borderTopColor: GOLD,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1.125rem',
    color: TEXT_DIM,
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '1rem',
  },
  errorTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.5rem',
    color: TEXT,
  },
  errorMsg: {
    fontSize: '1rem',
    color: TEXT_DIM,
    textAlign: 'center',
    maxWidth: '400px',
  },
  retryBtn: {
    marginTop: '1rem',
    padding: '0.75rem 2rem',
    backgroundColor: GOLD,
    color: BG,
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
  },

  /* header */
  header: { marginBottom: '2rem' },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '2rem',
    fontWeight: 700,
    color: TEXT,
    lineHeight: 1.2,
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.05rem',
    color: TEXT_DIM,
  },

  /* tabs */
  tabBar: {
    display: 'flex',
    gap: '0.25rem',
    borderBottom: `1px solid ${BORDER}`,
    marginBottom: '2rem',
    overflowX: 'auto',
  },
  tab: {
    position: 'relative',
    padding: '0.75rem 1.25rem',
    border: 'none',
    background: 'transparent',
    color: TEXT_DIM,
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'color 0.2s ease',
  },
  tabActive: {
    color: GOLD,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: '-1px',
    left: 0,
    right: 0,
    height: '2px',
    background: GOLD,
    borderRadius: '1px 1px 0 0',
  },

  /* toast */
  toast: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.875rem 1.25rem',
    borderRadius: '10px',
    marginBottom: '1.5rem',
    fontSize: '0.95rem',
    fontFamily: "'Cormorant Garamond', serif",
    fontWeight: 500,
    animation: 'fadeIn 0.3s ease',
  },
  toastClose: {
    marginLeft: 'auto',
    background: 'none',
    border: 'none',
    color: 'inherit',
    cursor: 'pointer',
    padding: '2px',
    display: 'flex',
  },

  /* card */
  card: {
    backgroundColor: CARD,
    borderRadius: '14px',
    border: `1px solid ${BORDER}`,
    padding: '1.75rem',
    marginBottom: '1.5rem',
    transition: 'border-color 0.2s ease',
  },
  cardTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.2rem',
    fontWeight: 700,
    color: TEXT,
    marginBottom: '1.25rem',
    display: 'flex',
    alignItems: 'center',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },

  /* avatar */
  avatarSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    flexWrap: 'wrap',
  },
  avatarWrap: {
    position: 'relative',
    width: '88px',
    height: '88px',
    borderRadius: '50%',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    overflow: 'hidden',
    background: 'transparent',
    flexShrink: 0,
  },
  avatarImg: {
    width: '88px',
    height: '88px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  avatarPlaceholder: {
    width: '88px',
    height: '88px',
    borderRadius: '50%',
    background: 'oklch(0.15 0.02 265)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.5rem',
    fontWeight: 700,
    color: GOLD,
  },
  avatarOverlay: {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    background: 'oklch(0 0 0 / 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    opacity: 0,
    transition: 'opacity 0.2s ease',
  },
  identityBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  identityName: {
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.4rem',
    fontWeight: 700,
    color: TEXT,
  },
  identityEmail: {
    fontSize: '0.95rem',
    color: TEXT_DIM,
  },

  /* forms */
  label: {
    display: 'block',
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.85rem',
    fontWeight: 600,
    color: TEXT_DIM,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.06em',
    marginBottom: '0.5rem',
    marginTop: '1rem',
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    backgroundColor: INPUT_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: '8px',
    color: TEXT,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    boxSizing: 'border-box' as const,
  },
  textarea: {
    width: '100%',
    padding: '0.75rem 1rem',
    backgroundColor: INPUT_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: '8px',
    color: TEXT,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    resize: 'vertical' as const,
    minHeight: '100px',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    boxSizing: 'border-box' as const,
  },
  charCount: {
    textAlign: 'right' as const,
    fontSize: '0.8rem',
    color: TEXT_DIM,
    marginTop: '0.35rem',
  },
  selectWrap: {
    position: 'relative' as const,
  },
  select: {
    width: '100%',
    padding: '0.75rem 2.5rem 0.75rem 1rem',
    backgroundColor: INPUT_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: '8px',
    color: TEXT,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    appearance: 'none' as const,
    cursor: 'pointer',
    transition: 'border-color 0.2s ease',
    boxSizing: 'border-box' as const,
  },
  selectChevron: {
    position: 'absolute' as const,
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: TEXT_DIM,
    pointerEvents: 'none' as const,
  },
  inlineMsg: {
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontFamily: "'Cormorant Garamond', serif",
    fontWeight: 500,
    marginBottom: '1rem',
  },

  /* buttons */
  btnPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.7rem 1.5rem',
    backgroundColor: GOLD,
    color: BG,
    border: 'none',
    borderRadius: '8px',
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: '1.25rem',
    transition: 'filter 0.2s ease, transform 0.2s ease',
  },
  btnOutline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.55rem 1rem',
    backgroundColor: 'transparent',
    color: TEXT_DIM,
    border: `1px solid ${BORDER}`,
    borderRadius: '8px',
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '0.9rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  iconBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    border: 'none',
    background: 'transparent',
    color: TEXT_DIM,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    flexShrink: 0,
  },

  /* field row (account) */
  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.85rem 0',
    borderBottom: `1px solid ${BORDER}`,
  },
  fieldLabel: {
    fontSize: '0.9rem',
    color: TEXT_DIM,
    fontFamily: "'Playfair Display', serif",
    fontWeight: 600,
  },
  fieldValue: {
    fontSize: '1rem',
    color: TEXT,
  },

  /* languages */
  langForm: {
    backgroundColor: INPUT_BG,
    borderRadius: '10px',
    padding: '1.25rem',
    marginBottom: '1.25rem',
    border: `1px solid ${BORDER}`,
  },
  langFormRow: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap' as const,
  },
  showLevelRow: {
    marginTop: '0.75rem',
  },
  checkLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: TEXT_DIM,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  checkbox: {
    accentColor: GOLD,
    width: '16px',
    height: '16px',
  },
  langGrid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  langCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.9rem 1rem',
    borderRadius: '10px',
    border: `1px solid ${BORDER}`,
    backgroundColor: 'transparent',
    transition: 'all 0.2s ease',
  },
  langCardLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  langFlag: {
    fontSize: '1.5rem',
  },
  langName: {
    fontFamily: "'Playfair Display', serif",
    fontWeight: 600,
    fontSize: '1rem',
    color: TEXT,
    display: 'block',
  },
  langLevel: {
    fontSize: '0.8rem',
    color: GOLD,
    fontWeight: 600,
    letterSpacing: '0.04em',
  },

  /* friends */
  friendInputRow: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'flex-start',
  },
  friendList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  friendCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.85rem 1rem',
    borderRadius: '10px',
    border: `1px solid ${BORDER}`,
    transition: 'border-color 0.2s ease',
  },
  friendLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  friendAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    objectFit: 'cover' as const,
  },
  friendAvatarPlaceholder: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'oklch(0.15 0.02 265)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.75rem',
    fontWeight: 700,
    color: GOLD,
    flexShrink: 0,
  },
  friendName: {
    fontFamily: "'Playfair Display', serif",
    fontWeight: 600,
    fontSize: '0.95rem',
    color: TEXT,
    display: 'block',
  },
  friendMeta: {
    fontSize: '0.8rem',
    color: TEXT_DIM,
    display: 'block',
  },
  friendActions: {
    display: 'flex',
    gap: '0.4rem',
  },
  actionBtnAccept: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: 'oklch(0.25 0.06 155)',
    color: SUCCESS,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  actionBtnReject: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: 'oklch(0.22 0.06 22)',
    color: ERROR,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  emptyText: {
    color: TEXT_DIM,
    fontSize: '0.95rem',
    textAlign: 'center' as const,
    padding: '1.5rem 0',
  },

  /* subscription link */
  subLink: {
    marginTop: '0.5rem',
  },
  subLinkInner: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem 1.25rem',
    backgroundColor: CARD,
    borderRadius: '12px',
    border: `1px solid ${BORDER}`,
    textDecoration: 'none',
    color: TEXT,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    fontWeight: 500,
    transition: 'border-color 0.2s ease, background 0.2s ease',
  },
  subArrow: {
    marginLeft: 'auto',
    color: TEXT_DIM,
    fontSize: '1.1rem',
  },
}
