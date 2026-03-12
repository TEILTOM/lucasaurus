import { useState, useRef, useEffect } from 'react'
import { WORDS } from '../data/words.js'
import Confetti from './Confetti.jsx'

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

function buildLetterChoices(word) {
  const letters = word.split('')
  // Add 4 random extra letters
  const extra = 'abcdefghijklmnoprstw'.split('').filter(c => !letters.includes(c))
  const extras = shuffle(extra).slice(0, Math.min(4, Math.max(0, 10 - letters.length)))
  return shuffle([...letters, ...extras])
}

export default function SpellingBee({ yearGroup, onAnswer, questionCount = 8 }) {
  const pool = WORDS[yearGroup] ?? WORDS['F']
  const [qs] = useState(() => shuffle(pool).slice(0, Math.min(questionCount, pool.length)))
  const [q, setQ] = useState(0)
  const [typed, setTyped] = useState([])
  const [choices, setChoices] = useState([])
  const [used, setUsed] = useState([])
  const [status, setStatus] = useState(null) // null | 'correct' | 'wrong'
  const [confetti, setConfetti] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = qs[q]

  useEffect(() => {
    if (current) {
      setChoices(buildLetterChoices(current.word))
      setTyped([])
      setUsed([])
      setStatus(null)
    }
  }, [q, current])

  const addLetter = (letter, idx) => {
    if (status) return
    setTyped(t => [...t, letter])
    setUsed(u => [...u, idx])
  }

  const removeLast = () => {
    if (status || typed.length === 0) return
    const lastUsedIdx = used[used.length - 1]
    setTyped(t => t.slice(0, -1))
    setUsed(u => u.slice(0, -1))
  }

  const checkAnswer = () => {
    if (status) return
    const answer = typed.join('')
    const isCorrect = answer === current.word
    setStatus(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) { setConfetti(true); setScore(s => s + 1) }
    onAnswer(isCorrect, yearGroup)

    setTimeout(() => {
      setStatus(null)
      setConfetti(false)
      if (q + 1 >= qs.length) setDone(true)
      else setQ(qq => qq + 1)
    }, 1400)
  }

  if (done) {
    return (
      <div className="card anim-slide-up" style={{ textAlign: 'center', padding: 32 }}>
        <div style={{ fontSize: '4rem', marginBottom: 12 }}>
          {score >= qs.length * 0.8 ? '🐝' : score >= qs.length * 0.5 ? '⭐' : '💪'}
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: 8 }}>
          {score >= qs.length * 0.8 ? 'Spelling Bee Champion!' : score >= qs.length * 0.5 ? 'Great spelling!' : 'Keep practising!'}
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
        <p style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, fontSize: '0.9rem' }}>
          🐝 Spell this word!
        </p>
        <div className="emoji-display" style={{ fontSize: 'clamp(3rem, 12vw, 6rem)', marginBottom: 8 }}>{current.emoji}</div>
        <p className="hint-text" style={{ marginBottom: 12 }}>{current.hint}</p>

        {/* Answer display */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 16, minHeight: 60 }}>
          {Array.from({ length: current.word.length }, (_, i) => (
            <div
              key={i}
              className="letter-tile"
              style={{
                background: status === 'correct' ? '#dcfce7' : status === 'wrong' ? '#fee2e2' : typed[i] ? 'var(--purple)' : '#f5f3ff',
                color: status === 'correct' ? 'var(--green)' : status === 'wrong' ? 'var(--red)' : typed[i] ? '#fff' : 'var(--purple)',
                borderColor: status === 'correct' ? 'var(--green)' : status === 'wrong' ? 'var(--red)' : typed[i] ? 'var(--purple-dark)' : '#c4b5fd',
                animation: status === 'wrong' ? 'shake 0.4s ease' : undefined,
              }}
            >
              {status === 'wrong' ? current.word[i] : (typed[i] ?? '')}
            </div>
          ))}
        </div>
      </div>

      {/* Letter choices */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {choices.map((letter, idx) => (
            <button
              key={idx}
              className={`letter-tile${used.includes(idx) ? ' placed' : ''}`}
              onClick={() => addLetter(letter, idx)}
              disabled={used.includes(idx) || !!status}
              style={{ cursor: used.includes(idx) ? 'default' : 'pointer', opacity: used.includes(idx) ? 0.4 : 1 }}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn btn-ghost"
          onClick={removeLast}
          disabled={typed.length === 0 || !!status}
          style={{ flex: 1 }}
        >
          ⌫ Delete
        </button>
        <button
          className="btn btn-primary"
          onClick={checkAnswer}
          disabled={typed.length !== current.word.length || !!status}
          style={{ flex: 2 }}
        >
          Check ✓
        </button>
      </div>
    </>
  )
}
