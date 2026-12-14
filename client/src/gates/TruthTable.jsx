import { Table2, ArrowRight } from 'lucide-react'
import { gates, truthRows } from './logic'
import { RevealButton } from '../ui'

export function TruthTable({ gate, a, b, setInputs, combined, hidden, reveal }) {
  const single = gate === 'NOT'
  return (
    <section className={combined ? 'panel truth cascade-table' : 'panel truth'}>
      <h2 className="panel-heading"><Table2 />Tabla de verdad</h2>
      <table>
        <thead>
          <tr><th>A</th>{!single && <th>B</th>}{combined && <th>M</th>}<th>Y <span>{combined ? '(NAND)' : '(Salida)'}</span></th></tr>
        </thead>
        <tbody>
          {truthRows(gate).map(([first, second]) => {
            const result = gates[gate].calculate(first, second)
            const active = a === first && (single || b === second)
            return (
              <tr key={first + '-' + second} className={active ? 'selected-row' : ''}
                onClick={() => setInputs([first, second ?? b])}>
                <td>
                  <button aria-label={`A = ${first}` + (single ? '' : `, B = ${second}`)}
                    aria-pressed={active}>
                    {active && <ArrowRight size={17} />}{first}
                  </button>
                </td>
                {!single && <td>{second}</td>}
                {combined && <td>{gates.AND.calculate(first, second)}</td>}
                <td>{hidden
                  ? active ? <RevealButton onReveal={reveal} label="Revelar salida Y" /> : '—'
                  : <span className={'result bit-' + result}>{result}</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="legend">
        <span><i className="bit-1" />1 = Verdadero</span>
        <span><i className="bit-0" />0 = Falso</span>
      </div>
    </section>
  )
}
