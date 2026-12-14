import { useEffect, useMemo, useState } from 'react'
import { CodeXml, Cpu, Pause, Play, Plus, RotateCcw, StepForward, Workflow } from 'lucide-react'
import { Loading, useAnswer } from '../ui'
import { useLessons } from '../api'
import { BitSwitch } from '../gates/Circuit'
import { buildExample, initialValues } from './examples'
import { Diagram, SymbolGuide } from './Diagram'
import { ExerciseForm } from './ExerciseForm'

function Parameters({ chart, values, change, invalid }) {
  if (chart.type === 'weather') {
    return (
      <div className="params">
        {[['cold', '¿Hace frío?'], ['rain', '¿Llueve?']].map(([name, text]) => (
          <label key={name}>{text}
            <BitSwitch name={text} value={Number(values[name])} change={bit => change({ ...values, [name]: !!bit })} />
          </label>
        ))}
      </div>
    )
  }
  if (chart.type === 'password') {
    return (
      <div className="params attempts">
        <span>Clave de ejemplo <b>{chart.password}</b></span>
        {values.attempts.map((value, i) => (
          <label key={i}>{i + 1}º
            <input value={value} maxLength={6} aria-label={'Intento ' + (i + 1)} autoComplete="off"
              onChange={event => change({ attempts: values.attempts.with(i, event.target.value) })} />
          </label>
        ))}
      </div>
    )
  }
  return (
    <div className="params">
      <label>{chart.variable}
        <input value={values.value} type="number" step="1" aria-invalid={invalid}
          onChange={event => change({ value: event.target.value })} />
      </label>
      {invalid && <span className="error">Ingresá un número entero válido.</span>}
    </div>
  )
}

function formatValue(value) {
  if (value === null) return '—'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  return JSON.stringify(value)
}

function MemoryInspector({ memory }) {
  return (
    <section className="memory" aria-label="Memoria en vivo">
      <h3><Cpu size={18} />Memoria en vivo</h3>
      <dl aria-live="polite">
        {Object.entries(memory).map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd key={JSON.stringify(value)} data-flag={typeof value === 'boolean' ? value : undefined}>
              {formatValue(value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Debugger({ chart, classSelector, question, paused, onComplete }) {
  const [values, setValues] = useState(() => initialValues(chart))
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const model = useMemo(() => buildExample(chart, values), [chart, values])
  // Al activar el modo en mitad de un recorrido, volvemos a la última decisión.
  const decision = model.trace.findLastIndex((step, i) => i <= index && step.answer !== undefined)
  const { hidden, reveal } = useAnswer(question, String(decision))
  const blocked = hidden && decision !== -1
  const visibleIndex = blocked ? decision : index
  const current = model.trace[visibleIndex]
  const node = model.nodes[current.id]
  const broken = node.shape === 'gap'
  const last = model.trace.length - 1
  const ended = visibleIndex === last
  const invalid = 'value' in values && (!values.value || !Number.isSafeInteger(Number(values.value)))

  useEffect(() => {
    if (ended && !broken) onComplete?.()
  }, [ended, broken, onComplete])

  useEffect(() => {
    if (!playing || paused) return
    if (blocked) {
      setPlaying(false)
      return
    }
    const timeout = setTimeout(() => {
      setIndex(index + 1)
      if (index + 1 === last) setPlaying(false)
    }, 1450)
    return () => clearTimeout(timeout)
  }, [playing, index, last, blocked, paused])

  function showDecision() {
    setIndex(visibleIndex)
    reveal()
  }

  function restart() {
    setPlaying(false)
    setIndex(0)
  }

  return (
    <div className="debugger">
      <section className="panel diagram-panel">
        <div className="panel-heading">
          {classSelector || <h2><Workflow />Diagrama</h2>}
          <button className="text-btn" onClick={restart}><RotateCcw />Reiniciar</button>
        </div>
        <div className="board">
          <Diagram model={model} index={visibleIndex} hidden={blocked} reveal={showDecision} />
        </div>
        <div className="flow-controls">
          <button disabled={invalid || ended || blocked} className="btn primary"
            onClick={() => { setPlaying(false); setIndex(index + 1) }}>
            <StepForward />Siguiente paso
          </button>
          <button disabled={invalid || blocked} className="btn secondary"
            onClick={() => { if (ended) setIndex(0); setPlaying(!playing) }}>
            {playing ? <><Pause />Pausar</> : <><Play />Play automático</>}
          </button>
        </div>
      </section>
      <section className={broken ? 'panel code-panel interrupted' : 'panel code-panel'}>
        <h2 className="panel-heading"><CodeXml />Pseudocódigo</h2>
        <Parameters {...{ chart, values, invalid }} change={next => { restart(); setValues(next) }} />
        <MemoryInspector memory={blocked ? model.trace[visibleIndex - 1].memory : current.memory} />
        <ol>
          {model.code.map((text, i) => (
            <li key={i} aria-current={node.line === i ? 'step' : undefined}>
              <span>{i + 1}</span><code>{text}</code>
            </li>
          ))}
        </ol>
        <div className="run-status" role="status">
          <span>{broken ? 'Rama abierta' : ended ? 'Fin del recorrido' : 'Paso ' + (visibleIndex + 1)}</span>
          <b key={visibleIndex + '-' + blocked} data-flag={blocked ? undefined : current.answer}>
            {blocked ? 'Tocá el signo de pregunta para revelar el camino.' : current.status}
          </b>
        </div>
      </section>
    </div>
  )
}

export function FlowchartSimulator({ presentation, question, student, paused, onComplete }) {
  const { data, append, browserStorage, error, retry } = useLessons('flowcharts')
  const [chosen, setChosen] = useState(null)
  const [creating, setCreating] = useState(false)
  if (!data) return <Loading error={error} retry={retry} />
  const chart = data.find(item => item.id === chosen) ?? data[0]
  const selector = (
    <select aria-label="Ejemplo" value={chart.id} onChange={event => setChosen(event.target.value)}>
      {data.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}
    </select>
  )

  function add(created) {
    append(created)
    setChosen(created.id)
    setCreating(false)
  }

  return (
    <div className="module flow">
      {!presentation && <>
        <SymbolGuide />
        <div className="exercise-tools">
          {selector}
          {!student && <button className="btn secondary" onClick={() => setCreating(true)}>
            <Plus />Crear ejercicio
          </button>}
        </div>
      </>}
      <Debugger key={chart.id} chart={chart} classSelector={presentation && selector}
        paused={paused || creating} question={question} onComplete={onComplete} />
      {!student && creating && <ExerciseForm close={() => setCreating(false)} add={add} browserStorage={browserStorage} />}
    </div>
  )
}
