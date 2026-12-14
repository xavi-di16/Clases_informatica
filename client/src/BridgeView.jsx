import { useState } from 'react'
import { Banknote, CircleCheck, CircuitBoard, CodeXml, ScanLine, Ticket, Workflow } from 'lucide-react'
import { PresentationSteps, RevealButton, useAnswer } from './ui'
import { BitSwitch, Circuit } from './gates/Circuit'
import { gates, truthRows } from './gates/logic'
import './bridge.css'

const scenarios = {
  AND: {
    icon: Ticket, title: 'Acceso',
    inputs: [
      { question: '¿Tiene entrada?', variable: 'tieneEntrada' },
      { question: '¿Es mayor de 18?', variable: 'esMayor' },
    ],
    condition: 'tieneEntrada && esMayor',
    yes: 'Puede pasar', no: 'No puede pasar',
    skipped: 'Sin entrada, JavaScript ya sabe que no puede pasar y omite la segunda condición.',
    positive: 'Cumple las dos condiciones. Puede pasar.',
    negative: 'Tiene entrada, pero no es mayor de 18. No puede pasar.',
  },
  OR: {
    icon: Banknote, title: 'Pago',
    inputs: [
      { question: '¿Paga en efectivo?', variable: 'efectivo' },
      { question: '¿Paga con transferencia?', variable: 'transferencia' },
    ],
    condition: 'efectivo || transferencia',
    yes: 'Pago aceptado', no: 'Pago rechazado',
    skipped: 'El efectivo alcanza para aceptar el pago. JavaScript omite la segunda condición.',
    positive: 'Se acepta el pago porque eligió la transferencia.',
    negative: 'Se rechaza el pago porque no eligió ninguno de los dos medios.',
  },
  NOT: {
    icon: ScanLine, title: 'Sensor',
    inputs: [{ question: '¿El sensor detecta movimiento?', variable: 'hayMovimiento' }],
    condition: '!hayMovimiento',
    yes: 'Ahorro activo', no: 'Ahorro inactivo',
    positive: 'El sensor marca 0. Al invertirlo, se activa el ahorro de energía.',
    negative: 'El sensor marca 1. Al invertirlo, se desactiva el ahorro de energía.',
  },
}

function Branch({ path, yes, active, label, merge = false }) {
  return (
    <g className={`bridge-edge bit-${Number(yes)} ${active ? 'traveling' : ''}`}>
      <path d={path} stroke="currentColor" strokeWidth="2.4" fill="none"
        markerEnd={merge ? undefined : 'url(#bridge-arrow-' + (active ? Number(yes) : 'idle') + ')'} />
      {active && <path d={path} className="moving" stroke="currentColor" strokeWidth="3" fill="none" />}
      {label && <text x={label[0]} y={label[1]}>{yes ? 'Sí' : 'No'}</text>}
    </g>
  )
}

function Decision({ x, y, width, height, active, lines }) {
  return (
    <g transform={`translate(${x} ${y})`} className={active ? 'bridge-node evaluating' : 'bridge-node'}>
      <title>El rombo evalúa la condición y elige la rama Sí o No.</title>
      <path d={`M0 -${height / 2} L${width / 2} 0 0 ${height / 2} -${width / 2} 0Z`} />
      {lines.map((line, i) => <text key={line} y={(i - (lines.length - 1) / 2) * 19}>{line}</text>)}
    </g>
  )
}

function Outcome({ x, yes, active, scenario }) {
  return (
    <g transform={`translate(${x} 280)`} className={`bridge-node bit-${Number(yes)} ${active ? 'executed' : ''}`}>
      <title>El rectángulo representa la acción que se ejecuta en esta rama.</title>
      <rect x="-81" y="-22" width="162" height="44" rx="4" />
      <text>{yes ? scenario.yes : scenario.no}</text>
    </g>
  )
}

function FlowComparison({ gate, scenario, skipped, hidden, reveal, result }) {
  // AND evalúa B si A es verdadera; OR la evalúa si A es falsa.
  const continuesOnYes = gate === 'AND'
  const left = !hidden && result === continuesOnYes
  const right = !hidden && !left
  const evaluateB = !hidden && !skipped
  return (
    <div className="bridge-diagram">
      <svg viewBox="0 0 400 316" role="img"
        aria-label={hidden ? 'Decisión por resolver' : result ? scenario.yes : scenario.no}>
        <defs>
          {['idle', 0, 1].map(state => (
            <marker key={state} id={'bridge-arrow-' + state} className={'bit-' + state}
              markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
              <path d="M0 0L6 3L0 6Z" fill="var(--bit, #50627c)" />
            </marker>
          ))}
        </defs>
        {gate === 'NOT' ? (
          <>
            <Decision active x={200} y={102} width={320} height={146}
              lines={['¿El sensor NO detecta', 'movimiento?']} />
            <Branch path="M40 102H24V213H102V258" label={[47, 166]} yes active={!hidden && result} />
            <Branch path="M360 102H376V213H298V258" label={[351, 166]} yes={false} active={!hidden && !result} />
            <Outcome x={102} yes active={!hidden && result} scenario={scenario} />
            <Outcome x={298} yes={false} active={!hidden && !result} scenario={scenario} />
          </>
        ) : (
          <>
            <Decision active x={122} y={56} width={228} height={86} lines={[scenario.inputs[0].question]} />
            <Branch path="M122 99V136" label={[145, 118]} yes={continuesOnYes} active={evaluateB} />
            <Branch path="M236 56H307V179" label={[275, 39]} yes={!continuesOnYes} active={!hidden && skipped} merge />
            <Decision x={122} y={179} width={228} height={86} active={evaluateB}
              lines={gate === 'OR' ? ['¿Paga con', 'transferencia?'] : [scenario.inputs[1].question]} />
            <Branch path="M122 222V258" label={[145, 241]} yes={continuesOnYes} active={left} />
            <Branch path="M236 179H307" label={[275, 162]} yes={!continuesOnYes} active={right && evaluateB} merge />
            <Branch path="M307 179V258" yes={!continuesOnYes} active={right} />
            <circle cx="307" cy="179" r="4" fill={right ? 'var(--bit)' : '#50627c'} className={'bit-' + Number(!continuesOnYes)} />
            <Outcome x={122} yes={continuesOnYes} active={left} scenario={scenario} />
            <Outcome x={307} yes={!continuesOnYes} active={right} scenario={scenario} />
          </>
        )}
      </svg>
      {hidden && <div className="bridge-reveal"><RevealButton onReveal={reveal} /></div>}
    </div>
  )
}

function JavaScript({ scenario, bits, hidden, result }) {
  return (
    <ol className="bridge-code">
      {scenario.inputs.map(({ variable }, i) => (
        <li key={variable}><code><em>const</em> {variable} = <b className={'bit-' + bits[i]}>{String(!!bits[i])}</b>;</code></li>
      ))}
      {[true, false].map(yes => (
        <li key={String(yes)} aria-current={!hidden && result === yes ? 'step' : undefined}
          className={'bridge-action bit-' + Number(yes)}>
          {yes ? <code><em>if</em> ({scenario.condition}) {'{'}</code> : <code>{'}'} <em>else</em> {'{'}</code>}
          <code>  console.<span>log</span>(<i>"{yes ? scenario.yes : scenario.no}"</i>);</code>
        </li>
      ))}
      <li><code>{'}'}</code></li>
    </ol>
  )
}

export function BridgeView({ presentation, question, student, explored = [], onExplore }) {
  const [gate, setGate] = useState('AND')
  const [bits, setBits] = useState([1, 0])
  const [a, b] = bits
  const scenario = scenarios[gate]
  const result = Boolean(gates[gate].calculate(a, b))
  const skipped = (gate === 'AND' && !a) || (gate === 'OR' && !!a)
  const rows = truthRows(gate)
  const { hidden, reveal } = useAnswer(question, `${gate}-${a}-${b}`)

  function setInputs(values) {
    setBits(values)
    if (student && !explored.includes(gate)) onExplore(gate)
  }

  return (
    <div className="module bridge">
      <div className="panel bridge-controls">
        <div className="scenario-options" role="group" aria-label="Escenario">
          {Object.entries(scenarios).map(([name, { icon: Icon, title }]) => (
            <button key={name} aria-pressed={gate === name} onClick={() => setGate(name)}>
              {student && explored.includes(name)
                ? <CircleCheck size={19} aria-label="Explorado" />
                : <Icon size={19} />}
              {name}<span>{title}</span>
            </button>
          ))}
        </div>
        <div className="bridge-inputs">
          {scenario.inputs.map(({ question: label }, index) => (
            <label key={label}>
              <b className="cyan">{index ? 'B' : 'A'}</b>{label}
              <BitSwitch name={label} value={bits[index]} change={value => setInputs(bits.with(index, value))} />
            </label>
          ))}
        </div>
      </div>
      <div className="bridge-panels">
        <section className="panel">
          <h2 className="panel-heading"><Workflow />Diagrama de flujo</h2>
          <div className="board"><FlowComparison {...{ gate, scenario, skipped, hidden, reveal, result }} /></div>
        </section>
        <section className="panel">
          <h2 className="panel-heading"><CircuitBoard />Compuerta lógica</h2>
          <div className="board"><Circuit {...{ gate, a, b, setInputs, hidden, reveal }} /></div>
        </section>
        <section className="panel">
          <h2 className="panel-heading"><CodeXml />JavaScript</h2>
          <JavaScript {...{ scenario, bits, result, hidden }} />
        </section>
      </div>
      <div className="panel bridge-feedback" role="status">
        <code>{gate === 'NOT' ? 'NOT ' + a : `${a} ${gate} ${b}`} = {hidden ? '?' : <b className={'bit-' + Number(result)}>{Number(result)}</b>}</code>
        <span>{hidden ? '¿Qué rama se ejecutará? Tocá el signo de pregunta para comprobarlo.' :
          skipped ? scenario.skipped : result ? scenario.positive : scenario.negative}</span>
      </div>
      {presentation && <PresentationSteps count={rows.length} index={gate === 'NOT' ? a : a * 2 + b}
        select={i => setInputs([rows[i][0], rows[i][1] ?? b])} />}
    </div>
  )
}
