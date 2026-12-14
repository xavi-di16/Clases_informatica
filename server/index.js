import express from 'express'
import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import lessons from './data.json' with { type: 'json' }

const app = express()
const storage = resolve(process.env.STORAGE_DIR || join(import.meta.dirname, 'storage'))
const file = join(storage, 'data.json')
mkdirSync(storage, { recursive: true })
const exercises = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
if (!Array.isArray(exercises)) throw new Error('Se esperaba una lista de ejercicios en ' + file)

app.use(express.json({ limit: '8kb' }))
app.get('/api/challenges', (req, res) => res.json(lessons.challenges))
app.get('/api/flowcharts', (req, res) => res.json([...lessons.flowcharts, ...exercises]))

const operators = ['>=', '>', '<=', '<', '===', '!==']
const validNumber = value => Number.isSafeInteger(value) && Math.abs(value) <= 99999
const validText = (value, max) => typeof value === 'string' && value.trim() && value.length <= max

app.post('/api/flowcharts', (req, res) => {
  const { title, variable, initial, operator, threshold, yes, no } = req.body ?? {}
  if (!validText(title, 70) || !validText(yes, 32) || !validText(no, 32) ||
      !validText(variable, 16) || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(variable) ||
      !validNumber(initial) || !validNumber(threshold) || !operators.includes(operator)) {
    return res.status(400).json({ error: 'Revisá los textos, la condición y los valores enteros del ejercicio.' })
  }
  const exercise = {
    id: randomUUID(), type: 'comparison', title: title.trim(),
    variable, initial, operator, threshold, yes: yes.trim(), no: no.trim(),
  }
  // Una escritura síncrona y atómica evita actualizaciones parciales en este servidor local.
  const next = [...exercises, exercise]
  writeFileSync(file + '.tmp', JSON.stringify(next, null, 2))
  renameSync(file + '.tmp', file)
  exercises.push(exercise)
  res.status(201).json(exercise)
})

app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta desconocida.' }))
app.use(express.static(join(import.meta.dirname, '../client/dist')))
app.use((err, req, res, next) => {
  if (err.status === 400 || err.status === 413) {
    return res.status(err.status).json({ error: 'El contenido enviado no es válido.' })
  }
  console.error(err)
  res.status(500).json({ error: 'No se pudo completar la operación. Volvé a intentarlo.' })
})

app.listen(process.env.PORT || 3001, '0.0.0.0', () => {
  console.log('LogicLab en el puerto', process.env.PORT || 3001)
})
