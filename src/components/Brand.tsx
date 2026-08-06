export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? 'brand--compact' : ''}`}>
      <div className="brand__mark"><span /><span /><span /></div>
      {!compact && <div><strong>Nexus</strong><small>IDENTITY CLOUD</small></div>}
    </div>
  )
}
