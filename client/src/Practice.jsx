import { useState, useEffect } from 'react'
import { ArrowRight, Check, CheckCircle2, ChevronRight, CircuitBoard, ClipboardCheck, Copy, GitMerge, ExternalLink, QrCode, ShieldCheck, Waypoints, Workflow } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Modal } from './ui'

const activities = [
  { id: 'compuertas', title: 'Compuertas lógicas', icon: CircuitBoard, task: 'Resolvé los seis desafíos cambiando las entradas de cada compuerta.', count: 6 },
  { id: 'combinado', title: 'Circuito combinado', icon: GitMerge, task: 'Encendé el LED de la NAND formada por AND y NOT.' },
  { id: 'diagramas', title: 'Diagramas de flujo', icon: Workflow, task: 'Elegí un ejemplo, seguí sus variables y completá el recorrido hasta Fin.' },
  { id: 'puente', title: 'El Puente', icon: Waypoints, task: 'Cambiá una entrada en cada escenario y compará las tres representaciones.', count: 3 },
  { id: 'repaso', title: 'La alarma', icon: ShieldCheck, task: 'Probá una fila de la tabla y completá la prueba de escritorio con esa combinación.' },
  { id: 'autoevaluacion', title: 'Autoevaluación', icon: ClipboardCheck, task: 'Respondé seis preguntas sobre la alarma y revisá las explicaciones.' },
]

const progressKey = 'logiclab:practice:v1'

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey))
    return Object.fromEntries(activities.map(({ id }) =>
      [id, Array.isArray(saved?.[id]) ? saved[id] : []]))
  } catch {
    return {}
  }
}

export function useProgress(student) {
  const [progress, setProgress] = useState(() => student ? readProgress() : {})
  const [durable, setDurable] = useState(true)
  useEffect(() => {
    if (!student) return
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress))
    } catch {
      setDurable(false)
    }
  }, [student, progress])

  function complete(id, part = 'done') {
    if (!student) return
    setProgress(previous => {
      const steps = previous[id] ?? []
      return steps.includes(part) ? previous : { ...previous, [id]: [...steps, part] }
    })
  }
  function resetQuiz() {
    setProgress(previous => ({ ...previous, autoevaluacion: [] }))
  }
  const tasks = activities.map(activity => {
    const current = progress[activity.id]?.length ?? 0
    return { ...activity, current, done: current >= (activity.count ?? 1) }
  })
  return { progress, complete, resetQuiz, tasks, durable }
}

export function PracticeHome({ tasks, durable }) {
  const next = tasks.find(task => !task.done)
  const done = tasks.filter(task => task.done).length
  return (
    <div className="practice-home">
      <div className="practice-heading">
        <div>
          <h1>Mi recorrido</h1>
          <p>{next ? 'Practicá a tu ritmo. Podés volver a cualquier actividad.' : '¡Completaste el repaso! Podés volver a practicar los temas que quieras.'}</p>
        </div>
        {next && <a className="btn primary" href={'#' + next.id}>
          {tasks.some(t => t.current) ? 'Continuar' : 'Empezar'}<ArrowRight />
        </a>}
      </div>
      <section className="panel practice-progress">
        <div><strong>{done} de {tasks.length} actividades completas</strong>
          <span>{durable ? 'Tu avance se guarda en este navegador.' : 'El navegador solo permite guardar el avance durante esta sesión.'}</span>
        </div>
        <progress aria-label="Actividades completas" value={done} max={tasks.length} />
      </section>
      <div className="practice-list">
        {tasks.map(({ id, title, icon: Icon, task, done, current, count }) => (
          <a key={id} href={'#' + id} className={'panel practice-card' + (done ? ' complete' : '')}>
            <div className="flex items-center justify-between">
              <Icon />
              {done ? <CheckCircle2 aria-label="Completada" /> :
                <span>{count && current > 0 && current + ' / ' + count}<ChevronRight size={19} /></span>}
            </div>
            <h2>{title}</h2>
            <p>{task}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export function PracticeTask({ tasks, id }) {
  const index = tasks.findIndex(task => task.id === id)
  const { done, current, count, task } = tasks[index]
  const next = tasks.slice(index + 1).find(item => !item.done)
  return (
    <div className="practice-task">
      <p aria-live="polite">{done && <CheckCircle2 size={17} />}{task}
        {count && <b>{current} / {count}</b>}
      </p>
      {done && <a href={next ? '#' + next.id : '#recorrido'}>{next ? 'Siguiente actividad' : 'Mi recorrido'}<ArrowRight size={16} /></a>}
    </div>
  )
}

const studentUrl = new URL('?modo=estudiante', location.href)

export function PracticeQR({ close }) {
  // En el celular, localhost apuntaría al propio teléfono.
  const url = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(studentUrl.hostname)
    ? new URL(studentUrl.search, 'https://clases-informatica.vercel.app/')
    : studentUrl
  return (
    <Modal className="qr-projector" title="Escaneá para practicar" close={close}>
      <p>Usá la cámara de tu celular para entrar en <strong>modo estudiante</strong>.</p>
      <QRCodeSVG className="practice-qr" value={url.href} level="M" marginSize={4}
        title="Código QR para entrar en modo estudiante" />
      <a href={url.href} target="_blank" rel="noopener noreferrer">
        {url.host}{url.pathname}{url.search}
      </a>
    </Modal>
  )
}

export function SharePractice({ close, showQR }) {
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(studentUrl.href)
      setMessage('Enlace copiado')
    } catch {
      setMessage('Seleccioná el enlace y copialo manualmente.')
    }
  }
  return (
    <Modal title="Compartir práctica" close={close}>
      <button className="btn secondary share-btn w-full mb-4" onClick={showQR}>
        <QrCode />Proyectar QR
      </button>
      <p>También podés compartir el enlace para acceder a las actividades, las guías y la autoevaluación.</p>
      <input className="w-full mt-5" aria-label="Enlace del modo estudiante" value={studentUrl.href}
        readOnly onFocus={event => event.target.select()} />
      <div className="flex gap-3 mt-4 flex-wrap">
        <button className="btn primary" onClick={copy}>{message === 'Enlace copiado' ? <Check /> : <Copy />}Copiar enlace</button>
        <a className="btn secondary" href={studentUrl.href} target="_blank" rel="noopener noreferrer"><ExternalLink />Ver como estudiante</a>
      </div>
      <div className="cyan text-sm mt-2" role="status">{message}</div>
      <p className="mt-3">El progreso queda en su navegador. Los ejercicios personalizados que crees en Vercel quedan en el tuyo.</p>
    </Modal>
  )
}
