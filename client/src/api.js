import { useEffect, useState } from 'react'

const exerciseKey = 'logiclab:exercise:'

function savedExercises() {
  try {
    return Object.keys(localStorage)
      .filter(key => key.startsWith(exerciseKey))
      .map(key => JSON.parse(localStorage.getItem(key)))
      .filter(chart => chart?.type === 'comparison' && chart.id)
  } catch {
    // Los ejemplos integrados siguen disponibles si el navegador bloquea el almacenamiento.
    return []
  }
}

async function request(path, options = {}) {
  let response
  try {
    response = await fetch('/api/' + path, {
      ...options,
      signal: options.signal ?? AbortSignal.timeout(10000),
    })
  } catch {
    throw new Error('Sin conexión con el servidor. Volvé a intentarlo.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new Error(data?.error || 'No se pudo cargar la respuesta del servidor.')
  return { data, browserStorage: response.headers.get('X-Exercise-Storage') === 'browser' }
}

export async function saveExercise(exercise) {
  const { data, browserStorage } = await request('flowcharts', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(exercise),
  })
  if (browserStorage) {
    try {
      localStorage.setItem(exerciseKey + data.id, JSON.stringify(data))
    } catch {
      throw new Error('El navegador no pudo guardar el ejercicio. Revisá los permisos y el espacio disponible.')
    }
  }
  return data
}

export function useLessons(path) {
  const [lessons, setLessons] = useState({ data: null, browserStorage: false })
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])
    request(path, { signal })
      .then(({ data, browserStorage }) => {
        if (controller.signal.aborted) return
        if (!Array.isArray(data) || !data.length) throw new Error('No hay ejercicios disponibles.')
        setLessons({ data: browserStorage ? data.concat(savedExercises()) : data, browserStorage })
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message)
      })
    return () => controller.abort()
  }, [path, attempt])
  function retry() {
    setError('')
    setAttempt(old => old + 1)
  }
  function append(item) {
    setLessons(current => ({ ...current, data: [...current.data, item] }))
  }
  return { ...lessons, append, error, retry }
}
