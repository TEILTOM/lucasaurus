import { useState } from 'react'
import { SENTENCES } from '../data/words.js'
import Confetti from './Confetti.jsx'

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

export default function SentenceFill({ yearGroup, onAnswer, questionCount = 8 }) {
  const pool = SENTENCES[yearGroup] ?? SENTENCES['F']
  const [qs] = useState(() => shuffle(pool).slice(0, Math.min(questionCount, pool.length)))
  const [q, setQ] = useState(0)
  const [selected, setSelected] = useState(null)
  const [confetti, setConfetti] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = qs[q]

  const handleSelect = (opt) => {
    if (selected !== null) return
    const isCorrect = opt === current.answer
    setSelected(opt)
    if (isCorrect) { setConfetti(true); setScore(s => s + 1) }
    onAnswer(isCorrect, yearGroup)

    setTimeout(() => {
      setSelected(null)
      setConfetti(false)
      if (q + 1 >= qs.length) setDone(true)
      else setQ(qq => qq + 1)
    }, 1400)
  }

  if (done) {
    return (
      <div className="card anim-slide-up" style={{ textAlign: 'center', padding: 32 }}>
        <div style={{ fontSize: '4rem', marginBottom: 12 }}>
          {score >= qs.length * 0.8 ? '📖' : score >= qs.length * 0.5 ? '⭐' : '💪'}
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: 8 }}>
          {score >= qs.length * 0.8 ? 'Sentence Star!' : score >= qs.length * 0.5 ? 'Well done!' : 'Nearly there!'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: 24 }}>
          You got <strong>{score}</strong> out of <strong>{qs.length}</strong> right!
        </p>
        <div className="stars-row">
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className={i < Math.round((score / qs.length) * 3) ? 'star-earned' : ''} style={{ opacity: i < Math.round((score / qs.length) * 3) ? 1 : 0.25 }}>⭐</span>
          ))}
        </div>
      </div>
    )
  }

  if (!current) return null

  // Build sentence with gap highlighted
  const parts = current.sentence.split('___')

  return (
    <>
      <Confetti active={confetti} />

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
          <span>Question {q + 1} / {qs.length}</span>
          <span>✅ {score} right</span>
        </div>
        <div className="progress-wrap">
          <div className="progress-fill" style={{ width: `${(q / qs.length) * 100}%` }} />
        </div>
      </div>

      <div className="card anim-slide-up" style={{ marginBottom: 12 }}>
        <p style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: 16, fontSize: '0.9rem', textAlign: 'center' }}>
          📝 Fill in the missing word
        </p>
        <div style={{ textAlign: 'center', fontSize: 'clamp(1.1rem, 4vw, 1.5rem)', fontWeight: 800, lineHeight: 1.6, padding: '8px 0' }}>
          {parts[0]}
          <span style={{
            display: 'inline-block',
            minWidth: '80px',
            borderBottom: '4px solid var(--purple)',
            padding: '0 8px',
            color: selected ? (selected === current.answer ? 'var(--green)' : 'var(--red)') : 'transparent',
            background: selected ? (selected === current.answer ? '#dcfce7' : '#fee2e2') : '#f5f3ff',
            borderRadius: '8px',
            verticalAlign: 'bottom',
          }}>
            {selected || '...'}
          </span>
          {parts[1]}
        </div>
        {current.emoji && (
          <div style={{ textAlign: 'center', fontSize: '2.5rem', marginTop: 12 }}>{current.emoji}</div>
        )}
      </div>

      <div className="answer-grid">
        {current.options.map((opt) => {
          let cls = 'btn-answer'
          if (selected) {
            if (opt === current.answer) cls += ' correct'
            else if (opt === selected) cls += ' wrong'
          }
          return (
            <button
              key={opt}
              className={cls}
              onClick={() => handleSelect(opt)}
              disabled={!!selected}
            >
              <span style={{ fontSize: '1.4rem', fontWeight: 900 }}>{opt}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
