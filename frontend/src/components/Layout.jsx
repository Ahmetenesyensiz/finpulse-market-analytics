import { Outlet, NavLink } from 'react-router-dom'
import { LayoutDashboard, BarChart2, Bell, Activity } from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/analysis', icon: BarChart2, label: 'Analiz' },
  { to: '/alerts', icon: Bell, label: 'Alarmlar' },
]

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: 'var(--fp-surface)',
        borderRight: '1px solid var(--fp-border)',
        display: 'flex', flexDirection: 'column', flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px', borderBottom: '1px solid var(--fp-border)',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Activity size={18} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--fp-text)', letterSpacing: '-0.5px' }}>
              FinPulse
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--fp-muted)' }}>Market Analytics</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '12px', flex: 1 }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--fp-muted)', letterSpacing: '0.1em', padding: '8px 10px', marginBottom: 4 }}>
            MENÜ
          </div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8, marginBottom: 4,
              textDecoration: 'none', transition: 'all 0.2s',
              background: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
              color: isActive ? '#3b82f6' : 'var(--fp-muted)',
              borderLeft: isActive ? '2px solid #3b82f6' : '2px solid transparent',
              fontSize: '0.88rem', fontWeight: 500
            })}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Status */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--fp-border)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)',
            borderRadius: 8, padding: '8px 12px'
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e' }} />
            <span style={{ color: '#22c55e', fontSize: '0.78rem', fontWeight: 500 }}>Sistem Aktif</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--fp-bg)' }}>
        <Outlet />
      </main>
    </div>
  )
}
