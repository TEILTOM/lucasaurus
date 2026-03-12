import { useEffect, useState } from 'react'

const COLOURS = ['#7c3aed', '#ec4899', '#f59e0b', '#16a34a', '#2563eb', '#ea580c', '#a855f7']

export default function Confetti({ active }) {
  const [pieces, setPieces] = useState([])

  useEffect(() => {
    if (!active) { setPieces([]); return }
    const newPieces = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.6,
      duration: 1.5 + Math.random() * 1.5,
      size: 6 + Math.random() * 10,
      color: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      rotation: Math.random() * 360,
    }))
    setPieces(newPieces)
    const t = setTimeout(() => setPieces([]), 3000)
    return () => clearTimeout(t)
  }, [active])

  return (
    <>
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}vw`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </>
  )
}
