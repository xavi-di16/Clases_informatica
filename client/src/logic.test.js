import assert from 'node:assert/strict'
import test from 'node:test'
import { gates, truthRows } from './gates/logic.js'
import { buildExample, initialValues } from './flow/examples.js'
import { rows, alarmTrace } from './review/alarm.js'
import lessons from '../../server/data.json' with { type: 'json' }

const charts = Object.fromEntries(lessons.flowcharts.map(chart => [chart.id, chart]))

test('Las seis tablas y la cascada AND → NOT tienen las salidas previstas', () => {
  const outputs = { AND: '0001', OR: '0111', NOT: '10', NAND: '1110', NOR: '1000', XOR: '0110' }
  for (const [name, expected] of Object.entries(outputs)) {
    assert.equal(truthRows(name).map(bits => gates[name].calculate(...bits)).join(''), expected, name)
  }
  for (const bits of truthRows('NAND')) {
    assert.equal(gates.NOT.calculate(gates.AND.calculate(...bits)), gates.NAND.calculate(...bits))
  }
})

test('Cada desafío empieza sin resolver y tiene una solución', () => {
  for (const { gate, a, output, initial } of lessons.challenges) {
    const solved = bits => (a === undefined || bits[0] === a) && gates[gate].calculate(...bits) === output
    assert.equal(solved(initial), false, gate)
    assert.ok(truthRows(gate).some(solved), gate)
  }
})

test('Los pasos de cada ejemplo tienen conexión y línea de pseudocódigo', () => {
  for (const chart of lessons.flowcharts) {
    const { nodes, code, trace, edges } = buildExample(chart, initialValues(chart))
    for (const [i, step] of trace.entries()) {
      assert.ok(code[nodes[step.id].line], step.id)
      if (!i) continue
      const prev = trace[i - 1]
      assert.ok(edges.some(edge => edge.from === prev.id && edge.to === step.id && edge.answer === prev.answer))
    }
  }
})

test('El límite de acceso incluye los 18 años y solo la rama abierta interrumpe el recorrido', () => {
  for (const value of [17, 18]) {
    const { trace } = buildExample(charts.age, { value })
    assert.equal(trace.at(-2).id, value === 18 ? 'yes' : 'no')
    assert.equal(trace.at(-1).id, 'finish')
  }
  const broken = charts['open-branch']
  assert.equal(buildExample(broken, { value: 4 }).trace.at(-1).id, 'no')
  assert.equal(buildExample(broken, { value: 6 }).trace.at(-1).id, 'finish')
})

test('El contador avanza una vez por intento y se detiene al acertar o al tercer error', () => {
  const chart = charts.password
  for (const success of [1, 2, 3, null]) {
    const attempts = [1, 2, 3].map(n => n === success ? chart.password : '0000')
    const { trace } = buildExample(chart, { attempts })
    const counter = trace.filter(step => ['init', 'increment'].includes(step.id)).map(step => step.memory.intentos)
    assert.deepEqual(counter, [0, 1, 2, 3].slice(0, (success ?? 3) + 1))
    assert.equal(trace.at(-2).id, success ? 'allow' : 'deny')
  }
})

test('La tabla y los dos diagramas de la alarma coinciden en las ocho combinaciones', () => {
  assert.equal(rows.length, 8)
  assert.deepEqual(rows.filter(row => row.s).map(row => row.bits.join('')), ['101', '110', '111'])
  for (const { bits, x, s } of rows) {
    for (const dual of [false, true]) {
      const trace = alarmTrace(...bits, dual)
      assert.equal(trace.at(-1).s, s)
      assert.equal(trace.at(-1).x, x)
      assert.equal(trace.at(-2).id, s ? 'activate' : 'silence')
      assert.equal(trace.some(step => step.id === 'open'), dual && !!bits[0])
    }
  }
})
