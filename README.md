# Gimnasio UNAM · versiones de calidad (V0 a V6)

Repositorio del proyecto final de Calidad de Software (UNAM). Parte del código recibido en
`elnegrasoxd32/Gimnasio_unam` (revisión `f79c27f`) y aplica una corrección por versión, cada una
con su etiqueta Git y su push.

| Etiqueta | Prueba que pasa a verde | Cambio |
|---|---|---|
| `base` | — | Código original sin `node_modules`, esquema SQL, pruebas |
| `V0` | — | Referencia del experimento: base + 3 fallos inducidos |
| `V1` | PM-03 | Estado de cuenta como «Activo» en los dos paneles |
| `V2` | PM-04 | Validación del peso (30 a 250 kg) en el servidor |
| `V3` | PM-07 | El porcentaje de aforo usa la capacidad configurada |
| `V4` | PM-20 | El filtro de estudiante se aplica en la consulta |
| `V5` | PM-19 | El indicador de pendientes cuenta pendientes |
| `V6` | PM-13 y PI-11 | Admisión transaccional que impide superar el aforo |

## Uso local
```
npm install
export DATABASE_URL=postgres://postgres@localhost:5432/gimnasio PGSSL=off
npm run db:init -- --demo      # crea tablas y datos ficticios (clave de todos: Gym2026!)
npm test
npm start
```
En producción (Render) se define `DATABASE_URL` con la cadena de Neon.
