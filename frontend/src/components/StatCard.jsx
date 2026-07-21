import '../css/StatCard.css'

export default function StatCard({ icon: Icon, label, value, accent = 'brand' }) {
  const ring = accent === 'gold' ? 'stat-card-icon-gold' : accent === 'accent' ? 'stat-card-icon-accent' : 'stat-card-icon-brand'
  return (
    <div className="stat-card">
      <div className={`stat-card-icon ${ring}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="stat-card-value">{value}</p>
        <p className="stat-card-label">{label}</p>
      </div>
    </div>
  )
}
