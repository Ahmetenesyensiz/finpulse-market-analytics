import { useAnalytics } from '../hooks/useAnalytics'
import { TrendingUp, TrendingDown, Minus, RefreshCw, Activity } from 'lucide-react'

const COIN_COLORS = {
  BTCUSDT: '#f97316',
  ETHUSDT: '#6366f1',
  BNBUSDT: '#eab308',
  SOLUSDT: '#8b5cf6',
  XRPUSDT: '#06b6d4',
}

const COIN_NAMES = {
  BTCUSDT: 'Bitcoin',
  ETHUSDT: 'Ethereum',
  BNBUSDT: 'BNB',
  SOLUSDT: 'Solana',
  XRPUSDT: 'XRP',
}

function TrendIcon({ trend }) {
  if (trend === 'YUKSELIS') return <TrendingUp size={14} color="#22c55e" />
  if (trend === 'DUSUS') return <TrendingDown size={14} color="#ef4444" />
  return <Minus size={14} color="#64748b" />
}

function RsiBadge({ signal }) {
  const config = {
    ASIRI_ALIM: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.3)', color: '#ef4444', label: 'Aşırı Alım' },
    ASIRI_SATIM: { bg: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.3)', color: '#22c55e', label: 'Aşırı Satım' },
    NORMAL: { bg: 'rgba(100,116,139,0.15)', border: 'rgba(100,116,139,0.3)', color: '#64748b', label: 'Normal' },
  }
  const c = config[signal] || config.NORMAL
  return (
    <span style={{
      background: c.bg, border: `1px solid ${c.border}`, color: c.color,
      padding: '3px 10px', borderRadius: 100, fontSize: '0.72rem', fontWeight: 600
    }}>
      {c.label}
    </span>
  )
}

export default function Dashboard() {
  const { data, loading, lastUpdated } = useAnalytics()

  return (
    <div style={{ padding: '32px 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--fp-text)', letterSpacing: '-0.5px' }}>
            Piyasa Özeti
          </h1>
          <p style={{ color: 'var(--fp-muted)', fontSize: '0.85rem', marginTop: 4 }}>
            Binance WebSocket — Gerçek Zamanlı
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--fp-muted)', fontSize: '0.8rem' }}>
          <RefreshCw size={13} />
          {lastUpdated ? `Son güncelleme: ${lastUpdated.toLocaleTimeString('tr-TR')}` : 'Yükleniyor...'}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px', color: 'var(--fp-muted)' }}>
          <Activity size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
          <div>Veriler yükleniyor...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {data.map(coin => (
            <div key={coin.symbol} style={{
              background: 'var(--fp-surface)', border: '1px solid var(--fp-border)',
              borderRadius: 16, padding: 24, transition: 'all 0.2s',
              borderTop: `2px solid ${COIN_COLORS[coin.symbol] || '#3b82f6'}`
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = COIN_COLORS[coin.symbol] || '#3b82f6'}
            onMouseLeave={e => { 
              e.currentTarget.style.borderColor = 'var(--fp-border)'; 
              e.currentTarget.style.borderTopColor = COIN_COLORS[coin.symbol] || '#3b82f6' 
            }}>
              {/* Coin Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: `${COIN_COLORS[coin.symbol]}20`,
                    border: `1px solid ${COIN_COLORS[coin.symbol]}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 800, color: COIN_COLORS[coin.symbol]
                  }}>
                    {coin.symbol.replace('USDT', '')}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{COIN_NAMES[coin.symbol]}</div>
                    <div style={{ color: 'var(--fp-muted)', fontSize: '0.75rem' }}>{coin.symbol}</div>
                  </div>
                </div>
                <RsiBadge signal={coin.rsiSignal} />
              </div>

              {/* Price */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-1px', color: 'var(--fp-text)' }}>
                  ${coin.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                  <TrendIcon trend={coin.trend} />
                  <span style={{
                    color: coin.priceChangePercent >= 0 ? '#22c55e' : '#ef4444',
                    fontSize: '0.85rem', fontWeight: 600
                  }}>
                    {coin.priceChangePercent >= 0 ? '+' : ''}{coin.priceChangePercent.toFixed(2)}%
                  </span>
                  <span style={{ color: 'var(--fp-muted)', fontSize: '0.8rem' }}>24s</span>
                </div>
              </div>

              {/* Indicators */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { label: 'RSI (14)', value: coin.rsi.toFixed(1), color: coin.rsi > 70 ? '#ef4444' : coin.rsi < 30 ? '#22c55e' : 'var(--fp-text)' },
                  { label: 'MA (20)', value: `$${coin.movingAverage20.toLocaleString('en-US', { maximumFractionDigits: 2 })}`, color: 'var(--fp-text)' },
                  { label: 'BB Üst', value: `$${coin.bollingerUpper.toLocaleString('en-US', { maximumFractionDigits: 2 })}`, color: '#ef4444' },
                  { label: 'BB Alt', value: `$${coin.bollingerLower.toLocaleString('en-US', { maximumFractionDigits: 2 })}`, color: '#22c55e' },
                ].map(item => (
                  <div key={item.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ color: 'var(--fp-muted)', fontSize: '0.72rem', fontWeight: 600, marginBottom: 4 }}>
                      {item.label}
                    </div>
                    <div style={{ color: item.color, fontWeight: 700, fontSize: '0.88rem' }}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Anomaly */}
              {coin.anomaly && (
                <div style={{
                  marginTop: 12, background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8,
                  padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <Activity size={13} color="#ef4444" />
                  <span style={{ color: '#ef4444', fontSize: '0.78rem', fontWeight: 600 }}>
                    Anomali Tespit Edildi
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
