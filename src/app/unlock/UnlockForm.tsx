'use client'

import { useRef, useState } from 'react'

export default function UnlockForm() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: code }),
      })
      const data = await res.json()
      if (data.success) {
        // Full navigation so middleware re-evaluates with the new cookie.
        window.location.assign('/')
        return
      }
      setError('Incorrect access code.')
      setCode('')
      inputRef.current?.focus()
    } catch {
      setError('Could not verify. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: 400,
          width: '100%',
          background: 'var(--panel)',
          border: '1px solid var(--line)',
          borderRadius: 8,
          padding: 32,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
          }}
        >
          PCM
        </div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--text)',
            marginTop: 4,
          }}
        >
          Market Onboarding Hub
        </div>

        <div style={{ height: 1, background: 'var(--line)', margin: '20px 0' }} />

        <label
          htmlFor="access-code"
          style={{ fontSize: 13, color: 'var(--text-muted)' }}
        >
          Access code
        </label>
        <input
          id="access-code"
          ref={inputRef}
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoFocus
          autoComplete="off"
          className="w-full text-[#101828] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 14,
            padding: '10px 12px',
            border: '1px solid var(--line)',
            borderRadius: 6,
            marginTop: 6,
          }}
        />

        {error && (
          <p style={{ color: 'var(--blocker)', fontSize: 13, marginTop: 8 }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full"
          style={{
            background: 'var(--ink)',
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 500,
            paddingTop: 10,
            paddingBottom: 10,
            borderRadius: 6,
            marginTop: 16,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? 'default' : 'pointer',
          }}
        >
          {loading ? 'Checking…' : 'Continue'}
        </button>

        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>
          Your answers are saved only in this browser on this device. Nothing is transmitted to
          or stored on a server. Download a progress file to move your work to another machine.
        </p>
      </form>
    </div>
  )
}
