import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw, X } from 'lucide-react'

export function useAnswer(question, key) {
  const [revealed, setRevealed] = useState(null)
  // Cada combinación nueva vuelve a ser una pregunta, incluso si ya se probó antes.
  useEffect(() => {
    setRevealed(null)
  }, [key, question])

  return {
    hidden: question && revealed !== key,
    reveal: () => setRevealed(key),
    hide: () => setRevealed(null),
  }
}

export function RevealButton({ onReveal, label = 'Revelar respuesta' }) {
  return (
    <button type="button" className="reveal-btn" aria-label={label} title={label} onClick={onReveal}>
      ?
    </button>
  )
}

export function Modal({ title, close, children, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className={className} aria-label={title} onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === ref.current) close() }}>
      <div className="modal-body">
        <div className="flex items-center justify-between mb-6">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={close} aria-label="Cerrar"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Loading({ error, retry }) {
  return (
    <div className="panel loading flex flex-wrap items-center justify-center gap-3" role="status">
      {error || 'Cargando ejercicios…'}
      {error && <button className="btn secondary" onClick={retry}><RefreshCw />Reintentar</button>}
    </div>
  )
}

export function PresentationSteps({ index, count, select }) {
  useEffect(() => {
    function onKey(event) {
      if (event.target.closest('dialog, input, select, textarea') || event.altKey || event.metaKey) return
      if (event.key === 'ArrowRight') select((index + 1) % count)
      if (event.key === 'ArrowLeft') select((index + count - 1) % count)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, count, select])

  return (
    <div className="steps flex items-center justify-center gap-5">
      <button className="btn secondary" onClick={() => select((index + count - 1) % count)}>
        <ChevronLeft />Anterior
      </button>
      <span aria-live="polite">{index + 1} / {count}</span>
      <button className="btn primary" onClick={() => select((index + 1) % count)}>
        Siguiente<ChevronRight />
      </button>
    </div>
  )
}
