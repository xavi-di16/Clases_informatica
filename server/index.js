import express from 'express'
import { createApp } from './app.js'
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const storage = resolve(process.env.STORAGE_DIR || join(import.meta.dirname, 'storage'))
const file = join(storage, 'data.json')
mkdirSync(storage, { recursive: true })
const exercises = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
if (!Array.isArray(exercises)) throw new Error('Se esperaba una lista de ejercicios en ' + file)

function save(exercise) {
  // Una escritura síncrona y atómica evita actualizaciones parciales en este servidor local.
  const next = [...exercises, exercise]
  writeFileSync(file + '.tmp', JSON.stringify(next, null, 2))
  renameSync(file + '.tmp', file)
  exercises.push(exercise)
}

const app = createApp({ exercises, save })
app.use(express.static(join(import.meta.dirname, '../client/dist')))

app.listen(process.env.PORT || 3001, '0.0.0.0', () => {
  console.log('LogicLab en el puerto', process.env.PORT || 3001)
})
