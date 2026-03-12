import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'luca-reading-game'

const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000]

function getLevelFromXP(xp) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1
  }
  return 1
}

function getXPForNextLevel(level) {
  return LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
}

const DEFAULT_STATE = {
  xp: 0,
  stars: 0,
  streak: 0,
  maxStreak: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  badges: [],
  yearGroupProgress: { F: 0, Y1: 0, Y2: 0, Y3: 0, Y4: 0, Y5: 0, Y6: 0 },
  lastPlayed: null,
}

const BADGES = [
  { id: 'first_star', name: 'First Star', emoji: '⭐', desc: 'Get your first star!', condition: s => s.stars >= 1 },
  { id: 'streak_3', name: 'On Fire!', emoji: '🔥', desc: 'Get a 3 answer streak', condition: s => s.streak >= 3 },
  { id: 'streak_5', name: 'Blazing!', emoji: '🌟', desc: 'Get a 5 answer streak', condition: s => s.streak >= 5 },
  { id: 'streak_10', name: 'Unstoppable!', emoji: '💫', desc: 'Get a 10 answer streak', condition: s => s.streak >= 10 },
  { id: 'xp_100', name: 'Rising Star', emoji: '🌠', desc: 'Earn 100 XP', condition: s => s.xp >= 100 },
  { id: 'xp_500', name: 'Word Wizard', emoji: '🪄', desc: 'Earn 500 XP', condition: s => s.xp >= 500 },
  { id: 'xp_1000', name: 'Reading Hero', emoji: '🦸', desc: 'Earn 1000 XP', condition: s => s.xp >= 1000 },
  { id: 'correct_10', name: 'Ten Right!', emoji: '✅', desc: 'Answer 10 correctly', condition: s => s.totalCorrect >= 10 },
  { id: 'correct_50', name: 'Fifty Club', emoji: '🏅', desc: 'Answer 50 correctly', condition: s => s.totalCorrect >= 50 },
  { id: 'correct_100', name: 'Century!', emoji: '💯', desc: 'Answer 100 correctly', condition: s => s.totalCorrect >= 100 },
]

export function useGameState() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE
    } catch {
      return DEFAULT_STATE
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const checkBadges = useCallback((newState) => {
    const newBadges = []
    for (const badge of BADGES) {
      if (!newState.badges.includes(badge.id) && badge.condition(newState)) {
        newBadges.push(badge.id)
      }
    }
    return newBadges
  }, [])

  const recordAnswer = useCallback((correct, yearGroup) => {
    setState(prev => {
      const newStreak = correct ? prev.streak + 1 : 0
      const xpGain = correct ? Math.min(10 + newStreak * 2, 30) : 0
      const starsGain = correct && newStreak > 0 && newStreak % 3 === 0 ? 1 : 0

      const newState = {
        ...prev,
        xp: prev.xp + xpGain,
        stars: prev.stars + starsGain,
        streak: newStreak,
        maxStreak: Math.max(prev.maxStreak, newStreak),
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
        totalAnswered: prev.totalAnswered + 1,
        yearGroupProgress: {
          ...prev.yearGroupProgress,
          [yearGroup]: prev.yearGroupProgress[yearGroup] + (correct ? 1 : 0),
        },
        lastPlayed: new Date().toISOString(),
      }

      const newBadges = checkBadges(newState)
      if (newBadges.length > 0) {
        newState.badges = [...newState.badges, ...newBadges]
        newState._newBadges = newBadges
      }

      return newState
    })
  }, [checkBadges])

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE)
  }, [])

  const level = getLevelFromXP(state.xp)
  const xpForNext = getXPForNextLevel(level)
  const xpForCurrent = LEVEL_THRESHOLDS[level - 1] ?? 0
  const levelProgress = xpForNext > xpForCurrent
    ? ((state.xp - xpForCurrent) / (xpForNext - xpForCurrent)) * 100
    : 100

  return {
    ...state,
    level,
    xpForNext,
    levelProgress,
    recordAnswer,
    resetProgress,
    BADGES,
  }
}
