import { useState } from 'react'
import { Save } from 'lucide-react'
import { Modal } from '../ui'
import { saveExercise } from '../api'
import { comparisons } from './examples'

export function ExerciseForm({ close, add, browserStorage }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    const exercise = Object.fromEntries(new FormData(event.currentTarget))
    exercise.initial = Number(exercise.initial)
    exercise.threshold = Number(exercise.threshold)
    setBusy(true)
    setError('')
    try {
      const chart = await saveExercise(exercise)
      add(chart)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <Modal title="Crear ejercicio" close={() => { if (!busy) close() }}>
      <form onSubmit={submit} className="exercise-form">
        <label>Título del ejercicio
          <input name="title" placeholder="¿Aprobó el examen?" required maxLength={70} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>Variable
            <input name="variable" required maxLength={16} pattern="[a-zA-Z][a-zA-Z0-9_]*"
              title="Empezá con una letra y usá letras sin tilde, números o guion bajo." placeholder="nota" />
          </label>
          <label>Valor inicial<input name="initial" type="number" required min="-99999" max="99999" placeholder="8" /></label>
          <label>Comparación
            <select name="operator">
              {Object.entries(comparisons).map(([id, op]) => <option key={id} value={id}>{op.symbol}</option>)}
            </select>
          </label>
          <label>Valor límite<input name="threshold" type="number" required min="-99999" max="99999" placeholder="6" /></label>
        </div>
        <label>Mensaje si se cumple<input name="yes" placeholder="Aprobado" maxLength={32} required /></label>
        <label>Mensaje si no se cumple<input name="no" placeholder="A recuperar" maxLength={32} required /></label>
        {browserStorage && <p>El ejercicio se guardará solo en este navegador y en este sitio.</p>}
        {error && <p role="alert" className="error">{error}</p>}
        <button disabled={busy} className="btn primary"><Save />{busy ? 'Guardando…' : 'Guardar ejercicio'}</button>
      </form>
    </Modal>
  )
}
