export const gates = {
  AND: {
    calculate: (a, b) => a && b,
    formula: 'A · B',
    description: 'La salida es 1 solo si ambas entradas son 1.',
  },
  OR: {
    calculate: (a, b) => a || b,
    formula: 'A + B',
    description: 'La salida es 1 si al menos una entrada es 1.',
  },
  NOT: {
    calculate: a => 1 - a,
    formula: '¬A',
    description: 'Invierte la entrada. Si A es 0, la salida es 1 y viceversa.',
  },
  NAND: {
    calculate: (a, b) => 1 - (a && b),
    formula: '¬(A · B)',
    description: 'La salida es 0 solo si ambas entradas son 1.',
  },
  NOR: {
    calculate: (a, b) => 1 - (a || b),
    formula: '¬(A + B)',
    description: 'La salida es 1 solo si ambas entradas son 0.',
  },
  XOR: {
    calculate: (a, b) => a ^ b,
    formula: 'A ⊕ B',
    description: 'La salida es 1 solo si las entradas son diferentes.',
  },
}

export const combinations = [[0, 0], [0, 1], [1, 0], [1, 1]]

export function truthRows(gate) {
  return gate === 'NOT' ? [[0], [1]] : combinations
}
