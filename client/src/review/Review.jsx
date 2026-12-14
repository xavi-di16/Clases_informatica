import { useState } from 'react'
import { Activity, ArrowRight, CircuitBoard, Workflow, ClipboardCheck, Parentheses, Table2 } from 'lucide-react'
import { BitSwitch, CircuitBoard as Drawing, GateDrawing, Output, Wire } from '../gates/Circuit'
import { gates } from '../gates/logic'
import { evaluate, rows } from './alarm'
import { useAnswer } from '../ui'
import { AlarmFlow } from './AlarmFlow'
import { SelfAssessment } from './SelfAssessment'
import './review.css'

const tabs = [
  { id: 'repaso', name: 'Circuito y tabla', icon: CircuitBoard },
  { id: 'prueba', name: 'Prueba de escritorio', icon: Workflow },
  { id: 'autoevaluacion', name: 'Autoevaluación', icon: ClipboardCheck },
]
const inputs = [['A', 'Sistema activo'], ['P', 'Puerta abierta'], ['V', 'Ventana abierta']]

function AlarmCircuit({ bits, hidden, reveal }) {
  const [a, p, v] = bits
  const { x, s } = evaluate(a, p, v)
  return (
    <div className="circuit alarm-circuit" role="group" aria-label="Circuito de la alarma">
      <Drawing height={360}>
        {bits.map((value, i) => (
          <text key={i} x="49" y={[63, 199, 307][i]} dominantBaseline="central"
            className={'signal-label bit-' + value}>{inputs[i][0]} = {value}</text>
        ))}
        <Wire value={a} path="M121 63H417Q430 63 430 76V143Q430 156 443 156H478" terminal={[478, 156]} />
        <Wire value={p} path="M121 199H157Q169 199 169 211Q169 229 183 229H230" terminal={[230, 229]} />
        <Wire value={v} path="M121 307H157Q169 307 169 295Q169 277 183 277H230" terminal={[230, 277]} />
        <Wire value={x} path="M350 253H415Q430 253 430 238V219Q430 204 445 204H478" terminal={[350, 253]} />
        <Wire value={hidden ? null : s} path="M615.6 180H685" terminal={[615.6,180]} />
        <GateDrawing gate="OR" x={212} y={253} scale={.8} />
        <GateDrawing gate="AND" x={478} y={180} scale={.8} />
        <text x="381" y="226" className={'signal-label bit-' + x} textAnchor="middle">X = {x}</text>
      </Drawing>
      <div className="gate-tip alarm-or" tabIndex="0" aria-label="OR" data-tip="X vale 1 si la puerta o la ventana están abiertas." />
      <div className="gate-tip alarm-and" tabIndex="0" aria-label="AND" data-tip="La alarma necesita que A y X sean verdaderas." />
      <Output value={s} label="Alarma S" hidden={hidden} reveal={reveal} />
    </div>
  )
}

function AlarmTable({ bits, setBits, hidden }) {
  return (
    <section className="panel truth alarm-table">
      <h2 className="panel-heading"><Table2 />Tabla de verdad</h2>
      <table>
        <thead><tr><th>A</th><th>P</th><th>V</th><th>X = P ∨ V</th><th>S = A ∧ X</th></tr></thead>
        <tbody>
          {rows.map(row => {
            const key = row.bits.join('')
            const selected = key === bits.join('')
            return (
              <tr key={key} className={selected ? 'selected-row' : ''} onClick={() => setBits(row.bits)}>
                <td><button aria-label={'Probar caso ' + key} aria-pressed={selected}>{row.bits[0]}</button></td>
                <td>{row.bits[1]}</td><td>{row.bits[2]}</td>
                <td>{row.x}</td>
                <td>{hidden ? (selected ? '?' : '—') : <span className={'result bit-' + row.s}>{row.s}</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p>3 entradas → 2³ = 8 casos. Elegí una fila para probarla.</p>
    </section>
  )
}

function AlarmLab({ bits, setBits, question }) {
  const [a, p, v] = bits
  const { hidden, reveal } = useAnswer(question, bits.join(''))
  const { x, s } = evaluate(a, p, v)
  const alternative = gates.OR.calculate(gates.AND.calculate(a, p), v)
  return (
    <>
      <div className="alarm-lab">
        <section className="panel simulator">
          <div className="panel-heading">
            <h2><Activity />Circuito de la alarma</h2>
            <a className="text-btn" href="#prueba">Seguir en el diagrama<ArrowRight /></a>
          </div>
          <div className="board">
            <AlarmCircuit {...{ bits, hidden, reveal }} />
          </div>
          <div className="formula">
            <code>activo &amp;&amp; (puerta || ventana)</code>
            <span aria-live="polite">{hidden ? '¿Sonará la alarma?' :
              `X = ${p} ∨ ${v} = ${x} · S = ${a} ∧ ${x} = ${s}. ${s ? 'Suena' : 'Silencio'}.`}</span>
          </div>
        </section>
        <AlarmTable {...{ bits, setBits, hidden }} />
      </div>
      <section className="panel compare">
        <div>
          <h2><Parentheses />¿Qué cambia al mover los paréntesis?</h2>
          <p>{hidden ? 'Predecí las dos salidas y revelá el resultado en el circuito.' :
            s !== alternative ? 'La segunda regla deja que la ventana active la alarma con el sistema apagado. Un solo caso distinto demuestra que las reglas no son equivalentes.' :
            'Las dos reglas coinciden en esta fila. Probá el caso 001 para buscar una diferencia.'}</p>
        </div>
        <div className="comparison-results" aria-live="polite">
          <code>A ∧ (P ∨ V) = {hidden ? '?' : <b className={'bit-' + s}>{s}</b>}</code>
          <code>(A ∧ P) ∨ V = {hidden ? '?' : <b className={'bit-' + alternative}>{alternative}</b>}</code>
        </div>
        <button className="btn secondary" onClick={() => setBits([0, 0, 1])}>Probar 001</button>
      </section>
    </>
  )
}

export function Review({ presentation, question, route, student, onTrace, onQuiz, onReset }) {
  const [bits, setBits] = useState([0, 0, 1])
  const [a, p, v] = bits
  return (
    <div className="module review">
      <div className="review-tabs" role="group" aria-label="Actividades de repaso">
        {tabs.map(({ id, name, icon: Icon }) => (
          <a key={id} aria-current={route === id ? 'page' : undefined} href={'#' + id}><Icon />{name}</a>
        ))}
      </div>
      {route !== 'autoevaluacion' && (
        <section className="panel alarm-inputs" aria-label="Entradas de la alarma">
          {inputs.map(([symbol, label], i) => (
            <label key={symbol}>
              <b>{symbol}</b>{label}
              <BitSwitch value={bits[i]} name={label} change={value => setBits(bits.with(i, value))} />
            </label>
          ))}
        </section>
      )}
      {route === 'repaso' && <AlarmLab {...{ bits, setBits, question }} />}
      {route === 'prueba' && <AlarmFlow {...{ a, p, v, question }} onComplete={onTrace} />}
      {route === 'autoevaluacion' && <SelfAssessment {...{ presentation, question, student, onReset }} onComplete={onQuiz} />}
    </div>
  )
}
