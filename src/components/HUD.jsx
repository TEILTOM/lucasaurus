export default function HUD({ xp, stars, streak, level, levelProgress, onBack }) {
  return (
    <div className="hud">
      <button
        onClick={onBack}
        className="btn btn-ghost"
        style={{ padding: '6px 14px', fontSize: '0.85rem', flexShrink: 0 }}
      >
        ← Menu
      </button>

      <div className="hud-stat">
        <span className="icon">⚡</span>
        <span>Lv.{level}</span>
      </div>

      <div className="xp-bar-wrap" title={`${xp} XP`}>
        <div className="xp-bar" style={{ width: `${levelProgress}%` }} />
      </div>

      <div className="hud-stat">
        <span className="icon">⭐</span>
        <span>{stars}</span>
      </div>

      {streak >= 2 && (
        <div className="streak-badge">
          🔥 {streak}
        </div>
      )}
    </div>
  )
}
