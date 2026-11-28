# Budapest · Peluquería canina

Demo de una sesión con cuatro perfiles locales: Cliente (Lucía, Villa Belgrano), Peluquería (Operación), Revisor y Auditor. **Esto no es autenticación**. No usar para datos reales ni cobros comerciales.

**Preview:** https://id-preview--0242df50-7438-4727-9d43-b3ba24247655.lovable.app

## Recorrido

1. Cliente: agregar perros o pedir presupuesto en tres pasos; el rango cambia con el estado del manto.
2. Peluquería: abrir la bandeja, dejar notas, armar y enviar presupuestos desglosados.
3. Cliente: aceptar, elegir una franja libre de 90 minutos o rechazar para liberar el turno.
4. Peluquería: revisar el manto en la llegada. El turno requiere una nueva aceptación antes de marcar realizado.
5. Revisor: comparar y decidir propuestas; no puede aprobar las propias ni revisiones desactualizadas.
6. Auditor: conciliar cierres y ajustes, filtrar fechas y exportar los mismos registros a CSV.

Caso semilla: **PR-0412 $54.000**; aprobar la propuesta que quita nudos leves lo deja en **$49.000**, pendiente de nueva aceptación. La agenda del primer día de la semilla contiene dos puestos ocupados a las 09:30.

## Tarifas de ejemplo

| Servicio     |   Chico | Mediano |  Grande | Gigante |
| ------------ | ------: | ------: | ------: | ------: |
| Baño         | $20.000 | $28.000 | $36.000 | $46.000 |
| Baño y corte | $27.000 | $35.000 | $45.000 | $58.000 |

Nudos leves $5.000; apelmazado/corte sanitario $12.000; deslanado doble $10.000; manejo de perro nervioso $4.000. Corte de uñas solo sin baño $2.500, disponible como servicio independiente. Los importes son ejemplos y pueden editarse en Tarifas. El rango orientativo agrega un margen provisional de $5.000 (sin margen para uñas solas), no un recargo cobrado. Los horarios son locales al navegador.

## Guardado e integridad

- Clave `budapest-demo-v2`: snapshot completo validado, schemaVersion, revisión, perros, presupuestos, tarifas, propuestas, comandos y eventos.
- Clave `budapest-profile`: perfil local. Solo se accede a almacenamiento después del montaje.
- Semilla: clientes de Villa Belgrano, Argüello, Cerro de las Rosas y Villa Rivera Indarte; 6 comandos (5 aplicados y 1 rechazado), 2 propuestas, 1 cierre y 1 ajuste.
- Los comandos verifican perfil, propietario, requisitos, revisión e idempotencia antes de cualquier escritura. El mismo id con datos distintos no escribe.
- El guardado completo sucede antes de mostrar éxito. Un error conserva el estado y los campos del formulario; las copias inválidas no restauran parcialmente.
- La restauración migra snapshots v1 compatibles a v2 conservando los ids. Detecta ids duplicados, referencias rotas y sumas incoherentes.
- Los enviados vencen a las 72 horas por defecto; se comprueba al abrir y cada 30 segundos. El motor impide aceptar vencidos incluso antes de la siguiente comprobación.
- Son datos por dispositivo, no compartidos entre usuarios ni sincronizados por un servidor.

## Desarrollo y pruebas

```sh
bun install
bun run dev
bunx vitest run --maxWorkers=2
```

React 19, TanStack Start/Router, TypeScript, Tailwind CSS v4 y componentes accesibles Radix. Pruebas del motor en `src/test/budapest-engine.test.ts`.

## Compartir el proyecto

La invitación no se ha enviado: en **Share / Compartir** del editor, invitar a **partners@kodarvia.com** con el nivel de acceso deseado. Esto comparte solo este proyecto, no todo el espacio de trabajo. La URL anterior es la vista previa; publicar es una acción separada.
