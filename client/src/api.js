import { useEffect, useState } from 'react'

export async function request(path, options = {}) {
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
  return data
}

export function useLessons(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])
    request(path, { signal })
      .then(result => {
        if (!Array.isArray(result) || !result.length) throw new Error('No hay ejercicios disponibles.')
        if (!controller.signal.aborted) setData(result)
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
  return { data, setData, error, retry }
}
