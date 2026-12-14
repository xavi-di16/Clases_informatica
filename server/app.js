import express from 'express'
import { randomUUID } from 'node:crypto'
import lessons from './data.json' with { type: 'json' }

const operators = ['>=', '>', '<=', '<', '===', '!==']
const validNumber = value => Number.isSafeInteger(value) && Math.abs(value) <= 99999
const validText = (value, max) => typeof value === 'string' && value.trim() && value.length <= max

function parseExercise(body) {
  const { title, variable, initial, operator, threshold, yes, no } = body ?? {}
  if (!validText(title, 70) || !validText(yes, 32) || !validText(no, 32) ||
      !validText(variable, 16) || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(variable) ||
      !validNumber(initial) || !validNumber(threshold) || !operators.includes(operator)) {
    return null
  }
  return {
    id: randomUUID(), type: 'comparison', title: title.trim(),
    variable, initial, operator, threshold, yes: yes.trim(), no: no.trim(),
  }
}

export function createApp(store) {
  const app = express()
  app.use(express.json({ limit: '8kb' }))
  app.get('/api/challenges', (req, res) => res.json(lessons.challenges))

  // En Vercel la función valida el ejercicio y el navegador conserva los datos.
  app.use('/api/flowcharts', (req, res, next) => {
    if (!store) res.set('X-Exercise-Storage', 'browser')
    next()
  })
  app.get('/api/flowcharts', (req, res) => {
    res.json(lessons.flowcharts.concat(store?.exercises ?? []))
  })
  app.post('/api/flowcharts', (req, res) => {
    const exercise = parseExercise(req.body)
    if (!exercise) {
      return res.status(400).json({ error: 'Revisá los textos, la condición y los valores enteros del ejercicio.' })
    }
    store?.save(exercise)
    res.status(store ? 201 : 200).json(exercise)
  })

  app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta desconocida.' }))
  app.use((err, req, res, next) => {
    if (err.status === 400 || err.status === 413) {
      return res.status(err.status).json({ error: 'El contenido enviado no es válido.' })
    }
    console.error(err)
    res.status(500).json({ error: 'No se pudo completar la operación. Volvé a intentarlo.' })
  })
  return app
}
