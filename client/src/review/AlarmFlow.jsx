import { useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, RotateCcw, Table2, Workflow } from 'lucide-react'
import { Diagram } from '../flow/Diagram'
import { node, edge } from '../flow/examples'
import { alarmTrace } from './alarm'
import { useAnswer } from '../ui'
import './alarm-flow.css'

const sharedNodes = {
  start: node('oval', 'Inicio', null, 300, 24, 132, 36),
  read: node('io', 'Leer A, P y V', null, 300, 84, 202, 40),
  activate: node('rect', 'Activar alarma', null, 140, 328, 194, 42),
  silence: node('rect', 'Silenciar alarma', null, 460, 328, 194, 42),
  finish: node('oval', 'Fin', null, 300, 389, 132, 36),
}

const sharedEdges = [
  edge('start', 'read', 'M300 42V64'),
  edge('activate', 'finish', 'M140 349V389H234'),
  edge('silence', 'finish', 'M460 349V389H366'),
]

const singleGraph = {
  height: 416,
  nodes: {
    ...sharedNodes,
    calculate: node('rect', 'X ← P ∨ V', null, 300, 149, 186, 40),
    check: node('diamond', '¿A ∧ X?', null, 300, 237, 226, 76),
  },
  edges: [
    ...sharedEdges,
    edge('read', 'calculate', 'M300 104V129'),
    edge('calculate', 'check', 'M300 169V199'),
    edge('check', 'activate', 'M187 237H140V307', true, 117, 270),
    edge('check', 'silence', 'M413 237H460V307', false, 485, 270),
  ],
}

const doubleGraph = {
  height: 416,
  nodes: {
    ...sharedNodes,
    active: node('diamond', '¿A = 1?', null, 300, 158, 222, 68),
    open: node('diamond', '¿P ∨ V?', null, 300, 254, 222, 68),
  },
  edges: [
    ...sharedEdges,
    edge('read', 'active', 'M300 104V124'),
    edge('active', 'open', 'M300 192V220', true, 277, 205),
    edge('active', 'silence', 'M411 158H518V307', false, 541, 207),
    edge('open', 'activate', 'M189 254H140V307', true, 117, 277),
    edge('open', 'silence', 'M411 254H446V307', false, 470, 277),
  ],
}

function AlarmSteps({ a, p, v, dual, question, onComplete }) {
  const [index, setIndex] = useState(0)
  const trace = alarmTrace(a, p, v, dual)
  const model = { ...(dual ? doubleGraph : singleGraph), trace }
  const decision = trace.slice(0, index + 1).findLastIndex(step => step.answer !== undefined)
  const { hidden, reveal } = useAnswer(question, decision)
  // Si el docente activa el modo pregunta después de decidir, volvemos al último rombo.
  const locked = hidden && decision >= 0
  const position = locked ? decision : index
  const step = trace[position]
  const row = [a, p, v, step.id === 'open' && locked ? undefined : step.x, step.s]

  function showAnswer() {
    setIndex(position)
    reveal()
  }

  function advance() {
    const next = position + 1
    setIndex(next)
    if (next === trace.length - 1) onComplete?.()
  }

  return (
    <>
      <div className="board alarm-board">
        <Diagram model={model} index={position} hidden={locked} reveal={showAnswer} />
      </div>
      <section className="panel alarm-inspector">
        <div className="panel-heading">
          <h2><Table2 />Prueba de escritorio</h2>
          <button className="text-btn" onClick={() => setIndex(0)}><RotateCcw />Reiniciar</button>
        </div>
        <div className="alarm-progress">
          <table aria-label="Fila de la tabla de verdad">
            <thead><tr><th>A</th><th>P</th><th>V</th><th>X = P ∨ V</th><th>S = A ∧ X</th></tr></thead>
            <tbody><tr>
              {row.map((value, i) => (
                <td key={i}>
                  {position === 0 || value === undefined ? '—' :
                    <span className={'result bit-' + value}>{value}</span>}
                </td>
              ))}
            </tr></tbody>
          </table>
          <div role="status">
            <div className="alarm-step">
              <span>Paso {position + 1}</span>
              <h3>{step.title}</h3>
            </div>
            <div className="alarm-operation">
              <code>{step.operation}</code>
              {step.answer !== undefined && !locked &&
                <strong className={'bit-' + step.answer}>{step.answer ? 'Sí' : 'No'}</strong>}
            </div>
            <p>{locked ? '¿Por qué rama seguirías? Tocá el signo de pregunta para comprobarlo.' : step.text}</p>
          </div>
        </div>
        <div className="alarm-controls">
          <button className="btn secondary" disabled={!position} onClick={() => setIndex(position - 1)}>
            <ChevronLeft />Anterior
          </button>
          {locked ?
            <button className="btn primary" onClick={showAnswer}><Eye />Revelar rama</button> :
            <button className="btn primary" disabled={position === trace.length - 1} onClick={advance}>
              Siguiente paso<ChevronRight />
            </button>}
        </div>
      </section>
    </>
  )
}

export function AlarmFlow({ a, p, v, question, onComplete }) {
  const [dual, setDual] = useState(false)
  return (
    <div className="alarm-flow">
      <div className="panel-heading alarm-heading">
        <h2><Workflow />Diagrama de flujo</h2>
        <div className="alarm-choices" role="group" aria-label="Versión del diagrama">
          <button aria-pressed={!dual} onClick={() => setDual(false)}>1 rombo</button>
          <button aria-pressed={dual} onClick={() => setDual(true)}>2 rombos</button>
        </div>
      </div>
      <AlarmSteps key={`${a}${p}${v}-${dual}`} {...{ a, p, v, dual, question, onComplete }} />
    </div>
  )
}
