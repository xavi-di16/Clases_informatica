# LogicLab

Laboratorio interactivo de compuertas lógicas, diagramas de flujo y su equivalencia. El cliente usa React, Vite y Tailwind CSS. La API usa Express.

## Dar una clase o practicar

- [Modo docente](https://clases-informatica.vercel.app/) abre los simuladores. **Guía docente** explica cada tema con una demostración y una pregunta con respuesta desplegable. **Modo pregunta** oculta resultados hasta tocar el signo de interrogación. **Modo clase** amplía el área de trabajo. En Compuertas y El Puente, las flechas del teclado recorren las entradas. Esc permite salir.
- Tocá **QR** en la barra docente, incluso en **Modo clase**, para proyectar el acceso al modo estudiante. El grupo puede escanearlo con la cámara del celular. Cerralo con **Esc** o la **X** para retomar la clase. Si proyectás desde localhost, el QR abre la versión pública de Vercel.
- **Compartir práctica** permite proyectar el QR o copiar el [enlace para estudiantes](https://clases-informatica.vercel.app/?modo=estudiante). Incluye seis actividades con guía, pistas y autoevaluación. El avance y las respuestas se guardan en el navegador correspondiente. Son dos vistas de la aplicación, sin cuentas ni seguimiento remoto.
- En **Compuertas**, probá los interruptores o elegí filas. En el nivel 2 seguí la señal intermedia de AND a NOT y comparala con NAND.
- En **Diagramas de flujo**, editá los datos y avanzá paso a paso o en automático. Observá el pseudocódigo, las variables y el ejemplo de rama abierta. **Crear ejercicio** guarda una comparación numérica con ambos resultados.
- En **El Puente**, compará cada decisión con el circuito y el código JavaScript. En **Repaso**, elegí una fila de la alarma y recorré su diagrama con uno o dos rombos.

## Desarrollo

Usá Node.js 22.12 o superior y npm. Desde la raíz del proyecto, ejecutá

```sh
npm ci
npm run dev
```

Abrí `http://localhost:3000`. Vite deriva las peticiones a `/api` al servidor del puerto 3001. Para iniciarlos por separado, ejecutá `npm run dev -w server` y `npm run dev -w client` en dos terminales.

Ejecutá `npm test` para verificar las compuertas, los recorridos y la alarma.

## Producción local

```sh
npm run build
npm start
```

Express sirve el cliente compilado y la API en `http://localhost:3001`. Podés cambiar el puerto de producción con `PORT`.

Los seis desafíos y los cuatro ejemplos iniciales están en `server/data.json`. Los ejercicios creados con `POST /api/flowcharts` quedan en `server/storage/data.json` y se comparten entre quienes usen ese servidor. Usá `STORAGE_DIR` para elegir otra carpeta. Ejecutá una sola instancia de Express por carpeta.

## Vercel

Configurá la raíz del repositorio como directorio del proyecto. `vercel.json` ejecuta `npm run build` y publica `client/dist`. La función `api/[resource].js` sirve las rutas de Express. En Vercel, el servidor valida cada ejercicio y el navegador lo guarda en `localStorage` para ese dominio y perfil. Para compartir ejercicios entre dispositivos, usá el servidor local.
