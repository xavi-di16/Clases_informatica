import { gates, combinations } from '../gates/logic.js'

export function evaluate(a, p, v) {
  const x = gates.OR.calculate(p, v)
  const s = gates.AND.calculate(a, x)
  return { x, s }
}

export const rows = [0, 1].flatMap(a => combinations.map(([p, v]) => ({
  bits: [a, p, v], ...evaluate(a, p, v),
})))

export function alarmTrace(a, p, v, dual) {
  const { x, s } = evaluate(a, p, v)
  const trace = [
    {
      id: 'start', title: 'Seguí las flechas', operation: 'S = A ∧ (P ∨ V)',
      text: 'En el circuito, cada cable lleva un valor. En el diagrama, cada flecha indica qué paso ejecutar a continuación.',
    },
    {
      id: 'read', title: 'Leé las entradas', operation: `A = ${a}   P = ${p}   V = ${v}`,
      text: 'A indica si el sistema está activo. P y V valen 1 cuando la puerta y la ventana están abiertas, respectivamente.',
    },
  ]
  if (dual) {
    trace.push({
      id: 'active', title: '¿Está activo el sistema?', operation: `A = ${a}`, answer: a,
      text: a ? 'Seguí por Sí para revisar las aberturas.' : 'Seguí por No. Con el sistema apagado podés saltar la segunda pregunta.',
    })
    if (a) trace.push({
      id: 'open', title: '¿Hay alguna abertura abierta?', operation: `${p} ∨ ${v}`, answer: x, x,
      text: x ? 'Al menos una abertura está abierta. La rama Sí lleva a activar la alarma.' : 'Las dos aberturas están cerradas. Seguí por No.',
    })
  } else {
    trace.push({
      id: 'calculate', title: 'Calculá X', operation: `X ← ${p} ∨ ${v} = ${x}`, x,
      text: 'La flecha ← guarda en X el resultado de OR. Alcanza con que la puerta, la ventana o ambas estén abiertas.',
    }, {
      id: 'check', title: '¿Se cumplen ambas condiciones?', operation: `${a} ∧ ${x}`, answer: s, x,
      text: s ? 'A y X valen 1. Seguí por Sí.' : 'AND exige dos unos. Como al menos un valor es 0, seguí por No.',
    })
  }
  const skipped = dual && !a
  trace.push({
    id: s ? 'activate' : 'silence', title: s ? 'Activá la alarma' : 'Silenciá la alarma',
    operation: `S ← ${s}`, x: skipped ? undefined : x, s,
    text: s ? 'El sistema está activo y hay una abertura abierta.' :
      a ? 'El sistema está activo, pero la puerta y la ventana están cerradas.' : 'Aunque se abra la puerta o la ventana, el sistema está apagado.',
  }, {
    id: 'finish', title: `Comprobá la fila ${a}${p}${v}`, operation: `S = ${a} ∧ ${x} = ${s}`, x, s,
    text: skipped ? `La tabla da X = ${x}. En este recorrido se omitió ese cálculo porque A = 0 ya determina la salida.` :
      `Los dos diagramas coinciden con la columna S de la tabla. Para esta fila, la alarma ${s ? 'suena' : 'queda en silencio'}.`,
  })
  return trace
}
