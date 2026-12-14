import { useState } from 'react'
import { CircuitBoard, Equal, Workflow } from 'lucide-react'
import { PresentationSteps } from './ui'
import { BitSwitch, Circuit } from './gates/Circuit'
import { combinations, gates } from './gates/logic'

function Decision({ a, b, result }) {
  return (
    <div className="bridge-diagram" data-tip="El rombo elige Sí solo cuando las dos condiciones se cumplen." tabIndex="0">
      <svg viewBox="0 0 540 315" role="img" aria-label={result ? 'Sí, puede pasar' : 'No puede pasar'}>
        <path className="bridge-diamond" d="M270 10L462 102 270 194 78 102Z" />
        <g fontSize="17" fontWeight="600" textAnchor="middle" fill="#ddecf8">
          <text x="270" y="80"><tspan fill={a ? 'var(--green)' : 'var(--red)'}>A </tspan>¿Tiene entrada?</text>
          <text x="270" y="108" fill="var(--cyan)">Y</text>
          <text x="270" y="136"><tspan fill={b ? 'var(--green)' : 'var(--red)'}>B </tspan>¿Es mayor de 18?</text>
        </g>
        {[true, false].map(yes => {
          const active = !!result === yes
          const x = yes ? 114 : 426
          const path = yes ? 'M174 148H114V242' : 'M366 148H426V242'
          return (
            <g key={String(yes)} className={`edge ${yes ? 'yes' : 'no'} ${active ? 'traversed' : ''}`}>
              <path d={path} fill="none" stroke="currentColor" strokeWidth="3" />
              {active && <path d={path} className="moving" fill="none" stroke="currentColor" strokeWidth="3" />}
              <path d={`M${x - 7} 232 h14 l-7 12Z`} fill="currentColor" />
              <text x={x + 24} y="206" fill="var(--line)" textAnchor="middle" fontWeight="600">{yes ? 'Sí' : 'No'}</text>
              <rect x={x - 89} y="245" width="178" height="48" rx="24" fill="currentColor" fillOpacity=".1"
                stroke="currentColor" strokeWidth="2" />
              <text x={x} y="275" fontSize="17" fill={active ? 'currentColor' : '#9baabe'} textAnchor="middle">
                {yes ? 'Puede pasar' : 'No puede pasar'}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function BridgeView({ presentation }) {
  const [[a, b], setInputs] = useState([1, 0])
  const result = gates.AND.calculate(a, b)
  return (
    <div className="module bridge">
      <div className="panel bridge-params">
        <label><b>A</b>¿Tiene entrada?<BitSwitch name="¿Tiene entrada?" value={a} change={v => setInputs([v, b])} /></label>
        <label><b>B</b>¿Es mayor de 18?<BitSwitch name="¿Es mayor de 18?" value={b} change={v => setInputs([a, v])} /></label>
      </div>
      <div className="bridge-layout">
        <section className="panel">
          <h2 className="panel-heading"><Workflow />Diagrama de flujo</h2>
          <div className="board"><Decision {...{ a, b, result }} /></div>
        </section>
        <span className="equal"><Equal /></span>
        <section className="panel">
          <h2 className="panel-heading"><CircuitBoard />Circuito lógico</h2>
          <div className="board"><Circuit gate="AND" {...{ a, b, setInputs }} /></div>
        </section>
      </div>
      <div className="panel bridge-result" role="status">
        <code>{a} AND {b} = <b className={'bit-' + result}>{result}</b></code>
        <span>{result ? 'Se cumplen ambas condiciones. Puede pasar y el LED se enciende.' :
          'Falta al menos una condición. No puede pasar y el LED se apaga.'}</span>
      </div>
      {presentation && <PresentationSteps count={4} index={a * 2 + b} select={i => setInputs(combinations[i])} />}
    </div>
  )
}
