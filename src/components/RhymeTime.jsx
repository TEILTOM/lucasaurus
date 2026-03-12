import { useState } from 'react'
import { RHYME_SETS } from '../data/words.js'
import Confetti from './Confetti.jsx'

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

export default function RhymeTime({ yearGroup, onAnswer, questionCount = 8 }) {
  const pool = RHYME_SETS[yearGroup] ?? RHYME_SETS['F']
  const [qs] = useState(() => {
    // Build Q&A pairs: given target, pick one rhyme and two non-rhymes
    const items = []
    for (const set of shuffle(pool)) {
      if (items.length >= questionCount) break
      const correct = shuffle(set.rhymes)[0]
      const wrong = shuffle(set.notRhymes).slice(0, 3)
      items.push({ target: set.target, correct, options: shuffle([correct, ...wrong]) })
    }
    return items
  })

  const [q, setQ] = useState(0)
  const [selected, setSelected] = useState(null)
  const [confetti, setConfetti] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = qs[q]

  const handleSelect = (opt) => {
    if (selected !== null) return
    const isCorrect = opt === current.correct
    setSelected(opt)
    if (isCorrect) { setConfetti(true); setScore(s => s + 1) }
    onAnswer(isCorrect, yearGroup)

    setTimeout(() => {
      setSelected(null)
      setConfetti(false)
      if (q + 1 >= qs.length) setDone(true)
      else setQ(qq => qq + 1)
    }, 1200)
  }

  if (done) {
    return (
      <div className="card anim-slide-up" style={{ textAlign: 'center', padding: 32 }}>
        <div style={{ fontSize: '4rem', marginBottom: 12 }}>
          {score >= qs.length * 0.8 ? '🎵' : score >= qs.length * 0.5 ? '⭐' : '💪'}
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: 8 }}>
          {score >= qs.length * 0.8 ? 'Rhyme Master!' : score >= qs.length * 0.5 ? 'Great rhyming!' : 'Keep practising!'}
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

      <div className="card anim-slide-up" style={{ marginBottom: 12, textAlign: 'center' }}>
        <p style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, fontSize: '0.9rem' }}>
          🎵 Which word rhymes with…
        </p>
        <div className="word-display">{current.target}</div>
      </div>

      <div className="answer-grid">
        {current.options.map((opt) => {
          let cls = 'btn-answer'
          if (selected) {
            if (opt === current.correct) cls += ' correct'
            else if (opt === selected) cls += ' wrong'
          }
          return (
            <button
              key={opt}
              className={cls}
              onClick={() => handleSelect(opt)}
              disabled={!!selected}
            >
              <span style={{ fontSize: '1.8rem', fontWeight: 900 }}>{opt}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
