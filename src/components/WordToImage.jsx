import { useState, useEffect, useCallback } from 'react'
import { WORDS } from '../data/words.js'
import Confetti from './Confetti.jsx'

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

function getOptions(correct, pool, count = 4) {
  const others = shuffle(pool.filter(w => w.word !== correct.word)).slice(0, count - 1)
  return shuffle([correct, ...others])
}

export default function WordToImage({ yearGroup, onAnswer, questionCount = 10 }) {
  const [q, setQ] = useState(0)
  const [options, setOptions] = useState([])
  const [selected, setSelected] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [correct, setCorrect] = useState(null)
  const [confetti, setConfetti] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const pool = WORDS[yearGroup] ?? WORDS['F']

  const questions = useCallback(() => {
    return shuffle(pool).slice(0, Math.min(questionCount, pool.length))
  }, [pool, questionCount])

  const [qs] = useState(() => questions())
  const current = qs[q]

  useEffect(() => {
    if (current) setOptions(getOptions(current, pool))
  }, [current, pool])

  const handleSelect = (opt) => {
    if (selected !== null) return
    const isCorrect = opt.word === current.word
    setSelected(opt.word)
    setCorrect(isCorrect)
    if (isCorrect) { setConfetti(true); setScore(s => s + 1) }
    onAnswer(isCorrect, yearGroup)

    setTimeout(() => {
      setShowFeedback(false)
      setSelected(null)
      setCorrect(null)
      setConfetti(false)
      if (q + 1 >= qs.length) { setDone(true) } else { setQ(qq => qq + 1) }
    }, 1200)
  }

  if (done) {
    return (
      <div className="card anim-slide-up" style={{ textAlign: 'center', padding: 32 }}>
        <div style={{ fontSize: '4rem', marginBottom: 12 }}>
          {score >= qs.length * 0.8 ? '🏆' : score >= qs.length * 0.5 ? '⭐' : '💪'}
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: 8 }}>
          {score >= qs.length * 0.8 ? 'Amazing!' : score >= qs.length * 0.5 ? 'Great job!' : 'Keep going!'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: 24 }}>
          You got <strong>{score}</strong> out of <strong>{qs.length}</strong> right!
        </p>
        <div className="stars-row" style={{ marginBottom: 24 }}>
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

      {/* Progress */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
          <span>Question {q + 1} / {qs.length}</span>
          <span>✅ {score} right</span>
        </div>
        <div className="progress-wrap">
          <div className="progress-fill" style={{ width: `${((q) / qs.length) * 100}%` }} />
        </div>
      </div>

      <div className="card anim-slide-up" style={{ marginBottom: 12 }}>
        <p style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, fontSize: '0.9rem' }}>
          Which picture matches this word?
        </p>
        <div className="word-display">{current.word}</div>
        {current.hint && <p className="hint-text">{current.hint}</p>}
      </div>

      <div className="answer-grid">
        {options.map((opt) => {
          let cls = 'btn-answer'
          if (selected) {
            if (opt.word === current.word) cls += ' correct'
            else if (opt.word === selected) cls += ' wrong'
          }
          return (
            <button
              key={opt.word}
              className={cls}
              onClick={() => handleSelect(opt)}
              disabled={!!selected}
            >
              <span style={{ fontSize: '3.5rem', lineHeight: 1 }}>{opt.emoji}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
