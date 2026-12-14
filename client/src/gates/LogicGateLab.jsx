import { useState } from 'react'
import { Activity, RotateCcw, Trophy, Lightbulb, ChevronLeft, ChevronRight, CircleCheck } from 'lucide-react'
import { useLessons } from '../api'
import { Loading, PresentationSteps } from '../ui'
import { Circuit, GateIcon } from './Circuit'
import { TruthTable } from './TruthTable'
import { gates, truthRows } from './logic'

function Challenge({ challenges, gate, a, b, choose }) {
  const [hint, setHint] = useState(false)
  const index = challenges.findIndex(item => item.gate === gate)
  const current = challenges[index]
  if (!current) return null
  const success = (current.a === undefined || a === current.a) && gates[gate].calculate(a, b) === current.output

  function move(offset) {
    const target = challenges[(index + offset + challenges.length) % challenges.length]
    choose(target.gate, target.initial)
  }

  return (
    <section className={'panel challenge' + (success ? ' solved' : '')}>
      <div className="challenge-icon">{success ? <CircleCheck /> : <Trophy />}</div>
      <div className="challenge-copy" aria-live="polite">
        <div className="flex flex-wrap items-center gap-3">
          <h2>Desafío {index + 1} de {challenges.length}</h2>
          {success && <span className="success">¡Correcto!</span>}
        </div>
        <p>{current.prompt}</p>
        {hint && <p className="hint">{current.hint}</p>}
      </div>
      <div className="challenge-controls flex items-center">
        <button onClick={() => setHint(!hint)} aria-expanded={hint} className="btn hint-btn">
          <Lightbulb />{hint ? 'Ocultar pista' : 'Ver pista'}
        </button>
        <div className="flex gap-2">
          <button className="icon-btn" aria-label="Desafío anterior" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button className="icon-btn" aria-label="Desafío siguiente" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  )
}

export function LogicGateLab({ presentation }) {
  const [gate, setGate] = useState('AND')
  const [[a, b], setInputs] = useState([1, 1])
  const { data, error, retry } = useLessons('challenges')
  const current = gates[gate]
  const rows = truthRows(gate)

  function choose(name, values) {
    setGate(name)
    setInputs(presentation ? [0, 0] : values ?? data?.find(c => c.gate === name)?.initial ?? [1, 1])
  }

  return (
    <div className="module">
      <div className="gate-picker" role="group" aria-label="Compuertas lógicas">
        {Object.keys(gates).map(name => (
          <button key={name} aria-pressed={gate === name} data-tip={gates[name].description}
            onClick={() => { if (gate !== name) choose(name) }}>
            <GateIcon gate={name} />{name}
          </button>
        ))}
      </div>
      <div className="lab-layout">
        <section className="panel simulator">
          <div className="panel-heading">
            <h2><Activity />Simulador</h2>
            <button className="text-btn" onClick={() => choose(gate)}><RotateCcw />Reiniciar</button>
          </div>
          <div className="board">
            <Circuit {...{ gate, a, b, setInputs }} />
          </div>
          <div className="formula">
            <code>Y = {current.formula}</code>
            <span>{current.description}</span>
          </div>
        </section>
        <TruthTable {...{ gate, a, b, setInputs }} />
      </div>
      {presentation ?
        <PresentationSteps count={rows.length} index={gate === 'NOT' ? a : a * 2 + b}
          select={i => setInputs([rows[i][0], rows[i][1] ?? b])} /> :
        data ? <Challenge key={gate} challenges={data} {...{ gate, a, b, choose }} /> :
          <Loading error={error} retry={retry} />}
    </div>
  )
}
