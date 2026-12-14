import { ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react'
import { Modal } from './ui'

const lessons = {
  compuertas: [
    {
      title: 'De una frase a una señal',
      idea: 'Una proposición es una afirmación que puede ser verdadera o falsa. Primero definí qué afirma cada entrada cuando vale 1. El 0 significa que esa afirmación es falsa.',
      formula: '1 = verdadero   ·   0 = falso',
      demo: 'Definí P como «la puerta está abierta». Alterná el interruptor entre 1 y 0 y describí la puerta en cada caso.',
      ask: 'Si P significara «la puerta está cerrada», ¿qué indicaría P = 0?',
      answer: 'La puerta estaría abierta. El bit se interpreta según la afirmación que representa.',
    },
    {
      title: 'AND y OR inclusiva',
      idea: 'AND tiene forma de D y exige que las dos entradas sean 1. OR tiene una entrada curva y acepta que una o ambas entradas sean 1.',
      formula: 'AND   A ∧ B = A · B     JS  A && B\nOR    A ∨ B = A + B     JS  A || B',
      demo: 'Seleccioná la fila 11 con AND y después con OR. Repetí la comparación con 10. El signo + representa OR lógico, por eso 1 + 1 vale 1.',
      ask: '¿Se pueden distinguir AND y OR mirando solo la fila 11?',
      answer: 'No. Ambas devuelven 1. Las filas 01 y 10 las distinguen porque en ellas solo OR devuelve 1.',
    },
    {
      title: 'NOT y las salidas invertidas',
      idea: 'El círculo en la salida indica negación. NOT tiene una entrada y cambia 0 por 1 o 1 por 0. NAND invierte AND. NOR invierte OR.',
      formula: 'NOT   ¬A      JS  !A\nNAND  ¬(A ∧ B)\nNOR   ¬(A ∨ B)',
      demo: 'Probá NOT. Después abrí Circuito combinado y seguí la señal M desde AND hasta NOT. Compará la tabla con NAND.',
      ask: '¿Cuál de estas compuertas de dos entradas da 1 solamente para 00?',
      answer: 'NOR. OR solo da 0 para 00 y el círculo invierte ese resultado.',
    },
    {
      title: 'XOR y la tabla de verdad',
      idea: 'XOR acepta exactamente una entrada activa. La segunda curva a la izquierda distingue su símbolo del de OR. Con n entradas binarias hay 2ⁿ casos posibles.',
      formula: 'A ⊕ B   ·   00 → 0   01 → 1   10 → 1   11 → 0',
      demo: 'Elegí XOR y tocá las cuatro filas de la tabla en orden. Fijate cómo B cambia en cada fila y A cada dos.',
      ask: '¿Qué cambia al conectar ambas entradas a 1?',
      answer: 'OR sigue en 1. XOR cambia a 0 porque las dos entradas coinciden.',
    },
  ],
  diagramas: [
    {
      title: 'Leé el algoritmo',
      idea: 'Un algoritmo ordena pasos para resolver una tarea. El óvalo inicia o termina, el paralelogramo lee o muestra datos y el rectángulo realiza un cálculo o una acción.',
      formula: 'Inicio → Leer edad → ¿edad ≥ 18?',
      demo: 'Desplegá las tarjetas de símbolos. En el ejemplo de la edad seguí las flechas junto con la línea destacada del pseudocódigo.',
      ask: '¿Qué diferencia hay entre una flecha del diagrama y la de X ← P ∨ V?',
      answer: 'Entre bloques indica el orden de ejecución. Dentro de un proceso, ← guarda el resultado en X.',
    },
    {
      title: 'Dos salidas por decisión',
      idea: 'Un rombo hace una pregunta. Se sigue una sola rama por vez. Cada salida debe llevar a un paso definido, aunque ambas puedan reunirse más adelante.',
      formula: 'Sí → ejecutar el if   ·   No → ejecutar el else',
      demo: 'Probá 17 y 18 en el acceso por edad. Después ejecutá el ejemplo de rama abierta con nota 4 y observá dónde se detiene.',
      ask: '¿Cómo se arregla el recorrido de la nota 4?',
      answer: 'Conectá la salida No a un mensaje como «A recuperar» y de ahí a Fin. Si no hay nada que mostrar, la rama puede ir directamente a Fin.',
    },
    {
      title: 'Un bucle con memoria',
      idea: 'Un contador conserva su valor entre vueltas. En cada intento leemos una clave, sumamos uno y decidimos si se puede repetir.',
      formula: 'intentos ← 0\nintentos ← intentos + 1\n¿intentos < 3?',
      demo: 'En el ejemplo de la contraseña ingresá tres claves incorrectas. Avanzá paso a paso y mirá el contador pasar por 0, 1, 2 y 3. Repetí con la segunda clave correcta.',
      ask: '¿Cuándo termina el bucle?',
      answer: 'En cuanto la clave coincide o tras el tercer error. La comprobación del límite evita una repetición indefinida.',
    },
  ],
  puente: [
    {
      title: 'Del cable al programa',
      idea: 'Un cable lleva un valor. Una flecha elige el próximo paso. Un if usa el valor de la condición para decidir qué bloque de código ejecutar.',
      formula: 'if (tieneEntrada && esMayor)',
      demo: 'Elegí Acceso y probá 01, 10 y 11. Compará el recorrido, el LED y la línea de JavaScript. El umbral de este caso es ser mayor de 18.',
      ask: '¿Por qué con A = 0 el programa omite la segunda pregunta?',
      answer: 'Es el cortocircuito de &&. Una condición falsa ya descarta el acceso. El circuito recibe ambas entradas y produce la misma salida.',
    },
    {
      title: 'Dos caminos al mismo resultado',
      idea: 'OR permite aceptar el pago si se cumple cualquiera de las dos condiciones. Ambas rutas de éxito convergen en la misma acción.',
      formula: 'if (efectivo || transferencia)',
      demo: 'Elegí Pago y activá solo la transferencia. Luego activá también el efectivo. Compará qué rombos se evalúan.',
      ask: '¿Por qué JavaScript omite la transferencia si hay efectivo?',
      answer: 'Con la primera condición verdadera, || ya se cumple. La OR es inclusiva y acepta también 11.',
    },
    {
      title: 'Una sola señal invertida',
      idea: 'El sensor entrega 1 al detectar movimiento. Para ahorrar energía cuando no hay nadie, la decisión debe usar la negación de esa señal.',
      formula: 'if (!hayMovimiento)',
      demo: 'Elegí Sensor. Alterná la entrada y observá la salida del triángulo y la rama ejecutada.',
      ask: '¿Qué pasa si el sensor entrega 0?',
      answer: 'La negación se vuelve verdadera, se activa el ahorro y se enciende el LED.',
    },
  ],
  repaso: [
    {
      title: 'La regla de la alarma',
      idea: 'A significa sistema activo. P y V indican que la puerta y la ventana están abiertas. La alarma S suena si A vale 1 y al menos una abertura está abierta.',
      formula: 'X = P ∨ V     S = A ∧ X\nactivo && (puerta || ventana)',
      demo: 'Empezá con 001. Leé primero la salida X de OR y luego la AND. Cambiá solo A para probar 101.',
      ask: '¿Por qué en 001 la ventana abierta no basta?',
      answer: 'El paréntesis vale 1, pero A vale 0. La AND exige también que el sistema esté activo.',
    },
    {
      title: 'Construí las ocho filas',
      idea: 'Tres entradas binarias producen 2³ = 8 combinaciones. Alterná V cada fila, P cada dos y A cada cuatro. Completá X primero y combiná después A con X.',
      formula: 'A = 0 → S = 0     A = 1 → S = X',
      demo: 'Revisá las cuatro primeras filas. Luego compará 100, 101, 110 y 111. Probá mover los paréntesis en la fila 001.',
      ask: '¿Cuántos casos distintos hacen falta para descartar que dos expresiones sean equivalentes?',
      answer: 'Basta un contraejemplo. En 001 la regla original vale 0 y (A ∧ P) ∨ V vale 1 porque la ventana por sí sola activa la segunda expresión.',
    },
    {
      title: 'Prueba de escritorio',
      idea: 'Una prueba de escritorio consiste en ejecutar el algoritmo a mano. Cada fila de la tabla debería producir la misma acción final en el diagrama.',
      formula: 'Leer A, P, V → X ← P ∨ V → ¿A ∧ X?',
      demo: 'Seleccioná 011 y recorré las versiones con uno y dos rombos. Repetí con 101. Seguí una única flecha en cada decisión.',
      ask: '¿Es válido silenciar la alarma apenas se comprueba que la puerta está cerrada?',
      answer: 'Falla si el sistema está activo y la ventana está abierta. Preguntá primero por A y después por P ∨ V cuando A valga 1.',
    },
  ],
}

export function LessonGuide({ active, student, close, index, setIndex }) {
  const pages = lessons[active]
  const page = pages[index]
  return (
    <Modal title={student ? 'Guía de estudio' : 'Guía docente'} close={close}>
      <div className="lesson" key={index}>
        <h3 className="cyan">{page.title}</h3>
        <p>{page.idea}</p>
        <pre>{page.formula}</pre>
        <h3>{student ? 'Probalo en el simulador' : 'Demostración en clase'}</h3>
        <p>{page.demo}</p>
        <details>
          <summary><Lightbulb size={18} />{page.ask}</summary>
          <p>{page.answer}</p>
        </details>
        <div className="flex items-center justify-between">
          <button className="btn secondary" disabled={!index} onClick={() => setIndex(index - 1)}><ChevronLeft />Anterior</button>
          <span>{index + 1} / {pages.length}</span>
          {index + 1 < pages.length
            ? <button className="btn primary" onClick={() => setIndex(index + 1)}>Siguiente<ChevronRight /></button>
            : <button className="btn primary" onClick={close}>{student ? 'Ir a practicar' : 'Cerrar guía'}</button>}
        </div>
      </div>
    </Modal>
  )
}
