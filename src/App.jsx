import { useState } from 'react'
import { useGameState } from './hooks/useGameState.js'
import { YEAR_LABELS } from './data/words.js'
import HUD from './components/HUD.jsx'
import WordToImage from './components/WordToImage.jsx'
import ImageToWord from './components/ImageToWord.jsx'
import RhymeTime from './components/RhymeTime.jsx'
import SpellingBee from './components/SpellingBee.jsx'
import SentenceFill from './components/SentenceFill.jsx'
import Confetti from './components/Confetti.jsx'

const YEAR_COLOURS = {
  F:  { bg: '#fdf4ff', border: '#e9d5ff', pill: '#7c3aed', text: '#fff' },
  Y1: { bg: '#eff6ff', border: '#bfdbfe', pill: '#2563eb', text: '#fff' },
  Y2: { bg: '#f0fdf4', border: '#bbf7d0', pill: '#16a34a', text: '#fff' },
  Y3: { bg: '#fff7ed', border: '#fed7aa', pill: '#ea580c', text: '#fff' },
  Y4: { bg: '#fdf2f8', border: '#fbcfe8', pill: '#ec4899', text: '#fff' },
  Y5: { bg: '#f0f9ff', border: '#bae6fd', pill: '#0284c7', text: '#fff' },
  Y6: { bg: '#fefce8', border: '#fde68a', pill: '#ca8a04', text: '#fff' },
}

const GAME_MODES = [
  { id: 'word-to-image', name: 'Word Hunt',      emoji: '🔍', desc: 'See a word, find the picture' },
  { id: 'image-to-word', name: 'Picture Match',   emoji: '🖼️', desc: 'See a picture, find the word' },
  { id: 'rhyme-time',   name: 'Rhyme Time',      emoji: '🎵', desc: 'Find the rhyming word' },
  { id: 'spelling-bee', name: 'Spelling Bee',    emoji: '🐝', desc: 'Tap letters to spell the word' },
  { id: 'sentence-fill', name: 'Sentence Fill',  emoji: '📝', desc: 'Fill the missing word' },
]

const YEAR_ORDER = ['F', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6']

export default function App() {
  const gameState = useGameState()
  const [screen, setScreen] = useState('home') // home | year-select | game | profile
  const [selectedYear, setSelectedYear] = useState('F')
  const [selectedMode, setSelectedMode] = useState(null)
  const [badgePopup, setBadgePopup] = useState(null)

  const handleAnswer = (correct, yearGroup) => {
    gameState.recordAnswer(correct, yearGroup)
    // Check if new badge earned
    if (gameState._newBadges?.length) {
      const badge = gameState.BADGES.find(b => b.id === gameState._newBadges[0])
      if (badge) setBadgePopup(badge)
    }
  }

  const startGame = (mode) => {
    setSelectedMode(mode)
    setScreen('game')
  }

  const goHome = () => {
    setScreen('home')
    setSelectedMode(null)
  }

  const GameComponent = {
    'word-to-image': WordToImage,
    'image-to-word': ImageToWord,
    'rhyme-time': RhymeTime,
    'spelling-bee': SpellingBee,
    'sentence-fill': SentenceFill,
  }[selectedMode]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Badge popup */}
      {badgePopup && (
        <div
          style={{
            position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)',
            zIndex: 500, animation: 'pop 0.4s ease both',
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            color: '#fff', borderRadius: 20, padding: '16px 24px',
            display: 'flex', alignItems: 'center', gap: 12,
            boxShadow: '0 8px 32px rgba(124,58,237,0.4)',
            maxWidth: 320, width: 'calc(100vw - 32px)',
          }}
          onClick={() => setBadgePopup(null)}
        >
          <span style={{ fontSize: '2.5rem' }}>{badgePopup.emoji}</span>
          <div>
            <div style={{ fontWeight: 900, fontSize: '1rem' }}>New Badge! {badgePopup.name}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>{badgePopup.desc}</div>
          </div>
        </div>
      )}

      {screen !== 'home' && (
        <HUD
          xp={gameState.xp}
          stars={gameState.stars}
          streak={gameState.streak}
          level={gameState.level}
          levelProgress={gameState.levelProgress}
          onBack={goHome}
        />
      )}

      <div style={{ flex: 1, padding: screen === 'home' ? 0 : '20px 16px', maxWidth: 720, margin: '0 auto', width: '100%' }}>
        {screen === 'home' && <HomeScreen gameState={gameState} onStart={() => setScreen('year-select')} onProfile={() => setScreen('profile')} />}
        {screen === 'year-select' && (
          <YearSelect
            selectedYear={selectedYear}
            onSelectYear={setSelectedYear}
            onSelectMode={startGame}
          />
        )}
        {screen === 'game' && GameComponent && (
          <GameComponent
            yearGroup={selectedYear}
            onAnswer={handleAnswer}
            questionCount={10}
          />
        )}
        {screen === 'profile' && <ProfileScreen gameState={gameState} onBack={goHome} />}
      </div>
    </div>
  )
}

// ── Home Screen ──────────────────────────────────────────────────
function HomeScreen({ gameState, onStart, onProfile }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 }}>
      {/* Hero */}
      <div style={{ textAlign: 'center' }}>
        <img
          src="/logo.svg"
          alt="Lucasaurus"
          style={{ width: 'clamp(130px, 35vw, 200px)', height: 'auto', borderRadius: 32, boxShadow: '0 8px 32px rgba(124,58,237,0.35)', marginBottom: 16, animation: 'bounce 2.5s ease infinite' }}
        />
        <h1 style={{ fontSize: 'clamp(2.4rem, 9vw, 4.2rem)', fontWeight: 900, lineHeight: 1, background: 'linear-gradient(135deg, #7c3aed, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-1px' }}>
          Lucasaurus
        </h1>
        <p style={{ color: 'var(--text-muted)', fontWeight: 800, fontSize: '1.05rem', marginTop: 6, letterSpacing: '0.5px' }}>
          Read, Spell, Roar! 🦕
        </p>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ background: '#f5f3ff', borderRadius: 14, padding: '10px 18px', fontWeight: 800, fontSize: '1rem', display: 'flex', gap: 6, alignItems: 'center' }}>
          ⚡ Level {gameState.level}
        </div>
        <div style={{ background: '#fdf4ff', borderRadius: 14, padding: '10px 18px', fontWeight: 800, fontSize: '1rem', display: 'flex', gap: 6, alignItems: 'center' }}>
          ⭐ {gameState.stars} Stars
        </div>
        <div style={{ background: '#fff7ed', borderRadius: 14, padding: '10px 18px', fontWeight: 800, fontSize: '1rem', display: 'flex', gap: 6, alignItems: 'center' }}>
          🔥 Best streak: {gameState.maxStreak}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: 400 }}>
        <button className="btn btn-primary" style={{ flex: 1, fontSize: '1.2rem', padding: '16px 24px' }} onClick={onStart}>
          🎮 Play!
        </button>
        <button className="btn btn-ghost" style={{ padding: '16px 20px', fontSize: '1.2rem' }} onClick={onProfile}>
          🏅
        </button>
      </div>
    </div>
  )
}

// ── Year & Mode Select ───────────────────────────────────────────
function YearSelect({ selectedYear, onSelectYear, onSelectMode }) {
  const col = YEAR_COLOURS[selectedYear]

  return (
    <div style={{ paddingTop: 8 }}>
      <h2 className="screen-title">Choose Your Level</h2>
      <p className="screen-subtitle">Pick your year group, then a game!</p>

      {/* Year group pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 24 }}>
        {YEAR_ORDER.map(yr => {
          const c = YEAR_COLOURS[yr]
          const active = yr === selectedYear
          return (
            <button
              key={yr}
              onClick={() => onSelectYear(yr)}
              style={{
                padding: '10px 16px',
                borderRadius: 12,
                border: `3px solid ${active ? c.pill : '#e0d9ff'}`,
                background: active ? c.pill : '#fff',
                color: active ? c.text : 'var(--text)',
                fontWeight: 900,
                fontSize: '0.9rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.15s',
                transform: active ? 'translateY(-2px)' : 'none',
                boxShadow: active ? `0 4px 12px ${c.pill}44` : 'none',
              }}
            >
              {YEAR_LABELS[yr]}
            </button>
          )
        })}
      </div>

      {/* Game mode cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
        {GAME_MODES.map(mode => (
          <button
            key={mode.id}
            className="game-mode-card anim-slide-up"
            onClick={() => onSelectMode(mode.id)}
          >
            <span className="mode-emoji">{mode.emoji}</span>
            <span className="mode-name">{mode.name}</span>
            <span className="mode-desc">{mode.desc}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Profile / Badges Screen ──────────────────────────────────────
function ProfileScreen({ gameState, onBack }) {
  const accuracy = gameState.totalAnswered > 0
    ? Math.round((gameState.totalCorrect / gameState.totalAnswered) * 100)
    : 0

  return (
    <div style={{ paddingTop: 8 }}>
      <h2 className="screen-title">My Progress</h2>
      <p className="screen-subtitle">Keep going — you're doing great!</p>

      {/* Big level display */}
      <div className="card" style={{ textAlign: 'center', marginBottom: 16, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff' }}>
        <div style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1 }}>Level {gameState.level}</div>
        <div style={{ fontSize: '0.9rem', opacity: 0.85, marginBottom: 12 }}>{gameState.xp} XP total</div>
        <div style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 999, height: 12, overflow: 'hidden' }}>
          <div style={{ width: `${gameState.levelProgress}%`, height: '100%', background: '#fff', borderRadius: 999, transition: 'width 0.6s' }} />
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Stars', value: gameState.stars, emoji: '⭐' },
          { label: 'Best Streak', value: gameState.maxStreak, emoji: '🔥' },
          { label: 'Correct', value: gameState.totalCorrect, emoji: '✅' },
          { label: 'Accuracy', value: `${accuracy}%`, emoji: '🎯' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem' }}>{s.emoji}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--purple)' }}>{s.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Year group progress */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontWeight: 900, marginBottom: 12, fontSize: '1rem' }}>Year Group Progress</h3>
        {YEAR_ORDER.map(yr => {
          const count = gameState.yearGroupProgress[yr] ?? 0
          const col = YEAR_COLOURS[yr]
          return (
            <div key={yr} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ minWidth: 80, fontWeight: 800, fontSize: '0.85rem' }}>{YEAR_LABELS[yr]}</span>
              <div style={{ flex: 1, background: '#f3f0ff', borderRadius: 999, height: 10, overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(count * 5, 100)}%`, height: '100%', background: col.pill, borderRadius: 999, transition: 'width 0.6s' }} />
              </div>
              <span style={{ minWidth: 30, fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'right' }}>{count}</span>
            </div>
          )
        })}
      </div>

      {/* Badges */}
      <div className="card">
        <h3 style={{ fontWeight: 900, marginBottom: 12, fontSize: '1rem' }}>Badges</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {gameState.BADGES.map(badge => {
            const earned = gameState.badges.includes(badge.id)
            return (
              <div key={badge.id} className={`badge-card${earned ? ' earned' : ''}`} style={{ opacity: earned ? 1 : 0.4 }}>
                <span style={{ fontSize: '1.8rem' }}>{badge.emoji}</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{badge.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{badge.desc}</div>
                </div>
                {earned && <span style={{ marginLeft: 'auto', color: 'var(--green)', fontWeight: 900 }}>✓</span>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
