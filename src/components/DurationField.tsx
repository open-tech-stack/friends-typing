'use client'

import { useEffect, useState } from 'react'
import { durationBounds, formatDuration, parseDuration, validateDuration } from '@/lib/duration'
import { fieldClass } from '@/components/TextPicker'

/**
 * Durée saisie librement (« 45 », « 90 s », « 1:30 », « 2 min ») mais validée par rapport à la longueur du texte :
 * ni 1 s, ni 2 h. Appelle `onChange(secondes | null)` — `null` tant que la saisie n'est pas réaliste.
 */
export default function DurationField({ totalChars, initial = 60, onChange, disabled }: { totalChars: number; initial?: number; onChange: (sec: number | null) => void; disabled?: boolean }) {
  const [raw, setRaw] = useState(String(initial))
  const sec = parseDuration(raw)
  const error = totalChars > 0 ? validateDuration(sec, totalChars) : null
  const { minSec, maxSec } = durationBounds(totalChars || 1000)

  useEffect(() => { onChange(error || !Number.isFinite(sec) ? null : sec) }, [sec, error]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <label className="block text-xs text-muted">Durée
        <input disabled={disabled} value={raw} onChange={(e) => setRaw(e.target.value)} inputMode="text" placeholder="ex. 45, 90 s, 1:30, 2 min" aria-invalid={!!error}
          className={`${fieldClass} mt-1 ${error ? 'border-red-500/70 focus:ring-red-500/40' : ''}`} />
      </label>
      {error
        ? <p className="mt-1 text-xs text-red-500">{error}</p>
        : <p className="mt-1 text-xs text-muted">{Number.isFinite(sec) ? `= ${formatDuration(sec)} · ` : ''}entre {formatDuration(minSec)} et {formatDuration(maxSec)} pour ce texte</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {[30, 60, 120, 180, 300].filter((v) => v >= minSec && v <= maxSec).map((v) => (
          <button key={v} type="button" disabled={disabled} onClick={() => setRaw(String(v))}
            className={`rounded-full border px-2.5 py-0.5 text-xs transition ${sec === v ? 'border-brand bg-brand/10 text-brand' : 'border-line text-muted hover:border-brand/50'}`}>{formatDuration(v)}</button>
        ))}
      </div>
    </div>
  )
}
