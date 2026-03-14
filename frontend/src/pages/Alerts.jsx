import { useState, useEffect } from 'react'
import { useAnalytics } from '../hooks/useAnalytics'
import { Bell, Plus, Trash2, Zap } from 'lucide-react'
import axios from 'axios'

const API = ''

export default function Alerts() {
  const { data } = useAnalytics()
  const [rules, setRules] = useState([])
  const [triggered, setTriggered] = useState([])
  const [form, setForm] = useState({ symbol: 'BTCUSDT', condition: 'BELOW', targetPrice: '' })

  const loadRules = async () => {
    try {
      const res = await axios.get(`${API}/api/alerts`)
      setRules(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadRules()

    // WebSocket bağlantısı
    const SockJS = window.SockJS
    if (!SockJS) return

    const sock = new SockJS('/ws')
    const stomp = window.Stomp.over(sock)

    stomp.connect({}, () => {
      stomp.subscribe('/topic/alerts', msg => {
        const event = JSON.parse(msg.body)
        setTriggered(prev => [event, ...prev].slice(0, 20))
      })
    })

    return () => stomp.disconnect()
  }, [])

  const createRule = async () => {
    if (!form.targetPrice) return
    try {
      await axios.post(`${API}/api/alerts`, {
        symbol: form.symbol,
        condition: form.condition,
        targetPrice: parseFloat(form.targetPrice),
        message: `${form.symbol} ${form.condition === 'ABOVE' ? 'üzerine' : 'altına'} ${form.targetPrice} geçti`
      })
      setForm(f => ({ ...f, targetPrice: '' }))
      loadRules()
    } catch (err) {
      console.error(err)
    }
  }

  const deleteRule = async (id) => {
    await axios.delete(`${API}/api/alerts/${id}`)
    loadRules()
  }

  return (
    <div style={{ padding: '32px 40px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.5px' }}>Fiyat Alarmları</h1>
        <p style={{ color: 'var(--fp-muted)', fontSize: '0.85rem', marginTop: 4 }}>
          Anlık WebSocket bildirimleri
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Alarm Oluştur */}
        <div style={{ background: 'var(--fp-surface)', border: '1px solid var(--fp-border)', borderRadius: 16, padding: 28 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={16} color="#3b82f6" /> Yeni Alarm
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'KOİN', field: 'symbol', type: 'select', options: ['BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT','XRPUSDT'] },
              { label: 'KOŞUL', field: 'condition', type: 'select', options: ['ABOVE', 'BELOW'], labels: ['Üzerine çıkarsa', 'Altına inerse'] },
            ].map(item => (
              <div key={item.field}>
                <label style={{ display: 'block', color: 'var(--fp-muted)', fontSize: '0.75rem', fontWeight: 600, marginBottom: 8 }}>
                  {item.label}
                </label>
                <select 
                  value={form[item.field]} 
                  onChange={e => setForm(f => ({ ...f, [item.field]: e.target.value }))}
                  style={{ width: '100%', padding: '10px 14px', background: 'var(--fp-bg)', border: '1px solid var(--fp-border)', borderRadius: 8, color: 'var(--fp-text)', fontSize: '0.9rem', outline: 'none' }}
                >
                  {item.options.map((o, i) => <option key={o} value={o}>{item.labels ? item.labels[i] : o.replace('USDT', '')}</option>)}
                </select>
              </div>
            ))}

            <div>
              <label style={{ display: 'block', color: 'var(--fp-muted)', fontSize: '0.75rem', fontWeight: 600, marginBottom: 8 }}>
                HEDEF FİYAT (USD)
              </label>
              <input 
                type="number" 
                value={form.targetPrice} 
                onChange={e => setForm(f => ({ ...f, targetPrice: e.target.value }))}
                placeholder="ör. 70000"
                style={{ width: '100%', padding: '10px 14px', background: 'var(--fp-bg)', border: '1px solid var(--fp-border)', borderRadius: 8, color: 'var(--fp-text)', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = 'var(--fp-border)'}
              />
            </div>

            <button onClick={createRule} style={{
              padding: '12px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              border: 'none', borderRadius: 8, color: '#fff',
              fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', marginTop: 4
            }}>
              Alarm Kur
            </button>
          </div>
        </div>

        {/* Aktif Alarmlar */}
        <div style={{ background: 'var(--fp-surface)', border: '1px solid var(--fp-border)', borderRadius: 16, padding: 28 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={16} color="#eab308" /> Aktif Alarmlar ({rules.length})
          </h2>

          {rules.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--fp-muted)', fontSize: '0.85rem' }}>
              Henüz alarm kurulmadı
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rules.map(rule => (
                <div key={rule.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid var(--fp-border)',
                  borderRadius: 10, padding: '12px 16px'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                      {rule.symbol.replace('USDT', '')}
                    </div>
                    <div style={{ color: 'var(--fp-muted)', fontSize: '0.78rem', marginTop: 3 }}>
                      {rule.condition === 'ABOVE' ? 'Üzerinde' : 'Altında'} ${rule.targetPrice.toLocaleString()}
                    </div>
                  </div>
                  <button onClick={() => deleteRule(rule.id)} style={{
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 6, padding: '6px 8px', cursor: 'pointer', color: '#ef4444'
                  }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tetiklenen Alarmlar */}
      {triggered.length > 0 && (
        <div style={{ marginTop: 24, background: 'var(--fp-surface)', border: '1px solid var(--fp-border)', borderRadius: 16, padding: 28 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={16} color="#ef4444" /> Tetiklenen Alarmlar
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {triggered.map((event, i) => (
              <div key={i} style={{
                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 10, padding: '12px 16px', display: 'flex', justifyContent: 'space-between'
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#ef4444' }}>
                    {event.symbol}
                  </div>
                  <div style={{ color: 'var(--fp-muted)', fontSize: '0.78rem', marginTop: 3 }}>
                    {event.message}
                  </div>
                </div>
                <div style={{ color: 'var(--fp-text)', fontWeight: 700, fontSize: '0.9rem' }}>
                  ${event.price?.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
