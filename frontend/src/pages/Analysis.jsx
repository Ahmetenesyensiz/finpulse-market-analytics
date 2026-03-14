import { useState, useEffect } from 'react'
import { useAnalytics } from '../hooks/useAnalytics'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import axios from 'axios'

const API = ''

const COIN_COLORS = {
  BTCUSDT: '#f97316', ETHUSDT: '#6366f1',
  BNBUSDT: '#eab308', SOLUSDT: '#8b5cf6', XRPUSDT: '#06b6d4',
}

export default function Analysis() {
  const { data } = useAnalytics()
  const [selected, setSelected] = useState('BTCUSDT')
  const [history, setHistory] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/analytics/history/${selected}`)
        const prices = res.data.prices || []
        setHistory(prices.map((p, i) => ({ index: i + 1, price: p })))
      } catch (err) {
        console.error(err)
      }
    }
    load()
    const interval = setInterval(load, 2000)
    return () => clearInterval(interval)
  }, [selected])

  const coin = data.find(d => d.symbol === selected)

  return (
    <div style={{ padding: '32px 40px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.5px' }}>Teknik Analiz</h1>
        <p style={{ color: 'var(--fp-muted)', fontSize: '0.85rem', marginTop: 4 }}>
          RSI, Bollinger Bands ve Hareketli Ortalama
        </p>
      </div>

      {/* Coin Seçici */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
        {['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'].map(sym => (
          <button key={sym} onClick={() => setSelected(sym)} style={{
            padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: selected === sym ? COIN_COLORS[sym] : 'var(--fp-surface)',
            color: selected === sym ? '#fff' : 'var(--fp-muted)',
            fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
            border: `1px solid ${selected === sym ? COIN_COLORS[sym] : 'var(--fp-border)'}`
          }}>
            {sym.replace('USDT', '')}
          </button>
        ))}
      </div>

      {coin && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Güncel Fiyat', value: `$${coin.currentPrice.toLocaleString('en-US', { maximumFractionDigits: 2 })}`, color: COIN_COLORS[selected] },
            { label: 'RSI (14)', value: coin.rsi.toFixed(2), color: coin.rsi > 70 ? '#ef4444' : coin.rsi < 30 ? '#22c55e' : 'var(--fp-text)' },
            { label: 'MA (20)', value: `$${coin.movingAverage20.toFixed(2)}`, color: 'var(--fp-text)' },
            { label: 'Sinyal', value: coin.rsiSignal === 'ASIRI_ALIM' ? 'Aşırı Alım' : coin.rsiSignal === 'ASIRI_SATIM' ? 'Aşırı Satım' : 'Normal', color: coin.rsiSignal === 'ASIRI_ALIM' ? '#ef4444' : coin.rsiSignal === 'ASIRI_SATIM' ? '#22c55e' : '#64748b' },
          ].map(item => (
            <div key={item.label} style={{ background: 'var(--fp-surface)', border: '1px solid var(--fp-border)', borderRadius: 12, padding: '20px 24px' }}>
              <div style={{ color: 'var(--fp-muted)', fontSize: '0.78rem', fontWeight: 600, marginBottom: 8 }}>
                {item.label}
              </div>
              <div style={{ color: item.color, fontWeight: 800, fontSize: '1.3rem' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grafik */}
      <div style={{ background: 'var(--fp-surface)', border: '1px solid var(--fp-border)', borderRadius: 16, padding: 28 }}>
        <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>
            {selected.replace('USDT', '')} Fiyat Geçmişi
          </h2>
          <span style={{ color: 'var(--fp-muted)', fontSize: '0.78rem' }}>
            {history.length} kayıt
          </span>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={history}>
            <XAxis dataKey="index" hide />
            <YAxis 
              domain={['auto', 'auto']} 
              tickFormatter={v => `$${v.toLocaleString()}`} 
              tick={{ fill: '#64748b', fontSize: 11 }} 
              axisLine={false} 
              tickLine={false} 
            />
            <Tooltip
              contentStyle={{ background: '#111118', border: '1px solid #1e1e2e', borderRadius: 8 }}
              labelFormatter={v => `Kayıt #${v}`}
              formatter={v => [`$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`, 'Fiyat']}
            />
            {coin && <ReferenceLine y={coin.movingAverage20} stroke="#64748b" strokeDasharray="4 4" label={{ value: 'MA20', fill: '#64748b', fontSize: 10 }} />}
            {coin && <ReferenceLine y={coin.bollingerUpper} stroke="#ef444460" strokeDasharray="3 3" />}
            {coin && <ReferenceLine y={coin.bollingerLower} stroke="#22c55e60" strokeDasharray="3 3" />}
            <Line type="monotone" dataKey="price" stroke={COIN_COLORS[selected]} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>

        <div style={{ display: 'flex', gap: 20, marginTop: 16, justifyContent: 'center' }}>
          {[
            { color: COIN_COLORS[selected], label: 'Fiyat' },
            { color: '#64748b', label: 'MA20', dashed: true },
            { color: '#ef4444', label: 'BB Üst', dashed: true },
            { color: '#22c55e', label: 'BB Alt', dashed: true },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 20, height: 2, background: item.color, opacity: item.dashed ? 0.6 : 1 }} />
              <span style={{ color: 'var(--fp-muted)', fontSize: '0.75rem' }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
