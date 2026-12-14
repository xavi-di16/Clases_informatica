import { useState } from 'react'
import { Activity, RotateCcw, Trophy, Lightbulb, ChevronLeft, ChevronRight, CircleCheck, GitMerge, CarFront, BellRing, Lamp, Bot, ToggleRight, Layers } from 'lucide-react'
import { useLessons } from '../api'
import { Loading, PresentationSteps, useAnswer } from '../ui'
import { Circuit, GateIcon } from './Circuit'
import { TruthTable } from './TruthTable'
import { gates, truthRows } from './logic'

const applications = {
  AND: [CarFront, 'Con el motor en marcha, la alarma suena si el asiento está ocupado y el cinturón está suelto.'],
  OR: [BellRing, 'El timbre suena si se pulsa el botón del portón, el de la puerta o ambos.'],
  NOT: [Lamp, 'Una farola automática se enciende cuando el sensor deja de detectar luz.'],
  NAND: [CarFront, 'Con dos ocupantes, la alerta sigue encendida hasta que ambos se abrochan el cinturón.'],
  NOR: [Bot, 'El robot aspirador arranca solo cuando no detecta personas ni mascotas.'],
  XOR: [ToggleRight, 'La luz de una escalera se enciende cuando los dos interruptores están en posiciones distintas.'],
}

function Application({ gate }) {
  const [Icon, text] = applications[gate]
  return (
    <section className="panel application">
      <div className="challenge-icon"><Icon /></div>
      <div><h2>Aplicación en la vida real</h2><p>{text}</p></div>
    </section>
  )
}

function solved(current, a, b) {
  return (current.a === undefined || a === current.a) && gates[current.gate].calculate(a, b) === current.output
}

function Challenge({ challenges, gate, a, b, choose, hidden }) {
  const [hint, setHint] = useState(false)
  const index = challenges.findIndex(item => item.gate === gate)
  const current = challenges[index]
  if (!current) return null
  const success = !hidden && solved(current, a, b)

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
        <p>{hidden ? '¿Qué valor tendrá la salida con estas entradas?' : current.prompt}</p>
        {!hidden && hint && <p className="hint">{current.hint}</p>}
      </div>
      <div className="challenge-controls flex items-center">
        {!hidden && <button onClick={() => setHint(!hint)} aria-expanded={hint} className="btn hint-btn">
          <Lightbulb />{hint ? 'Ocultar pista' : 'Ver pista'}
        </button>}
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

export function LogicGateLab({ presentation, question, combined, student, completed = [], onSolve, onCombined }) {
  const [selected, setSelected] = useState(() => Object.keys(gates).find(name => !completed.includes(name)) ?? 'AND')
  const [bits, setBits] = useState(null)
  const [cascade, setCascade] = useState([1, 1])
  const { data, error, retry } = useLessons('challenges')
  const gate = combined ? 'NAND' : selected
  const challenge = data?.find(item => item.gate === gate)
  const [a, b] = combined ? cascade : bits ?? challenge?.initial ?? [1, 1]
  const current = gates[gate]
  const rows = truthRows(gate)
  const { hidden, reveal, hide } = useAnswer(question, `${combined}-${gate}-${a}-${b}`)

  function setInputs(values) {
    if (combined) {
      setCascade(values)
      if (gates.NAND.calculate(...values)) onCombined?.()
    } else {
      setBits(values)
      if (challenge && solved(challenge, ...values)) onSolve?.(gate)
    }
  }

  function choose(name, values) {
    hide()
    setSelected(name)
    setBits(values ?? (presentation ? [0, 0] : null))
    if (combined) location.hash = 'compuertas'
  }

  function reset() {
    hide()
    if (combined) setCascade([1, 1])
    else choose(gate)
  }

  return (
    <div className={student && !combined ? 'module student-lab' : 'module'}>
      <div className="gate-picker" role="group" aria-label="Compuertas lógicas">
        {Object.keys(gates).map(name => (
          <button key={name} aria-pressed={!combined && gate === name} data-tip={gates[name].description}
            onClick={() => { if (gate !== name || combined) choose(name) }}>
            <GateIcon gate={name} />{name}
            {completed.includes(name) && <CircleCheck className="gate-done" aria-label="Resuelto" />}
          </button>
        ))}
        <button className="level-two" aria-pressed={combined} onClick={() => { location.hash = 'combinado' }}>
          <GitMerge /><span>Circuito combinado<small>Nivel 2</small></span>
        </button>
      </div>
      <div className="lab-layout">
        <section className="panel simulator">
          <div className="panel-heading">
            <h2><Activity />{combined ? 'AND → NOT' : 'Simulador'}</h2>
            <button className="text-btn" onClick={reset}><RotateCcw />Reiniciar</button>
          </div>
          <div className="board">
            <Circuit {...{ gate, a, b, setInputs, combined, hidden, reveal }} />
          </div>
          <div className="formula">
            <code>{combined ? 'M = A · B' : 'Y = ' + current.formula}</code>
            {combined && <code>Y = ¬M</code>}
            <span>{combined ? 'AND calcula M y NOT invierte su valor.' : current.description}</span>
          </div>
        </section>
        <TruthTable {...{ gate, a, b, setInputs, combined, hidden, reveal }} />
      </div>
      {presentation ?
        <PresentationSteps count={rows.length} index={gate === 'NOT' ? a : a * 2 + b}
          select={i => setInputs([rows[i][0], rows[i][1] ?? b])} /> :
        <div className="lab-extras">
          <Application gate={gate} />
          {combined ? (
            <section className="panel challenge">
              <div className="challenge-icon"><Layers /></div>
              <div className="challenge-copy">
                <h2>Dos compuertas forman una NAND</h2>
                <p>Compará la salida de la cascada con una NAND usando las mismas entradas.</p>
              </div>
              <button className="btn hint-btn" onClick={() => choose('NAND', [a, b])}>Ver NAND<ChevronRight /></button>
            </section>
          ) : data ? <Challenge key={gate} challenges={data} {...{ gate, a, b, choose, hidden }} /> :
            <Loading error={error} retry={retry} />}
        </div>}
    </div>
  )
}
