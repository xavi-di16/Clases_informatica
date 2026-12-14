# LogicLab

Laboratorio interactivo de compuertas lógicas, diagramas de flujo y su equivalencia. El cliente usa React, Vite y Tailwind CSS. La API usa Express.

## Desarrollo

Usá Node.js 22.12 o superior y npm. Desde la raíz del proyecto, ejecutá

```sh
npm ci
npm run dev
```

Abrí `http://localhost:3000`. Vite deriva las peticiones a `/api` al servidor del puerto 3001. Para iniciarlos por separado, ejecutá `npm run dev -w server` y `npm run dev -w client` en dos terminales.

## Producción local

```sh
npm run build
npm start
```

Express sirve el cliente compilado y la API en `http://localhost:3001`. Podés cambiar el puerto de producción con `PORT`.

## Uso en clase

- En **Compuertas**, tocá los interruptores o una fila de la tabla. En **Modo clase**, las flechas izquierda y derecha recorren las combinaciones en este módulo y en **El Puente**. Usá Esc para salir del modo clase.
- En **Diagramas de flujo**, editá los datos antes de avanzar paso a paso o con reproducción automática. **Crear ejercicio** permite guardar una comparación numérica con mensajes para los dos resultados.
- Los seis desafíos y los tres ejemplos iniciales están en `server/data.json`. Los ejercicios creados con `POST /api/flowcharts` quedan en `server/storage/data.json` y se comparten entre quienes usen ese servidor. Usá `STORAGE_DIR` para elegir otra carpeta de datos. Ejecutá una sola instancia de Express por carpeta.
