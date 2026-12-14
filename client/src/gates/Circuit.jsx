import { gates } from './logic'

const paths = {
  AND: 'M4 0 H104 A68 68 0 0 1 104 136 H4 Q0 136 0 132 V4 Q0 0 4 0Z',
  OR: 'M0 0 Q118 0 172 68 Q118 136 0 136 Q58 68 0 0Z',
  NOT: 'M0 0 L154 68 0 136Z',
}

function geometry(gate) {
  const inverter = gate === 'NOT'
  const curved = ['OR', 'XOR', 'NOR'].includes(gate)
  const inverted = inverter || gate === 'NAND' || gate === 'NOR'
  const path = inverter ? paths.NOT : curved ? paths.OR : paths.AND
  const end = inverter ? 154 : 172
  const input = curved ? 23 : 0
  return { path, input, inverted, end, output: end + (inverted ? 24 : 0) }
}

function GateShape({ gate }) {
  const { path, inverted, end } = geometry(gate)
  return (
    <>
      <path d={path} />
      {gate === 'XOR' && <path d="M-22 0 Q36 68 -22 136" fill="none" />}
      {inverted && <circle cx={end + 12} cy="68" r="12" />}
    </>
  )
}

export function GateIcon({ gate }) {
  const { input, output } = geometry(gate)
  return (
    <svg viewBox="-52 -10 280 156" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
      {gate === 'NOT' ? <path d="M-44 68 H0" /> :
        <path d={`M-44 38 H${input} M-44 98 H${input}`} />}
      <path d={`M${output} 68 H220`} />
      <GateShape gate={gate} />
    </svg>
  )
}

function Wire({ path, value, terminal }) {
  return (
    <g className={'wire bit-' + value} fill="none" stroke="currentColor" strokeLinecap="round">
      <path d={path} strokeWidth="3.4" opacity={value ? 1 : 0.75} />
      {value === 1 && <path d={path} className="current" strokeWidth="4.6" stroke="#dcfff3" />}
      <circle cx={terminal[0]} cy={terminal[1]} r="5" strokeWidth="3" fill="#10212c" />
    </g>
  )
}

export function BitSwitch({ name, value, change, disabled = false }) {
  return (
    <button type="button" className={'bit-switch bit-' + value} role="switch"
      aria-label={name} aria-checked={!!value} disabled={disabled} onClick={() => change(1 - value)}>
      <span>{value}</span>
      <i />
    </button>
  )
}

function Input({ name, y, value, change }) {
  return (
    <div className="input-node" style={{ top: y / 3 + '%' }}>
      <span>{name}</span>
      <BitSwitch name={'Entrada ' + name} value={value} change={change} />
    </div>
  )
}

export function Circuit({ gate, a, b, setInputs }) {
  const y = gates[gate].calculate(a, b)
  const { input, output } = geometry(gate)
  const single = gate === 'NOT'
  const left = 318 + input
  const right = 318 + output
  const labelX = single ? 368 : input ? 407 : 397
  return (
    <div className="circuit">
      <svg viewBox="0 0 800 300" width="100%" aria-hidden="true">
        <defs>
          <linearGradient id="gate-fill" x1="0" y1="0" x2="0.8" y2="1">
            <stop stopColor="#10384c" />
            <stop offset="1" stopColor="#082237" />
          </linearGradient>
        </defs>
        {single ?
          <Wire path="M178 150 H318" value={a} terminal={[318, 150]} /> :
          <>
            <Wire path={`M178 74 H234 Q248 74 248 88 V106 Q248 120 262 120 H${left}`}
              value={a} terminal={[left, 120]} />
            <Wire path={`M178 226 H234 Q248 226 248 212 V194 Q248 180 262 180 H${left}`}
              value={b} terminal={[left, 180]} />
          </>}
        <Wire path={`M${right} 150 H685`} value={y} terminal={[right, 150]} />
        <g className="gate-shape" transform="translate(318 82)" fill="url(#gate-fill)"
          stroke="var(--cyan)" strokeLinejoin="round" strokeWidth="3.5">
          <GateShape gate={gate} />
        </g>
        <text x={labelX} y="151" dominantBaseline="middle" textAnchor="middle"
          fill="var(--cyan)" fontSize={single ? 24 : gate.length > 3 ? 29 : 33} fontWeight="700">{gate}</text>
      </svg>
      <Input name="A" y={single ? 150 : 74} value={a} change={value => setInputs([value, b])} />
      {!single && <Input name="B" y={226} value={b} change={value => setInputs([a, value])} />}
      <div className="gate-tip" tabIndex="0" aria-label={gate + '. ' + gates[gate].description}
        data-tip={gates[gate].description} />
      <div className={'led-output bit-' + y} aria-live="polite">
        <span>Salida Y</span>
        <i className="led" />
        <strong>{y}</strong>
      </div>
    </div>
  )
}
