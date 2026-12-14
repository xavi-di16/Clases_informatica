import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const symbols = {
  oval: { name: 'Óvalo', role: 'Inicio / Fin', tip: 'Marca dónde comienza o termina el recorrido.' },
  rect: { name: 'Rectángulo', role: 'Proceso', tip: 'Realiza una acción, como sumar un intento al contador.' },
  diamond: { name: 'Rombo', role: 'Decisión', tip: 'Evalúa una condición y elige un camino según la respuesta, Sí o No.' },
  io: { name: 'Paralelogramo', role: 'Entrada / Salida', tip: 'Lee un dato o muestra un resultado.' },
}

export function Shape({ shape, width, height }) {
  const w = width / 2
  const h = height / 2
  if (shape === 'diamond') return <path d={`M0 -${h} L${w} 0 0 ${h} -${w} 0Z`} />
  if (shape === 'io') return <path d={`M${-w + h * .7} -${h} H${w} L${w - h * .7} ${h} H-${w}Z`} />
  return <rect x={-w} y={-h} width={width} height={height} rx={shape === 'oval' ? h : 3} />
}

export function SymbolGuide() {
  return (
    <div className="symbol-guide">
      {Object.entries(symbols).map(([key, symbol]) => (
        <details key={key}>
          <summary data-tip={symbol.tip}>
            <svg viewBox="-26 -16 52 32" width="42" fill="#0d2d40" stroke="var(--cyan)" strokeWidth="2">
              <Shape shape={key} width={46} height={26} />
            </svg>
            <span>{symbol.name}<small>{symbol.role}</small></span>
            <ChevronDown size={16} />
          </summary>
          <p>{symbol.tip}</p>
        </details>
      ))}
    </div>
  )
}

function NodeLabel({ label, shape }) {
  const limit = shape === 'diamond' ? 15 : 21
  const lines = [label]
  if (label.length > limit) {
    const middle = Math.ceil(label.length / 2)
    let split = label.lastIndexOf(' ', middle)
    if (split < label.length - limit) split = label.indexOf(' ', middle)
    if (split < 1 || split > limit || split < label.length - limit) split = middle
    lines.splice(0, 1, label.slice(0, split), label.slice(split).trim())
  }
  return (
    <text textAnchor="middle" dominantBaseline="central" fontSize={lines.length > 1 ? 13 : 15}>
      {lines.map((part, i) => <tspan key={i} x="0" y={lines.length === 1 ? 0 : i * 17 - 8.5}>{part}</tspan>)}
    </text>
  )
}

export function Diagram({ model, index }) {
  const [tip, setTip] = useState(null)
  const { nodes, edges, trace, height } = model
  const current = trace[index]
  const prev = trace[index - 1]
  const next = trace[index + 1]
  return (
    <div className="diagram" style={{ '--diagram-height': height }}>
      <svg viewBox={`0 0 600 ${height}`} role="group" aria-label="Diagrama interactivo">
        <defs>
          {['idle', 'yes', 'no', 'line'].map(type => (
            <marker key={type} id={'arrow-' + type} className={'edge ' + type}
              markerWidth="6" markerHeight="6" refX="5.8" refY="3" orient="auto">
              <path d="M0 0L6 3L0 6Z" fill={type === 'idle' ? 'currentColor' : 'var(--line)'} />
            </marker>
          ))}
        </defs>
        {edges.map(({ from, to, path, answer, x, y }) => {
          const selected = (current.id === from && next?.id === to) || (prev?.id === from && current.id === to)
          const type = answer === undefined ? 'line' : answer ? 'yes' : 'no'
          return (
            <g key={from + to} className={`edge ${type} ${selected ? 'traversed' : ''}`}>
              <path d={path} stroke="currentColor" fill="none" markerEnd={`url(#arrow-${selected ? type : 'idle'})`} strokeWidth="2.4" />
              {selected && <path className="moving" d={path} fill="none" stroke="currentColor" strokeWidth="3" />}
              {answer !== undefined && <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
                fontWeight="650" fontSize="16" fill="var(--line)">{answer ? 'Sí' : 'No'}</text>}
            </g>
          )
        })}
        {Object.entries(nodes).map(([id, node]) => {
          const { x, y, label, shape } = node
          const active = current.id === id
          return (
            <g key={id} className={active ? 'block-node active' : 'block-node'} tabIndex="0"
              aria-current={active ? 'step' : undefined} aria-label={label + '. ' + symbols[shape].tip}
              onMouseEnter={() => setTip(node)} onMouseLeave={() => setTip(null)}
              onFocus={() => setTip(node)} onBlur={() => setTip(null)}
              transform={`translate(${x} ${y})`}>
              <Shape {...node} />
              <NodeLabel label={label} shape={shape} />
            </g>
          )
        })}
      </svg>
      {tip && <div className="node-tooltip" role="tooltip"
        style={{ top: 100 * tip.y / height + '%', left: Math.max(30, Math.min(70, 100 * tip.x / 600)) + '%' }}>
        {symbols[tip.shape].tip}
      </div>}
    </div>
  )
}
