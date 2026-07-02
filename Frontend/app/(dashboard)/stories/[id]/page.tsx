'use client'

import { api } from '@/lib/api'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { useLocale } from '@/lib/locale-context'

interface VocabularyWord {
  id: number
  word: string
  translation: string
  context: string
  notes: string
}

interface StoryDetail {
  id: number
  title: string
  content: string
  level: string
  language: string
  topic: string
  tags: string[]
  author: string
  read_time: number
  views: number
  is_premium: boolean
  is_featured: boolean
  vocabulary: VocabularyWord[]
  created_at: string
}

export default function StoryDetailPage() {
  const router = useRouter()
  const params = useParams()
  const storyId = params.id
  const { t } = useLocale()

  const [story, setStory] = useState<StoryDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null)
  const [addingWordId, setAddingWordId] = useState<number | null>(null)
  const [addedWords, setAddedWords] = useState<Set<number>>(new Set())

  useEffect(() => {
    const fetchStory = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get(`/api/stories/${storyId}/`)
        if (!res.ok) throw new Error(t('stories.failedToFetch'))
        const data = res.data
        setStory(data)
      } catch (e: any) {
        setError(e.message || t('stories.somethingWrong'))
      } finally {
        setLoading(false)
      }
    }
    if (storyId) fetchStory()
  }, [storyId, router])

  const handleAddToDeck = async (word: VocabularyWord) => {
    setAddingWordId(word.id)
    try {
      const res = await api.post('/api/learning/deck/add/', {
        word: word.word,
        translation: word.translation,
        context: word.context,
        notes: word.notes,
        language: story?.language,
      })
      if (res.ok) {
        setAddedWords(prev => new Set(prev).add(word.id))
      }
    } catch {
      // silent
    } finally {
      setAddingWordId(null)
    }
  }

  const renderContent = (content: string, vocabulary: VocabularyWord[]) => {
    if (!vocabulary || vocabulary.length === 0) return <p>{content}</p>

    const words = vocabulary.map(v => v.word).sort((a, b) => b.length - a.length)
    const pattern = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
    const parts = content.split(pattern)

    return (
      <div style={{ lineHeight: 1.9, fontSize: '1.15rem', color: '#d4cdc0' }}>
        {parts.map((part, i) => {
          const match = vocabulary.find(v => v.word.toLowerCase() === part.toLowerCase())
          if (match) {
            const isSelected = selectedWord?.id === match.id
            return (
              <span
                key={i}
                onClick={() => setSelectedWord(isSelected ? null : match)}
                style={{
                  color: isSelected ? '#1a1a1a' : 'oklch(0.72 0.12 65)',
                  background: isSelected ? 'oklch(0.72 0.12 65)' : 'oklch(0.72 0.12 65 / 0.1)',
                  padding: '0.1em 0.3em',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  borderBottom: '2px solid oklch(0.72 0.12 65 / 0.4)',
                  transition: 'all 0.15s'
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

  const levelColor = (level: string) => {
    const colors: Record<string, string> = {
      A1: '#4ade80', A2: '#22d3ee', B1: '#60a5fa',
      B2: '#a78bfa', C1: '#f472b6', C2: '#fb923c'
    }
    return colors[level] ?? '#94a3b8'
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Cormorant Garamond", serif' }}>
        <div style={{ color: 'oklch(0.72 0.12 65)', fontSize: '1.3rem' }}>{t('stories.loading')}</div>
      </div>
    )
  }

  if (error || !story) {
    return (
      <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: '"Cormorant Garamond", serif', gap: '1rem' }}>
        <div style={{ color: '#f87171', fontSize: '1.2rem' }}>{error || t('stories.notFound')}</div>
        <Link href="/stories" style={{ color: 'oklch(0.72 0.12 65)', textDecoration: 'underline' }}>{t('stories.backToStories')}</Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'oklch(0.07 0.008 265)', fontFamily: '"Cormorant Garamond", serif' }}>
      {/* Top bar */}
      <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid oklch(0.18 0.01 265)', display: 'flex', alignItems: 'center', gap: '1rem', background: 'oklch(0.06 0.008 265)' }}>
        <Link
          href="/stories"
          style={{
            color: 'oklch(0.72 0.12 65)',
            textDecoration: 'none',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          {t('stories.backToStories')}
        </Link>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {story.is_premium && (
            <span style={{ padding: '0.2rem 0.6rem', background: 'oklch(0.72 0.12 65)', color: '#1a1a1a', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>{t('stories.premium')}</span>
          )}
          <span style={{
            padding: '0.2rem 0.6rem',
            background: `${levelColor(story.level)}22`,
            color: levelColor(story.level),
            border: `1px solid ${levelColor(story.level)}44`,
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: 700
          }}>
            {story.level}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', maxWidth: '1300px', margin: '0 auto', gap: '0' }}>
        {/* Main content */}
        <div style={{ flex: 1, padding: '2.5rem 3rem', minWidth: 0 }}>
          <h1 style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: '2.5rem',
            color: '#f5f0e8',
            margin: '0 0 0.5rem 0',
            lineHeight: 1.2
          }}>
            {story.title}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
            <span>{story.language?.toUpperCase()}</span>
            <span>•</span>
            <span>{story.topic}</span>
            <span>•</span>
            <span>{story.read_time} {t('stories.minRead')}</span>
            <span>•</span>
            <span>{story.views} {t('stories.views')}</span>
            <span>•</span>
            <span style={{ fontStyle: 'italic' }}>{t('stories.by')} {story.author}</span>
          </div>

          {story.tags && story.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '2rem' }}>
              {story.tags.map(tag => (
                <span key={tag} style={{ padding: '0.15rem 0.5rem', background: 'oklch(0.15 0.01 265)', color: '#94a3b8', borderRadius: '4px', fontSize: '0.8rem' }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div style={{ borderTop: '1px solid oklch(0.18 0.01 265)', paddingTop: '2rem' }}>
            {renderContent(story.content, story.vocabulary || [])}
          </div>
        </div>

        {/* Vocabulary sidebar */}
        {story.vocabulary && story.vocabulary.length > 0 && (
          <div style={{
            width: '340px',
            flexShrink: 0,
            background: 'oklch(0.06 0.008 265)',
            borderLeft: '1px solid oklch(0.18 0.01 265)',
            padding: '2rem',
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflowY: 'auto'
          }}>
            <h2 style={{
              fontFamily: '"Playfair Display", serif',
              fontSize: '1.3rem',
              color: 'oklch(0.72 0.12 65)',
              margin: '0 0 1.25rem 0'
            }}>
              {t('stories.vocabulary')} ({story.vocabulary.length})
            </h2>

            <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 1rem 0', fontStyle: 'italic' }}>
              {t('stories.clickWords')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {story.vocabulary.map(word => (
                <div
                  key={word.id}
                  onClick={() => setSelectedWord(selectedWord?.id === word.id ? null : word)}
                  style={{
                    padding: '0.85rem',
                    background: selectedWord?.id === word.id ? 'oklch(0.72 0.12 65 / 0.12)' : 'oklch(0.09 0.008 265)',
                    border: `1px solid ${selectedWord?.id === word.id ? 'oklch(0.72 0.12 65 / 0.3)' : 'oklch(0.15 0.01 265)'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'oklch(0.72 0.12 65)', fontSize: '1.05rem' }}>
                        {word.word}
                      </div>
                      <div style={{ color: '#d4cdc0', fontSize: '0.95rem', marginTop: '0.15rem' }}>
                        {word.translation}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToDeck(word) }}
                      disabled={addedWords.has(word.id) || addingWordId === word.id}
                      style={{
                        padding: '0.3rem 0.6rem',
                        background: addedWords.has(word.id) ? 'oklch(0.72 0.15 160 / 0.2)' : 'oklch(0.72 0.12 65)',
                        color: addedWords.has(word.id) ? '#4ade80' : '#1a1a1a',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: addedWords.has(word.id) ? 'default' : 'pointer',
                        whiteSpace: 'nowrap',
                        opacity: addingWordId === word.id ? 0.6 : 1,
                        fontFamily: '"Cormorant Garamond", serif'
                      }}
                    >
                      {addedWords.has(word.id) ? `✓ ${t('stories.added')}` : addingWordId === word.id ? '...' : t('stories.deck')}
                    </button>
                  </div>

                  {selectedWord?.id === word.id && (
                    <div style={{ marginTop: '0.6rem', paddingTop: '0.6rem', borderTop: '1px solid oklch(0.15 0.01 265)' }}>
                      {word.context && (
                        <div style={{ marginBottom: '0.4rem' }}>
                          <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('stories.context')} </span>
                          <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>&ldquo;{word.context}&rdquo;</span>
                        </div>
                      )}
                      {word.notes && (
                        <div>
                          <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('stories.notes')} </span>
                          <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{word.notes}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
