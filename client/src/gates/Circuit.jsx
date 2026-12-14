import { gates } from './logic'
import { RevealButton } from '../ui'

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

export function Wire({ path, value, terminal }) {
  return (
    <g className={value == null ? 'wire unknown' : 'wire bit-' + value} fill="none" stroke="currentColor" strokeLinecap="round">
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

export function GateDrawing({ gate, x, y = 150, scale = 1 }) {
  const { input } = geometry(gate)
  const labelX = gate === 'NOT' ? 50 : input ? 89 : 79
  const fontSize = gate === 'NOT' ? 24 : gate.length > 3 ? 29 : 33
  return (
    <g transform={`translate(${x} ${y - 68 * scale}) scale(${scale})`}>
      <g className="gate-shape" fill="url(#gate-fill)" stroke="var(--cyan)" strokeLinejoin="round" strokeWidth="3.5">
        <GateShape gate={gate} />
      </g>
      <text x={labelX} y="69" dominantBaseline="middle" textAnchor="middle"
        fill="var(--cyan)" fontSize={fontSize} fontWeight="700">{gate}</text>
    </g>
  )
}

export function CircuitBoard({ children, height = 300 }) {
  return (
    <svg viewBox={`0 0 800 ${height}`} width="100%" aria-hidden="true">
      <defs>
        <linearGradient id="gate-fill" x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#10384c" />
          <stop offset="1" stopColor="#082237" />
        </linearGradient>
      </defs>
      {children}
    </svg>
  )
}

export function Output({ value, label = 'Salida Y', hidden, reveal }) {
  return (
    <div className={'led-output ' + (hidden ? 'unknown' : 'bit-' + value)} aria-live="polite">
      <span>{label}</span>
      {hidden ? <RevealButton onReveal={reveal} /> : <i className="led" />}
      <strong>{hidden ? '' : value}</strong>
    </div>
  )
}

function Combined({ a, b, m, signal }) {
  return (
    <>
      <Wire path="M178 74 H204 Q216 74 216 86 V114 Q216 126 228 126 H248" value={a} terminal={[248, 126]} />
      <Wire path="M178 226 H204 Q216 226 216 214 V186 Q216 174 228 174 H248" value={b} terminal={[248, 174]} />
      <Wire path="M385.6 150 H492" value={m} terminal={[385.6, 150]} />
      <Wire path="M625.5 150 H685" value={signal} terminal={[625.5, 150]} />
      <GateDrawing gate="AND" x={248} scale={.8} />
      <GateDrawing gate="NOT" x={492} scale={.75} />
      <text x="439" y="127" textAnchor="middle" className={'signal-label bit-' + m}>M = {m}</text>
    </>
  )
}

function SingleGate({ gate, a, b, signal }) {
  const { input, output } = geometry(gate)
  const left = 318 + input
  const right = 318 + output
  return (
    <>
      {gate === 'NOT' ?
        <Wire path="M178 150 H318" value={a} terminal={[318, 150]} /> :
        <>
          <Wire path={`M178 74 H234 Q248 74 248 88 V106 Q248 120 262 120 H${left}`}
            value={a} terminal={[left, 120]} />
          <Wire path={`M178 226 H234 Q248 226 248 212 V194 Q248 180 262 180 H${left}`}
            value={b} terminal={[left, 180]} />
        </>}
      <Wire path={`M${right} 150 H685`} value={signal} terminal={[right, 150]} />
      <GateDrawing gate={gate} x={318} />
    </>
  )
}

export function Circuit({ gate, a, b, setInputs, hidden, reveal, combined = false }) {
  const single = gate === 'NOT'
  const m = combined ? gates.AND.calculate(a, b) : null
  const y = combined ? gates.NOT.calculate(m) : gates[gate].calculate(a, b)
  const signal = hidden ? null : y
  return (
    <div className={combined ? 'circuit combined' : 'circuit'}>
      <CircuitBoard>
        {combined ? <Combined {...{ a, b, m, signal }} /> : <SingleGate {...{ gate, a, b, signal }} />}
      </CircuitBoard>
      <Input name="A" y={single ? 150 : 74} value={a} change={value => setInputs([value, b])} />
      {!single && <Input name="B" y={226} value={b} change={value => setInputs([a, value])} />}
      {(combined ? ['AND', 'NOT'] : [gate]).map(name => (
        <div key={name} className={'gate-tip tip-' + name} tabIndex="0"
          aria-label={name + '. ' + gates[name].description} data-tip={gates[name].description} />
      ))}
      <Output value={y} hidden={hidden} reveal={reveal} />
    </div>
  )
}
