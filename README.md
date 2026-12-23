# Sistema Integral Fondo Solidario — Comisión de Propinas

Sistema web completo para la gestión de la comisión de propinas de un casino. Permite administrar socios, anticipos, ausencias, recaudación diaria, arqueo de caja y auditoría, todo desde una sola aplicación sin frameworks, conectada a Google Sheets como base de datos.

---

## Tecnologías utilizadas

- **Frontend**: HTML5, CSS3, JavaScript ES6+ (Vanilla JS, sin frameworks)
- **Backend**: Google Apps Script (GAS) conectado a Google Sheets
- **Almacenamiento local**: `localStorage` para caché y sesión
- **Íconos**: Font Awesome 6.4.0
- **Tipografía**: Google Fonts (DM Sans, DM Mono)

---

## Estructura de archivos

```
/
├── index.html              # SPA principal con todas las vistas y modales
├── styles.css              # Estilos globales, dark mode, animaciones
├── backend.gs              # Google Apps Script (lógica del servidor)
└── js/
    ├── constants.js        # URLs API, denominaciones, valores por defecto
    ├── config.js           # Configuración de PINs, claves y responsables
    ├── auth.js             # Login, sesión, inactividad automática
    ├── api.js              # Capa de abstracción para llamadas a la API
    ├── cache.js            # Sistema de caché con localStorage y TTL
    ├── app-init.js         # Inicialización, precarga y navegación de pestañas
    ├── socios.js           # Gestión de socios, puntos y escalamientos
    ├── anticipos.js        # Anticipos, ausencias y cierre de mes
    ├── recaudacion.js      # Carga y procesado de recaudaciones
    ├── arqueo.js           # Arqueo de caja con sincronización automática
    ├── canje.js            # Canje de denominaciones con recibo foliado
    ├── puntos.js           # Calendario de días trabajados Part-Time
    ├── auditoria.js        # Historial de auditoría con filtros
    ├── notas.js            # Notas administrativas del sistema
    ├── reports.js          # Generación de informes e impresión a PDF
    ├── help.js             # Centro de ayuda con base de conocimiento
    ├── carpetas.js         # Archivero de períodos, exportar e importar
    ├── batch-dias-pt.js    # Carga masiva de días para empleados Part-Time
    └── utils.js            # Funciones utilitarias compartidas
```

---

## Módulos y funcionalidades

### Autenticación y seguridad (`auth.js`, `config.js`)

- Login con PIN de 4 dígitos por responsable (validado contra la nube o localmente)
- PIN global de respaldo y clave de recuperación maestra
- Cierre de sesión automático por **15 minutos de inactividad**
- Recuperación de PIN olvidado con clave maestra
- Dark mode toggle
- Sesión almacenada en `sessionStorage`

### Gestión de socios (`socios.js`, `api.js`)

- Listado de socios agrupados por área:
  - Mesas Planta, Mesas Part-Time, Cambistas, Máquinas, Técnicos, Bóveda, Gastos Comisión
- Cálculo automático de **antigüedad** en años desde fecha de ingreso
- Cálculo de **puntos** según fórmula: `4 + (años × 2)` con topes por área:

| Área | Tope de puntos |
|------|---------------|
| Mesas | 20 |
| Máquinas | 12 |
| Técnicos | 12 |
| Bóveda | 10 |
| Cambistas | 8 |
| Gastos Comisión | 1 |

- Detección de **escalamientos**: socios que suben puntos este mes o el próximo
- Socios **pendientes**: aquellos cuya fecha de inicio de puntos aún no llega
- Vista de **estado financiero** con historial de movimientos por socio
- Alta, edición y eliminación de socios con auditoría

### Anticipos y ausencias (`anticipos.js`)

- Registro de **anticipos** (adelantos de propina) por socio
- Registro de **ausencias** (faltas) con descuento asociado
- Búsqueda y filtros de socios
- **Cierre de mes**: actualiza saldos y reinicia contadores
- Captura de geolocalización y Device ID (canvas fingerprint) en cada registro
- Cargas masivas de días Part-Time

### Recaudación (`recaudacion.js`)

- Carga de recaudación desde Google Sheets
- Agrupación por fecha, tipo de sala y divisor
- Cálculo de **puntos por noche**: `totalDia / divisor`
- Tipos de sala soportados: Sala de Juegos, Máquinas, y otros
- Filtros por tipo y divisor
- Mapa global de puntos diarios usado por el módulo de Part-Time

### Arqueo de caja (`arqueo.js`)

- Conteo manual de **denominaciones CLP**: 20.000, 10.000, 5.000, 2.000, 1.000, 500, 100, 50, 10
- **Sincronización automática silenciosa** cada 5 segundos contra la API
- Cálculo de diferencias entre monto esperado y conteo real
- Período activo basado en la **regla del día 15** (período va del 15 al 14 de cada mes)
- Historial de retiros y movimientos con undo/redo
- Desglose de arqueo por tipo de recaudación
- Estado persistido en `localStorage`

### Canje de denominaciones (`canje.js`)

- Modal con tabla de 11 denominaciones (de 20.000 a 1 peso)
- Cálculo automático de totales al ingresar cantidades
- **Impresión de recibo** con folio único, fecha y nombre del responsable
- Registro en auditoría con GUID único por canje

### Calendario Part-Time (`puntos.js`)

- Calendario interactivo por mes para seleccionar días trabajados
- Suma automática de puntos de los días seleccionados
- Integración con el mapa de puntos de recaudación
- Guardado de días trabajados por socio en la nube

### Auditoría (`auditoria.js`)

- Historial completo de **todas las acciones** del sistema
- Registra: usuario, acción, timestamp, IP, dispositivo, ubicación GPS
- Filtros por: usuario, tipo de acción, rango de fechas, texto libre
- Colores por tipo de acción (Eliminar: rojo, Registrar: verde, etc.)
- Snapshot del estado antes y después de cada cambio
- Reimpresión de recibos desde el historial
- Folio único por registro

### Notas administrativas (`notas.js`)

- Publicación de notas visibles para todos los responsables
- Detección y enlazado automático de URLs
- Eliminación de notas con confirmación
- HTML escapado para prevenir XSS
- Caché con TTL de 30 minutos

### Informes e impresión (`reports.js`)

- **Informe de anticipos**: listado del período actual en dos columnas
- **Informe de recaudación**: detalle por tipo de sala y fecha
- **Informe de canjes**: registro de todos los canjes del período
- Todos los informes abren una ventana emergente con impresión automática a PDF

### Centro de ayuda (`help.js`)

- Base de conocimiento con más de 30 artículos
- Categorías: Socios, Anticipos, Recaudación, Arqueo, Puntos, Impresión, Configuración, Seguridad
- Búsqueda por texto y etiquetas
- Vistas interactivas demostrativas con pasos y notas

### Archivero y backups (`carpetas.js`)

- Archivero local en `localStorage` por período
- Exportar período de recaudación
- Vaciar nube y archivar el período actual
- Visualización de carpetas archivadas por fecha y divisor

### Carga masiva Part-Time (`batch-dias-pt.js`)

- Interfaz para agregar días trabajados a múltiples empleados Part-Time a la vez
- Merge inteligente: combina días nuevos con los ya existentes (no reemplaza)
- Auditoría completa de los cambios masivos con geolocalización
- Selección múltiple de empleados y fechas

---

## Flujos principales

### Login
```
Ingresar PIN → Validar (nube → local → global)
→ Guardar sesión en sessionStorage
→ iniciarApp() → precargarTodo() → renderizado
```

### Registro de anticipo
```
Seleccionar socio → Completar formulario
→ callApiSocios('addAnticipo')
→ Capturar geolocalización + Device ID
→ Registrar en auditoría → Actualizar vista
```

### Recaudación diaria
```
cargarRecaudaciones() → Agrupar por fecha/tipo
→ Calcular puntos (total / divisor)
→ globalMapaPuntosDia → Renderizar tabla
```

### Arqueo de caja
```
Inicializar período → Arrancar sync cada 5s
→ Fetch monto esperado + anticipos
→ Ingresar conteo manual → Calcular diferencia
→ Guardar en nube + localStorage
```

---

## Configuración predeterminada

| Parámetro | Valor |
|-----------|-------|
| PIN global por defecto | `1234` |
| Clave de recuperación | `socios2026` |
| Inactividad | 15 minutos |
| TTL caché socios | 30 minutos |
| TTL caché individual | 5 minutos |
| Sync arqueo | Cada 5 segundos |
| Responsables base | N.M, P.M, C.P (Zona S.J) |

---

## Caché y rendimiento

El sistema usa una capa de caché en `localStorage` con timestamps para evitar llamadas innecesarias a la API:

| Recurso | TTL |
|---------|-----|
| Socios (global) | 30 minutos |
| Socios (individual) | 5 minutos |
| Recaudación | 30 minutos |
| Notas | 30 minutos |
| Arqueo esperado | 10 minutos |
| AllData (anticipos + extras) | 5 minutos |

---

## Historial de Cambios

#### 2026-12-23 — Seguridad fase 1: PIN cifrados y verificados en el servidor (SW v214 · Horarios v44)
- **Problema:** con la clave pública de las apps cualquiera podía leer los PIN en texto plano de `horarios_pins` (incluido el del supervisor), `responsable_creds`, `credenciales` y el PIN global y la clave de recuperación de `config_sistema`. Además la clave de administrador de `pin-auth` estaba escrita en `js/diario-pins.js`, y la acción `getCredenciales` del GAS entregaba el PIN de la hoja «Credenciales».
- **Ahora:** los PIN se guardan cifrados (bcrypt) y solo los comprueban funciones del servidor (`seg_admin_*`, `seg_hor_*`, `seg_diario_*`), con un límite de 5 intentos fallidos cada 15 minutos por usuario. El navegador nunca recibe un PIN.
- **socios-comicion:** el ingreso, el cambio del PIN global y de la clave de recuperación, el PIN personal, la recuperación, la firma de certificados y la edición o borrado de desgloses verifican en el servidor. Crear o cambiar el PIN personal pide ahora el PIN con que se entra hoy. Sin conexión solo se acepta el último PIN usado en ese equipo, comparado con una huella SHA-256 local. Se borran del equipo las copias viejas de PIN y claves, y se quitaron del código el PIN por defecto y la clave de recuperación por defecto.
- **Horarios:** el ingreso, crear y cambiar el PIN, la recuperación del supervisor y la lista de Accesos van por el servidor. Reiniciar el PIN de un socio exige la clave del supervisor.
- **diario.propi:** `pin-auth` ya no tiene secretos. La administración de PIN desde socios-comicion se autoriza con la clave de recuperación.
- **Respaldos:** las tablas de PIN ya no van en el archivo descargable. Al restaurar, la auditoría y los historiales solo agregan filas que falten, porque en Supabase esas tablas solo permiten leer y agregar.
- **Base de datos:** se activó RLS en las tablas que no lo tenían, y la auditoría y los historiales quedaron sin permiso para cambiar o borrar. Antes de tocar nada se hizo un respaldo completo en el esquema privado `respaldo_20261223`.
- **GAS (`backend.gs`):** `getCredenciales` y `setCredencial` quedaron vacías. Hay que copiar el cambio al GAS real.

#### 2026-12-20 — Nueva sección «Historial de Notificaciones» (SW v213)
- **Problema:** la campana muestra lo nuevo y, al cerrarla, lo da por visto. Después no había dónde volver a mirar esos avisos para verificarlos.
- **Sección nueva 🔔 Historial de Notificaciones** (menú de secciones, y botón **«📜 Ver historial completo»** al pie de la campana), en `js/notif-historial.js`.
  - Lee directo de la base, no de lo «visto» en el teléfono: recaudaciones (`recaudaciones` + `divisores`), anticipos registrados por socios (`solicitudes_egreso`), días Part-Time marcados (`dias_pt_solicitados`), mensajes de socios (`mensajes_admin`) y actividad (`conexiones_log`).
  - **Detalle completo, sin cortar:**
    - recaudación: noche, tipo, monto, si es estimada, divisor de esa noche, quién la registró y si ya está en caja;
    - anticipo: monto, nota completa, estado, quién lo revisó y cuándo, motivo si se rechazó;
    - día PT: día, estado y quién lo revisó;
    - mensaje: el texto completo;
    - actividad: app y detalle.
  - **Rangos:** hoy, 7 días, 30 días, período actual (desde el 15) o fechas a elección. **Filtros** por tipo, con cantidades, y **buscador** por socio, monto o texto. Agrupado por día, con hora.
  - Pide los datos por páginas de 1000. Si una fuente no responde, lo avisa y muestra las demás.
- La actividad (`conexiones_log`) ahora se conserva **90 días** (antes 7), para que el historial alcance a mostrar el período actual y el anterior.
- Verificado con los datos reales, sin escribir nada: 111 avisos en 7 días (9 recaudaciones, 1 anticipo, 2 días PT, 99 de actividad).

#### 2026-12-20 — Meses Anteriores: «Todos retiraron su sobre» y períodos del 15 al 14 (SW v212)
- **Sobres sin retirar:** cada período tiene un botón **«✅ Todos retiraron su sobre · cerrar el período»**.
  - Pide confirmar con la cantidad y el total, y pasa a «cobrado» todos los sobres pendientes de ese período de una vez (acción `marcarSobresRetiradosPeriodo`).
  - Solo cambia filas que estén «en sobre» de ese período: no toca otros períodos ni los ya cobrados.
  - Queda en la auditoría («Sobres retirados (todos)») con la lista de socios y montos.
  - Cuando ya no quedan sobres, el período sale de la lista. Mientras no se recargue la pantalla hay un **«↩ Deshacer»** que los devuelve a «en sobre».
- **Nombre de los períodos:** el período va del **15 de un mes al 14 del siguiente** y se guarda con el nombre del mes en que se cierra. Ahora se muestra el rango real (`_maLabel`):
  - «DICIEMBRE 2026» → **15 nov – 14 dic 2026**;
  - un cierre de enero cruza el año: «15 dic 2026 – 14 ene 2027».
- Los dos cierres de julio que se veían iguales («JULIO 2026» y «CIERRE_JULIO_DE 2026») ahora se distinguen: el segundo dice «· importado» (vino del sistema anterior). Los datos no se tocaron.

#### 2026-12-18 — Divisor con los part-time del día (Batch PT) (SW v211)
- **Regla:** el divisor de una noche = puntos de **planta** + puntos de los **part-time que trabajaron esa noche** (días marcados con «➕ Batch PT» o desde su calendario). Ej. real: 17/12 → 800 + Diego (4) + Camila (8) = **812**.
- **Montos recaudados:** cada día con part-time muestra bajo el divisor quiénes trabajaron y el cálculo (`rec_htmlDivisorPT`):
  - **✓** si el divisor ya los incluye;
  - **«Faltan los puntos part-time del día (+N)»** con botón **➕ Sumar PT → total** si el divisor es solo el de planta;
  - **«no coincide con el calculado»** con botón **Usar** si tiene otro valor.
- **Al guardar un Batch PT** (`rec_ajustarDivisoresPT`): los divisores de esos días que estaban en «planta + PT de antes» se actualizan solos con los PT nuevos, y se avisa «Divisor actualizado con los part-time: 17/12 812→818». Un divisor puesto a mano con otro valor **no se toca** (queda el botón).
- Los puntos de planta son los mismos del panel de Gestión de Socios. Los de cada part-time salen de su ficha.

#### 2026-12-06 — Recaudaciones: «monto estimado» (no exacto) para corregir con el punto actualizado (SW v210)
- Una recaudación puede quedar marcada como **monto estimado**: se sabe aproximadamente (puede faltar o sobrar un poco) y se corrige cuando la comisión entregue la actualización del punto. Se puede marcar desde diario.propi, propi.solicitada y aquí.
- **Aviso arriba del historial** (`_recPintarEstimados`): «Hay N recaudaciones con monto estimado», cada una con su fecha, tipo, monto y un botón **✏️ Corregir** que abre el editor. En la tarjeta del día, la recaudación lleva la etiqueta **≈ ESTIMADO**.
- En el editor, casilla **«≈ Monto estimado (no exacto)»**: al corregir se pone el monto exacto y se desmarca. La auditoría registra «(ESTIMADO)» o «(exacto)».
- **Base de datos:** columna nueva `recaudaciones.estimado` (boolean, por defecto false) en el proyecto REC. SQL en `migracion-recaudaciones-estimado.sql`; hay que correrlo una vez, **después de un respaldo**. Mientras no exista, las tres apps guardan el monto igual (sin la marca) y avisan «falta activar esa opción en la base»: nunca se pierde un registro.

#### 2026-12-03 — Horarios: «Quién tiene turnos» dice exactamente qué falta (SW Horarios v43)
- **Problema:** en «a medias» se mezclaban dos cosas distintas, y por eso aparecían tantos «con problemas»:
  - socios con su planilla casi completa, a los que les faltaban 1 a 3 días, sin decir cuáles;
  - socios sin ningún día cargado cuyo grupo dice «Trabaja» sin horario.
- **Ahora hay cuatro listas** (`covRender`):
  - **Les faltan días:** «28 de 31 cargados · faltan 3», con **cada día faltante como botón**. Al tocarlo se abre ese día del socio para cargarle el turno (`covDia`). Se ordena por los que más faltan.
  - **Sin planilla del mes:** ningún día cargado, solo el grupo, con aviso si el grupo usa «Trabaja» sin horario.
  - **Sin nada:** ni días ni grupo.
  - **Completos:** todos los días del mes cargados.
- **La consulta de días cargados se pide por páginas de 1000.** Supabase no devuelve más de 1000 filas por consulta; con más socios o meses largos, una sola consulta habría cortado datos y mostrado como faltantes días que sí estaban.
- Verificado leyendo los datos reales de diciembre (sin escribir nada): «10 completos · 8 con días faltantes · 12 sin planilla · 3 sin nada». Cada faltante coincide con lo cargado en la base, y el botón de un día abre su editor.

#### 2026-12-03 — Horarios: la revisión de la planilla muestra una fila por cada día del mes (SW Horarios v42)
- **Problema:** la persona corregía las filas una por una y, al guardar, la app la frenaba con «Estos días aparecen dos veces con turnos distintos». Además, los días que la foto no leyó **no aparecían en la lista**: solo se nombraban en un aviso, y no había dónde elegirles el turno.
- **Ahora la revisión tiene siempre una fila por cada día del mes, una sola vez:**
  - **día que no se leyó:** aparece en rojo, en «— omitir —», para elegir su turno ahí mismo;
  - **día leído varias veces:** queda en una sola fila con todas las lecturas a la vista; si dicen turnos distintos, sin elegir;
  - **día leído varias veces con el mismo turno:** queda listo.
- Con esto ya no se puede mandar un día repetido. El control antes de guardar se mantiene solo como resguardo.
- La confirmación final ya no pregunta por los días elegidos a mano porque no se leyeron.

#### 2026-12-03 — Horarios: error «ON CONFLICT … a second time» al guardar · doble lectura de la foto (SW Horarios v41)
- **Bug:** al guardar una planilla leída de foto salía *«ON CONFLICT DO UPDATE command cannot affect row a second time»*.
  - **Causa:** cuando la foto leía el mismo día dos veces, las dos filas se mandaban en el mismo `upsert`, y Postgres no acepta tocar dos veces la misma fila (`socio_id, fecha`) en una sola orden. La revisión ya las marcaba como repetidas, pero igual se enviaban.
  - **Fix** en `plGuardar` y `plMasivoGuardar`: si el mismo día viene con turnos distintos no se guarda nada y se dice qué días son, para dejar uno en «omitir»; si viene con el mismo turno, se guarda una sola vez.
- **Precisión: nada dudoso se entrega como seguro.**
  - **Doble lectura:** cada fila se lee dos veces. La primera, tal cual; la segunda, agrandada y con **solo los caracteres que existen en la planilla** (`tessedit_char_whitelist`).
  - **Un día queda listo solo si las dos lecturas dan el mismo turno.** Si no coinciden, o solo una lo entendió, o solo una encontró el día, se marca y se dice por qué.
  - **Lo marcado de una foto parte en «— omitir —».** La sugerencia aparece en la lista como «(sugerido)», pero hay que elegirla a mano.
- Con la foto real (4 recortes distintos): **23 a 26 de 31 días** quedan listos y confirmados por las dos lecturas. El resto queda marcado y sin elegir. **Ningún día mal sin aviso y ninguna fila dudosa elegida.**
- Guía de ayuda actualizada.

#### 2026-12-03 — Horarios: lectura por foto ajustada a la planilla REAL del casino (SW Horarios v40)
- Probada con una **foto real** de la planilla de diciembre (tabla de un socio), comparando día por día contra el papel. **Antes: 11 de 31 bien. Ahora: 27 a 29 de 31**, según cómo se recorte, y **ningún día mal sin aviso** (lo demás queda marcado o avisado como faltante).
- **Celdas negras con letra blanca** (LIBRE, VIERNES, SÁBADO): antes quedaban como manchas («EE») y se perdían filas.
  - Ahora se detectan con una máscara nítida: zonas donde la mayoría de los píxeles cercanos es muy oscura. Ahí se lee al revés: la tinta es lo más claro.
  - El borde de la celda queda limpio, sin cuñas que se lean como «*» o «g».
- **Filas sin línea entre medio** (dos LIBRE negros seguidos): la franja doble o triple se parte en filas, en vez de descartarse.
- **Limpieza del texto:**
  - La «a» itálica o subrayada entre horas, leída como 0, 00, 9, 2 u 8, se corrige: «19:30003:30» → «19:30 a 03:30».
  - Una celda de una sola palabra con forma de LIBRE («LOTE», «LIZRE», «UBRE», «Liare») pasa a ser LIBRE.
  - Se quitan las letras sueltas antes del turno.
  - El número del día también se busca entre las primeras palabras, pero solo si calza con el calendario.
- Lo que todavía puede fallar con esta planilla: la última fila si sale cortada en el borde de la foto (se avisa como día faltante), y algún horario con dígitos borrados (queda marcado para elegirlo a mano).

#### 2026-12-03 — Horarios: la planilla vuelve a leerse desde una foto, gratis en el teléfono (SW Horarios v39)
- **📷 Tomar foto / 🖼️ Subir imagen** vuelven a «Importar planilla del mes» (un socio). Se recupera el recortador de sep-2026 (rotar, recortar, «Todo»).
- **Lectura gratis en el propio teléfono con Tesseract.js 5.1.1** (CDN jsdelivr, idioma español). Sin cuentas ni claves: no se usa la función `leer-planilla` ni Anthropic. La primera vez descarga el lector (unos MB) y después queda en caché.
- **Por qué ahora sí:** en sep-2026 se descartó porque leía `04:30` como `04:40` y perdía las filas grises. Ahora la foto se prepara antes de leer (`plPrepararImagen`):
  1. se endereza sola (`plAnguloInclinacion`);
  2. el fondo se empareja dividiendo por el promedio de la zona, así la sombra no molesta y la letra gris no se pierde;
  3. **se borran las líneas de la tabla**: largas y delgadas, para no confundirlas con texto borroso;
  4. **se lee fila por fila**, cada día recortado aparte en modo «una línea». Las filas se separan por las líneas o por el espacio en blanco entre renglones; se usa la separación que encuentre más filas.
- **Limpieza del texto leído** (`plLimpiarOCR`): O→0 y l→1 en horas y números, días de la semana y LIBRE/LXF parecidos, horas pegadas («75Hrs2030a0430» → «7,5 Hrs 20:30 a 04:30»).
  - El **número del día se elige con el calendario**: con el mes y el año, «Martes» solo puede ser ciertos números, y entre lo leído se toma el que calza («17 5 Hrs» → 1).
- **Redes de seguridad en la revisión** (solo para lo leído de una foto, salvo las dos últimas, que valen para todo):
  - un horario que no existe pero está a **un dígito de un solo turno** se propone marcado en naranja («Se leyó 20:30-04:40: ¿es 20:30-04:30?»); si hay dos parecidos, no se adivina;
  - las **horas escritas** («7,5 Hrs») tienen que calzar con lo que dura el horario menos la colación;
  - aviso de los **días del mes que no se leyeron**;
  - la confirmación final recuerda cuántos días marcados se van a guardar;
  - **salto en la secuencia** (sábado 5 → domingo 27) y **día repetido** se marcan;
  - el **paso al mes siguiente** solo ocurre cuando la planilla va del 27 en adelante y vuelve a 1-3. Antes, un número mal leído a mitad de mes mandaba el resto de los días al mes siguiente.
- Probado con planillas de prueba fotografiadas con distintos defectos:
  - foto razonable (torcida hasta 3°, comprimida, en alta resolución con desenfoque): **25 a 30 de 31 días** leídos bien;
  - foto muy borrosa en baja resolución: **14**.
  - En **todas**, lo que no se leyó bien quedó marcado o avisado como faltante: **ningún día mal sin aviso**.
- Guía de ayuda («Cargar la planilla del mes») actualizada con cómo sacar la foto y qué significa lo marcado.

#### 2026-11-27 — Se resalta la denominación que se está anotando (SW v209)
- Nuevo `js/den-resalta.js`: en cualquier grilla de cantidades por billete o moneda, al poner el cursor en una cantidad (o tocar sus botones − / +), su denominación se pinta de azul y la fila se marca. Así se sabe a qué billete va el número.
- Funciona en el desglose de anticipo (y su edición), verificar recaudación, conteo del arqueo, canje y retiro de donaciones, y en cualquier grilla nueva sin tocarla.
- Solo actúa si la etiqueta es una denominación real y la fila está dentro de una grilla. Los estilos se ponen con `!important` en línea (ganan a los temas) y al salir se devuelve el `style` original.

#### 2026-11-27 — Anticipos registrados por socios: fecha de la papeleta (SW v208)
- propi.solicitada ahora pide la **fecha de la papeleta** al registrar un anticipo y la guarda en la nota como «Fecha papeleta: DD-MM-AAAA».
- Al tocar **Confirmar** en el aviso, la fecha del anticipo se pone sola en la de la papeleta (`egresos_fechaPapeleta`), y el aviso del panel lo indica. Así el anticipo queda en su día real. Esa fecha no queda «pegajosa»: el siguiente anticipo vuelve a la fecha de siempre.
- En la lista, la fecha y hora de registro ahora dicen «Registrado en la app». Los registros antiguos, sin fecha de papeleta, siguen funcionando como antes.

#### 2026-11-21 — Recaudación "Total General" + el divisor ya no se borra al escribir (SW v207)
- Nueva categoría **Total General (todas las áreas)** para las noches en que solo se conoce el total y no el monto de cada área. Se puede elegir al editar una recaudación y filtrar con el chip "📋 Total General".
- Regla en la capa de datos (`_recConflictoGeneral` en `supabase-config.js`): una noche se carga **por área o con un Total General, nunca ambas**; si se intenta mezclar se muestra el aviso y no se guarda (así la recaudación no se cuenta dos veces). La misma regla está en diario.propi y propi.solicitada.
- Informe mensual: el Total General suma en el total del día (no en las columnas de área) y esas noches llevan la marca "(TG)" con una nota al pie. Arqueo: color propio para la categoría.
- **Bug corregido:** al escribir el divisor en la lista de recaudaciones, la recarga automática de cada 5 s redibujaba la lista y borraba lo escrito. Ahora la lista no se redibuja mientras hay un campo en edición ni cuando los datos no cambiaron; al salir del campo se guarda el divisor y se aplica cualquier cambio pendiente.

#### 2026-11-19 — Días Part-Time: la comisión revisa y corrige, ya no confirma (SW v206)

En propi.solicitada, el día que marca el socio Part-Time **entra directo a la planilla** (`dias_pt`) y suma de inmediato en su balance y en el pago de acá. La comisión ya no tiene que confirmar cada día: solo **corrige** las marcas equivocadas.

- El aviso pasa a **«🕒 Días Part-Time marcados · por revisar»** («Ya están sumados · ✓ si está bien, ✖ para quitar un error»).
- **✓ Revisado:** marca el registro como revisado. El día ya estaba en la planilla; se vuelve a asegurar sin duplicarlo, por si la escritura desde la app falló.
- **✖ Quitar:** nuevo `_ptdQuitarDeDiasPt()`, **saca el día de la planilla** (antes «Rechazar» lo dejaba sumado), marca RECHAZADO con el motivo y avisa al socio «❌ Día quitado — ya no suma en tu balance». Queda en la auditoría como `QUITAR_DIA_PT`.
- Cuando llega una marca, además del aviso se recargan socios y días (`actualizarSociosSilencioso`), para que el alcance de acá cuente el día sin recargar la app.
- Campana y notificación: «Día Part-Time marcado (ya sumado · por revisar)».

Probado con una base simulada: «Revisado» no duplica el día y «Quitar» lo saca de la planilla sin tocar los demás. Contra la versión anterior, la prueba falla al quitar.


#### 2026-11-19 — «Egresos pendientes» pasan a ser «Anticipos registrados por socios» (SW v205)

En propi.solicitada, «Solicitar Egreso» pasó a ser **Registro de Anticipo**, y el monto se descuenta del balance del socio **al instante**, sin esperar a que se registre acá. Eso obliga a que el registro del socio quede PROCESADO siempre que se registre el anticipo real, o la app del socio lo descontaría dos veces.

- **Cierre automático.** Antes, el registro solo se cerraba si el encargado entraba desde el aviso. Ahora `egresos_alRegistrarAnticipo()` recibe el monto registrado y, si el socio tiene registros pendientes, cierra el de igual monto sin preguntar. Si ningún monto coincide, pregunta si corresponde. Si el encargado dice que no, queda pendiente porque es otro anticipo.
- Si el monto confirmado no es el que registró el socio, el mensaje se lo dice: su balance ahora usa el monto confirmado.
- **Rechazo:** el aviso y el mensaje al socio explican que el monto vuelve a su balance.
- Textos: «💸 Anticipos registrados por socios», «Registró $X», botón «✅ Confirmar», distintivo «💸 ANTICIPO APP» en la lista y «ANTICIPO» en la campana. Ayuda actualizada.

Probado con una base simulada: vinculado, mismo monto sin aviso, monto distinto aceptado y rechazado, socio sin pendientes, y dos pendientes con uno que coincide. Contra la versión anterior, la prueba falla en todos los casos sin aviso.


#### 2026-11-12 — El anexo resume los días congelados en una línea (SW v204)

En el anexo día a día, los días trabajados siguen uno por uno. Los días congelados que vienen seguidos se resumen en una sola línea, por ejemplo «24/10 al 10/11 · Congelado · Término de Contrato (18 días)». Así el anexo muestra solo lo que cuenta y ocupa menos papel.


#### 2026-11-12 — «Ver el detalle» muestra el informe A4 y la térmica no corta datos (SW v203)

- **Ver el detalle** muestra el mismo informe A4 que se imprime, dentro de la pantalla, con botones para volver y para imprimir. Antes mostraba los registros en bruto.
- **Térmica:** el informe se cortaba por la derecha (montos y aportes). Ahora ocupa 70 mm, que es el ancho imprimible de un rollo de 80 mm, con tablas de ancho fijo. Medido en el navegador: todo queda dentro del rollo.


#### 2026-11-12 — El formato de impresión se pregunta en cada impresión (SW v202)

Antes el formato se recordaba por dispositivo y no volvía a preguntar. Ahora **cada vez que se imprime** el comprobante pregunta el formato: Aceptar = térmica 80 mm, Cancelar = hoja A4. La impresora la sigue eligiendo el cuadro de impresión del navegador, en cada impresión. Se quitó el botón 🖨 Formato, que ya no hacía falta.


#### 2026-11-12 — El comprobante de salida usa el saldo anterior y los anticipos reales (SW v201)

Con el caso de Maicol Gutiérrez salían tres errores:

- **Saldo anterior $0.** El comprobante lo buscaba en el cierre guardado, que no lo trae. La app usa `saldos_socio`, y ahora el comprobante también.
- **Anticipos $137.000 para un socio sin anticipos.** Cuando no había registros, caía a la foto del cierre. Ahora, si el respaldo trae las tablas de anticipos, manda lo que hay en ellas (cero). La foto del cierre queda solo para respaldos anteriores a esas tablas.
- **Saldo real y total a cobrar.** Saldo real = alcance + saldo anterior − anticipos. Con saldo positivo, el total a cobrar es ese saldo completo, sin redondear al millar. Maicol: 31.996 + 951 = **$32.947**.

El dinero que no percibió por término de contrato (días congelados × puntos, $89.140) aparece como nota informativa. No se suma ni se resta del total.

Los recibos firmados no cambian: si el comprobante usa el recibo del mismo período, el total es el de ese recibo.


#### 2026-11-12 — El informe de salida sale en térmica de 80 mm o en hoja A4 (SW v200)

- El formato se **recuerda en cada dispositivo**. La primera vez pregunta: Aceptar = térmica 80 mm, Cancelar = hoja A4. Después imprime directo con ese formato.
- Botón **🖨 Formato** en Socios Eliminados, para cambiarlo cuando haga falta.
- **A4**: se imprime el informe completo, en hoja normal con márgenes de hoja.
- **Térmica**: como antes, informe y boleta de 80 mm en trabajos separados. En A4 no se imprime la boleta, porque está hecha para 80 mm y quedaría chica en una hoja normal.


#### 2026-11-12 — El informe de salida se imprime en la térmica de 80 mm (SW v199)

El informe estaba armado como hoja A4 y la impresora térmica lo reducía al ancho del rollo: quedaban huecos en blanco arriba y en medio, y no se leía bien.

- Papel de **80 mm** (márgenes y saltos de página propios de hoja A4 eliminados).
- Arriba, lo primero que se lee: **nombre, RUT y TOTAL A COBRAR** en grande.
- Orden: identificación → motivo → cómo se calculó → movimientos → firmas. El **día a día** queda al final como anexo, porque es lo más largo.
- El día a día pasa a tres columnas (día, estado, aporte) para que quepa.


#### 2026-11-12 — El total a cobrar de un socio eliminado es el alcance del período (SW v198)

Un socio que trabajó días del período no puede salir con total a cobrar **$0**. Si sus anticipos superan el alcance, el total a cobrar ahora es el **alcance del período**, y el exceso de anticipos aparece en un recuadro aparte, sin descontarse en silencio de ese total. Ejemplo: Maicol Gutiérrez, alcance $31.996, anticipos $115.000 → total a cobrar **$31.996**, exceso **$82.170** visible.

Pendiente de decisión: cómo se recupera ese exceso (descuento de otro pago, cobro directo, o dejarlo registrado).


#### 2026-11-12 — El comprobante de salida tomaba un recibo de otro período (SW v197)

**Lo que pasaba.** El comprobante de Maicol Gutiérrez (término 24/10/2026) mostraba **$177.146** de alcance y **$62.000** a cobrar. Esas cifras venían de un recibo de **15/05 → 14/06/2026**, no del período liquidado (15/10 → 14/11).

**La causa.** La búsqueda del recibo tomaba el último que el socio tuviera en la auditoría **sin mirar el período**, y ese recibo tenía prioridad sobre el recálculo.

**El arreglo.**
- Un recibo solo se usa si es **del mismo período** que el socio liquida. Los recibos viejos, que guardaron solo el texto «15/05/2026 AL 14/06/2026», se leen igual.
- Si el respaldo tenía guardado un recibo de otro período, se reemplaza por el correcto o se quita.
- Con esto el alcance sale del recálculo: **9 días trabajados (15 → 23/10) × 4 puntos = $31.996**. Los días congelados no suman.

Pruebas: con el código anterior reproducen exactamente $177.146 y $44.287 de la foto; con el nuevo, $31.996 y $7.999.


#### 2026-10-26 — El recibo se busca donde de verdad está (SW v196)

La v195 hacía que el comprobante de salida usara el recibo de la auditoría… y no encontraba ninguno. **Buscaba solo en Supabase.**

El detalle completo de un recibo (alcance, saldos, anticipos) nunca se guardó ahí: `imprimirReciboSocio()` mandaba a Supabase únicamente el **resumen** —nombre, período, a pagar, puntos— y el JSON entero iba a la **auditoría de Google**, dentro de `detalle`. O sea que de todos los recibos ya impresos, que son justamente los que hacen falta, no encontraba ni uno. El comprobante de Ignacio Marín seguía saliendo con los $327.928 del cierre.

Nueva acción **`getRecibosSocio`**, que mira en los dos lados:

| dónde | qué trae |
|---|---|
| Supabase `auditoria.snapshot_despues` | los recibos impresos desde la v195 |
| Auditoría de Google, campo `detalle` | **todo el histórico**, con el JSON completo |

La hoja de Google se cachea por sesión: el informe general pregunta por cada socio y esa hoja es grande.

Con esto el comprobante de Ignacio vuelve a decir lo que dice su recibo: alcance **$107.015**, total a cobrar **$107.000**, remanente **$563**.

#### 2026-10-26 — El comprobante de salida usa el recibo que el socio firmó (SW v195)

**El problema de fondo.** Hasta acá el comprobante de salida *deducía* lo que el socio debía percibir: recalculaba, o leía la foto del cierre. Las dos cosas fallan cuando el socio se va **a mitad de período** — que es justo cuando más importa. Con Ignacio Marín: recibo $107.015, comprobante $327.928, el mes entero.

Dicho por quien lo reportó: *«será un error si al socio se le elimina un día y no es fin de mes, en el informe saldrá que él recibe todo, será un error grave»*. Exacto.

**La fuente que faltaba.** Cada vez que se imprime un recibo, la hoja entera queda en la auditoría con su folio — el de Ignacio es `REC-20261007-222609-CP`. Eso no es un recálculo ni una foto: **es la hoja que el socio firmó**. Estaba ahí y no se usaba.

**Cómo queda.** El orden de preferencia es ahora:

1. **El recibo de la auditoría** ← nuevo, y manda sobre todo lo demás
2. Recálculo sobre el período del socio
3. Alcance guardado en el respaldo
4. Alcance del cierre (con aviso de que es el mes completo)

Con el recibo delante, la cuenta **no se rehace**: se copia. Volver a calcularla sobre los mismos números solo abre la puerta a que la hoja diga un peso distinto del que el socio firmó.

Lo que trae:

- `imprimirReciboSocio()` guarda el snapshot en `auditoria.snapshot_despues`, y además **en números** (`montos`), no solo formateado. Los recibos ya existentes se leen igual, parseando el texto.
- Al dar de baja a un socio, el recibo se copia dentro de su respaldo. Para los que ya estaban eliminados se busca en la auditoría la primera vez que se imprime el comprobante y queda guardado.
- La hoja dice de dónde salen las cifras: **«Cifras del recibo entregado al socio»** con folio y fecha. Si el cierre dice otra cosa, lo deja anotado en vez de callarlo.

Cuatro escenarios automáticos con el recibo real de Ignacio, incluido el caso de un socio sin recibo en la auditoría (ahí cae al recálculo, que desde v194 también aplica el congelamiento).

#### 2026-10-26 — El comprobante de salida cobraba el mes completo (SW v194)

**Lo que pasaba.** Ignacio Marín tiene término de contrato desde el **30/09/2026**. Su recibo del 07/10 dice alcance **$107.015** (valor punto $13.377). El comprobante sacado desde Socios Eliminados el 26/10 decía **$327.928** (valor punto $40.991): el **mes completo**, sin el congelamiento.

**La causa.** El recálculo solo funcionaba si el socio pertenecía al período que la app tiene cargado hoy. Si no, se rendía y caía al `alcance` del cierre guardado — que es la foto del mes entero, tomada antes de marcar el término.

Y ése es el caso **normal**, no la excepción: el comprobante de salida se saca justamente después, cuando el socio ya está eliminado y el período ya rotó.

**El arreglo.** Tres cosas, en orden de importancia:

- **Se calcula sobre el período del socio, no sobre el de hoy.** La recaudación histórica no se borra: `action=get` trae todas las fechas, así que el mapa también tiene los meses pasados. Solo hacía falta mirar el tramo correcto. `sumaValorPuntoSocio()` acepta ahora un período opcional; por defecto sigue siendo el activo, así que ninguna otra pantalla cambia.
- **El respaldo guarda el alcance.** El comentario de `elim_snapshot()` ya prometía que «dentro de un año nadie va a poder recalcular el alcance de un período que ya no existe», pero guardaba los puntos y las fechas y **no** el número que de verdad no se puede reconstruir. Ahora guarda `alcance`, `valorPunto`, `periodo` y `diasAusencia`, calculados con el mismo motor del recibo y con el término ya descontado. De aquí en adelante no hace falta recalcular nada.
- **El período del cierre sale de su columna `periodo`, no de `fecha_cierre`.** Un cierre hecho el 15/10 para el período 15/09→14/10 se deducía como del período siguiente, y el alcance salía del mes equivocado.

El orden de preferencia queda: **recalculado** → **alcance del respaldo** → **alcance del cierre**. Y cada uno lo dice en la hoja: el del cierre ahora sale con un aviso en negrita de que es el mes completo y hay que revisarlo, en vez de pasar por bueno.

Cinco escenarios automáticos contra el cálculo real, incluido el de Ignacio Marín. Contra el código anterior fallan los siete.

#### 2026-10-26 — El informe de salida no descontaba los anticipos (SW v193)

**Lo que pasaba.** El comprobante y el informe de socios eliminados calculaban el TOTAL A COBRAR **sin restar los adelantos**, así que el socio figuraba recibiendo de más justo lo que ya se había llevado.

**La causa.** Al marcar **COBRADO**, los anticipos no se borran: se **mueven** de la tabla `anticipos` a `anticipos_historial`. Un socio que alcanzó a cobrar antes de irse queda con la tabla viva vacía y todo en el historial. La hoja sumaba solo la tabla viva → $0 en anticipos.

Y cuando no encontraba nada ahí, caía al `anticipos_total` del cierre guardado. Ese dato tampoco sirve: el cierre es una foto tomada **antes** de marcar el término de contrato, igual que pasa con el alcance. Esta misma hoja ya desconfía de la foto para el alcance y lo recalcula; no tenía sentido creerle para los anticipos.

**El arreglo.** Los anticipos salen ahora de las **dos** tablas, y mandan los registros sobre la foto:

- Se juntan `anticipos` y `anticipos_historial`, **sin duplicar**: al archivar, cada fila del historial guarda en `uuid_ref` el id del anticipo original.
- Se **recortan al período del socio**. El historial guarda todos los períodos; sin ese recorte se le descontarían adelantos de meses que ya cobró y cerró.
- El `anticipos_total` del cierre se usa **solo** cuando el respaldo no trae ningún registro — respaldos viejos, de antes de que se guardara el historial.
- Si el cierre dice una cifra distinta de la registrada, la hoja **lo avisa** con la diferencia en vez de callarla.
- En MOVIMIENTOS, los adelantos que vienen del historial se marcan como **«Adelanto (archivado)»**, para que no quede duda de por qué aparece algo que no está en la tabla viva.

Siete escenarios automáticos contra el cálculo real (`_elimCalculo`, el que alimentan el comprobante individual y el informe general). Contra el código anterior fallan seis.

#### 2026-10-25 — La fecha se queda donde la dejaron (SW v192)

Al guardar un registro, el formulario se limpiaba y la fecha volvía a **hoy**. Quien estaba cargando varios movimientos de otro día tenía que ir al calendario en cada uno.

Ahora el campo recuerda la última fecha elegida y vuelve a ella. Dura lo que dura la app abierta (`sessionStorage`): mañana el campo dice hoy otra vez, no el día que se estuvo corrigiendo. Cada campo recuerda la suya — poner una fecha en Anticipos no mueve la de Ausencias.

Alcanza a **Anticipos**, **Ausencias**, **Dineros**, **Materiales** y el egreso de **Donaciones**.

**Y de paso, un error que empeoraba justo lo mismo.** El "hoy" se calculaba con `toISOString()`, que da la fecha en **UTC** — tres o cuatro horas adelante de Chile. A partir de las 20:00 o 21:00 el campo aparecía con **el día siguiente**, y en un casino que trabaja de noche eso es casi todos los turnos: había que corregir la fecha incluso para registrar el día en curso.

Medido con el reloj puesto a las 22:30 del 3 de septiembre en horario de Chile: la forma vieja decía `2026-09-04`; la nueva dice `2026-09-03`.

El ayudante (`fechaPegajosaPoner` / `fechaPegajosaEnganchar`) vive en `js/constants.js`, uno solo para todas las pantallas. Nueve comprobaciones automáticas, incluidas la de la zona horaria y la de que no se caiga si el navegador bloquea el almacenamiento (modo privado).

#### 2026-10-25 — El informe listaba los escalamientos en el mes equivocado (SW v191)

**Lo que pasaba.** En Gestión de Socios → Informe, los tres bloques de «subieron / suben / van a subir» tenían a la gente cambiada de mes.

**Medido, no supuesto.** Ocho casos contra la regla de `reglaPuntosFechas`:

| ingreso | 1ª entrega | aniversario | el informe decía |
|---|---|---|---|
| 01/01/2025 | 15/02/2025 | **15 ENE** | 15 FEB |
| 15/09/2025 | 15/10/2025 | **15 SEP** | 15 OCT |
| 20/09/2025 | 15/11/2025 | **15 SEP** | 15 NOV |
| 20/12/2025 | 15/02/2026 | **15 DIC** | 15 FEB |

Los ocho de ocho, corridos uno o dos meses.

**La causa.** El informe agrupaba por el mes de `socio.fechaInicioPuntos`. Ese campo lo llena `api.js` con la fecha de **primera entrega** —el primer 15 después de cumplir un mes—, que no es el aniversario. Son dos fechas distintas y confundirlas es exactamente el error que se corrigió en el recibo el 18/10: ahí quedó arreglado el recibo, pero esta otra copia de la misma deducción siguió como estaba.

De paso arrastraba tres cosas más:

- Los **años** salían de `anioRef − año de la primera entrega`, así que a quien cruza de año entre el ingreso y la primera entrega le contaba un aumento de más o de menos.
- El **día** salía de la fecha base en vez de ser siempre 15.
- El **asterisco morado** («la fecha BASE PUNTOS difiere del ingreso») se encendía para casi todos, porque la primera entrega casi nunca coincide con el ingreso. No marcaba excepciones: marcaba ruido.

**El arreglo.** El informe usa ahora `socio.mesAniversario` —el que calcula `api.js` con la regla buena, override incluido— y el día 15 fijo. Los años salen de un helper nuevo en `constants.js`, `aniosPuntosTrasAniversario()`, que parte de `socio.anios` en vez de volver a deducirlo.

- La columna **BASE PUNTOS** pasa a **SUBE PUNTOS** y muestra el aniversario («15 DE SEP»), no la primera entrega.
- El asterisco morado ahora sí marca una excepción de verdad: `api.js` expone `puntosOverride`, que es cierto solo cuando hay fecha de inicio de puntos puesta a mano.
- **El título del bloque del mes en curso cambia de tiempo verbal a partir del día 15**: «SUBIERON ESTE MES» en vez de anunciar algo que ya ocurrió.
- El panel de alerta «próximos a subir» (`js/socios.js`) usa el mismo helper. Deducía los años de la fecha de **ingreso**, así que a los socios con fecha de puntos manual les daba un año distinto que el informe. Dos pantallas, un solo cálculo.

Quince comprobaciones automáticas que ejecutan el informe de verdad y miran en qué bloque cae cada socio. Contra el código anterior fallan cinco.

#### 2026-10-25 — El arqueo ya no resta solo: avisa y pregunta (SW v190)

**Lo que pasaba.** La versión del 23/10 restaba del conteo, al cargar el arqueo, los anticipos que no le constaban descontados. Estaba provocando errores en los conteos de caja.

**Por qué estaba mal.** La resta dependía de que la lista de folios aplicados llegara completa. Basta que llegue vacía por cualquier motivo —la columna `anticipos_aplicados` todavía sin crear, un equipo que nunca tuvo la lista en su teléfono, un fallo de red al leerla— para que al arqueo no le conste **ninguno** y vacíe el conteo de golpe. En un equipo recién abierto eso es lo normal, no la excepción.

El fallo de fondo era de criterio: mover plata en el conteo es del encargado, no de una carga en segundo plano. Una resta automática que se equivoca hacia abajo es peor que el problema que venía a resolver.

**Cómo queda.** El arqueo solo **mira**: al cargar lee los desgloses del período y deja ver cuánto no está descontado, sin tocar nada. La resta la dispara el botón **«Descontarlos ahora»** del aviso, que antes de hacer nada muestra fecha, socio y monto de cada uno y pide confirmación — igual que al devolver billetes de un anticipo borrado. Cancelar no toca nada.

Lo demás sigue igual: un folio ya aplicado no se vuelve a restar, «pagado en anticipos» sigue siendo exacto, y la lista sigue viajando en la misma fila que el conteo.

Diecisiete comprobaciones automáticas. Las nuevas son las que faltaban el 23/10: que **cargar no cambie el conteo**, que cancelar no cambie nada, y que un equipo sin lista local y sin la columna en la base no vacíe la caja.

#### 2026-10-23 — El arqueo perdía la resta de los anticipos (SW v189)

> Requiere correr **`migracion-arqueo-anticipos-aplicados.sql`** en el proyecto SOC. La app funciona sin ella —se guarda igual, avisando por consola— pero la protección no actúa hasta que la columna exista.

**Lo que pasaba.** El 22/10 el arqueo avisaba «⚠️ Hay $266.000 en anticipos que no se descontaron de este conteo», con $1.026.000 en ANTICIPOS (Nube) y solo $760.000 de retiros.

**Comprobado en la base, no deducido.** Los dos totales del período coincidían (`anticipos` = `retiros_anticipos` = $1.026.000) y ningún anticipo estaba sin desglose. Es decir: los tres registros del anticipo estaban completos y **lo único que faltaba era la resta en el conteo de billetes**.

**La causa.** Al registrar un anticipo pasan tres cosas:

| | dónde queda | ¿se puede pisar? |
|---|---|---|
| 1. restar los billetes del conteo | `arqueo_estado`, una sola fila | **sí** |
| 2. el anticipo | tabla `anticipos` | no |
| 3. el desglose de billetes | tabla `retiros_anticipos` | no |

Las dos últimas son hechos propios en la nube. La primera no: el conteo es **una sola fila que se guarda entera**, así que el último dispositivo que escribe manda. Si un equipo con el conteo de antes guardaba después del que registró el anticipo, la resta desaparecía. Y no es solo cosmético: los billetes seguían contados **y además** se sumaban como anticipo, así que el arqueo marcaba un sobrante por ese mismo monto.

**El arreglo.** Una columna nueva, `anticipos_aplicados`, con las firmas (folios `ATC-…` / `DON-…`) de los desgloses ya restados de ese conteo. Va **en la misma fila que el conteo**, y eso es lo que hace que funcione: las dos cosas se escriben juntas, así que no pueden quedar en desacuerdo. Si alguien pisa el conteo con uno viejo, pisa también la lista, la app ve que faltan firmas y vuelve a restar lo que corresponde. **Se arregla sola.**

Guardar la lista aparte —en el teléfono, o en otra fila— habría dejado otra vez dos cosas que pueden desincronizarse, que es justo el problema.

Lo demás que trae:

- **No puede restar dos veces.** Un folio ya anotado no se vuelve a aplicar, venga de donde venga.
- **«pagado en anticipos» ahora es exacto.** Antes se deducía como `mín(anticipos, retirado)`, y «retirado» mezcla anticipos con las correcciones a mano del conteo. Ahora es la suma de los desgloses efectivamente aplicados.
- **Botón «Descontarlos ahora»** junto al aviso, por si se prefiere revisar antes de que la reconciliación lo haga al cargar.
- **Archivar no deja el conteo nuevo en negativo.** Los anticipos del período siguen sumando hasta el día 14; si la lista se vaciara al resetear, se restarían otra vez sobre un conteo en cero. Al archivar se marcan todos como aplicados.
- **Las donaciones también pasan su folio.** Ese camino (`js/donaciones.js`) escribe su propio desglose en `retiros_anticipos`; sin el folio, la reconciliación lo habría visto como «nunca descontado» y lo habría restado una segunda vez.
- **Desplegar antes de correr la migración es seguro.** Sin la columna se guarda sin ella, y la lista que no llega **no** se toma por vacía — tomarla por vacía habría sido peor que no tenerla.
- **La migración siembra la lista.** La columna nace vacía, y vacía significa «no se ha restado ninguno»: la app habría restado del conteo los $1.026.000 enteros cuando la mayoría ya estaban restados. Desde la base no hay forma de saber qué restas sobrevivieron, así que se parte del supuesto seguro —todos aplicados— y lo que de verdad falte se quita de la lista a mano (paso 3 del archivo), que es lo que hace que la app lo reponga.

Catorce comprobaciones automáticas, incluida la reproducción del caso del 22/10 contra el código real.

Queda sabido, sin cambiar: **editar** un desglose ya aplicado (en «Desglose de anticipos») no ajusta el conteo; la diferencia aparece en la línea «otros movimientos del conteo».

#### 2026-10-22 — El responsable nuevo no llegaba a los otros dispositivos (SW v188)

**Lo que pasaba.** Se agregaba un responsable en Configuración, salía el ✅, y en los demás equipos no aparecía. Peor: al rato tampoco estaba en el equipo donde se creó.

**La causa.** Existía una sola función `responsables_guardar()` que, además de escribir en el teléfono, **subía la lista local completa** a `config_sistema.responsables`, pisando lo que hubiera en la nube. Y esa función se llamaba también desde `_sincronizarPinsLocales()` (`js/api.js`), que corre **en cada arranque** junto a `cargarCredenciales()`. En un equipo recién abierto, la lista local todavía es la vieja: subirla borraba de la nube al responsable que había agregado otro dispositivo.

La secuencia, reproducida con el código real:

1. El equipo A agrega `J.R|MESAS` → la nube queda con 4.
2. El equipo B arranca. `cargarCredenciales()` responde antes que `cfg_cargarDesdeSupabase()`, ve que un PIN de la nube no está en su copia local, y guarda — subiendo sus 3 de siempre. **La nube vuelve a 3.**
3. El equipo A recarga, lee la nube y pierde al responsable que él mismo había creado.

**El arreglo.** Separar dos cosas que no son lo mismo:

- `responsables_guardarLocal()` — solo este dispositivo. Es lo que usan los cambios de PIN, porque el PIN vive en `responsable_creds` y la lista compartida no cambia.
- `responsables_cambiarEnNube({agregar|quitar})` — lee la lista **de la nube**, le aplica el alta o la baja y la vuelve a escribir. Dos equipos pueden agregar gente a la vez sin pisarse, y las bajas siguen propagándose (no es una unión de listas).

Además:

- **Si la nube no responde, no se guarda nada y se avisa.** Antes el ✅ salía igual aunque el cambio no hubiera salido del teléfono: `setConfig` devuelve `{status:'error'}` dentro de una promesa *resuelta*, así que el `.catch()` nunca se ejecutaba.
- **Las bajas van por identidad (`ini|area`), no por posición.** Con la lista refrescándose desde otro equipo, el índice del botón podía apuntar a otra persona.
- **`sbCargarResponsables()` ya no pisa los PINs locales.** La lista de `config_sistema` viene sin PINs a propósito; esta función la escribía tal cual y borraba el PIN que `cargarCredenciales()` acababa de poner. Ahora fusiona, igual que `cfg_cargarDesdeSupabase()` — que era el único de los dos caminos que ya lo hacía bien.
- **Tiempo real.** Nuevo `config_initRealtime()`: un alta o baja aparece en los otros equipos **sin recargar**, por `postgres_changes` sobre `config_sistema` y por broadcast en el mismo canal (el broadcast funciona aunque la tabla no esté en la publicación de realtime).

#### 2026-10-21 — Horarios: «¡Verifica los turnos con Talana!» (SW Horarios v38)

Aviso fijo sobre el calendario del socio, justo debajo de la tarjeta de HOY:

> ⚠️ **¡Verifica los turnos con Talana!**
> Pueden existir cambios de turno que no estén cargados acá. Antes de confiar en este calendario, confírmalo en Talana.

Lo que muestra la app es la planilla que cargó el supervisor. Un cambio de turno acordado después puede no estar reflejado, y la fuente que manda es Talana — eso ahora queda dicho donde el socio mira la hora de entrada, no escondido en la ayuda.

Va **arriba del calendario y debajo de HOY**: se ve al abrir, sin tener que bajar, y acompaña tanto al turno de hoy como al mes completo.

Nuevas variables `--h-avi-bg/bd/tx`, una por cada tema (Claro, Oscuro, Negro). Fijar el color a mano habría quedado ilegible en claro o chillón en negro; medido queda en **11.4:1**, **6.8:1** y **12.7:1** de contraste, los tres sobre el mínimo de 4.5:1.

Compacto a propósito: unas líneas más arriba hay un comentario advirtiendo de no empujar el calendario fuera de la vista, y este letrero va justo encima.

#### 2026-10-18 — El recibo decía mal el mes de «SUBE PUNTOS» (SW v187)

**Lo que pasaba.** El recibo que imprime socios-comicion mostraba en *SUBE PUNTOS* el mes de la **primera entrega** de puntos, no el del **aniversario**. Son dos fechas distintas:

| Socio ingresa | Primera entrega | Aniversario (lo correcto) | El recibo decía |
|---|---|---|---|
| 10 de junio | 15 de julio | **15 de junio** | 15 DE JUL |
| 2 de marzo | 15 de abril | **15 de marzo** | 15 DE ABR |
| 20 de diciembre | 15 de febrero | **15 de diciembre** | 15 DE FEB ← dos meses corrido |

La regla la declara el propio código en `reglaPuntosFechas`: *«El aniversario vive en el mes de INGRESO»*, y cae el día 15. El recibo lo deducía de `socio.fechaInicioPuntos`, que **no** es la fecha que pone el administrador a mano sino la primera entrega ya calculada. Solo acertaba cuando el socio tenía override manual, por coincidencia.

**El arreglo.** `procesarSocioDesdeGoogle` ya deja el mes correcto en `mesAniversario`; el recibo lo usa en vez de volver a deducirlo. Nuevos `mesAniversarioDe()` y `subePuntosLabel()` en `js/constants.js`, un solo lugar para una regla que estaba en tres.

**Dos de paso, por la misma causa:**

- El **comprobante de salida** (Socios Eliminados) armaba la etiqueta con el **día del ingreso** —«10 DE JUN» para quien entró un día 10— cuando el aumento siempre cae el 15.
- En **propi.solicitada** el mes estaba bien pero el día también salía del ingreso, y **no respetaba el override**: a un socio con fecha de inicio puesta a mano le mostraba el mes de ingreso. Ahora las tres apps dicen lo mismo.

**Lo que sí estaba bien** y se verificó: nombre, área, contrato, año de ingreso y puntos coinciden entre las dos apps.

`test_recibo_datos.js`: 16 comprobaciones. **Imprime el recibo de verdad** y lee lo que sale, en vez de copiar su fórmula —copiarla sería probar la copia, no el papel que firma el socio— y contrasta contra la regla socio por socio, incluido el caso con override.

#### 2026-10-17 — Horarios: los avisos de turno no llegaban con la app cerrada (SW Horarios v37)

**Por qué pasaba.** Los avisos los disparaba la **propia página**: un `setTimeout` mientras la app estaba abierta, y `periodicSync` para lo demás. El `setTimeout` muere al cerrar la app, y `periodicSync` **en iPhone no existe** y en Android el navegador decide cuándo correrlo —en la práctica, casi nunca—. Así que con la app cerrada no llegaba nada, y al abrirla se disparaba de golpe todo lo vencido. El propio comentario del Service Worker lo decía: *«No es push de servidor y no pretende serlo.»*

Y faltaba la pieza de fondo: **`sw2.js` no tenía listener de `push`**. Aunque el servidor mandara el aviso, el teléfono no tenía qué mostrar.

**Qué se hizo en la app** (esto ya está publicado):

1. **`sw2.js` ahora recibe push**, con el icono de Horarios y abriendo la app al tocarlo. Es lo único que llega con la app cerrada.
2. **La campana suscribe el teléfono** del socio a Web Push, con su `socio_id` — la misma tabla `push_subscriptions` y la misma clave pública del proyecto que ya usa el administrador. Al apagarla, **suelta la suscripción**: si no, el servidor le seguiría mandando avisos a quien los apagó.
3. **Ya no se dispara lo vencido al abrir.** Era la queja concreta: el socio entra y le aparece el recordatorio de algo que tiene en pantalla. Se marca como hecho y no se muestra.
4. **El plan se publica en la base**, en `horarios_avisos`, con **7 días por delante** — así los avisos están puestos aunque el socio no abra la app en toda la semana. Lo que ya pasó no se publica.
5. Si la suscripción falla, la campana lo dice: *«Avisos activados solo con la app abierta»*, en vez de dejar creer que va a sonar el teléfono.

**Falta un paso que es tuyo:** aplicar **`migracion-horarios-avisos.sql`** en el proyecto de socios (**respaldo antes**, como siempre). Crea la tabla `horarios_avisos` y una tarea `pg_cron` que cada 5 minutos manda los avisos vencidos a través de la Edge Function **`push-notify`** que ya existe. **Hasta que lo apliques, los avisos siguen llegando solo con la app abierta** — con la diferencia de que ya no se amontonan al entrar.

El turno de un socio sale de la rotación de su grupo más sus excepciones, y esa lógica vive en `index2.html`. Por eso la app publica el plan y el SQL solo lo envía: rehacer la rotación en SQL sería una segunda copia de una regla delicada, y en esta app ya pasó tres veces que dos copias de la misma regla terminaran diciendo cosas distintas.

`test_horarios_avisos.js`: 27 comprobaciones.

#### 2026-10-16 — Materiales: corregir los movimientos del período (SW v186)

Un **lápiz ✏️** en cada movimiento del período abre el mismo formulario del alta, con el registro ya cargado, para arreglar una fecha o un monto mal tecleado.

Antes la única salida era **borrar y volver a crear**, que tenía dos costos: se perdía la **foto de la compra** y quedaban **dos movimientos** en el historial —uno borrado y otro nuevo— en vez de la corrección de uno solo.

Detalles que importan:

- **La foto no se toca si no eliges otra.** `foto_url` solo viaja cuando se sube una nueva; si se mandara vacío, corregir la fecha borraría la boleta que ya estaba.
- **Cambiar la fecha recalcula el período** al que pertenece el movimiento, con la misma regla 15→14 del alta. Si la fecha corregida cae en otro mes, el movimiento se va al período que corresponde.
- **El modal deja claro que estás corrigiendo**: título «Editar Gasto/Ingreso», botón «Guardar cambios» y un aviso con la fecha del movimiento original. Al cerrarlo vuelve a modo «nuevo» sin arrastrar el registro anterior.
- **Queda en auditoría, con el antes y el después.** Ni el alta ni el borrado auditan, pero corregir un monto a mano sí tiene que poder rastrearse: el registro guarda qué campos cambiaron y de qué valor a cuál.

Nueva acción `editarMaterial` en `js/supabase-config.js` (`UPDATE` sobre `materiales` por `uuid`, con el GAS en segundo plano como las demás).

`test_materiales_editar.js`: 36 comprobaciones — que el lápiz cargue el movimiento tal cual, que se haga `UPDATE` y no `INSERT`, que la foto sobreviva, que el período se recalcule, que la auditoría registre el cambio, y que un alta posterior siga siendo un alta.

#### 2026-10-15 — El buscador del Estado del Cobro cerraba el teclado en cada letra (SW v185)

**El síntoma.** Al escribir en el filtro de «Estado del Cobro del Período», el teclado del teléfono se cerraba y volvía a abrirse con cada tecla. No se podía escribir de corrido.

**La causa.** El `oninput` del campo llamaba a `cierresMes_render()`, que reescribe el `innerHTML` del panel **entero — incluido el propio `<input>`**. Al destruir el campo que tiene el foco, el teclado se cierra; el `focus()` que venía después lo volvía a abrir. De ahí el parpadeo.

**El arreglo.** El buscador pasa a ser un **nodo estable**: ya no se repinta. El panel quedó dividido en dos:

- **Lo fijo** — las cuatro tarjetas de totales, el resumen de pago y el buscador. No dependen del filtro (cuentan sobre el total), así que no hay motivo para redibujarlos al escribir.
- **`#cierreMesResultados`** — los botones de acción masiva y las tres listas. Es lo único que el filtro cambia, y es lo único que se repinta, con el nuevo `cierresMes_filtrar()`.

Para no quedar con dos versiones de la misma plantilla —el problema que ya apareció antes en esta sesión— el contenido de los resultados se construye en un solo lugar, `_cierresMesResultadosHTML()`, que usan tanto el render completo como el filtrado.

La ✕ de limpiar ahora está siempre en el DOM y solo se muestra u oculta, en vez de aparecer y desaparecer del HTML; al tocarla, el foco vuelve al campo.

`test_filtro_cierre.js`: 25 comprobaciones. La que importa marca el nodo del `<input>` antes de teclear y verifica que **sea el mismo después** —si sobrevive, nunca perdió el foco y el teclado no se movió— más un contador de `blur` que tiene que quedar en **0**. También comprueba que el encabezado sea idéntico antes y después de filtrar, que el filtro no distinga mayúsculas y busque por trozo, y que los botones de acción masiva se escondan mientras se filtra.

#### 2026-10-15 — El socio cerrado queda en 0, sin tocar la recaudación (SW v184)

**El problema.** Al cerrar el mes de un socio, la **recaudación del período sigue cargada** —y no se puede archivar sin perder esos datos—, así que al volver a mirarlo su alcance seguía ahí y parecía que tenía plata otra vez. Había que elegir entre archivar recaudaciones (perder datos) o convivir con cifras que no correspondían.

**La separación.** La recaudación no se toca. Lo que cambia es que **el socio al que ya se le cerró el mes no vuelve a sumarla**: su alcance ya se pagó. Nuevo `cierresMes_delSocio(id)`; en `cargarHistorialSocio`, si hay cierre registrado, el alcance y los anticipos del período quedan en **0** y el socio parte el mes nuevo **solo con su saldo anterior** (que es el remanente que dejó el cierre).

No hizo falta ninguna columna nueva ni tocar Supabase: **la existencia del cierre ES la marca**, y la lista se vacía justo cuando se archiva el período, que es cuando empieza el mes siguiente. Al archivar, el socio vuelve a acumular solo.

Para que ver un alcance en $0 no parezca un error, Gestión muestra un aviso: *«🔒 El mes de este socio ya está cerrado · 📩 En sobre — Se cerró el 14/10 por $265.000 a pagar (alcance liquidado: $300.000). Las cifras de abajo son las del mes nuevo… La recaudación del período no se tocó.»*

**El recibo.** Si el socio ya está cerrado, `imprimirReciboSocio()` toma las seis cifras de la **foto del cierre** en vez de la pantalla. Antes habría impreso los ceros del mes nuevo; ahora el recibo dice lo que se liquidó, que es lo que el socio firma.

**Agujero que se cerró: archivar con socios pendientes.** Archivar borra los anticipos activos. Al socio sin cerrar se le borraban **sin haberlos descontado en ningún cierre**: al cerrarle después, la cuenta salía sin esos anticipos y **se le pagaba de más**. El botón solo mostraba «⚠️ (N pendientes)» y dejaba archivar igual. Ahora avisa con los nombres, explica la consecuencia, exige confirmarlo expresamente y lo deja anotado en auditoría.

**Fragilidad que se corrigió.** En `cierresMes_finalizarPeriodo`, todo iba dentro del mismo `try`: si fallaba cualquier cosa **cosmética** posterior al archivado —un render, el historial del socio abierto— se saltaba `cierresMes_limpiarTodo()` y salía «Error al archivar anticipos»… pero los anticipos **sí** se habían archivado. El período quedaba a medio cerrar y el aviso invitaba a reintentar. Ahora la limpieza va protegida aparte y el error solo aparece si falló el archivado de verdad.

`test_cierre_mes.js`: 38 comprobaciones sobre el flujo completo — antes y después del cierre, que la recaudación quede intacta, que el otro socio no se vea afectado, el recibo, el cierre masivo omitiendo al ya cerrado, el aviso de pendientes, el orden foto-antes-de-limpiar, y que tras archivar el socio vuelva a acumular.

#### 2026-10-14 — Fechas en Mensajes: ya se sabe cuándo se envió cada uno (SW v183)

El hilo mostraba **solo la hora**. Un mensaje de hace tres semanas decía «14:32» y no había forma de saber de cuándo era. Y la lista de socios no decía nada, así que para encontrar una conversación había que ir abriéndolas una por una.

**En el hilo:** un separador cada vez que cambia el día — **Hoy**, **Ayer**, o la fecha con su día de la semana (*«Lunes, 12 de octubre»*). El año aparece **solo cuando no es el actual**: ponerlo siempre es ruido, y no ponerlo nunca confunde en enero. Un separador por día, no uno por mensaje. La hora sigue en cada burbuja, y ahora el dato exacto —día, mes, año y hora— queda en el `title`, a un cursor de distancia.

**En la lista de socios:** cuándo se movió cada conversación, con la convención de siempre — la **hora** si fue hoy, **Ayer**, o la fecha corta (`09/10`, y con año si es de otro). En rojo cuando hay mensajes sin leer. El socio sin conversación no muestra nada, en vez de una fecha inventada.

**Y se ordenan por lo más reciente.** Antes, dentro de los que conversan, el orden era alfabético; en una lista de decenas de socios eso es justamente lo que hacía difícil encontrar la conversación que se movió. Ahora: primero los que tienen respuestas sin leer, después los demás **por fecha del último mensaje**, y al final los que nunca escribieron.

Detalles de implementación:

- Todo trabaja en **hora de Chile** (`America/Santiago`), con `formatToParts` para que el huso del equipo no corra la fecha al comparar días.
- Acepta tanto `2026-10-14T09:30:00Z` como el formato `2026-10-14 09:30:00` sin la «T», que antes quedaba sin parsear.
- Una fecha vacía o ilegible devuelve cadena vacía en vez de «Invalid Date».

`test_msg_fechas.js`: 29 comprobaciones. Dos cosas que encontró y se arreglaron:

1. En tema oscuro la píldora del separador quedaba del **mismo color que el fondo del hilo** (`#243040` las dos): solo la delataba su borde de 1px. Ahora es un tono más claro (`#334155`).
2. La propia prueba se estaba engañando: `getComputedStyle` devuelve un objeto **vivo**, y leía los colores después de quitar la clase `dark-mode`, o sea medía el tema claro. Ahora copia los valores antes de tocar nada, y verifica explícitamente que la medición se hizo en oscuro.

#### 2026-10-14 — La fecha de inicio de puntos no se guardaba (SW v182)

**El síntoma.** En Gestión de Socios se editaba la fecha de inicio de puntos, salía «Socio actualizado», y al rato volvía la anterior.

**La causa.** La lista de socios se **lee** de Supabase, pero cada vez que se pide, en segundo plano se trae la copia de la **planilla** y se vuelca sobre Supabase (`_seedSociosToSupabase`). Ese volcado incluía `fecha_inicio_puntos`, así que **pisaba la edición recién hecha con el valor viejo de la planilla**. `puntos` ya estaba excluido por exactamente esta razón; la fecha no.

No había forma de ganarle esperando: el volcado lee la planilla en segundo plano y la escritura a Sheets es lenta, así que la copia que trae puede ser anterior a la edición.

**El arreglo.** El volcado ya no manda `fecha_inicio_puntos` **para los socios que ya existen en Supabase** — para ésos manda Supabase, que es donde la escribe la app. Sigue sembrándola para el socio que solo está en la planilla, que es para lo que el volcado sirve.

Se mira si el socio **existe**, no si tiene fecha. Si se mirara la fecha, **borrarla tampoco duraría**: quedaría vacía, el socio pasaría por «no la tiene» y el volcado se la devolvería. Vaciarla es una decisión —volver a la regla automática— y ahora se respeta.

**Segundo bug, encontrado al probar.** El `<select>` de área guarda los valores en minúscula (`maquinas`), pero en la base están escritos de varias formas (`Maquinas`, `Máquinas`, `MAQUINAS`, `Mesas - Cambistas`). Al abrir la edición el select no encontraba la opción y quedaba en «Seleccionar…» — y como el campo es `required`, **el formulario no dejaba guardar nada del socio**. Nuevo `_gestAreaOpcion()` traduce el área guardada a su opción (sin tildes, sin mayúsculas, sin espacios, con los casos de Cambistas y Gastos Comisión). Si aun así no calza, lo avisa en vez de dejar al admin peleando con un formulario que no guarda y no explica por qué.

**Y la ayuda del campo decía algo que no era cierto.** Decía «Si se deja vacía, se usa la fecha de ingreso». Lo que pasa en realidad:

- **Vacía:** se aplica la regla — empieza a sumar el primer día 15 después de **cumplir un mes** de contrato.
- **Con fecha:** manda ésa y **se salta esa espera**. Es para cuando el contrato viene de antes y no corresponde hacerlo esperar el mes. Se guarda siempre el **día 15** del mes elegido (los períodos van del 15 al 14).

`test_fecha_inicio_puntos.js`: 36 comprobaciones, incluida la reproducción del volcado que pisaba el dato.

#### 2026-10-14 — Informe general de socios eliminados, con el término de contrato al frente (SW v181)

Botón **🖨 Informe de todos** en Socios Eliminados: una hoja A4 **horizontal** con todos los que salieron, no de a uno.

**El término de contrato es lo primero que se ve.** Los que salieron por término van en su **propia sección, arriba**, ordenados por fecha de término, con la **fecha del primer día congelado** y **cuántos días** quedaron congelados. El resto va en «Otras salidas» con su modo de baja.

Arriba, cuatro cifras: cuántos socios, **cuántos por término de contrato**, cuántas otras salidas y el **total a cobrar**.

Por socio: nombre, RUT, área, contrato, puntos, ingreso, término (o modo de salida), período, **a cobrar** y remanente. Cada grupo cierra con su subtotal.

**Y marca lo que hay que mirar antes de pagar**, que es para lo que sirve un informe consolidado:

- **Términos que no cubren todo el período** — los nombra uno por uno, con hasta cuándo está marcado el congelamiento, hasta dónde llega el período y cuántos días faltan. Esos días *todavía suman*, así que el monto puede estar más alto de lo que corresponde.
- **Montos tomados del cierre guardado** (marcados con `*`) — socios de períodos que la recaudación cargada ya no cubre. Si a alguno se le cerró el mes antes de marcarle el término, ese monto es el del mes completo.
- **Socios sin monto** — salen como «por calcular» y **no suman al total**. El subtotal del grupo dice cuántos quedaron fuera.

Si el buscador tiene texto, el informe sale con lo que se está viendo y lo dice en la hoja («Filtrado por «…» — no es la lista completa»), para que nadie confunda un listado parcial con el total.

**Refactor que lo hace confiable.** Los montos salen de un nuevo **`_elimCalculo()`**, que ahora es el único lugar donde se calcula: lo usan el informe general **y** el comprobante individual. Antes el cálculo vivía dentro de `elim_imprimir()`; duplicarlo para el informe habría sido la tercera vez en esta sesión que dos copias de la misma regla terminan diciendo cosas distintas. La prueba lo verifica explícitamente: imprime el informe y el comprobante de Ignacio y compara que los dos digan $107.000.

`test_informe_general.js`: 51 comprobaciones. `test_comprobante_salida.js` sigue en 108.

#### 2026-10-14 — Informe detallado de salida + una sola boleta (SW v180)

Al imprimir desde **Socios Eliminados** ahora salen **dos documentos** en vez de dos boletas iguales:

**1. Informe de salida de socio** — hoja carta, para archivar. Es el respaldo de la comisión y contesta lo que la boleta no alcanza a contestar: **por qué da ese monto**.

| Sección | Qué trae |
|---|---|
| Identificación del socio | Nombre, RUT, ID, área, contrato, ingreso (en palabras), inicio de puntos, puntos, sube puntos, años cumplidos |
| Motivo y fecha de la salida | El término con su fecha larga y cuántos días quedaron congelados · período liquidado · cómo quedó registrado · quién tomó el respaldo y cuándo |
| Cómo se calculó | Valor punto → × puntos → **alcance** → + saldo anterior → − anticipos → **saldo real** → **total a cobrar** y remanente, con el redondeo al millar explicado |
| **Origen de las cifras** | Si fueron recalculadas al imprimir o tomadas del cierre guardado, y por qué |
| **Día a día del período** | Cada día de recaudación con su valor punto, marcado **Trabajado** o **Congelado · Término de Contrato**, y lo que aporta. Los congelados en rojo y sin aporte |
| Movimientos | Anticipos numerados y ausencias agrupadas, con fecha, detalle y monto |
| Firmas | Socio saliente y Comisión de Propina |

La tabla día a día es la parte que hacía falta: se ve de un vistazo que Ignacio suma **15 días trabajados** (15/09 al 29/09, $892 cada uno) y tiene **15 congelados** (30/09 al 14/10, que no aportan), y que la columna cierra justo en los **$107.015** del alcance.

**2. La boleta de recibo** — los mismos 80 mm de siempre, ahora en **una sola copia** (antes salían dos idénticas, «ADMINISTRADOR» y «SOCIO», y una se iba a la basura).

Van como **dos trabajos de impresión separados** —primero el informe, 1,5 s después la boleta— porque son papeles distintos (carta y 80 mm) y suelen ir a impresoras distintas. Mismo patrón que `imprimirReciboSocio()`. Los dos comparten el mismo folio `SAL-…`.

`test_comprobante_salida.js`: 108 comprobaciones.

#### 2026-10-14 — El comprobante de salida recalcula el congelamiento en vez de creerle al cierre guardado (SW v179)

**El error.** El comprobante de salida leía el `alcance` de la tabla `cierres_mes`. Esa tabla es **una foto del momento en que se cerró el mes**, y el término de contrato casi siempre se registra *después*: primero se cierra el período para todos (el cierre masivo), y recién cuando el socio se va se le marca el congelamiento. La foto quedó tomada **cuando el socio todavía figuraba trabajando**, así que su alcance es el del mes completo.

Con Ignacio Marín: el cierre guardado tenía el mes entero, mientras que su recibo —emitido el 07/10, ya con el término marcado— decía `VALOR PUNTO (HASTA 30/09/2026) $13.377` y un alcance de `$107.015`. La hoja de salida mostraba un monto mayor, como si hubiera seguido trabajando hasta el 14.

**Por qué el recibo sí estaba bien.** `imprimirReciboSocio()` (`js/reports.js`) **no lee la foto**: vuelve a calcular al momento de imprimir con `sumaValorPuntoSocio()` (`js/constants.js`), que recorre la recaudación día por día y **salta los días de ausencia** — y el término de contrato se registra justamente como una ausencia por día.

**Qué se hizo.** `elim_imprimir()` ahora hace exactamente lo mismo. Nuevo `_elimAlcanceVivo()` en `js/eliminados.js`:

- reconstruye el socio desde la ficha del respaldo (`puntos`, `contrato`, `fechaInicioPuntos`, días Part-Time),
- junta las fechas de ausencia del respaldo (el término incluido),
- y llama a **`sumaValorPuntoSocio()`, la misma función del recibo**.

Dos papeles, un solo cálculo. El total, el remanente y el valor punto salen de ahí, y `repartirSaldo()` reparte igual que el cierre (incluido el caso Gastos Comisión, que retira todo).

**Cuándo no se puede recalcular.** El mapa de puntos cargado es el del período activo. Si el socio pertenece a otro período, recalcular daría el alcance de un mes que no es el suyo, así que se usa lo guardado y **la hoja dice de dónde salió cada cifra** («Cifras tomadas del cierre guardado», con el período del socio y el de la recaudación cargada). Si no hay ni recálculo ni cierre, no se inventa un total.

**Nuevo aviso: «El cierre guardado quedó viejo».** Cuando el recálculo difiere de la foto, la hoja imprime el recalculado (el correcto, el del recibo) y muestra los dos números con la diferencia exacta, recordando volver a cerrar el período para que el cierre también quede al día. Para Ignacio: *«Dice un alcance de $145.023, que es el del mes completo. Con el congelamiento aplicado desde el 30/09/2026 corresponden $107.015 ($38.008 de diferencia).»*

Esto no era un caso aislado: **cualquier socio al que se le cerrara el mes antes de marcarle el término salía con el mes completo.** Ahora no.

`test_comprobante_salida.js`: 70 comprobaciones, con el cierre guardado adulterado a propósito al valor del mes completo para verificar que la hoja no le cree.

#### 2026-10-14 — El comprobante de salida es ahora el mismo recibo del cierre (SW v178)

**El problema.** El comprobante de Socios Eliminados era un documento inventado: hoja A4, secciones propias («Lo que debe recibir», «Alcance del período»), su propia redacción. Al compararlo con el recibo real de Ignacio Marín no cuadraba nada — no porque los números estuvieran mal, sino porque **eran dos papeles distintos para el mismo hecho**, y el que se firma es el recibo.

**Qué se hizo.** `elim_imprimir()` (en `js/eliminados.js`) ahora emite **el mismo recibo** que `imprimirReciboSocio()` (en `js/reports.js`): mismo papel de 72 mm, mismo encabezado *FONDO DE SOLIDARIDAD / CASINO DE PTO. VARAS / LEY 17312 DEL 29/07/70*, mismo folio, mismas secciones y mismos nombres de línea.

Lo que antes faltaba y ahora está:

| Sección | Líneas |
|---|---|
| **Folio** | `SAL-AAAAMMDD-HHMMSS-INI` + marca «DESDE RESPALDO» |
| **DATOS** | NOMBRE · RUT · ID SOCIO · ÁREA · CONTRATO · AÑO INGRESO · INICIO PUNTOS · PUNTOS · SUBE PUNTOS |
| **CIERRE PUNTO** | VALOR PUNTO (HASTA dd/mm/aaaa) · 🔴 TÉRMINO CONTRATO DESDE |
| **DETALLE** | BRUTO (Alcance) · ANTICIPOS · SALDO ANTERIOR · **SALDO REAL** · TOTAL A COBRAR · REMANENTE |
| **MOVIMIENTOS / RESPONSABLES** | anticipos numerados + el término y las ausencias agrupados por tramo |
| **PERÍODO** | dd/mm/aaaa AL dd/mm/aaaa |

Detalles que valen la pena:

- **El valor punto no está guardado como columna**, pero sale de lo que sí está: `alcance ÷ puntos`. Con término de contrato el alcance ya viene recortado, así que lo que se obtiene es el valor de los días trabajados — justo lo que el recibo rotula «VALOR PUNTO (HASTA …)». Para Ignacio: 107.015 ÷ 8 = **$13.377**, el mismo número de su recibo.
- **El término de contrato va en MOVIMIENTOS, fuera de la aritmética.** Esa era la confusión de fondo: `sumaValorPuntoSocio` salta los días de ausencia y el término se registra como una ausencia por día, así que el alcance **ya viene sin esos días**. La línea `🔴 T.CONTRATO ▸ 30/09 al 14/10 · (15 días) · −$38.008` es informativa, igual que en el recibo real.
- **El folio lleva prefijo `SAL-`, no `REC-`.** Esta hoja se emite desde el respaldo, no es el cierre original; un folio `REC-` inventado acá no existiría en auditoría y sería imposible cruzarlo con el recibo de verdad.
- **El período se deduce de la fecha (15 → 14)**, no del período activo de la app: el respaldo puede ser de hace meses y la hoja tiene que decir el período del socio, no el de hoy.
- **Nuevo aviso: «El cierre guardado no cuadra».** Si `a_pagar + remanente ≠ alcance + saldo anterior − anticipos`, es que se movió algo después de cerrar el período y el total quedó viejo. Se dice en la hoja en vez de imprimir un número que ya no corresponde.
- Se mantienen el aviso de **término mal cubierto** y la negativa a inventar un total cuando el respaldo no trae el alcance.

**Verificado** contra el recibo real de Ignacio Marín (folio `REC-20261007-222609-CP`): las 55 comprobaciones de `test_comprobante_salida.js` pasan, incluidos los seis números del DETALLE, el valor punto, la línea del término y el período.

#### 2026-10-14 — El comprobante restaba dos veces, y ahora avisa si el término quedó corto (SW v177)

Dos cosas, y la segunda es la importante.

**1. El desglose estaba mal.** La hoja mostraba «Descuentos por ausencia» y «Días desde el término de contrato» como líneas que restaban, pero `sumaValorPuntoSocio` (en `js/constants.js`) **salta los días de ausencia**, y el término de contrato se registra justamente como una ausencia por día. O sea: **el alcance ya venía descontado** y la hoja lo restaba otra vez. Los números no cuadraban con el total.

Ahora el desglose es la fórmula real de `cierresMes_calcularSocio`, sin agregarle nada:

```
Alcance del período        (solo los días que alcanzó a trabajar)
+ Saldo del período anterior
− Anticipos que ya recibió
= Debe recibir
```

**2. El término de contrato se marca a mano, y puede quedar corto.** El rango lo escribe una persona en Anticipos y Ausencias, día por día. Si no llega hasta el final del período, **los días que faltan siguen sumando al alcance** y el socio cobra de más. Eso no se ve por ninguna parte: el monto sale alto y parece correcto.

El comprobante ahora lo revisa y lo dice:

> **Revisa esto antes de pagar.** El término de contrato está marcado hasta el **02-10-2026**, pero el período llega al **14-10-2026**. Quedan **12 días sin marcar**, y esos días **todavía suman** al alcance de arriba: el monto puede estar más alto de lo que corresponde.

El período se deduce de la fecha del término (15 de un mes al 14 del siguiente), no del estado actual de la app: un respaldo puede ser de hace meses.

> **Lo que esto no hace:** no corrige el monto. El dato correcto no está en el respaldo — hay que completar los días en Anticipos y Ausencias, volver a cerrar el período y reimprimir. Corregirlo acá en silencio sería tapar un dato incompleto con una cuenta inventada.

**Archivos:** `js/eliminados.js`, `index.html`, `sw.js`, `js/version.js`.


#### 2026-10-14 — Comprobante de salida, para imprimir (SW v176)

En **Socios Eliminados**, cada respaldo tiene ahora un botón **🖨 Comprobante**: una hoja A4 lista para firmar con los datos del socio, el motivo de la salida y lo que debe recibir.

**El término de contrato se detecta solo.** No es un campo aparte: el sistema ya lo registra como una ausencia en `extras` con el detalle «Término de Contrato». El comprobante lo busca ahí, y la **fecha** es la primera de esas ausencias — el día desde el que deja de percibir. Sale destacado en un recuadro:

> **TÉRMINO DE CONTRATO**
> Con fecha **6 de octubre de 2026**. Desde ese día el socio deja de percibir la recaudación (2 días registrados).

**La cuenta de lo que debe recibir** sale del cierre de mes guardado en el respaldo, que es la cuenta que hizo la propia app: alcance del período, saldo anterior, extras, descuentos por ausencia, los días desde el término, los anticipos ya recibidos y el total.

> **Si el respaldo no trae el cierre, no se inventa un total.** Muestra lo que sí se sabe y dice que el alcance del período no quedó guardado, que hay que tomarlo del cierre en Anticipos y Ausencias y completarlo a mano. Un comprobante de pago con un número adivinado es peor que uno incompleto.

Si no hay registro de término de contrato, el comprobante **no lo afirma**: dice cómo salió el socio y avisa de dejarlo anotado en Anticipos y Ausencias antes de emitirlo.

De paso, los montos negativos pasan de `$-80.000` a **−$80.000** — con el signo antes del peso. En una hoja que alguien firma, el formato anterior se puede confundir con un monto positivo.

**Archivos:** `js/eliminados.js`, `index.html`, `sw.js`, `js/version.js`.


#### 2026-10-09 — El calendario del filtro de Recaudación era ilegible en tema oscuro (SW v172)

Al abrir **🔍 Filtrar** en Recaudación, el encabezado se ponía oscuro pero **el panel se quedaba blanco**, con los números del calendario en gris clarito encima. Imposible de leer.

**La causa.** El panel se abre con `panel.style.display = 'block'`. Asignar **una sola** propiedad hace que el navegador vuelva a escribir **todo** el atributo `style`, y al hacerlo convierte los colores: `background:#f8f9fa` pasa a ser `background: rgb(248, 249, 250)`. Las reglas del tema oscuro buscaban el hexadecimal —`body.dark-mode [style*="background:#f8f9fa"]`— y dejaban de encontrarlo. El encabezado, que nunca pasa por `.style`, conservaba su hexadecimal y sí se oscurecía: de ahí que una mitad quedara oscura y la otra blanca.

**El arreglo.** Los colores del filtro salieron de los atributos `style=` y viven en CSS con variables por tema (`--rf-*`). Ahora el tema no depende de cómo el navegador decidió escribir el atributo.

**De paso aparecieron dos cosas más:**

- **En tema oscuro no se notaba qué filtro estaba puesto.** La regla `body.dark-mode .rec-filtro-chip` tiene más especificidad que `.rec-filtro-chip.activo`, así que le ganaba y el chip encendido se veía igual que los apagados. Se eliminó esa regla: con variables, el tema lo deciden los valores y no quién gana la pelea de selectores.
- **Los colores encendidos no cumplían contraste** con el texto blanco encima: `#3498db` daba 3,15:1, `#e74c3c` 3,82:1 y `#27ae60` 2,87:1. Ahora son `#1b6fa8`, `#c0392b` y `#1e7e45` → **5,4 · 5,4 · 5,1**.

También se oscurecieron los grises del calendario, que ya eran flojos en tema claro: los días sin recaudación pasaron de `#cbd5e1` (1,5:1) a `#64748b` (4,5:1), y las letras L M M J V S D de `#94a3b8` a `#475569` (7,2:1). El día elegido dejó de usar `var(--primary)`, que en tema oscuro es celeste claro y con número blanco daba 1,8:1.

Medido elemento por elemento en los **tres temas**: 54 textos por tema, el peor 4,51:1. Se barrieron además todas las pestañas buscando otros paneles con el mismo defecto — no hay ninguno; el filtro de Anticipos, que usa `style.cssText`, sí recibe el tema.

**Archivos:** `index.html`, `styles.css`, `sw.js`, `js/version.js`.

#### 2026-10-08 — La ficha ADMIN también en la pantalla de ingreso (SW v171)

El ingreso mostraba un cuadrado azul con el emoji **💰** adentro — puesto cuando la app no tenía ícono propio. Ahora muestra **la ficha ADMIN**, la misma que queda en la pantalla de inicio del teléfono, así el ingreso y el ícono instalado se reconocen como lo mismo.

Cambios en `.login-logo`: de cuadrado de 72 px con esquinas redondeadas a **círculo de 88 px**; se le sacó el degradado azul de fondo (el PNG ya trae el suyo y es transparente por fuera del aro) y la sombra pasó del azul `rgba(52,152,219,…)` al **rojo de la ficha** `rgba(142,49,48,0.38)`, que es el mismo color del aro.

Se revisó en los tres temas —claro, oscuro y negro—, en teléfono y en computador. La clase `.login-logo` solo se usa acá: Horarios (`index2.html`) no la toca.

**Archivos:** `index.html`, `styles.css`, `sw.js`, `js/version.js`.

#### 2026-10-08 — Aviso: el ícono cambió, hay que reinstalar la app (SW v170)

Se cambió el ícono y en los teléfonos no pasó nada. **No es una falla:** cambiar los íconos del manifiesto **no cambia el que está pegado en la pantalla de inicio**. El teléfono copió el ícono el día que se instaló la app y se queda con esa copia.

| Dónde | Qué pasa con el ícono viejo |
|---|---|
| Pestaña del navegador | Se actualiza **solo**, apenas se recarga |
| Android, app instalada | Chrome revisa el manifiesto **como mucho una vez al día** y programa la actualización por su cuenta: puede demorar **días**, y a veces no ocurre |
| iPhone, app instalada | **No cambia nunca.** Safari copia el ícono al agregar a inicio y ahí queda |
| Computador, app instalada | Tampoco cambia hasta reinstalar |

La única forma segura es **sacar la app de la pantalla de inicio y volver a agregarla** — no se pierde nada: ni los datos, ni la sesión, ni lo que está en la nube. Y eso no hay código que lo haga solo: tiene que hacerlo la persona.

Por eso ahora la app **avisa**. Sale una ventana **una sola vez**, con los pasos para Android y para iPhone, y solo a quien cumpla las tres condiciones:

- tiene la app **instalada** (en el navegador el ícono ya se actualizó solo, no hay nada que explicar);
- **ya la venía usando** antes del cambio;
- no la cerró antes con «Entendido».

La decisión de si corresponde o no se toma **una sola vez**, la primera vez que corre este código en el teléfono, y queda guardada. Si se preguntara en cada arranque, alguien que instale la app de aquí en adelante —que ya recibe el ícono nuevo— terminaría viendo el aviso igual en cuanto juntara datos de uso.

> **Cuidado al elegir las claves que delatan el uso previo.** `fondo_tema` y `fondo_dark_mode` las escribe la app sola al abrirse por primera vez, así que un teléfono recién estrenado también las tiene. Solo sirven claves que aparecen cuando alguien de verdad entró y trabajó: `fondo_responsables`, `fondo_cache_all_data`, `_rec_last_seen`, `_rec_bell_seen`, `_conex_seen`, `arqueoBackupHistorial_List`.

El aviso espera 2,6 s antes de salir, para no encimarse con el banner de «Nueva versión disponible». Es código con fecha de vencimiento: pasado el **31-03-2027** no se muestra más y el bloque se puede borrar entero.

**Archivos:** `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-08 — Ícono propio: la ficha «ADMIN · CONTROL» (SW v169)

Esta app y la de Recaudaciones usaban **el mismo ícono** —la marca del desarrollador—, así que instaladas las dos en el mismo teléfono no había cómo distinguirlas.

Ahora la de administración tiene el suyo: la **ficha circular roja con el signo peso, la flecha, el engranaje y la palabra ADMIN**, recortada justo en el borde del aro y con todo lo de afuera transparente. Se reemplazaron los tres archivos del manifiesto (192, 512 y el *maskable* de 512). Es también el ícono que sale en las **notificaciones push**, porque el Service Worker usa `img/icono-cpn-192.png`.

El *maskable* va aparte: la ficha al **80 %** del lienzo sobre el rojo del aro (`#8e3130`), que es la zona segura de Android. Así, recorte el sistema un círculo, un cuadrado redondeado o una gota, la ficha nunca queda cortada.

**Horarios (`index2.html`) no se tocó:** sigue con `img/horarios-192.png` y `horarios-512.png`, que son suyos y están en `manifest2.json`.

Los nombres de archivo (`icono-cpn-*.png`) se dejaron tal cual: cambiarlos obligaba a tocar el manifiesto, el `index.html`, `js/utils.js` y la lista de caché del Service Worker sin ganar nada.

**Archivos:** `img/icono-cpn-192.png`, `img/icono-cpn-512.png`, `img/icono-cpn-maskable-512.png`, `sw.js`, `js/version.js`, `index.html`.

#### 2026-10-08 — El número de versión de abajo iba uno atrás (SW v168)

`js/version.js` guarda un `VERSION_FALLBACK`: el número que se muestra cuando todavía no hay Service Worker que responda (primera visita, modo incógnito). Había quedado en **166** mientras `sw.js` ya iba en v167, así que en esas primeras visitas la app decía tener una versión que no era.

Ahora los dos van juntos en **168**. Si se vuelve a subir una versión, hay que mover **los dos**: `CACHE` en `sw.js` y `VERSION_FALLBACK` en `js/version.js`.

**Archivos:** `sw.js`, `js/version.js`, `index.html`.

#### 2026-10-08 — El detalle de un socio eliminado se lee, ya no es un JSON (SW v167)

En Socios Eliminados → **👁 Ver todo** → **🧾 Ver el detalle** aparecía el JSON crudo del respaldo: `{"socio_id":"12","monto":45000,...}`. Servía para comprobar que el dato estaba guardado, pero no para leerlo.

Ahora ese botón abre el respaldo **armado para leerse**:

- **Su ficha completa** — todos los campos que tenía el socio al momento del borrado, no solo el resumen: RUT, correo, teléfono, área, contrato, puntos, fecha de ingreso, lo que haya.
- **Lo que la app calculaba de él** — el inicio de puntos y los años cumplidos. Solo sale lo que **no** repite la ficha.
- **Sus movimientos** — un bloque por cada grupo (Anticipos, Ausencias y extras, Retiros, Cierres de mes, Días Part-Time, Turnos, Vacaciones, Documentos…), cada uno con su cuenta de registros y, si tiene montos, **la suma** en el título. Los bloques de más de 25 registros arrancan plegados.
- Las columnas salen **en castellano** (`fecha_cierre` → «Fecha de cierre»), las fechas como `08-10-2026`, los montos con signo peso y separador de miles, el **desglose de billetes** como `20.000 × 2 · 10.000 × 1`, los estados como se dicen (`en_sobre` → «En sobre»), y las tablas con más de una fila traen **el total al pie**.
- El `socio_id` no se repite en cada fila: ya está arriba, en la ficha.
- Un registro de **muchos campos** (un cierre de mes, un documento) no se mete en una tabla que no cabe: va campo por campo, uno debajo del otro. Las tablas de cuatro o más columnas avisan en el teléfono que se corren de lado.
- Si del socio **no quedó ficha** (los huérfanos recuperados), lo dice en vez de mostrar un hueco, y sus movimientos salen igual. Si al armar el respaldo alguna tabla no se pudo leer, se nombra con su error.

El JSON sigue estando: quedó abajo, chico, como **«Ver los datos técnicos (JSON)»**, y desde ahí se vuelve al detalle legible. La descarga del respaldo completo no cambió.

**Archivos:** `js/eliminados.js`, `index.html`, `sw.js`.

#### 2026-10-07 — «Socios Eliminados» no se encontraba (SW v166)

El botón estaba, pero mal puesto: era uno gris chico entre cinco botones de colores de la barra de filtros del buscador, dentro de Gestión de Socios. Es una **sección**, no un filtro, y ahí no la encontraba nadie.

Ahora **🗄️ Socios Eliminados** está en la **barra de secciones de arriba**, al lado de 🔍 Auditoría — que es donde uno busca un registro de lo que pasó. El botón de Gestión de Socios se mantiene, pero ahora destacado en vez de gris.

**Archivos:** `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-07 — Respaldo de socios eliminados (SW v165)

**No existía.** Al eliminar un socio pasaba una de dos cosas, y ninguna dejaba dónde mirar:

- **sin movimientos** → se borraba **de verdad** y solo quedaba una línea en la auditoría;
- **con movimientos** → se desactivaba y su historial seguía en las tablas, pero **no había pantalla que lo mostrara**.

**Ahora, antes de tocar nada**, se guarda una foto completa: la ficha de gestión (nombre, RUT, correo, área, contrato, puntos, fechas, y lo calculado como años y fecha de inicio de puntos) y **todos sus movimientos** — anticipos, ausencias y extras, retiros, historial de anticipos, cierres de mes, saldos, días Part-Time, documentos, turnos y vacaciones.

**La sección:** botón **🗄️ Socios eliminados** en Gestión de Socios. Cada respaldo muestra su ficha, cuándo se eliminó y quién lo hizo; **👁 Ver todo** abre el detalle con el desglose de cuántos registros tenía de cada cosa, y **⬇ Descargar** baja el respaldo entero como archivo.

**Lo que más importa de este cambio:** si el respaldo **no se puede guardar**, un socio sin movimientos **ya no se borra**. No se elimina lo que después no se va a poder recuperar. Uno con movimientos sí se da de baja —su historial no se pierde de todos modos— pero la app avisa que no quedó respaldado.

**Para lo que ya estaba borrado**, el botón **🔎 Buscar los que faltan** arma el respaldo de dos grupos: los socios **dados de baja** desde antes, y los **huérfanos** — movimientos cuyo `socio_id` ya no está en la tabla de socios. De estos últimos no queda ficha, pero sí sus anticipos y ausencias, y eso se guarda. Correrlo dos veces no duplica nada.

**Si un respaldo no pudo leer alguna tabla**, lo dice en el detalle en vez de callarlo: es preferible un respaldo con huecos declarados a uno que esconde lo que no pudo leer.

**Falta aplicar la migración:** **`migracion-socios-eliminados.sql`**, en la raíz. Supabase → SQL Editor → pegar → Run. Trae sus políticas de acceso, para no repetir el tropiezo de los pedidos de vacaciones. Si falta, la sección lo avisa y los borrados irreversibles quedan bloqueados.

**Verificación:** 29 comprobaciones — que el respaldo se tome **antes** de borrar y guarde ficha y movimientos; los dos modos de borrado; que sin la tabla **se niegue a borrar** lo irrecuperable pero sí dé de baja lo que conserva historial; el aviso de la sección; la lista, el detalle y la descarga con su nombre de archivo; y la recuperación de dados de baja y huérfanos, sin duplicar al repetirla.

**Archivos:** `migracion-socios-eliminados.sql` (nuevo), `js/eliminados.js` (nuevo), `js/supabase-config.js`, `js/socios.js`, `js/help.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-07 — Los chips nuevos se salían de la pantalla en el teléfono (SW v164)

Los chips que agregué ayer a la ficha del socio llevaban `white-space:nowrap`. Con la frase completa, **«⏳ Empieza a percibir el 15 de noviembre de 2026 · faltan 40 días» medía 467 px** — más que el ancho de cualquier teléfono.

Eso estiraba la ficha entera a 532 px: el **número de puntos quedaba fuera de la pantalla**, el contenido se veía corrido hacia la izquierda y la página se podía arrastrar de lado. Es un error mío de la versión anterior.

**Arreglado:** los chips se parten en dos líneas en vez de estirar la ficha, el bloque del nombre puede encogerse (`min-width:0`), y un nombre muy largo corta en vez de empujar.

**Medido a 320, 360, 375, 390, 414, 430 y 1440 px:** la página mide exactamente lo que mide la pantalla y **cero elementos** quedan fuera, en todos los anchos.

**Archivos:** `js/anticipos.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-07 — Anticipos: la ficha del socio dice desde cuándo está y desde cuándo percibe (SW v163)

Un socio nuevo mostraba **«Alcance (teórico) $0»** al lado de un «Total punto actual» de $19.084, sin ninguna explicación. Parecía un error de la app y no lo era: **todavía no le corren los puntos**. Faltaba decirlo.

Debajo del área, el RUT y el correo, la ficha ahora trae tres datos en chips:

- **📅 Ingresó el 4 de marzo de 2022 · 4 años y 7 meses** — la fecha de ingreso y cuánto lleva.
- **⭐ Percibe desde el 15 de abril de 2022** — o, si todavía no, **⏳ Empieza a percibir el 15 de noviembre de 2026 · faltan 40 días** en ámbar, que es justo la explicación del alcance en $0.
- **⬆️ Sube a 12 pts el 15 de marzo de 2027** — el próximo aumento, con su fecha exacta. Si ya está en el tope, **🏆 Tope de su área: 20 pts** y no promete un aumento que no va a llegar.

Las fechas salen de la misma política que se aplicó en Gestión de Socios, así que la ficha y el cálculo del alcance no pueden contradecirse.

**Verificación:** 17 comprobaciones — el socio antiguo con sus tres chips; el caso exacto de la foto (alcance 0 **y** la ficha explicándolo); el que está en el tope; Bóveda con su tope propio de 10; el próximo aumento cayendo en el mes de ingreso; que sin fecha de ingreso no invente nada. Más contraste medido en los tres temas.

**Un color que se arregló midiendo:** el chip del próximo aumento usaba un morado (`#5b21b6`) que el tema oscuro no sabe dar vuelta — el fondo se oscurecía y el texto quedaba morado sobre morado, en **1,74:1**. Pasó a `#6b21a8`, que sí está en la familia que el tema mapea.

**Archivos:** `js/anticipos.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-07 — Anticipos: el socio solo percibe desde que le corren los puntos (SW v162)

La misma política que ya se aplicó en Gestión de Socios, ahora donde se reparte la plata.

**El problema:** el alcance sumaba **todos** los días del mapa de puntos, sin mirar dos cosas:

- **desde cuándo percibe ese socio** — quien entró el 23 de octubre recién percibe desde el 15 de diciembre, pero se le estaban contando los días anteriores;
- **el período** — el mapa guarda *todo lo cargado*, no solo el período en curso, así que días de meses anteriores entraban al alcance.

**Ahora los dos recortes se aplican siempre:** solo los días del período 15 → 14, y solo desde la fecha en que a ese socio le empiezan los puntos.

**Un solo cálculo para toda la app.** Había **ocho** lugares haciendo su propia suma —la ficha del socio, el modal, los informes, los resúmenes, el cierre— y cada uno con pequeñas diferencias. Ahora todos pasan por `alcanceDeSocio` / `sumaValorPuntoSocio` (`js/constants.js`). Si cada pantalla hiciera su propia suma, tarde o temprano dirían números distintos — que es exactamente lo que pasaba.

**El arqueo y el alcance comparten el período.** `aq_calcularPeriodoActual()` ahora delega en `periodoActivoISO()`: el «Total Puntos del Período» del arqueo y lo que percibe un socio antiguo tienen que ser el mismo número, y hay una comprobación que lo verifica.

**Lo que no cambió:** las ausencias siguen restando igual, y los días Part-Time siguen contando solo los asignados. Una ausencia en días que el socio todavía no percibía, lógicamente, no le quita nada.

**Verificación:** 21 comprobaciones — el socio de siempre suma los 7 días del período y no el del mes anterior; el que entró hace poco no percibe nada y su alcance es 0; el que empieza el 1 de octubre percibe solo de ahí en adelante; las ausencias antes y después de su fecha de inicio; Part-Time con y sin fecha previa; **que el informe de un socio dé el mismo alcance que la ficha**; que arqueo y alcance hablen del mismo período y den el mismo total; y que sin datos no se caiga.

**Archivos:** `js/constants.js`, `js/anticipos.js`, `js/arqueo.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-07 — Puntos: la política de entrega y renovación, aplicada de verdad (SW v161)

La regla que estaba en el código **no cumplía ninguno de los tres casos** de la política. Solo le cambiaba el día a 15 dejando el mismo mes de ingreso. Resultado:

| Ingreso | Política dice | La app daba |
|---|---|---|
| 4 de septiembre | **15 de octubre** | 15 de septiembre — un mes antes |
| 1 de octubre | **15 de noviembre** | 15 de octubre — un mes antes |
| 23 de octubre | **15 de diciembre** | 15 de octubre — **antes de haber entrado** |

**La política, como quedó implementada:**

- **Primera entrega** — el **primer día 15 que ocurre en o después** de cumplir el primer mes completo de contrato. Si al cumplir el mes todavía no pasa el 15, recibe ese mismo 15; si ya pasó, espera al siguiente.
- **Renovación anual** — el **15 del mes en que ingresó**, todos los años. El aniversario se ancla al mes de **ingreso**, aunque los primeros puntos hayan llegado uno o dos meses después.
- **El primer aniversario que cuenta** es el primero posterior a la primera entrega: en el caso C, el 15 de octubre de ese año queda *antes* de recibir nada, así que el primer aumento es el 15 de octubre del año siguiente.

**Detalles que estaban esperando para fallar:** quien entra un **31 de enero** cumple el mes el 28 de febrero —no el 3 de marzo, que es lo que daría JavaScript sin acotar— y recibe el 15 de marzo. Y diciembre cruza el año correctamente.

**`FechaInicioPuntos` sigue mandando** cuando está cargada: es la salida manual para los casos que no siguen la regla.

**El panel 🏆 de escalamientos usa la misma regla**, y ahora dice que el aumento cae el **día 15**, no el día de ingreso.

**También se alineó propi.solicitada:** el socio contaba sus años por el día exacto de ingreso, así que en el mes del aniversario podía ver un número distinto al de la comisión durante dos semanas.

**Verificación:** 30 comprobaciones — los tres ejemplos de la política, uno por uno, con su fecha de primera entrega y su mes de renovación; los bordes (entrar un 15, un 16, un 31 de enero, en diciembre); el conteo de aumentos día por día alrededor de cada aniversario; que un socio recién ingresado no tenga puntos; que el override manual siga mandando; y que el panel de escalamientos coincida.

**Archivos:** `js/constants.js`, `js/api.js`, `js/socios.js`, `js/help.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-07 — Arqueo: «Total Puntos del Período» decía cualquier cosa (SW v160)

El número estaba mal por **tres razones a la vez**:

1. **Sumaba toda la historia.** El rótulo dice «del período» y traía los puntos de **todos los meses cargados desde siempre**.
2. **Usaba el divisor equivocado.** Tomaba el del **primer registro** del día y, si ese no traía, usaba **1**. Dividir por 1 en vez de por ~20 infla el día veinte veces. Y peor: los días **sin divisor** —que todavía no tienen punto noche— entraban igual, con su monto completo contado como puntos.
3. **Se calculaba una sola vez**, al abrir el arqueo. Entraba una recaudación nueva y el número se quedaba pegado.

**Ahora sale de `globalMapaPuntosDia`**, que es exactamente el mismo mapa que usan los anticipos y el alcance de cada socio: monto del día ÷ divisor del día (el mayor si hay varios), y `null` cuando el día no tiene divisor, en cuyo caso **no suma**. Si el arqueo y Anticipos dieran números distintos, uno de los dos estaría mintiendo — hay una comprobación que verifica que coinciden.

**Se recalcula solo** cada vez que se recargan las recaudaciones: entra una nueva, o se corrige un divisor, y el número se mueve sin tocar nada.

**Debajo del total ahora dice de dónde sale:** *«3 días con divisor · 15/09 al 14/10»*, y si falta alguno, *«1 sin divisor, no suman»* en ámbar. Un total que baja porque un día quedó sin divisor no debería parecer un error.

También se aclaró el otro rótulo: el recuadro verde de Datos Esperados decía solo «TOTAL Puntos» entre datos del **último día**, y se leía como el total de esa noche. Ahora dice **«TOTAL Puntos del período»**.

**Verificación:** 22 comprobaciones — el mapa por día; que un día sin divisor quede en `null` y no en su monto; que sume solo el período y deje fuera los meses anteriores; que **el período lo manda la última recaudación cargada, no el calendario** (regla de la app, ahora fijada por una prueba); que la pantalla muestre el número y la nota; que se mueva solo al entrar una recaudación y al corregir un divisor; que **coincida con el cálculo de los socios**; que no le pida nada a la nube; y que sin datos dé 0.

**Nota aparte:** `test_arqueo.js` falla en «Cuadra: contado + anticipos = esperado» — comprobé que **ya fallaba antes de este cambio** (es la prueba la que no entrega el esperado, no la app).

**Archivos:** `js/arqueo.js`, `js/recaudacion.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-06 — Horarios: guía completa, con «?» repartidos por la app (SW horarios v36)

**12 temas escritos para alguien que nunca usó una app así.** Nada de «excepción de ciclo» ni «sub-vista»: se dice qué se ve, qué se toca y qué pasa.

**Dónde está el «?»:**

- **Antes de entrar** — en la primera pantalla, un botón **«❓ ¿Cómo funciona esto? — Guía»**. Quien nunca lo usó necesita leer *antes* de entrar, no después.
- **En la pantalla del PIN** — lleva derecho a «Cómo entrar».
- **En la cabecera**, al lado de la campanita: el socio y el supervisor tienen cada uno su **❓**.
- **Repartidos por las secciones** — ocho signos más en el supervisor (Ver calendario, cargar la planilla, Turnos, Grupos, Asignar, Vacaciones, Cumpleaños, Accesos) y uno junto a los botones del socio.

**Cada «?» abre derecho el tema de esa pantalla, no la portada:** quien está perdido en una pantalla no quiere leer un índice. Adentro hay un «‹ Temas» para ver el resto.

**Cada uno ve lo suyo:** el socio no ve los temas del supervisor y al revés. Los comunes —cómo entrar, la huella, cambiar el PIN— están en los dos. Antes de entrar solo salen los comunes.

**Los temas:** cómo entrar (qué es el PIN, qué hacer si se olvida, la ⭐) · entrar con la huella · tus turnos · los avisos de tu turno · pedir vacaciones · cambiar tu PIN · el calendario del supervisor · cargar la planilla del mes · turnos y grupos · dar vacaciones · cumpleaños · accesos.

**Verificación:** 26 comprobaciones — que se llegue desde la primera pantalla, desde el PIN, desde las dos cabeceras y desde cada sección; que cada «?» apunte a un tema **que existe** y que su título sea una pregunta, no un tecnicismo; que socio y supervisor vean solo lo suyo; que ningún tema quede vacío, **que ninguno tenga palabras de programador** y que ninguno sea un ladrillo. Contraste medido en los tres temas: 17/17 sobre 4.5:1.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-06 — Horarios: vista de mosaico en Turnos, Grupos y Asignar (SW horarios v35)

Las tres listas eran **una tarjeta por fila**. En el computador eso es una columna flaca con mucho aire al lado y mucho rodar para ver seis turnos o treinta socios.

**Opción nueva: 🔲 Mosaico.** Hay un interruptor en cada uno de los tres paneles. En mosaico, la misma información va en tarjetas compactas y en rejilla: **cuatro columnas** en el computador, tres en pantallas medianas, dos en tablet y una en el teléfono.

**Es una opción, no un reemplazo:** la lista de siempre sigue ahí a un toque, y la elección **queda guardada** — al volver a entrar, la app aparece como se dejó.

**La información no se recorta, se reacomoda:**

- **Turnos** — color, nombre, horario, y editar/borrar abajo.
- **Grupos** — nombre, cuántos socios y desde cuándo, los chips de libres y trabajo, los nombres de los socios (hasta tres líneas) y sus tres botones.
- **Asignar** — nombre, contrato y área, el selector de grupo completo **con el grupo que ya tenía marcado**, y el botón de reiniciar el PIN.

Las tarjetas de una misma fila quedan **del mismo alto**, con los botones abajo del todo, aunque el contenido varíe.

**Verificación:** 26 comprobaciones midiendo la posición real en pantalla — que arranque en lista; que al encender haya exactamente 4 tarjetas por fila en los tres paneles y todas del mismo alto; que el selector de grupo conserve sus opciones y la elegida; que se pueda volver a la lista; que la elección sobreviva a recargar la app; que sin datos no rompa; y que en el teléfono quede en una columna sin salirse de la pantalla.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-06 — Horarios: los dos botones de importar, lado a lado (SW horarios v34)

Iban uno debajo del otro, de ancho completo, ocupando dos filas en la tarjeta de «Ver calendario de un socio». Ahora comparten fila, del mismo ancho y del mismo alto.

De paso quedaron más claros: **«📸 Importar planilla de un socio»** y **«📥 Importar planilla de TODOS»**. El texto se parte en dos líneas dentro de cada botón en vez de acortarse — *de un socio* y *de todos* es justo lo que hay que distinguir, y es lo que antes quedaba escondido al final de una etiqueta larga.

**Verificación:** medidos a 1440, 430, 414, 393, 375, 360 y 320 px — los dos en la misma fila, mismo ancho, mismo alto, sin recortes y sin salirse de la pantalla.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-06 — Horarios: tres columnas en el computador (SW horarios v33)

La app se escribió para el teléfono: una columna, todo apilado. En una pantalla ancha eso dejaba dos tercios vacíos y obligaba a rodar para ver lo que cabía de una.

**Desde 1024 px, cuatro paneles se reparten en tres columnas:**

- **🗓️ Calendario** — el **calendario a la izquierda** (la columna más ancha), **«Quién tiene turnos»** al medio y **«Quién trabaja hoy»** a la derecha, desplegado en vez de botón.
- **🏖️ Vacaciones** — el formulario de agendar, lo ya agendado de ese socio, y «quién sale y cuándo». Con las tres a la vista, los botones de sub-vista **sobran y se esconden**.
- **🎂 Cumpleaños** — quién cumple este mes, la lista con las fechas, y los que todavía no tienen fecha.
- **🔐 Accesos** — la clave de supervisor, los últimos ingresos, y quién ya creó su PIN.

**El teléfono no cambió en nada.** El HTML conserva su orden y las columnas se colocan por CSS, así que en pantalla angosta todo sigue apilado exactamente como estaba: «Quién trabaja hoy» vuelve a ser un botón con modal, y Vacaciones vuelve a mostrar una sub-vista a la vez con sus botones.

**Un detalle que costó:** en Vacaciones y en Accesos había que fijar la **fila** además de la columna. En el HTML «quién sale y cuándo» viene **antes** que el formulario —porque en el teléfono ese es el orden correcto— y sin decirle la fila, el navegador las repartía en dos filas distintas en vez de ponerlas lado a lado.

**Verificación:** 24 comprobaciones midiendo **la posición real en pantalla**, no el CSS — a 1440 px: que cada panel sea una grilla, que las columnas queden en el orden pedido, a la misma altura, y que el calendario sea la más ancha; a 430 px: que siga apilado, en el orden de siempre, con el modal y las sub-vistas funcionando como antes. Las quince suites de Horarios, en verde.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: imprimir el mes de un socio (SW horarios v32)

Botón **🖨** en la barra del calendario del supervisor, junto al de **Mes/Lista**. Con un socio elegido, abre la hoja del mes que se está mirando, lista para imprimir.

**Sale con la forma de la hoja de papel que se usa hoy:** el **NOMBRE** arriba en mayúsculas, el **MES** debajo, y una fila por día — día de la semana · número · turno:

```
CARLOS PEREZ
SEPTIEMBRE 2026
  Martes     1    LIBRE            ← en negro
  Jueves     3    7,5 Hrs 20:30 a 04:30
  Martes     8    4,5 Hrs 18:30 a 23:30
  Sábado    19    LXF (7,5)        ← en gris
```

**El texto de cada día es exactamente el mismo que muestra la vista de lista en pantalla** — sale del mismo `_turnoPartes` + `_horasTurno`, así que papel y pantalla no se pueden contradecir. Hay una comprobación que lo verifica día por día.

**Tres detalles tomados de la hoja original:** el **LIBRE llano va en negro**; el **LXF**, las vacaciones y el cumpleaños van en **gris**, porque son libres pero no son lo mismo y en el papel se distinguen; y los **feriados** llevan el día de la semana en cursiva. Abajo, el resumen del mes y dos líneas de firma, **Socio** y **Supervisor**.

**Se imprime en blanco y negro aunque la app esté en tema oscuro:** una hoja con fondo azul marino gasta tinta y se lee peor. La ventana se abre con el diálogo de impresión listo, y con un botón por si el navegador lo bloquea.

**Verificación:** 24 comprobaciones — que el botón esté junto al de Mes/Lista; que sin socio elegido avise y no abra nada; el nombre, el mes y los 30 días; los turnos con su formato de horas; los LIBRE en negro y el LXF en gris; el resumen y las firmas; que el papel coincida día por día con la lista de la pantalla; que salga en blanco y negro sin arrastrar el tema; y que al cambiar de mes imprima el que se está mirando.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: entrar con huella o rostro, en vez del PIN (SW horarios v31)

**Optativo, y el PIN nunca se va.** En la pantalla de ingreso aparece **👆 Entrar con huella o rostro** solo si **ese teléfono** la tiene registrada para quien entra; el teclado del PIN sigue debajo, intacto.

**Se activa desde adentro, después de entrar con el PIN.** El socio tiene el botón **👆 Huella** en la fila de sus acciones; el supervisor, en **Accesos**, junto a «Cambiar» la clave. Cada uno tiene su propia credencial y se apaga cuando quiera.

**Qué se guarda:** solo el **identificador** de la credencial que crea el teléfono, en ese teléfono. La huella nunca sale del sensor ni la ve la app. Si el socio cambia de equipo, entra con su PIN y la activa de nuevo allá.

**Qué NO es, dicho claro:** no hay un servidor que verifique la firma — es un **candado local**. En Horarios eso no cambia el nivel de seguridad, porque **el PIN ya se compara en el propio navegador**. Lo que sí garantiza el diseño es que la huella **no reemplaza al PIN como secreto**: para activarla hay que entrar antes con el PIN correcto en ese dispositivo.

**La fila del socio pasó a cuatro botones** y a 390, 375 y 320 px se salía de la pantalla. En vez de dejarla romper, los dos textos más largos se acortaron: **🏖️ Vacaciones** y **🔑 PIN** (el nombre completo quedó en el *tooltip*). Medido a 430, 414, 393, 390, 375, 360 y 320 px: entra en todos.

**Verificación:** 24 comprobaciones con un **sensor biométrico virtual** del navegador, o sea con la huella probada de verdad — que sin activarla todo siga igual; que se registre y quede guardado solo el identificador; que con la huella entre sin teclear el PIN; que **si la huella no coincide NO entre** y se quede en el PIN; que el PIN siga funcionando con la huella activada; apagarla; que socio y supervisor tengan credenciales distintas y cada uno entre a lo suyo; y que sin sensor el botón ni se ofrezca.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: texto invisible en tema claro, avisos del turno y la foto del socio (SW horarios v30)

**1. En tema claro, la lista de sugerencias era texto invisible.** Al buscar un socio en Vacaciones, los nombres salían en **1,00:1** — azul marino sobre azul marino.

La causa es una trampa vieja conocida: las reglas del tema buscan el color **tal como está escrito** en el atributo (`[style*="background:#0f172a"]`), y en cuanto JavaScript toca **una sola** propiedad del elemento —`cont.style.display='block'`— el navegador reescribe el atributo entero y convierte `#0f172a` en `rgb(15, 23, 42)`. Desde ahí el selector deja de calzar y el recuadro se queda oscuro. Pasa en **toda lista que se muestre y se esconda por JS**, no solo en esa.

El arreglo: los mismos colores, duplicados en su forma `rgb()`, para los tres temas. Y de paso el gris chico (`text-slate-500`, los LU/MA/MI del calendario y las ayudas) subió un tono: estaba en 4,34:1.

**Barrido completo en tema claro**, panel por panel —Calendario, Turnos, Grupos, Asignar, Vacaciones con las sugerencias abiertas, Cumple y Accesos—: **nada por debajo de 4.5:1**.

**2. La campanita del socio.** En su cabecera hay ahora un **🔕 / 🔔** que él activa cuando quiere. Avisa:

- al empezar el día, **qué turno tiene** («Hoy entras a las 20:30 · Tu turno es de 20:30 a 04:30»), o que está **libre**, de **vacaciones** o que es su **🎂 cumpleaños**;
- **tres horas antes de entrar** («Entras en 3 horas · A las 20:30»).

Nunca avisa dos veces lo mismo: cada aviso lleva su llave del día, anotada en el teléfono.

**Hasta dónde llega, dicho claro:** esto **no es push de servidor**. No hay nada del lado del servidor que conozca los turnos —viven en Supabase— ni que despierte el teléfono a una hora. Lo que hay es: un temporizador propio mientras la app está abierta; el disparo de lo vencido al abrirla; y, donde el teléfono lo soporta (`periodicSync`: Android con la app instalada en la pantalla de inicio), el Service Worker revisa cada tanto el plan del día que la página le dejó guardado y avisa con la app cerrada. **En iPhone los avisos llegan cuando el socio abre la app.** Para que lleguen siempre con la app cerrada hace falta un servidor que mande push, y eso es trabajo aparte.

**3. La foto del socio** va arriba, junto a su nombre, en la cabecera de su app. Si no tiene, su inicial, igual que en la lista de socios.

**Verificación:** 25 comprobaciones de los avisos (la campanita y sus dos estados; el plan de cada tipo de día —turno, libre, LXF, vacaciones, cumpleaños, turno sin hora y día sin nada—; que el previo caiga exactamente tres horas antes; que al abrir la app salga lo vencido y quede anotado; que abrir de nuevo no repita; que apagada no moleste; que el plan quede guardado para el Service Worker sin lo ya avisado) más la foto con y sin imagen. El barrido de contraste y las doce suites de Horarios, en verde.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: «Mi PIN» sube a la fila de los botones (SW horarios v29)

Abajo del todo el botón quedaba perdido: después del calendario, de la leyenda y de un separador. Ahora va **🔑 Mi PIN** en la misma fila que **🏖️ Pedir vacaciones** y **📋 Lista**, sobre el calendario, donde está el resto de lo que el socio puede hacer.

Hace exactamente lo mismo que ayer; solo cambió de lugar, y se fue la línea de ayuda que lo acompañaba abajo.

**A 320 px la fila se partía en dos líneas** con tres botones. En vez de acortar los textos, la fila se aprieta sola bajo 360 px (letra 11 px, menos relleno, menos separación). Medido a 430, 414, 393, 390, 375, 360 y 320 px: una sola línea en todos, sin recortes ni solapes.

**Verificación:** las 25 comprobaciones de ayer siguen pasando, más dos nuevas — que el botón esté en la fila junto a los otros dos y que no quede ninguno suelto abajo. Las once suites de Horarios en verde.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: el socio puede cambiar su propio PIN (SW horarios v28)

El supervisor podía cambiar su clave desde adentro; el socio no. Si quería cambiarlo tenía que pedirle al supervisor que se lo **reiniciara** —borrándolo— y crear uno nuevo al entrar.

Ahora, abajo del todo en la app del socio, hay **🔑 Cambiar mi PIN**. Va al final, fuera del camino de lo que se viene a mirar todos los días, pero sin depender de nadie.

**El mismo camino que el del supervisor:** confirma con el PIN que usa hoy, escribe el nuevo y lo repite. **Se pide el actual aunque la sesión ya esté abierta**, a propósito: el teléfono puede quedar prestado o desbloqueado, y cambiarle la clave a otro con dos toques no debería ser posible.

**Detalles que importan:** solo se toca la columna `pin` — `pin_inicial` queda como está, porque es lo que el panel de Accesos mira para saber quién ya creó su clave. Si los dos nuevos no coinciden, o si pone el mismo que ya tenía, **no se escribe nada** y se dice por qué. Si la escritura falla, **no dice que lo cambió**. Y volver atrás devuelve a su app sin cerrarle la sesión.

Debajo del botón, una línea recuerda el camino para el olvido total: pedirle al supervisor que lo reinicie.

**Verificación:** 25 comprobaciones — que pida el actual y lo rechace si está mal; el cambio completo, guardando solo el `pin` del socio de la sesión y dejando `pin_inicial` intacto; que después el viejo ya no sirva y el nuevo sí; los dos nuevos distintos; el mismo que ya tenía; el error de guardado; que cancelar no cierre la sesión; y que con sesión de supervisor esta función no haga nada.

**Nota que ya estaba en el código y sigue valiendo:** los PIN de esta app se guardan en texto plano en `horarios_pins`. Sirven para separar roles en un teléfono compartido, no para proteger datos sensibles — la plata y los saldos viven en la app principal, no acá.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Pedidos de vacaciones: «row-level security policy» al anotar (SW horarios v27)

Al anotar que un socio pidió un mes saltaba en pantalla:

> `No se pudo anotar: new row violates row-level security policy for table "horarios_vacaciones_pedidos"`

**Qué pasaba.** La tabla quedó con **RLS activado y sin ninguna política**. Con RLS encendido y cero políticas, Postgres le niega todo a la llave pública que usa la app. Y lo hace de dos maneras distintas:

- los **INSERT/UPDATE fallan** con ese error;
- los **SELECT no fallan: devuelven cero filas**. Eso es lo peor, porque la sección se ve vacía y parece que no hay pedidos, en vez de avisar que algo está mal.

**El arreglo** está en **`migracion-pedidos-vacaciones-rls.sql`** (nuevo, en la raíz): enciende RLS explícitamente y crea las cuatro políticas (leer, insertar, actualizar, borrar) para la llave pública. Se puede volver a correr sin problema. La migración original también las trae ahora, para que una instalación nueva no repita el tropiezo.

**Queda dicho con todas sus letras:** esas políticas dejan la tabla **abierta** a cualquiera con la llave pública, igual que el resto de las `horarios_*` que la app ya usa. No es un candado — es dejarla como sus hermanas para que la app funcione. Cerrar de verdad el conjunto `horarios_*` es otra tarea, y antes hay que decidir cómo se identifica cada socio contra Supabase: hoy la app entra con PIN propio, no con usuarios de Supabase Auth.

**Del lado de la app, tres cosas:**

- El error ya no se muestra crudo. Si es de RLS, dice **«falta darle permiso a la tabla de pedidos»** y **nombra el archivo** que lo arregla.
- **Aceptar, rechazar y borrar un pedido no miraban el error**: decían *«Pedido aceptado»* aunque no hubieran guardado nada. Ahora avisan.
- El aviso de la sección pasó de *«Falta crear la tabla»* a **«No se puede leer la tabla de pedidos»**, con los dos caminos: crearla, o darle permisos si ya existe.

**Verificación:** 18 comprobaciones — el caso exacto de la pantalla; que no guarde nada y deje el modal abierto para reintentar; que aceptar y borrar dejen de cantar victoria; el mismo mensaje del lado del socio; el aviso con los dos archivos; y que con los permisos puestos todo funcione normal.

**Archivos:** `migracion-pedidos-vacaciones-rls.sql` (nuevo), `migracion-pedidos-vacaciones.sql`, `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: «Quién trabaja hoy» pasa a ser un botón con modal (SW horarios v26)

Desplegada dentro del panel, la lista ocupaba media pantalla y empujaba **«Ver calendario de un socio»** fuera de la vista. Lo normal es mirar el día y cerrar, no tenerlo abierto todo el rato.

Ahora en Calendario hay **un botón**, **🕐 Quién trabaja hoy**, y la vista se abre **en un modal**. Adentro está exactamente lo mismo: abre en hoy, el selector de fecha con sus flechas y el botón **Hoy**, el agrupado por horario, los que no trabajan plegados al final y el sin-turno. Se cierra tocando fuera.

**Contraste, de paso:** la hoja del modal era en tema claro un gris `#e2e8f0`, **más oscuro que las tarjetas**, y encima de él varios textos caían por debajo de 4,5:1 (el «a» entre las horas y la nota de «sin hora de entrada cargada», en 3,86:1). Va blanca como las tarjetas — y eso alcanza a **todos los modales de Horarios**, no solo a este.

**Verificación:** las mismas 32 comprobaciones de ayer, más que en el panel quede el botón y no la lista desplegada, y que al tocarlo se abra el modal. Contraste medido en los tres temas: 25/25 sobre 4.5:1 en cada uno. Las ocho suites de Horarios siguen en verde.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-05 — Horarios: quién trabaja hoy, con su horario (SW horarios v25)

La pregunta de todos los días —**«¿quién entra hoy y a qué hora?»**— no tenía dónde responderse: había que abrir el calendario socio por socio y armar la lista a mano.

**Apartado nuevo, arriba del todo en Calendario:** 🕐 **Quién trabaja el día**. Abre en **hoy**, y con el selector de fecha (o las flechas ‹ ›, o el botón **Hoy**) se ve **cualquier otro día**.

**Agrupado por horario, no por nombre**, que es como se mira una dotación:

```
20:30 a 04:30                    6
   Ana Rojas
   Carlos Perez
   …
16:00 a 00:00                    4
   …
```

Dentro de cada turno los nombres van alfabéticos, con su foto. Arriba, el resumen: **cuántos trabajan, cuántos están libres y cuántos quedaron sin turno**; y debajo, qué día es —*Lunes 5 de octubre*— marcando si es **hoy** y si es **feriado**.

**Los que no trabajan van al final, plegados**, y separados por motivo: un **Libre** de ciclo no es lo mismo que un **LXF**, unas **🏖️ Vacaciones** o un **🎂 Cumpleaños**.

**Dos casos que antes se escondían:**

- **Turno sin hora cargada** (el genérico «Trabaja»): sale aparte, al final de los que trabajan, diciendo *«sin hora de entrada cargada»* en vez de aparentar un horario que no existe.
- **Sin turno asignado**: el socio que no está en ningún grupo y ese día no tiene nada cargado. Antes simplemente no figuraba en ninguna parte.

**Una sola consulta por día** para los 33 socios, no una por cabeza. El turno de cada uno sale del mismo motor que el calendario (`turnoDeSocioEnFecha`), así que la excepción del día manda sobre el ciclo del grupo — exactamente como en el resto de la app.

**Contraste, de paso:** el celeste de los horarios (`#38bdf8`) y los verdes/ámbar de los resúmenes estaban pensados solo para fondo oscuro y en tema claro quedaban entre **1,7:1 y 2,3:1**. Son familias que la app usa en varias pantallas, no solo acá, así que el arreglo alcanza a todas.

**Verificación:** 32 comprobaciones — que abra en hoy y lo diga; el agrupado por horario con su cuenta; que la excepción del día le gane al ciclo; los libres plegados y separados por motivo; el sin-turno y el sin-hora; cambiar de fecha con el selector, las flechas y el botón Hoy; que sea **una sola consulta**; y el día en que no trabaja nadie. Más contraste medido en los tres temas: 25/25 sobre 4.5:1 en cada uno.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-04 — Bóveda parte en 2 puntos: la regla estaba escrita pero no siempre se aplicaba (SW v159)

La regla es la de siempre: **todos parten en 4 puntos** y suman **+2 por año cumplido** hasta el tope de su área. **Bóveda es la única excepción: parte en 2, con tope 10.**

Estaba escrita en el código, pero **no siempre se aplicaba**, por dos motivos distintos:

**1. El área se comparaba con tildes.** `areaNorm === 'boveda'` nunca calza con un área guardada como **«Bóveda»**: `'bóveda' !== 'boveda'`. A esos socios se les aplicaba el **base 4** en vez del 2. El mismo problema afectaba a **Máquinas** y **Técnicos**, que caían al tope por defecto (10) en vez de su **12**. Ahora la comparación va sin tildes y sin espacios.

**2. La fórmula estaba repetida.** Base y tope vivían en cuatro lugares entre las dos apps, y en propi.solicitada **dos de ellos no tenían la regla de Bóveda**: al socio de bóveda su propia app le mostraba el base 4. Ahora salen de un solo sitio por app (`reglaPuntosArea` en `js/constants.js`, `_reglaPuntosArea` en propi).

**Y lo que la corrección de código no arregla sola:** el número guardado en la base **le gana a la fórmula**. Un socio cargado en su momento con el base equivocado se queda con ese valor y nadie se entera, porque las listas de escalamiento **solo miran hacia arriba**.

Por eso, en el panel 🏆 hay una sección nueva: **«🔎 Con más puntos de los que da la fórmula»**. Lista a quien tenga más de lo que le corresponde, dice **cuántos le sobran** y por qué (*«Bóveda parte en 2 y topa en 10»*), y ofrece **dejarlo en lo que corresponde**. Va primero en el panel: un socio cobrando de más es más urgente que uno que sube el mes que viene. **Revisa antes de corregir** — puede ser un ajuste hecho a propósito.

De paso, el botón dejó de mentir: al bajar a alguien ya no pregunta *«¿Subir puntos a 8?»*, sino *«Ana tiene 10 pts y por fórmula le corresponden 8. ¿Dejarlo en 8 pts?»*.

**Verificación:** 32 comprobaciones de la regla (base y tope por área, escrita con tilde, sin tilde, en mayúsculas y con espacios de sobra; la serie año por año de cada área; y que Bóveda sea **la única** que parte en 2, en las dos apps) más 14 del aviso nuevo (a quién marca, a quién no, que el que tiene de **menos** no se cuele ahí, y que el botón diga la verdad en los dos sentidos).

**Archivos:** `js/constants.js`, `js/api.js`, `js/socios.js`, `js/help.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-04 — Los tramos de ausencia se pliegan en el historial (SW v158)

Una licencia de 19 días llenaba **19 filas** del historial y tapaba todo lo demás del período: los anticipos quedaban enterrados.

**Ahora cada tramo seguido del mismo motivo es UNA fila plegada:** `16/09 al 20/09 · AUSENCIA · 5d · Licencia Médica (5 días) · −$100.000`. Al tocarla se abre y muestra **día por día** con su monto, y abajo el total que deja de percibir. Se cierra tocándola otra vez.

**Seguido y del mismo motivo, las dos cosas.** Dos licencias separadas por una semana son dos tramos; una licencia pegada a un permiso también. Si se juntaran, la fila diría un rango que el socio no estuvo ausente entero. Un día suelto sigue siendo una fila normal, como siempre.

**Para borrar el tramo completo**, mantén presionada la fila: ofrece eliminar los 5 (o los que sean) de una vez, como ya hacía el Término de Contrato. La nota dentro del desplegable lo recuerda.

**La tarjeta «Ausencias» de arriba también se agrupó:** antes ponía un chip por día (`día 16`, `día 17`, `día 18`…) y con una licencia larga era una pared. Ahora cada tramo es un chip: `16 al 20 sep (5 días)`.

**El Término de Contrato conserva su etiqueta roja** 🔴 T.CONTRATO y su comportamiento; es el mismo mecanismo, generalizado.

**Contraste, de paso:** la etiqueta `.tag-absent` estaba en **1,56:1** en tema claro (rojo claro sobre su propio fondo rosado) — no se leía. Pasó a un rojo oscuro en claro y vuelve al rojo claro en oscuro, donde sí contrasta.

**Verificación:** 25 comprobaciones — que 10 ausencias + 1 anticipo quepan en 5 filas; que el permiso pegado a la licencia NO se mezcle; que la segunda licencia, separada por un hueco, vaya aparte; que el día suelto y el anticipo no se toquen; que los montos del tramo sumen los de sus días; abrir, cerrar y la flecha; que mantener presionado ofrezca borrar los 5 con sus uuid; y que el Término de Contrato siga igual. Más contraste medido en los tres temas: 14/14 en oscuro y negro, 12/14 en claro — los dos que faltan son los estilos de siempre que ya había reportado (`#7f8c8d` del detalle y `.amount-minus`).

**Archivos:** `js/anticipos.js`, `js/help.js`, `styles.css`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-04 — Ausencias de varios días seguidos (SW v157)

Una licencia del **15 de septiembre al 3 de octubre** se marcaba día por día: 19 veces el mismo formulario. El rango ya existía, pero **solo para Término de Contrato**; ahora sirve para cualquier motivo.

**Cómo se usa:** en *Anticipos y Ausencias → Reportar Ausencia*, debajo de la fecha hay una casilla **«📆 Son varios días seguidos»**. Al marcarla aparece el campo **Hasta**, y se registra **una ausencia por cada día del rango** — esos días el socio no percibe ingresos, que es como la app ya hacía el descuento: los días con ausencia quedan fuera del alcance.

**Antes de guardar, el recuadro dice todo lo que hay que saber:**

- cuántos días son y entre qué fechas;
- **cuánto deja de percibir** en este período (suma de los valores de esos días × sus puntos);
- cuántos días **caen en otro período** — se guardan igual y descuentan cuando llegue ese período, no se pierden ni se esconden;
- cuántos **ya estaban marcados** — esos no se repiten, para no ensuciar el historial ni el borrado.

Y al confirmar vuelve a mostrarlo en el diálogo, con el nombre del socio y el motivo.

**Part-Time:** solo le bajan el alcance los días que tiene asignados en su calendario. El resumen lo aclara («solo cuentan sus días asignados») y los demás días se marcan igual, sin restarle nada.

**Término de Contrato sigue igual:** enciende el rango solo, lo lleva hasta el cierre del período y el panel se pone rojo con su rótulo de «Congelamiento de Ingresos». Es el mismo panel, que cambia de cara según el motivo.

**Redes:** un rango al revés avisa y no guarda; uno de más de 200 días se frena antes de escribir nada. El rango de varios días queda registrado en la auditoría con sus fechas y su cuenta.

**Verificación:** 44 comprobaciones — el caso exacto del 15/09 al 03/10 con sus 19 días y sus $380.000; que mande una ausencia por día, sin saltarse ninguna fecha y con el motivo en el detalle; que un solo día siga funcionando como antes, sin preguntar; que Término de Contrato conserve su comportamiento y su color; el reparto entre períodos; los días ya marcados que no se repiten; el Part-Time contando solo sus días; y los dos rangos imposibles. Más contraste medido en los tres temas: los 4 textos del panel sobre 4.5:1.

**Nota aparte:** midiendo quedaron a la vista dos contrastes flojos **que ya existían** y no toqué, porque son estilos de toda la app: la etiqueta «Fecha Ausencia» (3,30:1) y el botón rojo «Marcar Ausencia» (3,82:1).

**Archivos:** `js/anticipos.js`, `js/help.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-04 — Documentación: quién tiene papeles cargados y a quién le falta (SW v156)

La pestaña **Documentación → Por socio** mostraba 33 nombres iguales. Para saber si alguien tenía su contrato había que entrar socio por socio: 33 toques para una pregunta que se responde de un vistazo.

**Ahora, arriba de la lista:** «📄 *X* de *Y* socios con documentación», cuántos la subieron ellos mismos desde su app y a cuántos no les llegó nada. Debajo, tres filtros — **Todos · Con · Sin** — con su cuenta cada uno. El filtro **«Sin»** responde directo la pregunta de a quién hay que ir a pedirle los papeles.

**Y en cada socio de la lista**, una marca al lado del nombre: verde **📄 3** con el detalle de **cuántos subió el socio** y **cuántos le enviaste tú**, más la fecha del último; o un **«Sin documentos»** gris si no hay nada.

**La distinción importa:** un socio puede figurar «con documentos» solo porque administración le mandó algo, sin haber subido nada suyo. Por eso el resumen cuenta aparte los que la subieron ellos, y la marca separa «del socio» de «enviados».

**Una sola consulta para los 33**, pidiendo tres columnas (`socio_id, subido_por, created_at`) en vez de los documentos enteros: con 500 archivos, traerlos completos sería mover megas para contar filas. Se refresca sola al enviar o eliminar un documento.

**Si la consulta falla**, lo dice en vez de mentir con ceros, y la lista de socios sigue ahí para entrar igual.

**De paso, tres grises ilegibles** que ya estaban ahí: el área del socio (`· Mesas`) estaba en 2,56:1 sobre blanco. Los tres pasaron a tonos que el tema oscuro ya sabe dar vuelta.

**Ayuda:** sección nueva **«¿Cómo sé QUIÉN tiene documentación cargada y a quién le falta?»** y actualizada la de «¿Cómo veo el contrato…?».

**Verificación:** 23 comprobaciones — el resumen con sus tres números; que sea una sola consulta y solo con las columnas necesarias; la marca de cada socio distinguiendo subidos de enviados y la fecha del último; los tres filtros; filtro y búsqueda combinados; que el resumen se esconda al entrar a un socio y vuelva al salir; y que un error de consulta no rompa la pantalla. Más contraste medido en los tres temas: los 13 textos de la sección sobre 4.5:1.

**Archivos:** `js/documentacion.js`, `js/help.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-10-03 — Horarios: «Pedir vacaciones» junto al cambio de vista (SW horarios v24)

En la app del socio, el botón **🏖️ Pedir vacaciones** iba solo y de ancho completo arriba de todo, y empujaba el calendario —que es a lo que se entra— fuera de la pantalla.

Ahora comparte fila con el botón que cambia entre **🗓 Mes** y **📋 Lista**, justo encima del calendario: vacaciones a la izquierda, la vista a la derecha. Es el mismo botón y hace lo mismo; solo cambió dónde está.

**Verificación:** los dos botones quedan en la misma fila, sin cortarse, sin solaparse y sin apilarse, medido a 430, 390, 375, 360 y 320 px. Las cuatro suites de Horarios que tocan esta pantalla siguen en verde.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-03 — Horarios: cumpleaños y su día libre (SW horarios v23)

**Pestaña nueva, 🎂 Cumple**, en el supervisor. Se carga la fecha de nacimiento de cada socio y **al guardarla la app le marca sola el día libre en el calendario**. No hay que acordarse de ir después a ponerlo a mano.

**Se marca el PRÓXIMO cumpleaños, no el de este año a secas.** Si el socio cumplió en marzo y estamos en octubre, marcar marzo reescribiría un turno que ya se trabajó de verdad: se marca el de marzo que viene.

**Si ese día ya lo tenía libre** —por ciclo, por LXF o porque está de vacaciones— **el libre no se pierde: se corre al siguiente día que le tocaba trabajar**, y la app pregunta antes de hacerlo. Un libre encima de un libre no es un día libre, es un día perdido.

**Qué muestra la sección:**

- **Quién cumple este mes**, arriba del todo, con la edad que cumple.
- **La lista completa ordenada por cercanía** — el que cumple primero, arriba — con la fecha editable, cuántos días faltan y si el libre ya está marcado (y si se corrió, lo dice).
- **A quién le falta cargarle la fecha**, en su propio bloque al final.
- **«Marcar los libres que falten»**, para ponerlos todos de una pasada: ahí no pregunta uno por uno —con 33 socios serían 33 preguntas— y al final informa cuántos tuvo que correr.

**En el calendario** el libre de cumpleaños sale con su **🎂** y su color propio, así no se confunde con un LIBRE de ciclo ni con un LXF. El socio lo ve en su app sin hacer nada.

**Detalles que estaban esperando para fallar:** el **29 de febrero** se celebra el **28** en los años que no son bisiestos; una fecha de nacimiento **del futuro** se rechaza (siempre es un error de tipeo); al **cambiar** la fecha se saca el libre viejo antes de poner el nuevo, y al **quitarla** se saca el libre también.

**Dónde vive el dato:** en `socios.fecha_nacimiento`, no en una tabla aparte, porque es un dato de la persona y no del horario — mañana cualquiera de las otras apps puede usarlo.

**Falta aplicar la migración:** está en **`migracion-cumpleanos.sql`**, en la raíz del repositorio. Supabase → SQL Editor → pegar → Run. Agrega la columna y crea el turno «Cumpleaños». **Si todavía no se aplica, nada se rompe:** la sección avisa qué falta y el resto de Horarios funciona igual.

**La barra de abajo** pasó de seis pestañas a siete, así que la letra baja por tramos (10px bajo 430, 9px bajo 375, 8px bajo 340) para que ninguna etiqueta quede cortada ni se parta en dos líneas. Medido en 430, 390, 375, 360 y 320 px.

**Verificación:** 40 comprobaciones — que sin la columna avise y no rompa; que sin el turno se puedan guardar fechas pero no ofrezca marcar lo que no puede; que guardar marque el libre el día exacto; que si ese día ya estaba libre pregunte y lo corra sin pisar lo que había; que cambiar la fecha mueva el libre y quitarla lo borre; que una fecha futura se rechace; que «marcar los que falten» no toque a quien no tiene fecha y cuente los corridos; los cuatro casos del 29 de febrero; y que el 🎂 no se confunda con un LIBRE. Más contraste medido en los tres temas (claro, oscuro y negro): los 16 textos de la sección sobre 4.5:1.

**Archivos:** `index2.html`, `migracion-cumpleanos.sql` (nuevo), `sw2.js`, `js/version-horarios.js`.

#### 2026-10-03 — Horarios: cargar la planilla de TODOS los socios de una vez (SW horarios v22)

Antes la planilla del mes se importaba **socio por socio**: con treinta socios eran treinta pasadas por el mismo formulario. Ahora se pega **la planilla completa** y entra de una sola vez.

**El formato es el mismo** de la importación de uno, con una diferencia: **el nombre del socio en una línea sola** antes de sus días.

```
Carlos Perez
Jueves   1   7,5 Hrs 20:30 a 04:30
Viernes  2   LIBRE
Sábado   3   LXF (7,5)

Laura Trocel
Jueves   1   LIBRE
Viernes  2   7,5 Hrs 20:30 a 04:30
```

Cualquier línea que no se pueda leer como día empieza un bloque nuevo, así que las líneas en blanco no molestan y no hay que marcar nada. El nombre puede ir completo o **solo el de pila**, mientras no haya dos socios que empiecen igual; si queda ambiguo, no se arriesga y lo deja sin reconocer.

**No guarda a ciegas.** Igual que la importación de uno, primero muestra una tarjeta por socio, con un borde de color: **verde** todo entendido, **ámbar** quedaron días dudosos, **rojo** ese nombre no corresponde a ningún socio — y ese bloque no se guarda. Arriba, el total: período, cuántos socios y cuántos días quedaron listos.

**Los días dudosos se arreglan ahí mismo**, con una lista de turnos al lado de la celda que no se entendió. Solo aparecen los días que fallaron: con treinta socios, pintar los novecientos días sería una pared de casillas inútil.

Al confirmar muestra el detalle **socio por socio** con cuántos días lleva cada uno, y escribe en tandas de 200 con `onConflict: socio_id,fecha` — los días que ya tenían turno se reemplazan, no se duplican.

**Dónde está:** supervisor → **Calendario** → «📥 Importar la planilla de TODOS de una vez». La importación de un socio sigue donde estaba, sin cambios.

**Verificación:** 29 comprobaciones — que reconozca los bloques y encuentre a cada socio (por nombre y apellido, y por nombre de pila solo); que un nombre que no existe quede marcado y **no escriba nada**; que cada día caiga en el socio y la fecha que le toca con su turno; que solo el día ilegible traiga casilla y que al elegir el turno a mano ese día entre; que pegar nada avise en vez de romper; y que la importación de un socio siga funcionando igual.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-02 — Horarios: pedir vacaciones con anticipación (SW horarios v21)

**Un pedido no marca el calendario.** Es la intención: en enero el socio dice «quiero salir en noviembre», el supervisor lo ve con meses de anticipación y cuando llega el momento marca las fechas con el motor de siempre.

**Del lado del socio** — botón **🏖️ Pedir vacaciones**: elige el mes y qué piensa tomar (15 hábiles, 6 adicionales, ambos, o «todavía no lo sé»). Abajo ve sus pedidos con su estado, y si alguno fue rechazado, **el motivo**.

**Del lado del supervisor** — la pestaña 🏖️ Vacaciones se parte en dos:

- **📅 Agendar** — lo de siempre: elegir socio, marcar fechas.
- **📋 Quién sale y cuándo** — de este mes en adelante, mes por mes: quién ya tiene **fechas marcadas**, quién solo **pidió el mes**, y cuántos son. Arriba, destacado, **quiénes salen el mes que viene**, que es lo que hay que alcanzar a armar. Al final, **a quién le falta salir este año**: todo socio activo sin fechas ni pedido en el año en curso.

Los pedidos pendientes se **aceptan o rechazan** desde ahí mismo. Al rechazar se pide el motivo y el socio lo ve en su app. El supervisor también puede **anotar un pedido por el socio**, para dejar constancia de un aviso de palabra.

**Al marcar las fechas de verdad**, el pedido de ese mes queda **cumplido** y deja de figurar como pendiente.

**Si la tabla todavía no existe, nada se rompe.** La sección avisa que falta crearla y nombra el archivo; el resto de Horarios funciona igual. Comprobado.

**Falta aplicar la migración:** está en **`migracion-pedidos-vacaciones.sql`**, en la raíz del repositorio. Supabase → SQL Editor → pegar → Run. Es aditiva: crea una tabla nueva y no toca nada existente. Un socio no puede pedir dos veces el mismo mes — si cambia de idea, se actualiza el pedido que ya tenía.

**Verificación:** 24 comprobaciones — que sin la tabla avise y no rompa; que la vista por mes distinga fechas marcadas de pedidos y destaque el mes siguiente; que «les falta salir» excluya a quien ya tiene fechas; aceptar y rechazar con motivo guardado; que el supervisor pueda anotar; y que el pedido del socio salga como pendiente, con su id, y **sin tocar el calendario**.

**Archivos:** `index2.html`, `migracion-pedidos-vacaciones.sql` (nuevo), `sw2.js`, `js/version-horarios.js`.

#### 2026-10-02 — Horarios: una actualización ya no te saca de la sesión (SW horarios v20)

**Dos problemas, uno detrás del otro.**

**1. La sesión vivía solo en memoria.** `sesion` era una variable y nada la guardaba, así que **cualquier recarga** devolvía a la pantalla del PIN. Ahora se guarda en `sessionStorage`: dura mientras la pestaña esté abierta y muere al cerrarla, que es justo lo que se espera de una sesión.

Se guarda también la hora de la última actividad, así que **el cierre por inactividad de 15 minutos se sigue respetando**: una actualización no sirve para saltárselo. Comprobado — una sesión con 16 minutos sin actividad no se restaura y se borra; una de 5 minutos sí vuelve.

Cerrar sesión borra lo guardado, así que tras salir y recargar sigue pidiendo entrar.

**2. El Service Worker se activaba solo.** `sw2.js` llamaba a `skipWaiting()` en el install, así que la versión nueva tomaba el control sin avisar y la app podía recargarse a mitad de lo que estabas haciendo. Se le quitó: ahora la versión nueva queda **en espera** y aparece un **banner**.

El banner ofrece **Después** —se cierra y sigues donde estabas— y **Actualizar**, que aplica la versión nueva al momento. Antes de recargar guarda la sesión con la hora actual, así que la recarga no cuenta como tiempo inactivo y al volver **se entra solo**. El botón avisa que está trabajando, y hay un respaldo por si `controllerchange` no llega.

**Esto pasaba solo en Horarios.** Se revisaron las otras: la app principal, diario.propi y propi.solicitada guardan su sesión en `sessionStorage` y ya sobrevivían a la recarga.

**Verificación:** 22 comprobaciones — entrar, **recargar de verdad** y comprobar que vuelve al panel sin pedir el PIN; que el banner arranque oculto, aparezca con la versión nueva y ofrezca las dos opciones; que «Después» no interrumpa; que «Actualizar» le pida al SW aplicarla y deje la sesión guardada; los dos casos de inactividad; que cerrar sesión limpie de verdad; y que el `install` del SW ya no llame a `skipWaiting` pero sí responda al mensaje.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-02 — Horarios: marcas de vacaciones sin vacación detrás (SW horarios v19)

**Síntoma:** en el calendario de un socio con vacaciones desde el 9 de octubre aparecía marcado también **el 1 de octubre**, y seis días más en otro color.

**Qué era cada cosa.** Leyendo el calendario: los **15 naranjos del 9 al 30** son exactamente los que calcula el motor — correctos. Los **6 verdes** eran `t_vac6` y caían en **sábado 10, domingo 11, feriado 12, sábado 17, domingo 18 y sábado 24**: justo los días que la vacación de 15 hábiles deja libres a propósito. Y el **1 de octubre** quedaba fuera del tramo 9–30, que es lo único que la limpieza de v18 alcanza.

**El problema de fondo:** una marca de vacaciones puede quedar **sin ninguna vacación registrada detrás** —de un motor anterior, de una vacación borrada a medias, o puesta a mano día por día— y entonces **no hay cómo verla ni quitarla**. El calendario la muestra como VACAC y la lista de vacaciones no la menciona.

**Ahora la pestaña 🏖️ Vacaciones las detecta y las limpia.** Al elegir un socio, si tiene días marcados como vacaciones que no pertenecen a ninguna vacación de su lista, aparece un aviso con **la fecha de cada uno** y un botón para quitarlas. Antes de borrar pide confirmación nombrando los días, y avisa que esos días vuelven al turno que les toca por su grupo.

Se recalcula al elegir socio, al agregar y al quitar vacaciones. Si está todo en orden, no aparece nada.

**Verificación:** 17 comprobaciones reproduciendo **el calendario exacto de la captura** — 22 días marcados contra una vacación registrada de 15. La app detecta los 7 sobrantes, los lista con su fecha (incluido el 1 de octubre y los 6 findes/feriado), y al limpiarlos quedan los 15 del 9 al 30 y el aviso desaparece. Las 25 del motor, 22 del panel y 11 del solape siguen pasando.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-02 — Horarios: las marcas de vacaciones se acumulaban (SW horarios v18)

**Síntoma:** al dar vacaciones desde el 9, el calendario marcaba **el mes entero**.

**Qué se descartó primero.** Se comprobó el motor con el caso exacto: desde el 2026-10-09 devuelve 15 días —del 9 al 30—, **ninguno antes del 9**, saltando los fines de semana y el feriado del 12. Y el calendario pinta **día por día** desde `horarios_excepciones`, sin rangos. Las dos piezas estaban bien.

**La causa: las marcas no se reemplazaban, se sumaban.** El motor anterior (hasta v15) marcaba **todos** los días del tramo, findes y feriados incluidos — 22 días para ese mismo caso. Esas filas seguían en la base. Al agregar las nuevas encima, el calendario mostraba la **unión de las dos**: 22 + 15 días, o sea el mes entero.

**Arreglo:** antes de escribir unas vacaciones nuevas se limpia el tramo.

- Si hay **registros de vacaciones que se cruzan** con las fechas nuevas, se avisa con el detalle —fechas y cantidad de días de cada uno— y se reemplazan al confirmar.
- Se borran además las **marcas sueltas** de vacaciones dentro del tramo que ya no pertenecen a ningún registro, que es lo que quedó de versiones anteriores.
- Se borran **solo** las marcas de vacaciones (`t_vac15` / `t_vac6`), **solo** de ese socio y **solo** dentro del tramo nuevo: un turno que el supervisor haya puesto a mano en esos días no se toca.

Va en los dos caminos: la pestaña 🏖️ Vacaciones y el botón de la vista de calendarios.

**Verificación:** 11 comprobaciones partiendo del escenario real —un socio con 22 días marcados por el motor viejo, 6 de ellos en fin de semana—. Al agregar las nuevas: avisa del cruce, quedan **15 días y no 37**, **ninguno en fin de semana**, del 9 al 30, y **un solo registro**. Y sin vacaciones previas guarda directo, sin preguntar nada. Se volvieron a correr las 25 del motor y las 22 del panel: siguen pasando.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-01 — Horarios: sección propia de Vacaciones en el supervisor (SW horarios v17)

**El problema:** las vacaciones existían, pero el botón 🏖️ vivía **solo dentro de «📅 Ver calendarios (comparar)»**, que se abre desde un **grupo**. Para dar vacaciones había que saber en qué grupo estaba el socio, abrir la comparativa del grupo, encontrar su mini-calendario entre los demás y pulsar un botón pequeño. En la práctica, no había cómo llegar.

**Ahora hay una pestaña propia 🏖️ Vacaciones** en la barra del supervisor, al lado de Accesos:

1. **Eliges al socio** escribiendo su nombre.
2. **Marcas el primer día** (viene puesto en hoy) y el tipo.
3. **Ves la previa antes de guardar**: cuántos días toma, un recuadro por cada día con su fecha, y **cuándo vuelve**, resaltado. Si es de 15 hábiles, avisa que los fines de semana y feriados de por medio no se cuentan y el socio mantiene su turno esos días.
4. Guardas. Pide confirmación con las fechas a la vista.

Debajo quedan las vacaciones ya registradas de ese socio, con su 🗑 para quitarlas.

El cálculo es el mismo `calcVacacion` del motor traído del proyecto Horarios (v16): v15 salta fines de semana y feriados, v6 va corrido. El botón 🏖️ de la vista de calendarios se mantiene, para quien ya lo usaba.

**Verificación:** 22 comprobaciones en el navegador — que la pestaña exista y el formulario no aparezca hasta elegir socio; que buscar por nombre lo encuentre; que la previa muestre 15 recuadros y la fecha de regreso, y 6 al cambiar de tipo; que al guardar se cree el registro **y** se marquen los 15 días con el turno `t_vac15`, **ninguno en fin de semana**; y que sin socio elegido no guarde nada.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-01 — Horarios: el motor de vacaciones, igual al del proyecto Horarios (SW horarios v16)

Las vacaciones ya existían en `index2.html`, pero su cálculo **no era** el del proyecto [Horarios](https://github.com/33Javier33/horarios). Ahora se trajo tal cual (`calcularVacacionesMotor`).

| | Antes | Ahora (como el repo) |
|---|---|---|
| **15 días hábiles** | Marcaba **todos** los días del tramo —sábados, domingos y feriados incluidos— hasta juntar 15 hábiles. En un tramo típico eran **22 días marcados** | Marca **solo los 15 hábiles**. Los fines de semana y feriados de por medio quedan con el turno normal del socio |
| **6 días adicionales** | 6 corridos | 6 corridos — **sin cambios** |
| **Regreso** | Siguiente día **hábil** tras el tramo | Día siguiente al último de vacaciones, aunque caiga fin de semana |

**La etiqueta del modal ya decía «salta fines de semana y feriados»**, así que el texto describía esta lógica y el código hacía otra cosa. Ahora coinciden.

**Se trajo también la cantidad de días configurable** que tiene el original: el campo propone 15 o 6 según el tipo, pero acepta cualquier número.

Único cambio respecto del original: se usa `fechaISO()` en vez de `toISOString().slice(0,10)`. Dan la misma fecha —Chile va detrás de UTC, así que la medianoche local cae el mismo día en UTC— pero `fechaISO` es la que usa el resto del archivo y no depende de la zona horaria.

**Verificación:** 25 comprobaciones comparando **los dos motores día por día**, con el original copiado del repo dentro de la prueba. Coinciden en los 8 escenarios probados, incluidos los que cruzan **Semana Santa**, el **18 de septiembre** y **Navidad/Año Nuevo**, y uno que empieza en sábado. Los 16 feriados chilenos de 2026 y 2027 coinciden entre ambos. Y se comprobó qué cambia: de 22 días marcados a 15, y los 7 que se dejan de marcar son **todos** findes o feriados.

**Las vacaciones ya registradas quedan con el criterio viejo** — se guardaron con su lista de días, y esa lista no se reescribe. Si alguna conviene rehacerla, se quita y se vuelve a agregar.

**Archivos:** `index2.html`, `sw2.js`, `js/version-horarios.js`.

#### 2026-10-01 — Avisos ilegibles en oscuro: el tema no veía lo que pinta JavaScript (SW v155)

**Síntoma:** con el tema oscuro, el aviso «Falta agregar la recaudación del…» salía con **fondo amarillo claro y texto ámbar claro encima**. Medido: **1,29:1**, cuando el mínimo legible es 4,5.

**Causa, y no era la que parecía.** El tema oscuro no usa clases: compara el **texto del atributo `style`** de cada elemento (`[style*="background:#fef3c7"]`) y lo remapea. `#fef3c7` **sí estaba** en la lista de ámbar.

El problema es que ese aviso se pinta desde JavaScript con `el.style.cssText = 'background:#fef3c7'`, y el navegador **reescribe el atributo normalizado**: `background: rgb(254, 243, 199);`. El selector del hex deja de casar y el fondo no se oscurece.

Y quedaba **peor que si el tema no hiciera nada**: el texto de adentro viene de `innerHTML`, que conserva el hex tal cual, así que **ese sí** se aclaraba. Resultado: ámbar claro sobre ámbar claro.

**Arreglo en la raíz, no en el aviso.** Cada familia de color se repite con la forma `rgb()`, al mismo destino: un color se ve igual venga del HTML o de JavaScript. Con eso quedan cubiertos de una vez los **7 avisos más** que se pintan desde JavaScript y tenían el mismo defecto latente (el remanente en rojo/verde/morado de Anticipos, la tarjeta de anticipos del socio, y los tres recuadros de diferencia).

Los selectores van **anclados** a `background:` y `background-color:`. Sin anclar, `rgb(255, 255, 255)` habría casado también con un **texto** blanco y le habría puesto fondo oscuro a un elemento que no lo pedía.

**Verificación:** 14 comprobaciones midiendo los colores que calcula el navegador en los tres temas. El aviso pasa de **1,29:1 a 9,40:1** en oscuro y en negro; en claro queda idéntico (8,42 · 7,52 · 6,37). Y dos comprobaciones del anclaje: un elemento con solo texto blanco **conserva su fondo transparente**, mientras que uno que sí pide fondo blanco se oscurece.

**Archivos:** `styles.css`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-29 — La ayuda explicaba cosas que ya no funcionan así (SW v154)

Se revisaron los **12 signos de «?»** y las 54 secciones de la ayuda completa contra lo que la app hace hoy. Lo que estaba **mal**, no solo incompleto:

| Decía | Realidad |
|---|---|
| «Los arqueos se archivan al presionar ☁️ Guardar» | Falso desde v146. Se archiva con **Archivar Informe Final** o **solo al cerrar la app** (v152) |
| «Total Esperado = Recaudación − Anticipos − Retiros» | Al revés. La cuenta es **caja contada + anticipos = esperado**: los anticipos suman, porque esa plata salió a los socios pero sigue siendo del fondo |
| «El historial es de solo lectura» | Desde v147 se puede **♻️ Restaurar** un arqueo antiguo |
| «Recaudación Nube: según Google Sheets» | Los datos están en Supabase |
| «La auditoría registra en Google Sheets» / «hoja HistorialConexiones» | La auditoría está en Supabase |
| «URLs: conexiones a Google Sheets» | Conexiones heredadas; los datos viven en Supabase |
| «no inflyen» | Falta de ortografía |

**Lo que faltaba explicar y ahora está:**

- **⏳ FALTA EL ESPERADO** — qué significa y por qué mientras esté así no se muestra diferencia ni se puede archivar.
- **⚙️ El conteo se mueve solo** — verificar una recaudación le suma billetes y registrar un anticipo se los resta; cada movimiento queda anotado con su origen.
- **Las marcas del historial** — 🗂️ Cierre, ⚙️ Automático, ⚠️ Diferencia no fiable — y los frenos del archivado automático.
- **La verificación prellenada** desde diario.propi, y que **Sala de Juegos son fichas** que no entran al arqueo (v153).
- **Los dos QR y su diferencia**: el de las apps, que se puede imprimir y compartir, y el personal del socio, que es una credencial que vence en 3 días.
- Los **temas** claro/oscuro/negro y que Buscar Socio también encuentra **por ID**.

Se agregaron dos secciones nuevas a la ayuda completa: *«¿Cómo se archivan los arqueos y cómo reutilizo uno antiguo?»* (Arqueo) y *«¿Cómo le doy acceso a las apps a un socio nuevo? (QR)»* (Socios). Total: **55 secciones**.

**Verificación:** 26 comprobaciones — que los 12 popovers abran y tengan contenido, que **ninguna de las 8 frases obsoletas siga apareciendo** en ningún archivo, que las 9 cosas nuevas sí estén explicadas, que el filtro de Arqueo muestre las 3 secciones sin colar otras categorías, y que el buscador encuentre la sección nueva escribiendo «restaurar».

**Archivos:** `js/help.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-29 — La verificación llega con el conteo de la noche ya puesto (SW v153)

Cuando en diario.propi se registra una recaudación **contando por denominación**, la verificación en Recaudaciones llega con las cantidades ya rellenadas: el encargado revisa contra lo que tiene en la mano y confirma.

**Sala de Juegos es distinto a propósito.** Ahí la noche cuenta **fichas**, pero a la bóveda llega **efectivo**. Así que las fichas se muestran arriba como referencia —con su desglose y su total, y la advertencia «Son fichas, no efectivo»— y la grilla **sigue siendo de billetes y llega vacía**: hay que contar la plata igual que siempre. Las fichas no prellenan nada y **nunca entran al arqueo de caja**.

**Si el encargado corrige, se puede y queda constancia.** El monto del Diario no siempre es exacto, así que corregir tiene que ser posible. Pero no pasa en silencio: se muestra qué denominación cambió y de cuánto a cuánto, se guarda **el conteo del encargado** (nunca el declarado), y la diferencia queda registrada en la auditoría con las dos cifras. Esa diferencia entre lo declarado y lo encontrado es el dato que sirve cuando después hay que revisar algo.

En la base son **columnas nuevas y separadas** (`billetes_declarados`, `fichas_declaradas`, `declarado_por`, `declarado_at`), no se tocó `billetes`: ese sigue siendo el conteo verificado y el único que se suma al arqueo. Si se pisaran, se perdería justamente la diferencia. Se respaldaron antes las 42 filas de `recaudaciones`.

**Verificación:** 38 comprobaciones de punta a punta — que las cantidades lleguen puestas y las no declaradas queden vacías, que el total ya cuadre sin tocar nada, que confirmar sin cambios no registre ninguna corrección, que corregir avise y deje el rastro con las dos cifras y el detalle por denominación, que en Sala de Juegos la grilla llegue vacía y **al arqueo entren billetes y nunca fichas**, y que una recaudación sin desglose se verifique exactamente como antes.

**Archivos:** `js/recaudacion.js`, `js/supabase-config.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-29 — El arqueo se archiva solo al cerrar la app (SW v152)

**Esto lo causó el arreglo de v146.** Ahí se sacó el archivado automático porque corría 3,5 s después de **cada** movimiento del conteo — 704 registros en tres meses donde debía haber uno por cierre. Pero quitarlo del todo dejó el otro extremo: si nadie se acuerda de apretar «Archivar Informe Final», no queda nada archivado. Medido en la base: el último archivado era de **ayer 08:55 UTC**, justo cuando salió v146, y el arqueo se siguió trabajando (se actualizó hace 1 h 44 min, $8.041.020 contados y cuadrado en $0) sin quedar registrado.

**El punto medio:** se archiva al cerrar la app, con tres frenos para que no vuelva el aluvión.

1. **Solo si el conteo cambió** desde el último archivado. Se compara una huella del conteo, los rastros y los anticipos.
2. **Solo si pasaron 2 horas** desde el último archivado automático. En el celular, cambiar de app dispara «oculto» todo el rato: sin este freno, contar una tarde con el WhatsApp de por medio dejaría veinte registros.
3. **Solo si el esperado ya llegó.** Sin él la diferencia se calcularía contra cero y quedaría invertida — el fallo de v146.

**Cerrar sesión se salta el freno de las 2 horas**, porque es una señal clara de «terminé», no un cambio de pestaña. El cierre automático por inactividad (15 min) también archiva.

**Qué lo dispara:** `visibilitychange → hidden` y `pagehide`. Son los únicos que llegan de verdad al cerrar la app en el celular: `beforeunload` no se dispara cuando se mata la app desde el multitarea, y `unload` ya no es fiable en ningún navegador moderno.

**Que no se pierda si la red falla al cerrar:** primero se escribe en el teléfono —eso no puede fallar ni quedar a medias— y después se empuja a la nube. Lo que quede solo en el teléfono lo sube `sbSyncBackupsLocales()` en el arranque siguiente. Comprobado: con la nube fallando, el registro igual queda guardado.

**El esperado ahora se pide al arrancar**, no solo al abrir Arqueo de Caja. Sin eso, una jornada en la que nadie entró a esa pestaña no quedaría archivada por el freno 3 — y el conteo igual cambia solo, porque verificar una recaudación le suma los billetes.

**Verificación:** 25 comprobaciones — los dos casos que no deben archivar, el archivado con el esperado y la diferencia correctos, los tres frenos uno por uno (no duplica sin cambios, espera si fue recién, archiva pasadas las 2 h), que cerrar sesión no espere, que el evento real de ocultar la app lo dispare, y que con la nube caída el registro no se pierda.

**Archivos:** `js/arqueo.js`, `js/auth.js`, `js/app-init.js`, `js/constants.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-29 — El QR se descarga con el nombre impreso (SW v151)

Al descargar un QR ya no se baja el cuadrado pelado: se baja una **hoja con el nombre arriba**. Dos QR impresos sin rótulo son indistinguibles —los dos son un cuadrado negro—, y basta pegar ambos en el mural para no saber cuál es cuál.

| QR | Dice arriba | Dice abajo |
|---|---|---|
| Diario de Recaudación | **Recaudaciones** | `diario-propi.vercel.app` |
| App de Socios | **App Socios de la Comisión** | `propi-solicitada.vercel.app` |
| El de cada socio | Su **nombre** | *Personal — no lo compartas* |

- El rótulo impreso es un campo aparte (`rotulo` en `APPS_ENLACES`) del nombre que se ve en el panel: en un papel pegado en la pared lo que importa es entender de un vistazo para qué sirve ese cuadrado.
- **La resolución sube de 148 a ~640 px.** El QR de la pantalla se ve bien ahí, pero impreso a ese tamaño quedaba pixelado.
- El título se parte en varias líneas si no cabe, así que «App Socios de la Comisión» no se sale de la hoja.
- **En el QR personal del socio la dirección NO se imprime**, a diferencia de los de las apps: esa dirección lleva el código de vinculación, y ponerlo en texto legible sería dejar la credencial impresa dos veces. Va el aviso en su lugar.

**Verificación:** 12 comprobaciones — que cada hoja lleve su rótulo, que un decodificador independiente **siga leyendo el QR desde la hoja terminada** y apunte a la app correcta, que haya tinta de verdad en la franja del título (2.659 píxeles oscuros donde antes había blanco), que el título largo no desborde, y que el QR personal conserve su código intacto.

**Archivos:** `js/qr-socios.js`, `js/utils.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-29 — «¿Actualizar la contraseña?» seguía apareciendo (SW v150)

**Síntoma:** en Arqueo de Caja → Gestión de Efectivo → conteo, al pegar un dato saltaba el aviso de Edge «¿Actualizar la contraseña?», con usuario `comision` y una contraseña de 4 caracteres.

**Por qué el arreglo de v145 no bastaba.** Ese arreglo vaciaba el campo del PIN y lo pasaba a texto **al entrar con el PIN**. Pero cuando la sesión ya está abierta (`sessionStorage fs_sesion = 'ok'`), `app-init.js` oculta el login y entra directo (`return` en la línea 10): ese código **nunca corría**. El campo `#pinInput` se quedaba como `type="password"` dentro del overlay escondido, y **Edge lo rellenaba solo** con la credencial que ya tenía guardada. De ahí los 4 caracteres del aviso. Con un campo de contraseña con valor, el gestor re-evalúa ante cualquier cambio de la página —pegar un dato en el conteo, abrir un modal— y sale a preguntar.

**El arreglo:** el PIN del login **deja de ser `type="password"`**. Pasa a ser `type="text"` tapado por CSS con `.pin-oculto` (`-webkit-text-security: disc`), que es el mismo recurso que ya usaba el resto de la app con `.campo-secreto`. Sin un campo de contraseña no hay nada que el navegador pueda rellenar ni ofrecer.

- Va como clase propia y no `.campo-secreto` para no perder el `letter-spacing: 8px` de `.pin-input`.
- El ojito (`togglePinVista`) ahora quita y pone la clase en vez de cambiar el `type`.
- Al cerrar sesión se vuelve a tapar con la clase, no volviendo a `type="password"`.
- Y al arrancar con la sesión ya abierta, el campo se vacía igual, por si el navegador alcanzó a rellenarlo antes de que corriera el código.

**Verificación:** 15 comprobaciones — **cero campos `type=password` en toda la página** (de 98 campos), el PIN se sigue viendo tapado y conserva su separación de 8 px, el ojito destapa y vuelve a tapar sin cambiar el tipo, con la sesión abierta el campo queda vacío, y el ingreso sigue funcionando: con el PIN equivocado no entra y avisa, con el correcto entra, y el PIN no queda escrito en la página.

**Archivos:** `index.html`, `styles.css`, `js/auth.js`, `js/app-init.js`, `sw.js`, `js/version.js`.

#### 2026-09-28 — QR de las apps, para el socio nuevo (SW v149)

En el panel **📱 App Socios** ahora cada app muestra su **QR**, junto a su enlace: el de la App de Socios lleva a `propi-solicitada.vercel.app` y el del Diario a `diario-propi.vercel.app`. Sirve para que un socio nuevo apunte la cámara a la pantalla y llegue a la app, sin dictarle la dirección ni tener que mandarle nada.

Se agregó también un botón **⬛ QR apps** en el header, al lado de «Cerrar sesión», que abre ese mismo panel.

**Estos QR son distintos a los de vinculación** (v148): llevan **solo la dirección pública** de la app, sin código ni datos de nadie. Por eso no caducan, no necesitan PIN, y se pueden mostrar en pantalla, descargar e imprimir para dejarlos pegados en la oficina. El QR personal de cada socio —el que lo deja vinculado con sus datos— se sigue generando desde Gestión de Socios.

Los QR se dibujan sobre fondo blanco siempre, así que se escanean igual con el tema claro, el oscuro o el negro.

**Verificación:** 10 comprobaciones — que se dibujen los dos, que un decodificador independiente lea de cada uno **la dirección de su propia app** (no la de la otra), y que lo que llevan sea solo la dirección, sin `?qr=` ni nada más.

**Archivos:** `js/utils.js`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-28 — QR de vinculación por socio (SW v148) — *parte 1 de 2*

Cada socio puede tener un QR que lo lleva a las apps con sus datos ya puestos. Esta entrada cubre **la generación**; el escaneo (elegir app, rellenar lo que hay y pedir lo que falta) va en la parte 2.

**El QR no lleva los datos del socio.** Lleva un código opaco de 32 caracteres que se canjea en Supabase. Eso importa porque:

- **Caduca solo** (3 días) y se anula al emitir otro, así que un QR impreso o reenviado deja de servir.
- **Sirve una vez en cada app**, no una vez en total: el mismo QR vincula propi.solicitada y entra a diario.propi.
- **Ni el nombre ni el RUT viajan en la URL**, así que no quedan en el historial del navegador, ni en los registros del servidor, ni a la vista de quien escanee el código sin tener la app.

**En Supabase — todo aditivo, no modifica ni borra nada de lo que existía:**

| | |
|---|---|
| `vinculos_qr` | RLS activada y **sin políticas**: la llave anónima no puede leer ni escribir la tabla. Comprobado con una fila presente — el dueño ve 1, `anon` ve 0. |
| `rpc_crear_vinculo_qr` | Exige el PIN global **o** el de un responsable, y reutiliza el contador de intentos fallidos (`rpc_intentos`) que ya usa el resto del sistema. Sin esa validación, cualquiera con la llave anónima podría emitir el QR de cualquier socio. |
| `rpc_canjear_vinculo_qr` | Un uso por app, con vencimiento. Devuelve los datos del socio y **qué campos hay que pedirle**. |
| `rpc_completar_datos_socio` | Solo rellena campos vacíos. **Nunca sobrescribe** un dato existente: si el socio se equivoca al tipear, no puede pisar la ficha. |

**En la app:** botón **⬛ QR** en cada tarjeta de socio y en el **Buscador de IDs**, que ahora también encuentra escribiendo el ID (antes solo buscaba por nombre y área). Emitir pide el PIN **en el momento** —tener la pestaña abierta no alcanza, porque un QR es una credencial— y advierte que quien lo tenga entra como ese socio. El modal ofrece descargar, compartir y copiar el enlace.

El PIN se pide en un campo de texto con `.campo-secreto` en vez de `type="password"`, por lo mismo que se arregló en v145: el gestor del navegador solo ofrece «actualizar la contraseña» en campos de ese tipo.

**La librería de QR** (qrcode-generator de Kazuhiko Arase, MIT) va alojada en `js/vendor/qrcode.js`, **no por CDN**, para que el Service Worker la cachee y el QR se pueda generar sin conexión.

**Verificación:** 12 casos contra la base real —incluidos PIN malo, socio inexistente, canjear dos veces, el mismo código en la otra app, código inventado, intentar pisar un dato ya guardado, y que emitir uno nuevo anule el anterior— más la limpieza comprobada de los datos de prueba. Y 19 en el navegador, entre ellos que **un decodificador independiente lea del QR dibujado exactamente la URL con el código**, y que no aparezca el nombre ni el RUT en ella.

**Archivos:** `js/qr-socios.js` (nuevo), `js/vendor/qrcode.js` (nuevo), `js/help.js`, `js/socios.js`, `styles.css`, `index.html`, `sw.js`, `js/version.js`.

#### 2026-09-28 — Reutilizar un arqueo archivado, y saber qué registro es cada uno (SW v147)

**Restaurar.** Cada tarjeta del historial de arqueos tiene un botón **♻️ Restaurar** que trae ese conteo al arqueo actual. Sirve para recuperar un conteo de una hora antigua sin volver a contar el cajón.

- Se restauran el **conteo** y el **rastro**, que es todo lo que el arqueo necesita. El «retirado» no se lee del registro: se **recalcula** sumando los términos negativos del rastro. Comprobado contra el registro del 24-09: el recálculo da $1.456.500, exactamente lo que se había guardado ese día.
- **El esperado no se restaura.** Es un dato vivo de las recaudaciones del período, así que un conteo traído de otro día se compara contra el esperado de hoy. El botón no reproduce la diferencia que mostraba aquel día, y eso es lo correcto.
- **Antes de pisar nada, el conteo actual queda en el historial de deshacer.** Se vuelve atrás con la flecha ↶.
- La confirmación muestra el desglose completo, el total que se va a traer, el total que se va a reemplazar, y avisa que **el cambio llega también a los otros dispositivos** — el arqueo se sincroniza a la nube cada 3,5 s, así que restaurar no es una operación local.

**Marcas en el historial.** Los 704 registros archivados no son todos lo mismo, y ahora se distingue:

- **🗂️ Cierre** — se archivó con el botón «Archivar Informe Final». Se detecta porque archivar escribe en `arqueo_cierres` y en `arqueo_backups` en la misma llamada: si hay un cierre a menos de dos minutos, es un cierre. No hizo falta cambiar nada en la base.
- **⚙️ Automático** — una foto del conteo que dejó el fallo corregido en v146. El conteo sirve igual para restaurar; lo que no sirve es su diferencia.
- **⚠️ Diferencia no fiable** — reemplaza la diferencia en los registros cuyo esperado quedó en 0. Antes esas tarjetas afirmaban un «+$7.750.540» de sobrante que nunca existió; ahora explican que el esperado no había cargado y que el conteo sí es correcto.

De los 704: **7 cierres reales, todos de junio**; **686 posteriores al 24 de junio**, automáticos. Desde junio nadie cerró un informe con el botón — otro dato independiente que confirma el diagnóstico de v146.

**Verificación:** 22 comprobaciones con dos registros copiados tal cual de la base, todas correctas — las marcas de cada tipo, que el registro con esperado 0 no afirme su diferencia invertida, que restaurar traiga las 9 denominaciones y el rastro completo, que el retirado recalculado coincida con el guardado, que quede persistido, que ↶ lo deshaga, y que un registro «no fiable» se pueda restaurar igual y su diferencia se recalcule contra el esperado de hoy.

**Archivos:** `js/arqueo.js`, `js/supabase-config.js`, `sw.js`, `js/version.js`, `index.html`.

#### 2026-09-28 — El historial de arqueos archivados mostraba resultados invertidos (SW v146)

**Síntoma reportado:** en el historial de arqueos archivados había registros con el «esperado» en 0, otros con el resultado invertido, y conteos de monedas cambiados sin que nadie las hubiera movido.

**Causa — una sola cadena, no tres problemas.** El «esperado» no se guardaba como número: se recuperaba releyendo el texto del recuadro de la pantalla, en cuatro lugares distintos (`arqueo.js` 297, 652, 880, 902):

```js
parseInt(texto.replace(/[^0-9-]/g,'')) || 0
```

Mientras ese recuadro decía `"Cargando..."` no salía ningún número y el `|| 0` lo dejaba en **0**. Como la diferencia es `caja + anticipos − esperado`, con el esperado en 0 nunca puede ser negativa: una **FALTA** se veía como **SOBRA** por el monto entero del esperado.

Y ocurría sin que nadie estuviera en el arqueo. Verificar una recaudación suma sus billetes al conteo; `aq_saveState()` guarda a la nube 3,5 s después; y ese guardado llamaba a `aq_crearBackupLocal()` (`arqueo.js:893`). Así que **cada movimiento del conteo archivaba un registro**, con el recuadro todavía en «Cargando...» porque esa pestaña nunca se abrió.

**Alcance medido:** de 704 registros archivados entre junio y septiembre de 2026 —donde debería haber uno por cierre—, **213 tienen el esperado en 0** y **185 muestran el resultado invertido**. Se cruzaron las verificaciones de recaudaciones con los archivados: cada verificación produce un archivado 3–4 segundos después. Nueve verificaciones seguidas el 27/09 → nueve archivados, los nueve con esperado 0.

**Las monedas:** una de esas recaudaciones traía `{10:1, 50:1, 100:2, 20000:8}`. Las monedas se movieron solas porque verificar una recaudación las suma al conteo, y en el rastro ese movimiento se veía igual que uno tipeado a mano.

**Lo que se cambió:**

- **El esperado se guarda en una variable numérica** (`aq_esperadoVal`), con `null` cuando todavía no llegó —distinto de 0, que es un valor válido—. Las cuatro lecturas del texto de la pantalla se eliminaron.
- **Sin el esperado no se muestra ninguna diferencia:** el recuadro dice `—` y el mensaje «FALTA EL ESPERADO ⏳», en vez de calcular contra un 0 y afirmar «SOBRA».
- **No se puede archivar ni crear un respaldo sin el esperado.** Avisa qué falta en vez de escribir un 0 en silencio. El conteo sí se sigue guardando —es el dato que no se puede perder—, pero con la diferencia en `null`.
- **Guardar en la nube ya no archiva.** Solo «Archivar Informe Final» crea un registro. Guardar el estado no es cerrar una jornada.
- **Si la consulta del esperado falla, se ve.** Antes el `catch` quedaba en silencio y el recuadro decía «Cargando...» para siempre; ahora muestra el error con un botón para reintentar.
- **Se anota de dónde salió cada movimiento automático** (⚙️ `+1 recaudación 25/09 21:24`), bajo el rastro y aparte de él, para poder responder «¿por qué cambiaron las monedas si no las moví?». Es un registro local del dispositivo, no viaja a la nube.
- **Se borra por fecha, no por posición.** La lista que se ve es la mezcla de nube y teléfono ordenada por fecha; su índice no es el del arreglo del teléfono, así que borrar un registro hacía desaparecer otro o ninguno.
- **La lectura de fechas entiende los formatos que conviven en la base.** `toLocaleString()` cambia según el navegador, y había dos formatos (`28/9/2026, 3:34:11 a.m.` y `28-09-2026, 1:58:03 a. m.`). El segundo —506 de los 704 registros— no se entendía, quedaba en 0 y se iba al final de la lista; tampoco se miraba a.m./p.m., así que 10:24 p.m. se ordenaba como 10:24 a.m. Los archivados nuevos usan un formato fijo `dd-mm-aaaa hh:mm:ss`.

**Verificación:** 18 comprobaciones sobre el escenario real —recaudación verificada con el arqueo nunca abierto—, todas correctas: el esperado se sabe ausente, la caja se cuenta igual, no se muestra diferencia, no se archiva nada y se explica por qué; con el esperado cargado marca FALTA y archiva el monto real; 5 guardados a la nube producen 0 archivados sin perder el conteo; el borrado saca el registro correcto; y los 6 formatos de fecha se entienden y ordenan bien.

**Los 704 registros ya existentes no se tocaron.** Se pueden revisar con:

```sql
select fecha_texto, total_contado, total_anticipos, total_esperado, diferencia
from arqueo_backups where total_esperado = 0 order by fecha desc;
```

**Archivos:** `js/arqueo.js`, `js/constants.js`, `js/supabase-config.js`, `styles.css`, `sw.js`, `js/version.js`, `index.html`.

#### 2026-09-28 — El navegador pedía actualizar la contraseña en cada acción (SW v145)

- **Síntoma:** el navegador preguntaba «¿Actualizar la contraseña?» en **cada acción** —agregar un billete en el arqueo, abrir un modal, cualquier cosa—, no solo al entrar.
- **Causa:** al entrar bien, el campo del PIN **nunca se vaciaba**. Quedaba en el HTML con el PIN adentro, escondido dentro del overlay del login. El gestor de contraseñas del navegador re-evalúa los campos `type="password"` ante cualquier cambio de la página y, como ya tenía una credencial guardada para el sitio, salía a ofrecer actualizarla una y otra vez. El `autocomplete="off"` que ya tenía no sirve para esto: los gestores lo ignoran para el aviso de guardar.
- **Arreglo:** al entrar, el campo se vacía y deja de ser `type="password"`; al cerrar sesión vuelve a serlo, que es cuando de verdad se usa. **Mientras usas la app no queda ningún campo de contraseña en la página**, así que el navegador no tiene nada que ofrecer.
- **Los otros 7 PIN de la app** —configuración, cambio de clave, firma de certificados, borrar un desglose, clave de recuperación— pasaron a ser texto enmascarado con CSS (`.campo-secreto`). Se ven igual de ocultos, pero el navegador no los confunde con la clave del sitio. El único `type="password"` que queda es el del login, que es el que corresponde.
- **Se revisó la misma falla en las otras apps:** diario.propi y propi.solicitada la tenían igual y quedaron arregladas. Horarios no la tiene, porque usa teclado numérico en vez de un campo.
- **Verificación:** 9 comprobaciones — antes de entrar hay un campo de contraseña, ya dentro hay **cero**, el PIN queda vacío, los 7 campos internos son texto y se ven ocultos, y al cerrar sesión el login vuelve a ser contraseña.

#### 2026-09-25 — El despliegue estaba fallando: una clave inválida en vercel.json

- **La causa de que nada llegara: el despliegue venía fallando.** Al documentar las reglas nuevas de caché metí una clave `"_comentario"` dentro de `vercel.json`. Vercel valida ese archivo contra un esquema estricto y **rechaza el despliegue entero** ante una propiedad desconocida. Los commits se subían bien, pero la app quedaba congelada en la versión anterior.
- **Se confirmó con el historial:** la clave entró en el commit del renombre de íconos, y desde ahí **3 commits seguidos nunca llegaron a publicarse**. Eso explica en cadena todo lo que "no cambiaba": los íconos, el número de versión y el resto.
- **La pista fue que propi.solicitada sí se actualizaba.** Era la única app sin esa clave, porque sus reglas se agregaron por otra vía.
- **Arreglo:** se quitó la clave y se validaron las tres configuraciones — 10 reglas cada una, todas con claves permitidas.
- **Para que no vuelva a pasar** se agregó `revisar-despliegue.py` a cada repositorio: comprueba que `vercel.json` solo use claves que Vercel acepta y que todo archivo local que carga el HTML tenga no-caché o `?v=`. Hay que correrlo antes de publicar.

#### 2026-09-25 — Por qué el número no cambiaba: el archivo nunca llegaba (SW v144 / Horarios v15)

- **El arreglo de ayer nunca llegó a los teléfonos.** `version.js` **no estaba en la lista de no-caché** de `vercel.json` y además se publicó dos veces con la misma dirección (`?v=1`): el navegador se quedó con la copia del primer día —la que tenía el error de mostrar la versión en espera— y nunca volvió a pedir el archivo. Por eso el número no cambiaba.
- **Dos correcciones, porque hacía falta cada una:** se agregó `version.js` a las reglas de no-caché (la cabecera sola no alcanza, porque no se aplica a una copia que el navegador ya considera fresca) y se cambió la dirección a `?v=3`, que es lo que la obliga a pedirla de nuevo.
- **Auditoría de TODO lo que carga cada app** contra sus reglas de caché. Aparecieron más archivos sin protección, que se agregaron: `manifest2.json`, `index2.html` y `sw2.js` en socios-comicion; `manifest.json`, `version.js`, `/icons/` e `/img/` en propi.solicitada. **Resultado ahora: 53 recursos revisados en las cuatro apps, 0 sin protección.**
- Se comprobó además que los cuatro Service Workers piden a la red **antes** que a su propia caché, así que ninguno puede quedarse sirviendo un archivo viejo estando en línea.

#### 2026-09-25 — La versión, sobre el logotipo — y mostrando la correcta (SW v143 / Horarios v14)

- **El número va ahora SOBRE el logotipo**, en una chapita justo bajo el dibujo. Primero quedó encima de la esquina y tapaba la «e» de «Interactive»; se bajó para que se lea como parte del logo sin pisarlo.
- **Corregido un error de la versión anterior de este dato.** Leía las cachés desde la página y se quedaba con **la más alta**. En socios-comicion y propi.solicitada la versión nueva se instala pero queda **en espera** hasta que se aprieta «Actualizar», así que conviven dos cachés: el número mostraba la que **todavía no estaba corriendo**. Justo la sensación de «no se actualizó» al revés.
- **Ahora se le pregunta al Service Worker que controla la página** —cada uno responde con su propia caché—, que es el único dato que no se puede confundir.
- **Tres respaldos, en orden:** si el Service Worker es anterior a este cambio y no sabe responder, se usa la caché **más vieja** presente, que es la que manda en ese caso; si no hay ninguna, el número del código. Nunca se muestra un número más alto que el que está corriendo.
- **Verificación:** 11 comprobaciones — las cuatro apps muestran su versión, el número queda sobre el logo, el caso de la versión en espera (muestra la que controla, no la que espera), la primera visita sin Service Worker, y el Service Worker viejo que no responde (muestra la vieja, no miente).
- **Archivos:** `js/version.js`, `js/version-horarios.js`, `index.html`, `index2.html`, `styles.css`, `sw.js`, `sw2.js`.

#### 2026-09-25 — La versión, junto a la marca (SW v142 / Horarios v13)

- **El número no está escrito a mano: se lee de la caché que el Service Worker tiene activa en este dispositivo.** Esa es la diferencia que importa — lo que ves es la versión que *de verdad* estás usando, no la que dice el código. Si el navegador todavía te está sirviendo la anterior, el número te lo dice.
- Va **junto a la marca**, que es donde se busca. El módulo pinta todo elemento con la clase `app-version`, así que agregar el dato en otro lugar es poner un `<span class="app-version">` y nada más.
- **Un solo origen para el número.** Antes estaba escrito a mano en el HTML y además en el nombre de la caché del Service Worker: dos lugares que podían quedar diciendo cosas distintas. Ahora manda el Service Worker.
- **Casos cubiertos:** si todavía no hay Service Worker (primera visita, incógnito) cae al número del código en vez de dejar un hueco; si conviven la caché vieja y la nueva muestra **la más alta**, que es la que va a quedar; y filtra por el prefijo de su propia app, porque `socios-comicion` y `Horarios` comparten dominio y sin eso una mostraría la versión de la otra.
- **Se repinta solo** cuando el Service Worker termina de activarse, sin recargar.
- **Verificación:** 12 comprobaciones — las cuatro apps muestran su propia versión y no la de la vecina, el caso sin Service Worker, y el de dos cachés a la vez. Una falla real encontrada y corregida en el camino: en diario.propi la chapita fija va **después** del script, así que en la primera pasada todavía no existía y se quedaba con el guion; el módulo ahora repinta al terminar de cargar el HTML.
- Aparece en la ficha «Acerca de» junto al logotipo, y la chapita de abajo a la derecha se alimenta del mismo dato.
- **Horarios (`index2.html`) ahora también muestra su versión**, al pie del login junto a la marca. Antes no tenía ninguna.
- **Archivos:** `js/version.js` (nuevo), `js/version-horarios.js` (nuevo), `index.html`, `index2.html`, `sw.js`, `sw2.js`.

#### 2026-09-25 — El ícono nuevo no llegaba: los archivos cambiaron de nombre (SW v141)

- **Síntoma:** después de cambiar el ícono, los teléfonos seguían mostrando el viejo.
- **Causa: el ícono se reemplazó conservando el nombre del archivo.** Todo lo que cachea imágenes lo hace **por URL** —el navegador, el CDN de Vercel y la app ya instalada—, así que `img/fondo-192.png` seguía entregando los bytes antiguos. Y `vercel.json` declaraba `no-cache` para el HTML, el JS, el CSS y el manifiesto, **pero no para las imágenes**: eran justo las que faltaban en esa lista.
- **Arreglo en dos partes:**
  1. Los archivos pasaron a llamarse `img/icono-cpn-*.png`. Una URL nueva no puede tener una copia vieja en ninguna caché.
  2. Se agregó `/img/(.*)` a las reglas de `vercel.json`, para que la próxima vez baste con reemplazar el archivo.
- Se actualizaron **todas** las referencias: manifiesto, `apple-touch-icon`, favicon, la lista `CORE` del Service Worker, el ícono de las notificaciones push y el de `js/utils.js`.
- **En iPhone igual hay que borrar la app de la pantalla de inicio y volver a agregarla**: iOS lee el ícono una sola vez, al instalar.
- **Verificación:** los 3 íconos del manifiesto se descargan (HTTP 200), decodifican como imagen y miden lo declarado; no queda ninguna referencia al nombre viejo; `vercel.json` y `manifest.json` son JSON válido.
- **Archivos:** `img/icono-cpn-*.png` (renombrados), `manifest.json`, `index.html`, `sw.js`, `js/utils.js`, `vercel.json`.

#### 2026-09-25 — Ícono nuevo de la app (SW v140)

- El ícono de la pantalla de inicio pasa a ser el **logotipo de la marca sobre placa oscura**, el mismo que en diario.propi. Reemplaza a `img/fondo-192.png` y `img/fondo-512.png`, así que también cambia el favicon, el ícono de iPhone y el de las **notificaciones** (el Service Worker ya usaba `fondo-192.png` para eso).
- **Se agregó una versión *maskable* aparte** (`img/fondo-maskable-512.png`). Antes el manifiesto declaraba el mismo archivo como `any` y como `maskable`, pero Android recorta los maskable a la forma del launcher: con el ícono a sangre, «Interactive» quedaba cortado. La variante nueva lleva el logo al **80% centrado** sobre el gris casi negro de la placa.
- El color del margen se tomó **midiendo la franja bajo el texto** del original, no su contorno: las esquinas redondeadas del original son claras y promediarlas daba un marco gris que no pegaba con nada (dos intentos antes de dar con la zona correcta).
- **Verificación:** los 3 íconos del manifiesto se descargan (HTTP 200), decodifican como imagen y miden exactamente lo declarado; el manifiesto es JSON válido; la página tiene manifiesto, apple-touch-icon y favicon; ningún 404.
- **Horarios (`index2.html`) conserva su propio ícono** a propósito: son dos apps distintas en la pantalla de inicio y con el mismo ícono no se distinguirían.
- **Archivos:** `img/fondo-192.png`, `img/fondo-512.png`, `img/fondo-maskable-512.png`, `manifest.json`.

#### 2026-09-24 — El socio también puede ver el mes como planilla (Horarios v12)

- El supervisor podía alternar entre la **grilla del mes** y la **lista día por día** (la que imita la planilla de papel: día de la semana · número · turno). Ahora el socio tiene el mismo botón, arriba a la derecha del calendario.
- **Es la misma vista, no una copia:** reusa `pintarListaMes()`, la función que ya usaba el supervisor. Los días siguen siendo tocables para abrir el detalle.
- **La elección se guarda aparte de la del supervisor** (`hor_vista_socio` vs `hor_vista`): en un teléfono compartido son dos personas distintas mirando cosas distintas, y heredar la del otro sería confuso.
- **Dos errores encontrados al hacerlo:**
  1. **Preexistente, en la vista del supervisor:** la fila de la planilla tenía **dos atributos `style`** en la misma etiqueta —uno con el `cursor:pointer` y otro con el fondo y la franja de color del turno—. El navegador solo respeta el primero, así que el fondo alternado y la franja **nunca se vieron**, porque estas filas siempre son clickeables. Ahora van en un solo atributo.
  2. **Introducido y corregido en el momento:** el contenedor nuevo se llamó `socioLista`, id que **ya existía** — es la lista de socios del login. `getElementById` devuelve el primero, así que el mes se pintaba dentro del buscador oculto y de paso lo habría destruido (justo lo que se arregló hoy). Pasó a llamarse `socioListaMes`.
- **La lista se adaptó a los tres temas.** Sus fondos estaban fijos (`#0b1220`, `#151e2e`, `#111a28`): en tema claro habrían sido franjas negras. Ahora salen de variables (`--h-pl-libre`, `--h-pl-impar`, `--h-pl-par`, `--h-pl-hoy`).
- **Verificación:** 14 comprobaciones del cambio de vista (grilla ↔ lista, la cabecera LU-DO se oculta, el botón cambia de texto, la elección se guarda, los días siguen siendo tocables) y la lista se lee bien en los tres temas — la auditoría de contraste ahora **compone los colores translúcidos** sobre el de atrás, que antes daba un falso positivo en el fondo de «hoy». Más 4 comprobaciones de que no hay ids repetidos y de que pintar el mes no destruye la lista del login.
- **No se pudo verificar con una captura real:** el entorno de pruebas bloquea el CDN de Tailwind y sin él el layout de esta app colapsa. La verificación es de estructura y colores calculados, no visual.
- **Archivos:** `index2.html`, `sw2.js`.

#### 2026-09-24 — Horarios también tiene los tres temas (Horarios v11)

- `index2.html` era la última app sin selector: nació **solo oscura**. Ahora tiene los mismos tres que el resto — **☀️ Claro · 🌙 Oscuro · ⚫ Negro** — con el botón en la cabecera, al lado de «Salir». Con esto las **cuatro apps** quedan parejas.
- **El oscuro sigue siendo el valor por defecto**, así que quien no elija nada no ve ningún cambio.
- **Lo difícil acá era al revés que en las otras apps:** agregar el **claro**. El resto partía de un diseño claro y había que oscurecerlo; esta partía de uno oscuro y no tenía ninguna capa de temas. Se hizo en tres pasos:
  1. Los colores neutros del bloque `<style>` pasaron a variables (`--h-bg`, `--h-card`, `--h-border`, `--h-text`, `--h-field`, `--h-line`, `--h-tabla`) — 13 reemplazos.
  2. Las clases de Tailwind pensadas para fondo oscuro (`text-slate-400`, `text-slate-500`, `text-sky-300`…) se bajan varios tonos en claro: sobre blanco casi no se veían.
  3. Los recuadros de aviso escritos a mano —azul `#0c4a6e`, rojo `#7f1d1d`, ámbar `#3f2d0a`, con su texto claro— se dan vuelta **enteros**, fondo y texto juntos. Si se cambiara solo uno, el aviso desaparecería.
- **Un detalle que se habría visto feo:** el separador de filas de la planilla usaba `#1e293b`, el mismo valor que las tarjetas. Al pasar todo a variables quedó apuntando a `--h-card`, que en claro es **blanco** — la línea habría sido invisible. Se le puso su propia variable `--h-line`.
- **El selector es uno solo, fijo arriba a la derecha**, y sirve para las dos cabeceras (socio y supervisor) en vez de duplicarlo.
- **Sin fogonazo al abrir en claro:** un script en el `<head>` aplica el tema antes de pintar, con clases en el `<html>` que el script principal reemplaza al arrancar.
- **Verificación:** 23 comprobaciones — los tres temas dan los colores exactos de fondo, tarjeta, barra del navegador e ícono del botón, quedan guardados y marcados, y al reabrir en claro el fondo ya está claro antes de que corra el script. Más una **auditoría de contraste con todas las pantallas abiertas a la vez**: **0 textos ilegibles en los tres temas**. Y se volvió a correr el test de la lista de socios (el arreglo de hoy) para confirmar que sigue funcionando.
- **Archivos:** `index2.html`, `sw2.js`.

#### 2026-09-24 — Horarios: no se podía elegir un socio para entrar (Horarios v10)

- **Síntoma:** en `index2.html`, al buscar un socio la lista quedaba vacía. Sin lista no hay a quién tocar, así que **no se podía entrar a la app** salvo por el acceso directo ⭐ de quien ya lo tenía guardado.
- **Causa: un error mío del cambio de fotos (v127).** La función `_avatarSocio` quedó declarada **dentro** de `pintarAccesoDirecto()`, pero quien la llama es `renderSocioLista()`, que es otra función. En JavaScript una función declarada dentro de otra solo existe mientras esa otra corre, así que la llamada lanzaba `ReferenceError: _avatarSocio is not defined`. El error ocurría dentro del `.map()` que arma las tarjetas, o sea **antes** de escribir nada en pantalla: la lista no quedaba a medias, quedaba vacía.
- Para peor, `pintarAccesoDirecto()` **definía** la función pero no la usaba — pinta la inicial con su propio HTML. Estaba anidada por error, no por diseño.
- **Fix:** se sacó `_avatarSocio` al nivel de arriba, donde las dos funciones la alcanzan.
- **Verificación:** 11 comprobaciones en el navegador con 6 socios (2 con foto, 4 sin) — la lista pinta las 6 tarjetas, las fotos y las iniciales salen donde corresponde, buscar por nombre deja 2 «Carlos», buscar por apellido encuentra a «Diego Schmidt Vargas», sin coincidencias avisa, cada socio es tocable (`socioElegido('S1')`) y el acceso directo no se rompe. Cero errores JS. **Se corrió el mismo test contra la versión publicada para confirmar el diagnóstico**: falla con `ReferenceError: _avatarSocio is not defined` en la línea 473.
- **Se revisó todo `index2.html` buscando otro caso igual** (funciones anidadas que se usan fuera de su función): no hay ninguno más.
- **Los datos estaban bien:** 33 socios de Mesas, todos activos, incluido el más nuevo (Diego Schmidt Vargas, 26/07). El problema era solo el código.
- **Archivos:** `index2.html`, `sw2.js`.

#### 2026-09-24 — Tema Negro y selector de tres temas (SW v139)

- El botón de la cabecera deja de ser un interruptor de dos estados y pasa a ser un **selector de tres**: **☀️ Claro · 🌙 Oscuro · ⚫ Negro** (OLED). El ícono del botón muestra cuál está puesto. Se cierra al elegir uno o al tocar fuera.
- **Mismos tres temas, nombres y colores que diario.propi**, para que elegir el mismo deje las dos apps iguales. El tema queda guardado en ese equipo.
- **Nadie pierde su preferencia:** quien ya tenía activado el modo oscuro con el 🌙 arranca en Oscuro sin tocar nada, y su marca vieja (`fondo_dark_mode`) se migra sola a la nueva (`fondo_tema`). La marca vieja se sigue escribiendo, por si algún módulo la consulta.
- **Negro no duplica el oscuro:** se aplica encima de él (`dark-mode` + `tema-negro`) y solo empuja los fondos a negro puro. Reutiliza las 200 reglas del oscuro sin copiar ninguna.
- **Un detalle de CSS que costó:** `body.tema-negro .card` empata en especificidad con `body.dark-mode .card` y **perdía por ir antes en el archivo** — los paneles se quedaban en azul marino aunque el fondo de página ya fuera negro. Se resolvió con `body.tema-negro.dark-mode`, que gana siempre y además es exacto: el negro nunca va solo.
- **Sin fogonazo blanco al abrir**, igual que en diario.propi: un script en el `<head>` aplica el tema antes de pintar; como ahí todavía no existe el `<body>`, las clases van en el `<html>` y `auth.js` las reemplaza al arrancar.
- **Verificación:** 17 comprobaciones — los tres temas dan los colores exactos de fondo y barra del navegador, el botón muestra su ícono, el selector abre/marca/aplica/cierra, quien venía del 🌙 sigue en oscuro y queda migrado, y al reabrir en negro el fondo ya está negro antes de que corra `auth.js`. Más la auditoría completa en Negro (17 pestañas abiertas): **0 bloques claros y 0 textos ilegibles** reales, y los 67 pares de color del sistema con **0 con poco contraste**.
- **Archivos:** `index.html`, `styles.css`, `js/auth.js`.

#### 2026-09-24 — El tema oscuro ahora cubre todo el sistema (SW v138)

- **El modo oscuro ya existía** (botón 🌙 en la cabecera, 200 reglas en `styles.css`), pero **no llegaba a todas partes**. Faltaba justo lo que aparece cuando hay datos, que es cuando se usa la app de verdad.
- **El problema de fondo, medido:** por toda la app hay avisos con el patrón *fondo tenue + texto del mismo tono pero oscuro* — `#fee2e2` con `#991b1b`, `#fff3cd` con `#92400e`, `#dcfce7` con `#15803d`. Las reglas existentes ya oscurecían **esos fondos**, pero nadie tocaba **el texto**: quedaba café sobre azul marino. Son **158 textos** escritos a mano en esa situación, repartidos en index.html y los 30 módulos JS.
- **Se mapeó cada familia completa —fondo Y texto— en vez de ir color por color**, para que el aviso siga leyéndose y conserve su color de significado: rojo (errores y ausencias), ámbar (advertencias), verde (confirmaciones), azul (información) y morado/rosa (donaciones). Así un aviso rojo se sigue viendo rojo, no gris.
- **El peor caso encontrado:** `#eee` con texto `#555` daba gris claro sobre gris claro, **ilegible del todo** — el texto sí se aclaraba con las reglas viejas y el fondo no. Se sumaron `#eee`, `#ddd`, `#e2e8f0`, `#cbd5e1` y `#e5e7eb` a los fondos que se oscurecen.
- **Colores de marca de tono medio** (`#2563eb`, `#059669`, `#0891b2`, `#7c3aed`): sobre blanco se leen, sobre el fondo oscuro quedaban apagados. Suben a la versión clara del mismo tono.
- **Amarillo puro** (`#ffff00`) conserva su fondo chillón —es un resaltador, esa es su razón de ser— pero se le fuerza texto negro.
- **Piezas que nacieron después del modo oscuro y nunca lo tuvieron:** los esqueletos de carga (`.sk-card`, `.sk`, que se quedaban blancos mientras cargaba), el editor de notas (`.nota-editor`, `.nota-toolbar`) y los puntos de la nómina (`.vp-puntos`).
- **Verificación:** se extrajeron del código los **67 pares (fondo, texto) reales** que existen en recuadros claros y se renderizaron en modo oscuro: **0 con poco contraste** (antes 11 fallaban). Auditoría de toda la app con las 17 pestañas abiertas a la vez: **0 bloques claros y 0 textos ilegibles** reales — las 4 marcas que quedan son botones blancos translúcidos sobre los banners con degradado azul, que se leen perfecto (el auditor no ve a través del degradado).
- **El tema claro no se tocó:** todas las reglas van bajo `body.dark-mode`. Comprobado corriendo la misma auditoría en claro antes y después del cambio: 32 y 32, idéntico.
- **`index2.html` (Horarios) no necesita nada:** esa app es oscura de fábrica.
- **Archivos:** `styles.css`.

#### 2026-09-23 — Totales por área al filtrar por anticipos o ausencias (SW v137)

- Al apretar **💰 Anticipos** (o **📅 Ausencias**) la lista ya no dice solo *cuántos* socios hay: dice **cuánto**.
  - **Encabezado de cada área** con su subtotal: «MESAS (PLANTA) (6) — $521.000».
  - **Línea de resumen** con el total general: «12 socios · con anticipos · **$961.000**».
  - **Cada socio** muestra su monto en la etiqueta, en vez de «ANT» / «AUS», para poder comprobar de dónde sale el subtotal.
- **Se combina con los filtros de área y contrato**, así se lee directo lo que se busque: Anticipos + Bóveda da $160.000, Anticipos + Máquinas $210.000, Anticipos + Part-Time $70.000.
- **Sin filtro de anticipos/ausencias no cambia nada**: las etiquetas siguen diciendo «💰 ANT» y los encabezados no muestran montos, porque ahí no hay un monto que sumar.
- **Detalle de espacio:** cuando se muestra el monto se omite el emoji de la etiqueta. Con el filtro puesto ya se sabe que todo lo listado es un anticipo, y en un panel de 300 px esos píxeles son justo los que partían el nombre del socio en dos líneas.
- **De dónde salen los montos:** `cargarMovimientosGestion` ya traía todos los anticipos y extras para saber *si* el socio tenía movimientos; ahora además los suma. No hay ninguna consulta nueva a la base.
- **Verificación:** 12 comprobaciones en el navegador con los 14 anticipos reales del período (12 socios, $961.000). Los cuatro subtotales por área suman exactamente el total general, y Bóveda agrupa bien los socios guardados como `Boveda` y `boveda`.
- **Archivos:** `js/socios.js`.

#### 2026-09-23 — «RETIRADO» ahora dice de qué se compone (SW v136)

- **La duda:** en el arqueo, RETIRADO marcaba **$1.195.500** contra **$961.000** de ANTICIPOS (Nube). Parecía un descuadre de $234.500.
- **No había plata faltante.** Desarmando el rastro billete por billete, **$961.000 corresponden exactamente a los 14 anticipos del período** y $234.500 no tenían anticipo detrás. Y al sumar lo que entró al cajón aparece la clave:

  | | |
  |---|---|
  | Entradas al conteo | $4.984.550 |
  | Recaudado (esperado) | $4.750.050 |
  | **Entró de más** | **$234.500** |
  | Salidas del conteo | $1.195.500 |
  | Anticipos | $961.000 |
  | **Salió de más** | **$234.500** |

  El mismo número: todo lo que entró de más volvió a salir. **RETIRADO suma cada vez que se apretó −**, incluidas las que solo deshacen un ingreso mal tipeado — se ve en rastros como `0+1-1` en los $2.000 o `+5-5` en los $100. El arqueo marcaba diferencia $0 (CUADRADO): lo que engañaba era la etiqueta.
- **Descartado:** anticipos borrados (30 registrados en auditoría = 30 desgloses guardados, ninguno borrado), egresos de donación (cero en el período) y desfase de fechas (el arqueo está guardado con clave `2026-09-15`, la misma ventana 15→14 de los anticipos).
- **El cambio:** bajo RETIRADO aparece el desglose — *· pagado en anticipos* y *· otros movimientos del conteo* — con una nota aclarando que los «otros» son correcciones y retiros hechos a mano, no plata del fondo. RETIRADO sigue mostrando el total bruto.
- **Si hay más anticipos que retiros** no se muestra un «otros» negativo: se avisa en ámbar *«Hay $X en anticipos que no se descontaron de este conteo»*, que es información útil (por ejemplo, anticipos con fecha de un período anterior). Con el arqueo recién abierto el desglose se oculta.
- **Verificación:** 10 comprobaciones, empezando por las cifras reales del período — RETIRADO $1.195.500 = $961.000 + $234.500 — más el caso limpio, el de anticipos sin descontar y el arqueo vacío.
- **Pendiente relacionado:** el arqueo **no registra nada en la auditoría**. Los movimientos manuales con + y − no dejan constancia de quién los hizo ni cuándo.
- **Archivos:** `index.html`, `js/arqueo.js` (`aq_pintarDesgloseRetiros`).

#### 2026-09-22 — Filtrar la lista de socios por área y por contrato (SW v135)

- En **Anticipos y Ausencias**, bajo los botones de siempre, hay dos desplegables: **🏢 Área** y **📄 Contrato**. Permiten ver solo Bóveda, solo Máquinas, solo Mesas, solo Gastos Comisión, solo Part-Time, solo Planta, o cualquier combinación.
- **Todo se combina:** área + contrato + los botones de Anticipos/Ausencias + el buscador por nombre se aplican juntos. Ejemplo: Mesas + Part-Time + «con anticipos».
- **Los desplegables se arman desde los datos**, no a mano, y muestran cuántos hay en cada uno — «Mesas (33)», «Bóveda (11)», «Part-Time (4)». Así nunca aparece un área vacía ni falta una nueva. Se rearman solo cuando cambia la lista de socios: rehacerlos en cada tecla del buscador cerraría el desplegable justo al abrirlo.
- **Detalle importante — el área viene escrita de varias formas en la base.** Conviven `Boveda` y `boveda`, `Maquinas` y `maquinas`, `Mesas` y `mesas`, más `Mesas - Cambistas`. Si el filtro comparara el texto crudo, elegir «Bóveda» dejaría fuera al socio guardado en minúscula. Por eso todo pasa por una clave normalizada (`_gestClaveArea`), la misma que ya usaba la lista para agrupar. Verificado: Bóveda devuelve los 11 (1 en minúscula + 10 con mayúscula) y Máquinas los 18 (3 + 15).
- **Cambistas va dentro de Mesas**, igual que en la lista y en Gestión de Socios, y se sigue distinguiendo con la marca 💱 en cada socio.
- Una **línea de resumen** dice qué está filtrando y cuántos quedaron — «4 socios · Mesas · Part-Time» — con un **✕ limpiar** que deja todo como estaba (área, contrato, buscador y botones).
- **Verificación:** 15 comprobaciones en el navegador con la mezcla real de la base (66 socios), incluyendo los dos filtros a la vez, una combinación sin resultados (Bóveda + Part-Time) y el botón de limpiar.
- **Archivos:** `index.html`, `js/socios.js` (`_gestClaveArea`, `gestionPoblarFiltros`, `gestionLimpiarFiltros`).

#### 2026-09-21 — Borrar un anticipo dejaba un faltante fantasma en el arqueo (SW v134)

**Lo que se verificó (y sí funciona).** Al registrar un anticipo, los billetes del desglose se descuentan del arqueo de caja como retiros. La cadena es: `enviarAnticipo()` → modal de desglose (obligatorio: el botón no se habilita hasta que los billetes suman exacto el monto) → `confirmarDesgloseAnticipo()` → `aq_aplicarBilletesAnticipo()`, que resta las unidades de `aq_conteo`, suma a `aq_totalRetirado`, deja el rastro `-N` por denominación y guarda en el dispositivo + nube. Comprobado con 18 verificaciones: descuento exacto por denominación, denominaciones no usadas intactas, rastro correcto, total de retiros, persistencia, marca de pendiente de subir, encadenado de dos anticipos sobre la misma denominación, caja sin contar todavía y llamadas vacías.

**El hueco que apareció.** La operación era de **ida y no de vuelta**: nada devolvía los billetes al borrar un anticipo. El arqueo cuadra porque `diferencia = contado + anticipos − esperado`; al borrar, `anticipos` baja pero `contado` se queda abajo, así que:

| | Contado | Anticipos | Diferencia |
|---|---|---|---|
| Caja contada | $226.000 | $0 | $0 — CUADRADO |
| Se registra anticipo de $35.000 | $191.000 | $35.000 | $0 — CUADRADO |
| Se borra ese anticipo | $191.000 | $0 | **−$35.000 — FALTA 🚨** |

La plata volvía al cajón, pero el arqueo seguía creyendo que había salido y marcaba un faltante que no existía, justo del monto borrado. Además el desglose quedaba huérfano en «Desglose de Anticipos».

**El arreglo.** Al borrar un anticipo se buscan sus billetes en `retiros_anticipos` (antes de borrar, que después ya no hay con qué cruzar socio y fecha) y se ofrece devolverlos:

- **No se devuelve en silencio.** Mover plata es del encargado: se le muestra el desglose billete por billete y decide. ACEPTAR devuelve al conteo; CANCELAR deja el arqueo como está (para cuando la plata ya se entregó y el borrado es solo del registro). El anticipo se borra igual en ambos casos.
- **La devolución anula el retiro en el rastro, no lo compensa.** Agregar `+n` dejaba «5-1+1»: caja correcta pero el total de «Retiros» seguía contando una salida que ya no ocurrió. Ahora se quita el `-n` y el rastro vuelve a «5». El borrado queda registrado en la auditoría, que es donde corresponde.
- El desglose huérfano se borra para que no siga apareciendo en la lista ni en el informe.
- Anticipos viejos sin desglose guardado: no encuentra nada, no pregunta y no rompe.

**Verificación:** ciclo completo registrar → borrar → devolver (la caja vuelve a $226.000 y el arqueo a CUADRADO), el caso de cancelar, el de anticipo sin desglose, y 10 casos borde del quitado en el rastro — incluido que un `-1` no se confunda con el `-1` de dentro de un `-12`.

**Archivos:** `js/arqueo.js` (`aq_devolverBilletesAnticipo`, `_aqQuitarRetiroDelRastro`), `js/anticipos.js` (`_anticipoDesglosesDe`, `_anticipoDevolverBilletes`, enganche en `borrarItemConfirmado`).

#### 2026-09-20 — El remanente podía marcar $1.000, que es imposible (SW v133)

- **Síntoma:** apareció un remanente de **$1.000**. El remanente es lo que no alcanza a completar un billete de mil, así que por definición va de **0 a 999**: si llega a mil, ese mil se paga y el remanente queda en 0.
- **Causa: dos redondeos sueltos.** Cada pantalla calculaba por su cuenta:
  ```js
  aPagar    = Math.floor(saldoReal / 1000) * 1000;
  remanente = Math.round(saldoReal - aPagar);
  ```
  El saldo real **casi nunca es entero** — el punto de la noche es `total / divisor`, por ejemplo `839,9253731…`. Con un saldo de **5.999,66** el piso daba 5.000 y el resto, 999,66, **se redondeaba a 1.000**. Además los dos números no cuadraban con el saldo: 5.000 + 1.000 = 6.000 ≠ 5.999,66.
- **El caso concreto:** era **Mario Reyes** — 8 puntos, saldo anterior $177, $35.000 pedidos → saldo real **$5.999,66**. Se verificó contra los datos reales del período (15 sep – 14 oct).
- **Fix:** se redondea **una sola vez, al principio**, y recién ahí se parte. Ahora ese socio muestra **a pagar $6.000 y remanente $0**.
- **Se unificó en un solo lugar.** La fórmula estaba repetida en **6 puntos** de `anticipos.js` (ficha del socio, modal de resumen, cierre individual, cierre masivo, remanente en vivo y saldo real a pagar), cada uno con su propia variante. Ahora todos llaman a `repartirSaldo()` en `utils.js`, así no vuelve a quedar una copia distinta de las demás. La función también cubre Gastos Comisión (retira todo, remanente 0) y las deudas (saldo negativo pasa entero).
- **Verificación:** prueba exhaustiva de **189.000 valores** cubriendo todo el borde 0–999 con nueve decimales en 21 magnitudes. Cero fallos: el remanente siempre queda entre 0 y 999, «a pagar» siempre es múltiplo de 1.000 y **a pagar + remanente da exactamente el saldo**.
- **No hubo que corregir datos:** se revisó `saldos_socio` y `cierres_mes` y no hay ningún remanente guardado en 1.000 ni mayor. El $1.000 que se vio era un cálculo en pantalla, nunca llegó a guardarse.
- **Archivos:** `js/utils.js` (nueva `repartirSaldo`), `js/anticipos.js`.

#### 2026-09-20 — Opciones del socio minimizadas y el Desglose se actualiza solo (SW v132)

**1. La columna de opciones arranca plegada.**

- «💰 Anticipo de Propina» y «📅 Reportar Ausencia» son formularios largos y ocupaban casi toda la pantalla, aunque la mayoría de las veces se entra solo a mirar saldos. Ahora **arrancan minimizados** y se abren tocando el título.
- Medido en la app: la columna de opciones pasa de **762 px a 184 px** en escritorio (1440), de 404 a 84 en portátil (1100) y de **798 a 188 px** en celular. Son ~76% menos de alto. En escritorio esa columna medía 762 px dentro de una ventana de 900: era prácticamente toda la pantalla.
- **El estado no se guarda, a propósito.** Al elegir OTRO socio vuelven a cerrarse. Si se guardara, bastaría abrirlos una vez para que quedaran siempre abiertos y volvería el problema. Dentro del mismo socio sí se quedan como los dejes, para registrar varios movimientos seguidos sin reabrir.
- **Excepción:** al entrar desde un aviso de egreso pendiente, la tarjeta del anticipo **se abre sola** — el monto llega pre-cargado y si no el aviso parecería no hacer nada.

**2. El Desglose de Anticipos ya no se queda congelado.**

- **Síntoma:** la tabla no reflejaba la base; había que apretar «Actualizar» a mano para que llegaran los datos.
- **Causa:** `app-init.js` cargaba el historial solo `if (_dsgRegistros.length === 0)`. Tras la primera carga, entrar y salir de la pestaña ya no recargaba nada, y no había **nada escuchando a la base**: un anticipo registrado en otro equipo —o en esta misma app antes de abrir la pestaña— no aparecía nunca solo.
- **Tres gatillos nuevos:** al entrar a la pestaña (siempre, no solo la primera vez), al volver a la app (`visibilitychange`, por si el socket se cortó en segundo plano) y **en vivo** mientras la pestaña está abierta.
- **Cómo escucha en vivo:** por `postgres_changes` sobre la tabla `anticipos`, que ya está publicada en tiempo real; todo anticipo escribe en `anticipos` y en `retiros_anticipos`. Para lo que solo toca `retiros_anticipos` —editar o borrar un desglose desde otro equipo— va un aviso por `broadcast`, el mismo recurso que ya usa `anticipos.js`. **Así no hizo falta tocar nada en Supabase.**
- **Espera de 1,5 s antes de recargar:** el anticipo escribe primero en `anticipos` (la que avisa) y enseguida en `retiros_anticipos` (la que se lista). Sin esa espera la recarga llegaría antes que la segunda escritura y el registro nuevo igual no aparecería. De paso agrupa los varios eventos de un registro en lote.
- **La recarga automática es silenciosa:** no borra la lista ni muestra el «⏳ Cargando…», para que no parpadee. Y si falla la red en un refresco automático, **se conserva lo último bueno** en vez de dejar la pantalla en blanco.
- **Solo recarga si la pestaña está a la vista**, para no gastar consultas trabajando en otra pantalla.
- Se agregó un sello **«Al día · hh:mm:ss»** bajo el título, para poder comprobar de un vistazo que está llegando sola.
- **Archivos:** `index.html`, `js/anticipos.js`, `js/desglose-anticipos.js`, `js/app-init.js`, `js/egresos.js`.

#### 2026-09-18 — Telegram eliminado por completo (SW v131)

- **Se retira la integración con Telegram de las 3 apps.** No queda código que envíe ni reciba datos por esa vía.
- **Lo que se quitó en `backend.gs`** (≈20.000 caracteres): las funciones de envío (`telegramEnviar`, `telegramEnviarA`, `probarTelegram`), el **webhook de entrada** (`doTelegramWebhook` y su despacho en `doPost`, que era la puerta por donde el bot mandaba órdenes al script), los 8 comandos de consulta (`/recaudacion`, `/montosDiarios`, `/sala`, `/online`, `/anticipos`, `/socio`, `/historial`, `/resumen`) y sus ayudantes (`tgSocios`, `tgAnticipos`, `sbGet`, `sbRecGet`, `_tgRecPorFecha`, `_tgSum`, `URL_REC_TELEGRAM`, `URL_SOCIOCOMISION_TG`, `MON_TIMEOUT_MS_TG`).
- **Los 9 avisos que se enviaban** (cierre de mes, alta de socio, anticipo, ausencia simple y múltiple, conexión y desconexión) se borraron con su bloque completo. El agrupador de ausencias existía **solo** para no llenar el chat, así que se fue entero.
- **La puerta de entrada queda cerrada:** `doPost` ya no inspecciona `update_id`, así que un POST del webhook cae en el manejador normal y se rechaza por no traer una acción válida.
- **No se pierde nada de lo que se veía en pantalla.** El centro de actividad (la campana) nunca dependió de Telegram: lo alimenta la tabla `conexiones_log` de Supabase, que escribe `logActividad()` desde propi.solicitada. Lo verificado: la campana sigue mostrando conexión, desconexión y entrada a Recaudación del Día.
- **Supabase revisado:** ninguna función, trigger o Edge Function de los dos proyectos menciona Telegram.
- **Archivos:** `backend.gs`, `index.html`, `js/help.js`, `js/conexiones-log.js`.

> ⚠️ **Pendiente fuera del repositorio:** el token del bot estaba escrito en el código de las otras dos apps y quedó en el historial de git. **Hay que revocarlo en @BotFather** — borrar el archivo no lo invalida. Ver el detalle en el README de `diario.propi`.

#### 2026-09-17 — El logotipo de marca, a un tamaño discreto (SW v130 / Horarios v9)

- **El logo ocupaba demasiado espacio y resultaba hostil a la vista.** La causa es que `cpn-marca.png` es **casi cuadrado (520×480)**: el ancho se paga casi entero en alto. Puesto a 240 px de ancho medía **222 px de alto** — media ficha de «Acerca de» era logo.
- **Escala nueva, idéntica en las 3 apps:**

  | Ubicación | Antes | Ahora |
  |---|---|---|
  | Ficha «Acerca de» | 240 px (≈222 alto) | **118 px** (≈109 alto) |
  | Portada de acceso | 190 px (≈175 alto) | **96 px** (≈89 alto) |
  | Barra lateral | 150 px | **80 px** |
  | Firma al pie | 130–158 px | **68 px** (≈63 alto) |

- Las firmas al pie llevan además **`opacity: .85`**, para que se lean como firma y no compitan con el contenido.
- **Se dejan de usar medidas escritas a mano en el HTML.** Ahora son clases (`.marca-logo-panel`, `.marca-logo-login`, `.marca-logo-side`, `.marca-logo-foot`) definidas en la hoja de estilos de cada app con los mismos valores, así el tamaño no se vuelve a desincronizar entre apps. `index2.html` no carga `styles.css`, así que ahí la medida sigue en línea pero con el mismo valor.
- **Archivos:** `styles.css`, `index.html`, `index2.html`. No cambia el archivo del logo ni sus colores — **solo el tamaño**.

#### 2026-09-16 — Las donaciones archivadas revivían solas desde Sheets (SW v129)

- **Síntoma:** las donaciones de la colecta de agosto, ya archivadas, **volvieron a aparecer** en el historial de anticipos y ausencias del socio. Y volvieron **más**: 43 aportes en vez de los 41 originales, más los 2 externos y los 2 retiros de caja — **47 filas, $812.000**, todas recreadas de golpe hoy a las 10:00, justo al iniciar sesión.
- **Causa.** La app tiene una migración automática Sheets → Supabase que corre cuando Supabase aparece vacío. Para que los anticipos archivados no resuciten, consulta una marca (`anticipos_modo_supabase`). Esa marca **estaba puesta**, pero si la consulta falla —red, proyecto reanudando— el `catch` la daba por ausente y **migraba igual**. Equivocarse hacia «migrar» revive todo lo que se archivó a propósito; equivocarse hacia «no migrar» no rompe nada, porque esa sesión lee del GAS. Ahora falla hacia el lado seguro.
- **Segunda protección:** aunque la migración corra legítimamente, **nunca vuelve a traer donaciones de períodos ya cerrados**. Una colecta se archiva a propósito y su copia queda en Documentación; reinsertarla la hace ver como un descuento vigente.
- **Tercera:** el historial del socio **ya no muestra donaciones de períodos cerrados**, aunque alguna quedara suelta. Desde la v118 ya no descontaban, pero seguían a la vista y parecían un descuento del mes en curso.
- **Datos limpiados:** se borraron las 47 filas resucitadas (todas del 31 ago – 6 sep, ninguna del período en curso). La tabla `extras` queda solo con las 45 ausencias.
- **Verificado:** con la lógica nueva, de seis filas de prueba se omiten las 3 donaciones de períodos cerrados y sí se migran la colecta del período en curso y las dos ausencias; y ante un fallo de lectura de la marca, la decisión pasa de «migrar» a «no migrar».
- Archivos: `js/supabase-config.js` (`_migrarGasASupabase`, guarda de modo), `js/anticipos.js` (historial del socio). `supabase-config.js?v=68`, `anticipos.js?v=59`, SW `fondo-admin-v129`, versión visible **v129**.

#### 2026-09-16 — Notas de admin: foto y nombre COMPLETO de quien la escribió (SW v128)

- **El problema era real y grave para una auditoría.** Una nota escrita desde `propi.solicitada` llegaba con **solo el nombre de pila** y sin foto. Hay **seis pares de socios que comparten nombre**: Carlos Perez / Carlos Gomez, Sergio Bachmann / Sergio Duran, Yessica Araya / Yessica Vargas, Patricia Miralles / Patricia Cardenas, Camila Poffald / Camila Oyarzun y los dos de Comisión. Con «Carlos» no había manera de saber quién escribió.
- **Causa de fondo:** la tabla `notas_recaudacion` **no guardaba el ID del socio**. La app lo enviaba (`socId`), pero no existía la columna donde ponerlo, y `autor` recibía solo `currentUser.Nombre`.
- **Arreglo en el origen:** se agregó la columna `socio_id` a `notas_recaudacion` (nueva, opcional, sin tocar ninguna fila existente) y ahora la nota guarda **el ID y el nombre completo**.
- **En pantalla:** cada nota muestra la **foto del socio (o su inicial) y su nombre y apellido**, más su área. Las notas de la Administración llevan su propio distintivo 🛡️.
- **Con las notas antiguas no se inventa nada.** Las que quedaron con solo el nombre de pila y lo comparten varios socios se muestran como *«CARLOS · sin identificar: Carlos Perez o Carlos Gomez»*, con un avatar «?». Atribuirle la nota a uno al azar sería peor que decir que no se sabe. Si el nombre es único, se resuelve igual.
- **Verificado** en navegador con los cuatro casos: nota nueva de un socio con foto, otra del socio que comparte nombre (sale su inicial y su apellido correcto), nota antigua ambigua y nota de la Administración.
- Archivos: `js/notas.js` (`_notaSocioDe`, `_notaAutorHTML`), `js/supabase-config.js` (`getNotes`, `addNote`). `notas.js?v=34`, `supabase-config.js?v=67`, SW `fondo-admin-v128`, versión visible **v128**.

#### 2026-09-16 — La foto del socio también donde salía solo la inicial (SW v127 / Horarios v8)

- **Buscador de IDs** (Ayuda → Buscar ID de socio): mostraba siempre la inicial, aunque el socio tuviera foto. Ahora usa `avatarHTML`, el mismo helper que ya usaban Gestión de Socios y Mensajes.
- **App de Horarios** (`index2.html`): en la lista donde el socio elige su nombre para entrar salía solo la inicial. Ahora sale su foto si la tiene. La consulta de socios pasa a traer `foto_url`, que antes ni se pedía.
- **Si no hay foto, no cambia nada**: queda la inicial de color de siempre. Hoy solo **3 de 67** socios tienen foto, así que ese es el caso normal.
- Archivos: `js/help.js`, `index2.html`. `help.js?v=39`, SW `fondo-admin-v127` y `horarios-mesas-v8`, versión visible **v127**.

#### 2026-09-16 — Notas de administrador con formato, como en Word (SW v126)

- **Editor nuevo** en «Nueva Nota»: **negrita**, *cursiva*, subrayado, alinear a la izquierda / centro / derecha, listas con viñetas y numeradas, y quitar formato. Los botones se **marcan activos** según dónde esté el cursor. Funcionan también los atajos Ctrl+B / Ctrl+I / Ctrl+U.
- **El formato llega igual a las apps de los socios.** `propi.solicitada` escapaba todo el HTML, así que una nota con formato se habría visto con las etiquetas a la vista. Ahora la interpreta, y **una nota centrada se ve centrada**: el contenedor no impone su propia alineación, la manda la nota.
- **Nada de HTML crudo.** El contenido pasa por un saneador —en las dos apps, al guardar y al mostrar— que deja solo `b, strong, i, em, u, br, p, div, span, ul, ol, li, a` y los estilos `text-align, font-weight, font-style, text-decoration`. Todo lo demás se convierte en texto.
- **Pegar es siempre texto plano.** Copiar desde Word o desde una página traía estilos ajenos que descuadraban la nota; ahora entra limpio y se le da formato acá.
- **Las notas antiguas siguen igual.** Se detecta si la nota trae formato o es texto plano y cada una se muestra como corresponde, sin migrar nada.
- **Verificado** con el viaje completo: se escribe en el editor real (centrar + negrita + cursiva), se guarda, y se pinta con el saneador de `propi.solicitada` — el resultado llega idéntico y la primera línea conserva `text-align: center`. Además se probó el saneador con diez entradas, seis de ellas maliciosas: `<script>`, `onclick`, enlaces `javascript:`, `<iframe>`, `<img onerror>` y estilos no permitidos (`position`, `color`) — **ninguna sobrevive**, y el texto legítimo se conserva entero.
- Archivos: `js/notas.js`, `styles.css`, `index.html`. `notas.js?v=33`, `styles.css?v=111`, SW `fondo-admin-v126`, versión visible **v126**.

#### 2026-09-16 — No se podía borrar un socio: alta, edición y baja nunca llegaban a Supabase (SW v125)

- **Causa.** `deleteSocio`, `addSocio` y `updateSocio` **no tenían handler**: se iban derecho a la planilla (GAS). Pero la lista de socios se **lee de Supabase**, y el sync de vuelta (`_seedSociosToSupabase`) es un **upsert que solo agrega y actualiza — nunca borra**. Por eso borrar un socio no se veía jamás, y editar nombre, área o contrato solo aparecía cuando el sync lo traía de vuelta. De `updateSocio` únicamente el campo **Puntos** tenía camino propio a Supabase.
- **Señal que lo confirmaba:** en 4.571 registros de Auditoría **no había ni uno solo** de «Eliminar Socio», «Editar Socio» ni «Agregar Socio» — esas rutas nunca pasaban por la capa que audita.
- **Borrar ahora distingue dos casos**, porque los 67 socios tienen historial y borrarlos dejaría anticipos, cierres y desgloses sin dueño:
  - **Sin ningún movimiento** → se borra de verdad.
  - **Con historial** → se **da de baja** (`activo = false`): desaparece de las listas y el historial queda intacto.
  - El aviso dice cuál de las dos cosas pasó y cuántos registros conserva, para no dar por borrado algo que sigue ahí. La confirmación lo advierte antes.
- **La lista de socios ahora filtra por `activo`**, así que el dado de baja desaparece de verdad de todas las pantallas.
- **Editar un socio** escribe en Supabase nombre, apellido, área, contrato y las dos fechas, y recién después sincroniza la planilla.
- **Las tres acciones quedan en Auditoría**, con el socio y el detalle de lo que cambió.
- **Verificado** en navegador con los dos caminos: un socio con 8 registros de historial queda `activo:false` y avisa «dado de baja · conserva 8 registro(s)»; uno sin movimientos se borra y avisa «Socio eliminado»; cancelar no ejecuta nada; y editar escribe los seis campos y deja el registro en Auditoría.
- Archivos: `js/supabase-config.js`, `js/socios.js`, `index.html`. `supabase-config.js?v=66`, `socios.js?v=42`, SW `fondo-admin-v125`, versión visible **v125**.

#### 2026-09-16 — Auditoría: el detalle ahora dice a qué socio afectó cada movimiento (SW v124)

- **Faltaba lo esencial.** Un «Actualizar Anticipo» mostraba *«Fecha: 2026-08-25 | Monto: $50.000»* y el responsable, pero **no de qué socio**. Lo mismo en varias acciones más. En una auditoría eso es justo lo que hace falta.
- **Se revisó cómo guarda el socio cada acción** y resultó que lo hace de cinco maneras distintas: un array `socios[]`, un `nombre` suelto, solo el `socio_id`, el id en `id_afectado`, o el nombre escondido dentro del texto del detalle. Ahora la pantalla las reconoce **todas** y resuelve el id contra la lista de socios, así que **los registros ya guardados también muestran el nombre**, sin tocar la base.
- **Resultado por acción:** *Eliminar Anticipo* y *Eliminar Extra* pasaban de mostrar «Socio ID: SOC-1764…» a **Marcela Muñoz** / **Yessica Vargas**; *Registrar RUT* y *Registrar Correo*, que no mostraban a nadie, ahora dicen el socio; *Cobrado — Archivar anticipos del socio* y *Eliminar Desglose Anticipo* lo sacan del texto; *Registrar Extra* lista los socios uno por uno con su monto, fecha y tipo (ausencia, etc.).
- **Dos acciones no guardaban el socio en absoluto y se corrigieron en el origen:**
  - **Actualizar Anticipo** no guardaba ni el id. Ahora lee la fila **antes** de actualizarla y registra socio y nombre.
  - **Editar Desglose Anticipo** guardaba solo la firma; ahora también el socio.
- **«Eliminar Documento» decía solo «Documento eliminado» y un id interno** — no servía para saber qué se borró. Ahora registra **el nombre del archivo, el socio y la categoría**, leídos antes de borrar.
- **Se completaron los 2 registros viejos de «Actualizar Anticipo»**, que eran los del caso reportado: el `uuid` del anticipo enlaza con el historial, así que se recuperó el socio — **Laura Trocel** ($50.000, 25/08) y **Carlos Perez** ($110.000, 12/08).
- **No se inventa un socio donde no lo hay:** *Cambiar PIN Personal* es de un responsable, no de un socio, y *Canje* guarda «CANJE» como nombre del comprobante; ninguno muestra socio.
- **Verificado** en navegador con una fila de cada forma real que hay en la base (nueve casos), incluidas las dos que no deben mostrar socio.
- Archivos: `js/auditoria.js`, `js/supabase-config.js`, `js/documentacion.js`, `index.html`. `auditoria.js?v=34`, `supabase-config.js?v=65`, `documentacion.js?v=34`, SW `fondo-admin-v124`, versión visible **v124**.

#### 2026-09-16 — Auditoría: el filtro de acción no filtraba de verdad (SW v123)

- **Síntoma:** elegir «Registrar Anticipo» no mostraba nada, y lo mismo con otras acciones.
- **Causa — el filtro era de mentira.** `getAuditoria` trae las **últimas 1000 filas** y el menú filtraba sobre ese trozo, en el navegador. Con **4.571 filas** en la tabla eso solo alcanza hasta el 7 de septiembre: «Registrar Anticipo» mostraba **29 de 182**, y acotando por fecha a un mes anterior daba **cero**, aunque los registros estuvieran ahí. Ahora, si hay acción, usuario o rango de fechas, **la consulta se hace en la base** (`getAuditoriaFiltrada`) y devuelve todo el historial, no el trozo cargado.
- **Causa — el menú estaba escrito a mano y no calzaba.** Tenía opciones que **no ocurren nunca** —«Editar Anticipo», «Agregar Socio», «Editar Socio», «Eliminar Socio», «Actualizar Saldo Anterior», «Cierre de Mes», «Agregar Batch Días PT»—, que siempre iban a mostrar cero. Y le **faltaban acciones reales y frecuentes**: «Cobrado — Archivar anticipos del socio» (112), «Sobre retirado» (74), «Registrar Extra» (36), «Registrar RUT» (27), «Registrar Correo» (25), «Eliminar Recaudación» (18), «Subir Documento» (16) y una docena más, que no se podían filtrar. Ahora el menú **se arma con las acciones que existen en la tabla**, cada una con su cantidad (`getAuditoriaAcciones`). Si la consulta falla, queda la lista fija como respaldo.
- **El detalle ahora dice a quién y quién.** «Registrar Anticipo» guardaba como detalle solo *«1 anticipo(s) — Total: $80.000»*: el nombre del socio estaba en el registro pero no se mostraba. Ahora cada fila lista **👤 socio · monto · fecha** —los tres si el registro trae varios— y **🧾 Responsable**, que es quien hizo el movimiento. Sirve para cualquier acción que involucre socios, no solo anticipos, porque unifica las tres formas en que se guarda el socio (`socios[]`, `nombre`, `socio_nombre`).
- **Verificado** en navegador: el menú se arma con las acciones reales y sus conteos; filtrar «Registrar Anticipo» encuentra los que **no estaban en el trozo cargado**; y acotando al 15 jul – 14 ago —el rango que antes daba cero— aparecen los registros con el socio, el monto y el responsable de cada uno.
- Archivos: `js/auditoria.js`, `js/supabase-config.js`, `index.html`. `auditoria.js?v=33`, `supabase-config.js?v=64`, SW `fondo-admin-v123`, versión visible **v123**.

#### 2026-09-16 — Sobres sin retirar: quién tiene plata guardada acá (SW v122)

- **El problema:** al cerrar el mes cada socio queda *cobrado* (se llevó la plata) o *en sobre* (quedó guardada). Ese estado vivía solo en `cierres_mes`, **que se vacía al reiniciar el período** — así que apenas se cerraba el mes se perdía de vista quién tenía plata sin retirar.
- **Panel nuevo «📩 Sobres sin retirar»** arriba de Meses Anteriores. Lee del **historial**, que no se vacía, así que el sobre sigue a la vista hasta que alguien lo retire. Muestra el total, agrupa por período —si queda uno de meses atrás, salta a la vista— y cada socio trae un botón **💵 Retiró** que lo pasa a cobrado. Los sobres de $0 no se listan: no hay nada que retirar. Queda registro en Auditoría.
- **Se recuperó quién quedó en sobre en septiembre.** El cierre fallido había dejado a los 67 socios como «en sobre». La respuesta estaba en la **auditoría**: la acción *«Cobrado — Archivar anticipos del socio»* se registra cada vez que alguien cobra, y entre las 16:26 y las 19:20 hay **49**. Con eso se restauró el estado real: **49 cobrados ($17.095.693) y 18 en sobre ($3.722.456)**, que suman los $20.818.149 de «a pagar» del período.
- **Verificado** en navegador con los 18 sobres reales: el panel los lista agrupados por período con su subtotal, marcar uno lo saca de la lista y actualiza el total, y cancelar la confirmación no ejecuta nada.
- Archivos: `js/meses-anteriores.js` (`sobres_cargar`, `sobres_retirar`), `js/supabase-config.js` (`getSobresPendientes`, `marcarSobreRetirado`), `index.html`. `meses-anteriores.js?v=33`, `supabase-config.js?v=63`, SW `fondo-admin-v122`, versión visible **v122**.

#### 2026-09-16 — Reparación de datos: período septiembre 2026

- Se reescribieron las **67 filas de SEPTIEMBRE 2026** en `cierres_mes_historial`, que eran las del cierre fallido, y se corrigió la foto `SEPTIEMBRE_2026` de `saldos_cierre_mes`. Se guardó copia del estado previo antes de tocar nada.
- **De dónde salió cada cifra.** La recaudación del período ya no está en la base, pero **sí en Carpetas** (`periodos_archivados`, 15/08–14/09): con sus 31 días y divisores se reconstruyó el valor punto y dio **$41.612** con **$33.855.300** recaudados — exactamente lo que dice el archivo, así que el método quedó validado antes de usarlo. El resto: `saldo_anterior` = remanente de agosto, `anticipos_total` = anticipos del período + la donación de cada socio (que el propio cierre fallido había dejado registrada), `remanente` = el saldo real ya reparado, y `a_pagar` como residuo para que cada fila cuadre.
- **Antes / después:**

  | | Cierre fallido | Reparado |
  |---|---|---|
  | Alcance | $0 | **$33.855.940** |
  | Saldo anterior | $32.193 | **$41.202** |
  | Anticipos | $262.000 | **$13.047.000** |
  | A pagar | $0 | **$20.818.149** |
  | Remanente | −$229.807 | **$31.993** |

- **Comprobado tras escribir:** las 67 filas cumplen `alcance + saldo anterior − anticipos = a pagar + remanente`, ninguna quedó con «a pagar» negativo, y el remanente de agosto ($41.202) encadena con el saldo anterior de septiembre.
- Las filas quedan marcadas con `reconstruido = true`, así que la vista de detalle muestra el aviso de que son cifras reconstruidas. Se repobló además el detalle de anticipos, que el cierre fallido había dejado vacío (35 socios con movimientos).
- **Un socio no se pudo reproducir al peso:** Florencia Vargas (Part-Time) — sus días PT cambiaron después del cierre, así que su alcance quedó ajustado en $638 para que la fila cuadre con su remanente real. En los demás la diferencia es de $1 por redondeo o cero.

#### 2026-09-16 — «Período ant.» mostraba la foto del cierre fallido (SW v121)

- **Síntoma:** el banner de Gestión decía *«Período ant. (septiembre 2026): −$229.807»* cuando el cierre de agosto-septiembre fue **+$31.993**.
- **De dónde sale ese número:** de `saldos_cierre_mes`, una foto del total de saldos que toma **«Reiniciar Anticipos»**. No la calcula el cierre: es una lectura de `saldos_socio` en el momento del reinicio.
- **Causa 1 — la foto se pisaba.** El guardado era un `upsert` con `onConflict: 'periodo'`. Al reiniciar los anticipos **una segunda vez**, la foto buena (**+$32.193**, guardada a las 20:39) quedó reemplazada por la del cierre fallido (−$229.807). Ahora **no se pisa una foto existente**: si el período ya tiene la suya, se conserva y queda anotado en Auditoría.
- **Causa 2 — comparaba peras con manzanas.** La foto sumaba **todos** los saldos, incluido Gastos Comisión, mientras que el total en vivo que va justo al lado **sí lo excluye** (`getTotalRemanentes`, porque retira completo y no lleva remanente). Ahora la foto también lo excluye: para septiembre son **$31.993 sobre 63 socios**, no $32.193 sobre 67.
- El guardado dejó de ser «lanzar y olvidar»: ahora se espera el resultado y los errores se ven.
- **Verificado** reproduciendo la lógica con los datos reales: la foto del cierre bueno da **31.993 / 63 socios**, y un segundo reinicio del mismo período **no la sobrescribe**.
- **Falta reparar el dato ya guardado:** la fila `SEPTIEMBRE_2026` sigue con −$229.807 y hay que dejarla en $31.993 / 63. No se tocó la base.
- Archivos: `js/supabase-config.js`, `index.html`. `supabase-config.js?v=62`, SW `fondo-admin-v121`, versión visible **v121**.

#### 2026-09-15 — Reutilizar un saldo del historial con un botón (SW v120)

- En **Saldo Mes Anterior → «📜 Ver historial de saldos guardados»**, cada registro tiene ahora un botón **«↩️ Usar»** que lo vuelve a dejar como saldo anterior del socio. Antes el historial solo se podía mirar: para deshacer un cierre mal hecho había que leer el monto y volver a escribirlo a mano, con el riesgo de tipearlo mal.
- El registro que **ya está puesto** se marca **● Vigente** y no ofrece botón. Si el mismo monto aparece más de una vez —porque se restauró uno antiguo—, solo la fila más nueva lleva el distintivo; las otras dicen *«= mismo monto»*, también sin botón.
- **La confirmación muestra los dos montos** antes de aplicar: el vigente, el que quedaría y cuándo se había guardado. Nada se borra: el cambio entra como un registro más del historial, con origen **↩️ Restaurado** para distinguirlo de un monto escrito a mano. Para eso `registrarSaldoAnterior` ahora acepta un `origen` en vez de grabar siempre `manual`.
- **Guarda contra el socio equivocado:** si se cambia de socio con el modal abierto, el botón no aplica nada y avisa. Aplicar un saldo al socio que quedó seleccionado por accidente sería un error silencioso.
- Al aplicar se refresca el panel del socio y el remanente en vivo.
- **Verificado** en navegador con el caso real de Andrés Bórquez (cierre bueno $205 → cierre malo −$9.795): al abrir, el −9.795 sale como Vigente sin botón y los otros dos con «Usar»; usar el vigente **no guarda nada**; cancelar la confirmación **no guarda nada**; aplicar el $205 guarda con `origen: restaurado`, deja el campo en 205 y repinta la lista correctamente; y con otro socio seleccionado **no ejecuta nada** y avisa.
- Archivos: `js/anticipos.js` (`saldoHist_usar`, `verSaldosAnterioresSocio`), `js/supabase-config.js`. `anticipos.js?v=58`, `supabase-config.js?v=61`, SW `fondo-admin-v120`, versión visible **v120**.

#### 2026-09-15 — Archivar donaciones: deja el período sin donaciones (SW v119)

- **Botón nuevo «📦 Archivar donaciones»** en Donaciones, junto al total juntado. Cierra las colectas del período y **deja a los socios sin donaciones**, que es lo que faltaba: hasta ahora los aportes solo se iban al reiniciar *ausencias*, y si quedaban vivos volvían a descontar en el período siguiente.
- **Qué archiva:** toda la colecta — aportes de socios, aportes externos y los retiros de caja. Borrar solo los de socios dejaría colectas a medias, con externos y entregas huérfanos.
- **No deja borrar sin respaldo.** Antes de tocar nada revisa que **cada colecta tenga su copia guardada en Documentación**. Si falta alguna, no archiva: la nombra y pide guardarla primero. Una vez archivados, los aportes se borran de la base y esa copia es lo único que queda.
- **Marca antes de borrar.** Primero escribe el `periodo` de cada fila y después borra. Si el borrado se corta a la mitad, lo que quede ya está marcado y **no descuenta** (el cálculo ignora las donaciones que no son del período en curso, desde la v118). El borrado va de a 200 filas para no armar una URL gigante.
- La confirmación **detalla exactamente qué se va**: cuántos aportes de socios y por cuánto, cuántos externos, cuántos retiros y de qué colectas. Al terminar se invalida la caché de saldos y se refresca el remanente en vivo. Queda registro en Auditoría.
- **Verificado** en navegador con los textos reales de la base (la colecta de Gonzalo Ojeda: 41 aportes de socios por $262.000, 2 externos, 2 retiros) en cuatro casos: sin copia guardada **bloquea y no toca nada**; con copia marca y borra las 45 filas con `periodo 2026-08-15`; al cancelar la confirmación no ejecuta nada; y sin donaciones avisa en vez de fallar.
- Archivos: `js/donaciones.js` (`don_archivarDonaciones`, `_donClavePeriodo`), `index.html`. `donaciones.js?v=41`, SW `fondo-admin-v119`, versión visible **v119**.

#### 2026-09-15 — Las donaciones seguían descontando después de cerrar el mes (SW v118)

- **Qué pasó.** Tras reiniciar los anticipos, un segundo cierre volvió a descontar **$262.000** de la colecta de agosto y dejó a **40 socios con saldo negativo**. El total de `saldos_socio` pasó de **+$32.193** a **−$229.807**.
- **Causa.** Una donación **descuenta del saldo igual que un anticipo**, pero no vive en la tabla `anticipos` sino en `extras`. «Reiniciar Anticipos» borra `anticipos` y **no toca `extras`** (eso solo lo hace «Reiniciar Ausencias»). Los 41 aportes de la colecta del 31 ago – 6 sep quedaron vivos, y el cierre siguiente los sumó otra vez como si fueran del período nuevo: `alcance 0 + saldo anterior − donación` = negativo.
- **Fix 1 — una donación solo descuenta dentro de su período.** `cierresMes_calcularSocio()` y `calcularRemanenteVivo()` ahora comprueban la fecha del aporte contra el período en curso (`_donEsDeEstePeriodo`). Aunque quede una fila olvidada, no puede volver a descontar. Ante una fecha ilegible o ausente **se cuenta igual**: es preferible descontar de más y que se note, a perder en silencio un descuento real.
- **Fix 2 — el reinicio de anticipos cierra las donaciones del período.** Marca `extras.periodo` de los aportes anteriores al período nuevo, igual que ya hacía con el desglose. **No las borra**: el detalle de la colecta se conserva y queda claro a qué período pertenece.
- **Verificado** en navegador: el filtro de fechas acierta en los bordes (14 sep fuera, 15 sep dentro, 14 oct dentro, 15 oct fuera) y tolera fechas con hora, vacías o ilegibles. Con tres socios de prueba y montos no redondos —para que el redondeo a miles no tape el resultado—: con el arreglo el remanente da **−7.500**; sin él habría dado **−16.500**, porque la colecta vieja seguiría descontando.
- **Los datos quedan por reparar.** El remanente correcto de cada socio está guardado en `cierres_mes.saldo_anterior` (suma **$32.193**, exactamente lo que había antes del cierre malo). Restaurar `saldos_socio.monto` desde ahí deja todo como estaba. **No se tocó nada en Supabase:** falta el respaldo.
- Archivos: `js/anticipos.js`, `js/supabase-config.js`, `index.html`. `anticipos.js?v=57`, `supabase-config.js?v=60`, SW `fondo-admin-v118`, versión visible **v118**.

#### 2026-09-15 — El informe de Montos Diarios mostraba el remanente en vivo, no el guardado (SW v117)

- **Pedido:** en la impresión de **Montos Diarios**, el bloque «Remanente por área» tiene que mostrar el **remanente guardado**, no el que estaba saliendo.
- **Qué mostraba antes:** el remanente **en vivo** (`calcularRemanenteVivo`), o sea la proyección de cuánto quedaría *si se cerrara hoy*. Ese número **cambia día a día** con cada recaudación que se carga, así que dos copias del mismo informe impresas con un día de diferencia no coincidían.
- **Qué muestra ahora:** el remanente **ya registrado al cerrar el mes** de cada socio — el que viaja al mes siguiente como saldo anterior (`saldos_socio.monto`, lo que escribe `registrarSaldoAnterior`). Es un dato cerrado: no se mueve hasta el próximo cierre.
- Se agregó `calcularRemanenteGuardado()` en `js/anticipos.js`, al lado del cálculo en vivo. **Agrupa igual** que el otro —mismas áreas, Part-Time aparte y GastosComisión fuera, que retira completo— para que las dos cifras sean comparables. Solo cambia de dónde sale el número.
- La cabecera del bloque lo dice: *«guardado en el último cierre · DD-MM-AAAA»*, con la fecha del último saldo registrado, y el pie indica sobre cuántos socios se calculó.
- **Verificado** en el navegador con los datos reales de la base: Máquinas **$12.410**, Mesas **$11.659**, Bóveda **$6.611**, Part-Time **$1.313**, total **$31.993** sobre 63 socios — idéntico a lo que devuelve SQL, y coincide con la suma de `remanente` en `cierres_mes`. Se comprobó además que en el informe ya no queda ninguna mención a «en vivo» ni «proyectado».
- Archivos: `js/anticipos.js`, `js/reports.js`, `index.html`. `anticipos.js?v=56`, `reports.js?v=44`, SW `fondo-admin-v117`, versión visible **v117**.

#### 2026-09-15 — El informe de anticipos desperdiciaba la hoja (SW v116)

- **Síntoma:** con 94 anticipos el informe imprimía 86 en la primera hoja —usada hasta un tercio— y mandaba los **8 restantes solos a una segunda hoja**.
- **Causa:** el corte estaba fijo en **43 filas por columna (86 por hoja)**, un número que no correspondía a lo que cabe de verdad en una A4 con esta hoja de estilos.
- **Se midió cuánto entra.** Con la impresión emulada en el navegador: fila **3,17 mm**, cabecera **16,4 mm**, total y pie **12,4 mm**. El tope real son **84 filas por columna**; a 86 recién salta de página. Se deja en **80** para tener holgura con los márgenes de cada impresora → **160 anticipos por hoja**, casi el doble que antes.
- **Reparto parejo:** si la hoja no va llena, las dos columnas se dividen por igual en vez de llenar la izquierda hasta el tope y dejar la derecha casi vacía. Los 94 anticipos quedan **47 y 47 en una sola hoja**.
- **Verificado** imprimiendo a PDF en A4: 94 → 1 hoja, 160 → 1 hoja, 200 → 2 hojas, 7 → 1 hoja, con la numeración corrida y sin saltos en los cuatro casos.
- Archivos: `js/desglose-anticipos.js`, `index.html`. `desglose-anticipos.js?v=38`, SW `fondo-admin-v116`, versión visible **v116**.

#### 2026-09-15 — El informe de anticipos mostraba el período partido en dos (SW v115)

- **Síntoma:** el informe del período **15 ago – 14 sep** no traía todos los anticipos. En la base había **94 ($13.047.000)**, pero el «Período Actual» mostraba **20** y el período archivado «15 Ago» mostraba **74**: ninguna de las dos vistas mostraba el período entero.
- **Causa.** El desglose decidía a qué período pertenece un anticipo mirando la columna `periodo`, y esa columna **no se llena de una vez al cerrar el mes, sino socio por socio** al marcar «cobrado» (`archivarAnticiposSocio`, que además no filtra por fecha). Resultado: los socios ya cobrados quedaban con `periodo = '2026-08-15'` y el resto en `null`, o sea el mismo período repartido entre dos vistas. Se verificó contra la base: 74 con `periodo` puesto y 20 sin él, todos con fecha entre el 17 de agosto y el 14 de septiembre.
- **Fix — el período lo define la FECHA, no la etiqueta de archivado.** Esa etiqueta ahora solo indica si el anticipo ya se cerró.
  - `getRetirosAnticipos` acepta `desde`/`hasta` y filtra por rango de fechas.
  - `getDesglosesPeriodos` deduce los períodos de la fecha de **todos** los registros, no solo de los archivados: así un período a medio cerrar no puede faltar en el selector.
  - El desglose pide siempre el rango 15→14 del período que se está viendo, esté cerrado o no.
- **Si el período nuevo todavía no tiene movimientos** —el día 15 recién empezado, por ejemplo— la sección **abre el último período que sí los tiene**, en vez de quedar en blanco. Esto reemplaza al parche anterior, que estiraba el rótulo del período actual para que calzara con los datos.
- **El aviso amarillo cambia de sentido:** ya no dice «hay registros que no se listan» (ahora se listan todos), sino cuántos anticipos del período ya están cerrados y cuántos no.
- **Verificado** en navegador con los datos reales de la base, período por período: actual **0**, 15 ago – 14 sep **94 · $13.047.000**, 15 jul – 14 ago **5 · $830.000** — los tres coinciden exactamente con lo que devuelve SQL. El informe impreso sale con **94 filas y total $13.047.000**.
- **Queda pendiente en los datos:** esos 20 anticipos siguen marcados como no cerrados. Ya se ven en el informe, pero para dejar el período cerrado del todo hay que usar el botón **Archivar**.
- Archivos: `js/desglose-anticipos.js`, `js/supabase-config.js`, `index.html`. `desglose-anticipos.js?v=37`, `supabase-config.js?v=59`, SW `fondo-admin-v115`, versión visible **v115**.

#### 2026-09-15 — Logotipo original recortado y recoloreado (SW v114 / Horarios v7)

- **Se revierte el redibujo.** El pedido era cambiar el color, no el dibujo, y el logotipo vectorial que hice antes no era el logotipo de la marca. Vuelve **el arte original, con su forma exacta**, y lo único que cambia es el color.
- **Cómo se recortó el fondo.** El archivo de origen es una foto de una maqueta: el escudo sobre una pared de metal cepillado con degradado. Los dos primeros intentos fallaron —quitar un color de fondo no sirve porque el fondo no es plano, y filtrar por brillo deja los reflejos del metal—. Lo que sí funcionó fue un **top-hat**: se estima el fondo como el **mínimo local** en una ventana más ancha que el trazo más grueso del logo, y se conserva lo que sobresale de ese fondo. El arte siempre es más claro que lo que lo rodea; la textura del metal, no.
- **Tres correcciones sobre ese método,** cada una medida antes de aplicarla:
  - Se usa **croma absoluto** (`max-min`) y no saturación relativa (`(max-min)/max`): en los píxeles oscuros del metal la relativa da valores altos solo por ruido, y eso dejaba un halo gris alrededor de todo el logo.
  - El umbral de luminancia no puede ser alto: el texto plateado «Carlos» **no es tan claro como parece** (p90 = 116) y quedaba semitransparente. El discriminante real es el relieve sobre el fondo local —el texto da ~88 y el metal junto a la sombra proyectada ~30—.
  - Los reflejos pegados al borde del escudo entran con alfa baja pero **nunca llegan a ser opacos**: se conserva solo lo que está a menos de 4 px de un píxel opaco.
- **El color:** se conservan los mismos tonos del original (el arcoíris rosa → cian → verde → amarillo) pero **más saturados y menos claros**, porque el neón original se lava sobre fondo blanco. Lo que era plata pasa a un gris azulado oscuro, que sobre blanco sí se lee.
- **Archivos:** `img/marca/cpn-marca.png` (520×480, 219 KB, fondo transparente) e `img/marca/cpn-iso-192/512.png` (solo el escudo). Se borran los SVG del intento anterior.
- **Mediana 3×3 sobre el alfa:** el texto plateado sale del JPEG con motas sueltas en el borde y se veía sucio al lado de «Nauto», que es de color. La mediana se come el punto aislado y respeta el trazo. Se probó además un **cierre morfológico** para rellenar la «C», que es la zona más oscura del texto: **se descartó** porque engorda las letras y cierra el ojo de la «a».
- Verificado en las **cinco pantallas reales** donde aparece —*Acerca de* de socios-comición, el pie del login de Horarios, propi.solicitada en claro y oscuro, y el pie de diario.propi— y a 240/190/120 px sobre blanco, gris claro y azul oscuro.
- Se corrigió de paso la **versión visible de `index.html`**, que seguía diciendo v110 mientras el Service Worker ya iba en v113.
- Archivos: `index.html`, `index2.html`, `sw.js`, `sw2.js`, `img/marca/`.
#### 2026-09-15 — El Desglose de Anticipos quedaba vacío el día 15 (SW v110)

- **Síntoma:** el 15 de septiembre el Desglose apareció **sin ningún anticipo**, con el mes todavía sin cerrar.
- **Causa — error que introduje yo en la v95.** Agregué un filtro que acotaba el listado al período **15→14 según el calendario**. El día 15 el calendario ya marca el período nuevo (15 sep – 14 oct), pero los **94 registros guardados** van del **17 de agosto al 14 de septiembre**: quedaron todos fuera del rango y desaparecieron de golpe.
- **El filtro nunca hizo falta.** La consulta ya recorta sola: para el período activo trae **solo lo no archivado** (`periodo is null`), y para uno archivado solo el de ese `periodo`. Mi filtro encima era redundante, y el día 15 pasó de redundante a dañino.
- **Además había leído mal el pedido original.** Era *«cuando genero el informe **no aparecen todos**»* — o sea que **faltaban** registros, por el tope de 300. Ese tope ya se había subido a 5000 y con eso alcanzaba; el filtro de período fue de más.
- **Arreglo:** se quita el recorte por fechas. Siguen funcionando los filtros que pone el usuario (nombre, desde, hasta).
- **El rótulo del período ahora sale de los datos, no del calendario:** con el mes abierto dice *«15-08-2026 al 14-09-2026»*, que es el período que realmente se está viendo. Si quedaran registros sin cerrar de más de un mes, el rótulo se estira hasta el último en vez de mostrar una fecha que miente.
- Probado con los 94 registros reales en seis escenarios: el día 15 sin cerrar, más adelante sin cerrar, recién cerrado, con anticipos del período nuevo, un período archivado y dos meses sin cerrar. **En ninguno se oculta un registro.**
- `desglose-anticipos.js?v=36`, `styles.css?v=110`, SW `fondo-admin-v110`, visible **v110**.

#### 2026-09-14 — Compartir el enlace de la App de Socios (SW v109)

- Desde la app de administración **casi nunca se entra** a la App de Socios: lo que se necesita es **mandarle el enlace a alguien**. El botón solo la abría, así que había que ir a la barra del navegador y copiar la URL a mano.
- **📱 App Socios** ahora abre un panel **🔗 Compartir enlaces** con la URL a la vista y tres acciones: **Compartir**, **Copiar** y **Abrir**.
- **📔 Diario se deja como estaba** — abre directo, que es como se usa —, pero su enlace también aparece en el panel por si hay que pasarlo.
- **Compartir usa el menú nativo del teléfono** (`navigator.share`), así que sale directo a WhatsApp o mensajes. Si el navegador no lo soporta, **cae en copiar**; y si el portapapeles está bloqueado —pasa fuera de HTTPS— **selecciona el texto** para poder copiarlo a mano. Nunca se queda sin salida.
- Cancelar el menú de compartir **no se trata como error**: se sale sin mensaje, en vez de mostrar una falla que no ocurrió.
- Las URLs viven en una sola constante (`APPS_ENLACES` en `utils.js`): si cambia un dominio, se edita en un lugar.
- Verificado en navegador a 390px y 1440px: el panel abre, muestra las dos URLs, **copiar deja el enlace en el portapapeles** (comprobado leyéndolo de vuelta), compartir cae en copiar cuando no hay `navigator.share`, y el botón Diario del encabezado sigue abriendo en pestaña nueva.
- `utils.js?v=33`, `styles.css?v=109`, SW `fondo-admin-v109`, visible **v109**.

#### 2026-09-14 — El Historial del socio se salía de la tarjeta (SW v108)

- **Esto era lo que deformaba la página**, y en la v107 no lo había encontrado: la tabla de **Historial** se desbordaba de la tarjeta blanca y los montos y los ✏️ se pintaban **afuera**, sobre el fondo gris.
- **Dos causas juntas:**
  1. La última celda trae `white-space: nowrap` **como estilo en línea** desde el JS, así que `−$100.000 ✏️` no podía partirse nunca.
  2. El Detalle de una donación es un párrafo entero («Donación: CON MOTIVO DEL SENSIBLE FALLECIMIENTO…»), que empuja el ancho mínimo de la tabla.
  Entre las dos, cuatro columnas no entraban en 390px y la tabla se salía.
- **Arreglo: en ≤640px cada fila pasa a ser una ficha** — fecha y tipo arriba con el monto a la derecha, y el detalle debajo ocupando todo el ancho. **No se achica nada ni queda scroll lateral: se acomoda a la pantalla.** En escritorio sigue siendo una tabla normal (`display: table` a 1440px, verificado).
- El `!important` en esa celda es necesario y está comentado: un estilo en línea le gana siempre a la hoja de estilos.
- **Revertido de la v107:** el tope de `46vh` en la lista de socios. Achicar la lista no correspondía — el problema no era su alto.
- Verificado con filas reales (anticipo, donación de motivo largo y ausencia) a 390, 360, 320 y 1440px: la tabla queda **dentro** del panel en las cuatro y no hay scroll horizontal.
- Regresión: 17/17 pestañas y 27/27 modales limpios.
- `styles.css?v=108`, SW `fondo-admin-v108`, visible **v108**.

#### 2026-09-14 — Anticipos y Ausencias: la ficha del socio deformaba la página en celular (SW v107)

- **Síntoma:** al seleccionar un socio, la ficha «agranda» la página y el layout se deforma.
- **Causa:** en celular la ficha aparece **debajo** del buscador. Al tocar un socio, la pantalla seguía mostrando la lista de 33 nombres y había que **rodar a ciegas** hasta encontrar la ficha, que quedaba a más de 1.000px de scroll. La página pasaba a ser larguísima sin que nada indicara adónde ir.
- **Tres arreglos:**
  1. **La pantalla salta a la ficha** al seleccionar el socio (solo en ≤768px; en pantalla ancha la ficha está al lado y ya se ve, así que no se toca).
  2. **`min-width: 0` en los hijos de `.gestion-layout`.** Los hijos de un grid traen `min-width:auto` y no bajan de su ancho mínimo de contenido: en pantallas de **320px la ficha se plantaba en 299px y sacaba 11px de scroll horizontal**. Ahora baja a 256px y entra.
  3. **La lista de socios se acota a 46vh** en celular (antes 420px fijos, media pantalla), para que no empuje tanto la ficha.
- Verificado: a 390px la ficha queda **arriba de todo** tras seleccionar; a 320px desaparece el scroll horizontal; y en 1440px **el escritorio no cambia** — sigue en dos columnas (280px + 1068px) y no hace ningún salto.
- **Falsa alarma descartada:** en la prueba aparecía *«Selecciona un socio para gestionar»* debajo de la ficha, pero era un artefacto del banco de pruebas — `seleccionarSocio()` ya lo oculta (`anticipos.js:2311`).
- Regresión: 17/17 pestañas y 27/27 modales siguen limpios a 390, 360 y 320px.
- `styles.css?v=107`, `anticipos.js?v=55`, SW `fondo-admin-v107`, visible **v107**.

#### 2026-09-14 — Ajustes reales para teléfono (SW v106)

- **Corrección de la nota anterior:** la auditoría de la v105 midió **solo desborde horizontal y tamaño de toques**. Eso verifica que nada se sale de la pantalla, pero **no** que el diseño esté pensado para un teléfono — y no lo estaba: era el layout de escritorio a escala 1:1. Declararla «responsiva» con esa evidencia fue una conclusión más amplia que la medición.
- **Lo que sí estaba mal, medido a 390px con datos reales:**

| | Antes | Después |
|---|---|---|
| Alto del encabezado | 189px | **144px** |
| Espacio antes del primer dato | 300px | **246px** |
| Resumen de Cierre de Mes | **se cortaba** (`$10.244.00…`) | completo |

- **El monto cortado era lo más grave**: el resumen venía en una sola línea con `ellipsis` y el total de anticipos terminaba en `…`. Un número a medias engaña más que una línea de más; ahora envuelve.
- **Encabezado compactado**: título y botones más chicos, fecha abreviada en celular (`lun, 14 sept` en vez de `lunes, 14 de septiembre de 2026`), que era lo que empujaba los botones a una tercera fila.
- **Se descartó una alternativa tras medirla:** poner los botones del encabezado en una sola fila deslizable bajaba a 75px, pero dejaba **tres botones fuera de la vista** —entre ellos «Cerrar sesión»—. Se prefirió que envuelvan compactos: 144px, pero todo visible de entrada.
- **Tarjetas más apretadas** en ≤640px (padding 14px), y los contadores del Estado de Cobros dejan de partirse dentro de la píldora.
- **Bug encontrado de paso: había DOS ojos superpuestos en el login.** El del HTML (`#pinEye`) y otro que `config.js` inyectaba en todo `input[type=password]`. El inyectado medía 31×25 y quedaba encima, interceptando el toque del bueno. Ahora no se duplica, y todos los ojos inyectados pasan a 44×44 de zona tocable.
- Regresión verificada: **17/17 pestañas y 27/27 modales** siguen sin desborde a 390, 360 y 320px.
- **Alcance honesto:** esto es un pase de ajustes medidos, no un rediseño móvil. El layout sigue siendo el de escritorio adaptado.
- `styles.css?v=106`, `config.js?v=99`, `app-init.js?v=99`, SW `fondo-admin-v106`, visible **v106**.

#### 2026-09-14 — Auditoría de responsividad en celular (SW v105)

- Se midió la app **en navegador**, elemento por elemento, a **390px (iPhone), 360px (Android) y 320px (pantalla chica)**: las 17 pestañas, los 27 modales y el login.
- **Resultado: 2 problemas reales, ambos corregidos.** El resto pasa limpio — 17/17 pestañas y 27/27 modales sin scroll horizontal en las tres anchuras.

**1. Auditoría sacaba scroll horizontal a toda la página**
- Las cuatro tarjetas de estadísticas usaban `grid-template-columns: repeat(4,1fr)` **fijo**. En un teléfono cada tarjeta quedaba en 71px y etiquetas como *«Eliminaciones»* o *«Usuarios activos»* no entraban, así que empujaban la fila. Desbordaba **54px a 390px, 84px a 360px y 124px a 320px** — peor cuanto más chica la pantalla.
- Ahora es `repeat(auto-fit, minmax(140px,1fr))`: se acomodan solas, **2 columnas en celular y 4 en pantalla ancha**.

**2. El 👁 del PIN era muy chico para el dedo**
- Medía **31×25px**; lo recomendado es 44×44. Se agrandó el **área tocable** a 44×44 sin cambiar el tamaño del ícono: se ve igual, se acierta mucho mejor. Verificado que sigue dentro del campo y que al tocarlo el PIN se revela.

**Falso positivo descartado:** la tabla de Auditoría mide 405px en un contenedor de 348px, pero vive dentro de un `overflow-x:auto` — ese scroll es **a propósito**, una tabla de 5 columnas no cabe en un teléfono. Se ajustó el script de auditoría para no marcar lo que está dentro de un contenedor con scroll propio.

- `styles.css?v=105`, SW `fondo-admin-v105`, versión visible **v105**.
- Archivos: `index.html`, `styles.css`.

#### 2026-09-14 — «Con turnos» podía esconder días sin horario («Trabaja»)

- **Consulta:** algunos socios figuraban como si tuvieran turnos cuando en realidad no los tenían.
- **Causa, revisada contra la base:** **cuatro de los cinco grupos usan el turno genérico «Trabaja»**, que **no tiene horario cargado** (`hora_inicio` y `hora_fin` en `NULL`). El ciclo marca esos días como ocupados, pero sin decir a qué hora se entra. Son **12 de los 16 socios** asignados a un grupo:
  | Grupo | Ciclo | Socios |
  |---|---|---|
  | AlexandraM, IvanM | Libre, Libre, **Trabaja ×6** | 2 |
  | Isaac, Marcela, Andres | Libre, Libre, **Trabaja ×6** | 2 |
  | Laura, Adrian, Darwin | Libre, Libre, **Trabaja ×6** | 4 |
  | PART-TIME | Libre ×4, **Trabaja ×3** | 4 |
  | CarlosP, MarioR, Carlos G | Libre, Libre, 18:30-23:30 ×6 | 4 |
- Los datos están **sanos**: se verificó que no hay grupos sin ciclo, ni ciclos apuntando a turnos borrados, ni asignaciones huérfanas. El problema es que la tarjeta de cobertura los contaba como «Con turnos» sin distinguir.
- **Ahora se avisa** en la tarjeta: *«⚠️ El ciclo tiene 6 pasos «Trabaja» sin horario: esos días marcan que trabaja, pero no a qué hora»*, y el resumen los cuenta como **«a medias»**. Solo se marca cuando quedan días que resuelve el ciclo — si el mes está cargado día por día, el ciclo no se usa y no hay nada que avisar.
- **También en la vista del socio:** al tocar un día sin horario, el modal ya no muestra la palabra sola; dice en ámbar *«Trabajas este día, pero todavía no hay horario cargado. Consúltalo con el supervisor»*.
- **Cómo se arregla de fondo:** editar el ciclo de cada grupo y reemplazar los pasos «Trabaja» por el turno con horario que corresponda (Turnos → el grupo → ciclo).
- Probado en navegador con los ciclos reales: un grupo con «Trabaja» y otro con horario real, más carga parcial encima.
- Archivos: `index2.html`.

#### 2026-09-14 — Marca nueva en toda la app: Carlos P. Nauto Interactive

- Se reemplaza el logotipo (`img/carlospn-logo.png`) por el nuevo, y **«CarlosPN Interactive» pasa a «Carlos P. Nauto Interactive»** en las 2 menciones de `index.html` (modal *Acerca de* y la línea de derechos reservados).
- El archivo mantiene el **mismo nombre**, así que todas las referencias existentes siguen sirviendo; se sube el cache-bust a `?v=2026` para que los dispositivos tomen el nuevo.
- **El logotipo nuevo es transparente** (el anterior tenía fondo blanco, 1408×768 sin alpha). El tratamiento por tema que ya existía —`mix-blend-mode: multiply` en claro, `invert(1) hue-rotate(180deg)` + `screen` en oscuro— **sigue funcionando igual** con un PNG transparente, así que no hubo que tocar CSS.
- **Fix en la app de Horarios:** el logotipo estaba puesto sin filtro sobre el fondo oscuro y el texto «Carlos P. Nauto», que es azul oscuro, quedaba con muy poco contraste. Ahora usa el mismo `invert + hue-rotate` que las otras apps.
- Verificado en navegador en los cinco contextos donde aparece: *Acerca de* de socios-comicion (claro), propi.solicitada en tema claro y oscuro, y diario.propi en el login (claro), el sidebar (siempre oscuro) y el pie.
- `styles.css?v=104`, SW `fondo-admin-v104`, versión visible **v104**.
- Archivos: `index.html`, `index2.html`, `sw.js`, `sw2.js`, `img/carlospn-logo.png`.

#### 2026-09-14 — Marca Carlos P. Nauto Interactive en la app de Horarios

- Se agrega la marca al **pie del login** de `index2.html`: el logotipo completo y la línea *«Sistema de Gestión de Horarios · 2026»*, separados por un divisor.
- **Va en el login y no en las pantallas de trabajo** a propósito: se ve al entrar, sin quitarle lugar a los turnos, que es para lo que la gente abre la app.
- **Assets nuevos en `img/marca/`**, preparados desde la imagen original (768×1376, logo centrado sobre negro):
  - `cpn-lockup.png` — logotipo completo, recortado al contenido y con **fondo transparente** (560×371, 117 KB). Sin quitar el negro habría quedado un rectángulo negro sobre el azul oscuro de la app.
  - `cpn-iso-512.png` / `cpn-iso-192.png` — solo el escudo, centrado en un cuadrado con margen, listo para usar como ícono.
  - La transparencia se calcula por brillo, no por corte duro, así los bordes del logo quedan suaves en vez de dentados.
- **Los íconos de la app (`horarios-192/512`) no se tocaron**: identifican a *esta* app en el teléfono. Si las tres apps llevaran el mismo logo de marca como ícono, se volverían indistinguibles en la pantalla de inicio. La marca dice **quién la hizo**, el ícono dice **qué app es**.
- `sw2.js` pasa a `horarios-mesas-v3` y cachea el logotipo.
- Verificado en navegador a 390×844: el logo se ve, ocupa 158×105 px y no agrega scroll a la pantalla de inicio.
- Archivos: `index2.html`, `sw2.js`, `img/marca/` (nuevo).

#### 2026-09-14 — Clave del supervisor: se puede cambiar, y la primera queda como recuperación

- Antes la clave de supervisor **se creaba una vez y no había forma de cambiarla**. Ahora, en la pestaña **🔐 Accesos**, la tarjeta *«Clave de supervisor»* tiene un botón **Cambiar**: pide la **clave actual**, después la nueva y la repite para confirmar.
- **Clave de recuperación:** la **primera** clave que se creó queda guardada aparte (`pin_inicial`) y **no se sobrescribe nunca**. En el login de supervisor aparece **«¿Olvidaste la clave?»**: con esa primera clave se entra y se define una nueva. Sirve tantas veces como haga falta.
- **Migración aplicada** en `horarios_pins`: columna `pin_inicial`, y como hasta hoy la clave no se podía cambiar, la que estaba guardada **es** la primera — se copió como clave de recuperación en las 7 filas existentes. Revertir: `alter table public.horarios_pins drop column pin_inicial`.
- **El valor de la clave de recuperación no se trae al navegador salvo cuando hace falta compararlo.** En el login solo se pregunta *si existe* (consulta filtrada que devuelve `usuario`, no el valor) para decidir si mostrar el enlace; el valor recién se consulta cuando la persona dice que la olvidó. Lo mismo en el panel: la lista de quién tiene clave usa dos consultas que traen **solo `usuario`**.
- **Fix de paso:** el botón «‹ Volver» de la pantalla del PIN **no hacía nada si había sesión abierta** (`if(sesion) return;`). Al cambiar la clave desde adentro eso dejaba la pantalla trabada; ahora devuelve a la app.
- **Sobre el almacenamiento:** las claves de esta app siguen guardándose en texto plano en `horarios_pins`, como estaban desde el principio — esto no lo empeora, pero tampoco lo arregla. Sirven para separar roles en un teléfono compartido, no para proteger datos sensibles; la plata y los saldos viven en la app principal. Pasarlas a hash es un trabajo aparte.
- Probado con una base simulada: cambio correcto, clave actual equivocada (no cambia nada), claves nuevas que no coinciden (no cambia nada), recuperación con la primera clave, y que la clave de recuperación siga intacta después de dos cambios.
- Archivos: `index2.html`.

#### 2026-09-14 — index2: pestaña Accesos (quién entró, quién creó su PIN) y cierre por inactividad

**Nueva pestaña 🔐 Accesos en el supervisor**

- **Quién ya creó su PIN**, sin ver el PIN. La consulta pide **solo la columna `usuario`**, nunca `pin`: el valor no sale de la base ni llega al navegador del supervisor. Se muestra únicamente **si existe** o no, con los que faltan primero y el total («2 sí · 3 todavía no»), más una línea aparte para el supervisor.
- **Historial de ingresos.** Se muestran los **últimos 6** —el tope pedido— con quién, hace cuánto, la fecha exacta, si entró como socio o supervisor, y **cuántas veces ha entrado en total**. Un botón despliega el historial completo.
- **Tabla nueva `horarios_accesos`** en Supabase (`id, socio_id, nombre, rol, created_at`), con índices por fecha y por socio, RLS activada y la misma política `anon` que el resto de las tablas `horarios_*`. **Guarda quién entró y cuándo; nunca el PIN ni nada derivado de él.** Para revertir: `drop table public.horarios_accesos`.
- El registro se escribe **sin `await`**: si falla, la persona entra igual. Un log de auditoría no debe poder dejar a nadie afuera.

**Cierre automático por inactividad (15 min)**

- Igual que en socios-comicion y propi.solicitada. Aviso en los **últimos 2 minutos** con la cuenta regresiva, y al cerrar avisa el motivo.
- El tiempo restante se calcula con la **hora real de la última actividad**, no restando un segundo por tick. Si el teléfono suspende la pestaña, un contador que resta de a uno se congela y la sesión quedaría abierta indefinidamente; así, al volver, el primer tick ya refleja el tiempo transcurrido de verdad y cierra si corresponde. Además se revisa al volver de segundo plano, sin esperar al próximo tick.
- Cualquier señal de que la persona sigue ahí (toque, tecla, scroll) reinicia la cuenta.
- Las pestañas del supervisor pasan de cuatro a cinco: se bajó el tamaño de letra para que entren en un teléfono angosto.
- Probado en navegador: el temporizador a los 5, 12,5, 13,5, 14,9 y 15,01 minutos (aviso, cierre y reinicio por actividad), y el panel con ocho accesos de ejemplo (tope de 6, despliegue completo, conteo por socio y el estado de los PIN).
- Archivos: `index2.html`.

#### 2026-09-14 — Vista del socio: detalle del día al tocar el calendario

- En **Soy Socio** los días del calendario no eran clicables (`pintarCalendario` recibía `null` como manejador). Ahora al tocar un día se abre una hoja inferior con el detalle, con el mismo estilo del resto de la app.
- **Es solo lectura**: el socio no puede cambiar su turno, así que el modal informa y nada más. Muestra **ENTRADA → SALIDA** en grande, con las horas del turno en una píldora del color correspondiente.
- **Lo que la grilla no puede decir por falta de espacio:** que un turno de noche **termina al día siguiente**. Bajo la salida va el día real (*«viernes 4»*, no *«jueves 3»*) y se agrega **🌙 Termina el viernes 4, al día siguiente**. En una celda de 47px eso no cabía; acá sí, y para un turno 20:30→04:30 es justo lo que se necesita saber.
- Los días libres muestran su nombre en grande (**LIBRE**, **LXF (7,5)**), vacaciones dice *«Día de vacaciones»*, y un día sin turno lo dice en vez de quedar vacío.
- **Flechas ‹ › para moverse entre días** sin cerrar el modal, limitadas al mes cargado — fuera de él las excepciones no están en memoria y el dato podría salir incompleto. En el día 1 y en el último, la flecha que sobra desaparece.
- Marca **HOY** cuando corresponde.
- Probado en navegador con los ocho tipos de día del mes real de un socio: turno que cruza medianoche, turno que no cruza, LIBRE, LXF, VACAC, sin turno, hoy, y el último día del mes; más la navegación con flechas y los bordes del mes.
- Archivos: `index2.html`.

#### 2026-09-14 — Acceso directo al usuario en el login

- En la lista de **«¿Quién eres?»** cada socio tiene ahora una **⭐**. Al marcarla, ese socio queda guardado **en ese teléfono** y la próxima vez aparece un botón grande **⭐ ACCESO DIRECTO** en la pantalla de inicio, que lleva derecho a su PIN sin buscarse entre 33 nombres.
- **El PIN se sigue pidiendo siempre.** El atajo acorta el camino al usuario, no la autenticación: un teléfono es personal pero puede prestarse.
- Se guarda **también el nombre**, no solo el id, para poder pintar el botón apenas abre la app sin esperar a que responda la base — si no, el atajo tardaría lo mismo que la lista.
- Se quita desde la **✕** del botón o volviendo a tocar la ⭐ del socio en la lista.
- **Si ese socio ya no está** (se borró o cambió de área), el botón no queda muerto: avisa, limpia el atajo y manda a la lista.
- **Detalle de implementación:** la ⭐ va dentro de la fila pero es un botón aparte con `stopPropagation`, porque tocarla no debe abrir el PIN de ese socio. Verificado.
- Probado en navegador en ocho pasos: sin acceso, marcar, que sobreviva a cerrar y reabrir, entrar por el atajo, reemplazarlo por otro socio, que la ⭐ no dispare el login, quitarlo con la ✕, y el caso del socio inexistente.
- Archivos: `index2.html`.

#### 2026-09-14 — Fix: la tarjeta de hoy mostraba el turno de ayer bajo el rótulo «HOY»

- **Reporte:** la tarjeta decía *«HOY · Lunes 14»* pero el horario grande era el del día anterior.
- **Qué pasaba:** mirando la app de madrugada del lunes, todavía dentro del turno que arrancó el **domingo 13 a las 19:30**, la tarjeta mostraba —bien— el turno en curso, pero con el encabezado *«HOY · Lunes 14»*. El número grande decía un día y el encabezado otro. Que el renglón chico aclarara *«turno que empezó anoche»* no alcanzaba: nadie lee la letra chica cuando arriba hay un número enorme. **El dato era correcto; el rótulo, no.**
- **Fix:** el encabezado describe ahora lo que muestra el número grande. Con un turno en curso dice **«EN TURNO · empezó el domingo 13»** (o «empezó hoy a las 20:30»), y el renglón de abajo pasa a mostrar **qué toca HOY** cuando ese turno termine — que es lo que hace falta saber a esa hora — en lugar de «mañana».
- **Tres defectos más, encontrados al probar el arreglo:**
  1. La cadena de condiciones había quedado partida en dos, y los ramos de abajo **pisaban** lo que calculaba el de arriba: con un turno de ayer en curso, el número grande terminaba mostrando el turno de **hoy** con el rótulo de ayer. Ahora es una sola cadena y el turno en curso manda.
  2. Con un turno en curso y **sin turno cargado para hoy**, la tarjeta **se caía** (`Cannot read properties of null`).
  3. Si el momento actual caía dentro del turno de ayer **y** del de hoy, se mostraba el de hoy pero con el texto «empezó anoche». Ahora el de hoy tiene prioridad y el rótulo coincide.
- Probado con el reloj congelado en seis escenarios, incluido el reportado: madrugada dentro del turno de ayer con hoy trabajado, con hoy LIBRE, con hoy sin cargar, turnos solapados, fuera de turno y en turno del propio día.
- Archivos: `index2.html`.

#### 2026-09-14 — Buscador de socio en el calendario del supervisor

- **«Ver calendario de un socio»** dejó de ser una lista desplegable. Con 33 socios de Mesas, en el teléfono había que rodar el selector hasta dar con el nombre.
- Ahora es un **campo de búsqueda que filtra mientras se escribe**, con la lista de resultados debajo y un **✕** para limpiar.
- **Filtra por nombre o apellido, en cualquier orden:** cada palabra escrita debe aparecer en el nombre completo, así que `perez carlos` encuentra a Carlos Perez igual que `carlos perez`. Sin distinguir mayúsculas ni tildes — `gonzalez` encuentra a *González*.
- Marca **«sin grupo»** en cada resultado, que es la señal de que a ese socio hay que cargarle los turnos.
- Con el campo vacío muestra los primeros 12 y avisa cuántos quedan; tocar fuera cierra la lista para que no tape el calendario.
- **El id del socio elegido vive en un campo oculto con el mismo `id` de antes** (`supVerSocio`), así todo lo que ya leía ese valor —el calendario, la importación de planilla, la tarjeta de cobertura— sigue funcionando sin tocarse. Los dos puntos que además escribían el nombre visible ahora llaman a `supPintarElegido()`.
- Si el socio elegido deja de existir (se borró o cambió de área), la selección se limpia sola.
- Probado en navegador con los 33 socios reales: nombre parcial, apellido, apellido+nombre invertido, sin tilde, con ñ y mayúsculas, prefijo que coincide con dos, y sin resultados. También elegir, limpiar y que el calendario se recalcule.
- Archivos: `index2.html`.

#### 2026-09-14 — Cobertura: se avisa cuando el ciclo está tapando una carga a medias

- **Consulta que originó esto:** un socio aparecía como *«Faltan 6 días: 25…30»*. Revisado contra la base, **la tarjeta tenía razón**: sus días 1–24 se cargaron a las 03:22 y los 25–30 en dos tandas posteriores (04:41 y 05:17). La captura es de antes de esas cargas. No había error.
- **Pero revisando el resto apareció algo que la tarjeta sí escondía.** Cuatro socios tienen el mes a medias — Camila Oyarzun y Carlos Perez 20/30, Carlos Gomez 28/30, Adrián González 29/30 — y **los cuatro están en un grupo**, así que salían listados como *«Con turnos»* sin más.
- **Por qué importa:** con grupo, el ciclo tapa cualquier hueco y nunca queda un día «sin turno». Si una importación de planilla quedó por la mitad, **los días que faltan los rellena el ciclo** y pueden no coincidir con la hoja. Es exactamente lo que se había notado antes en el calendario de un socio, con días que mostraban un turno distinto al de su planilla.
- **Ahora se avisa:** un socio con grupo y carga parcial aparece en ámbar con *«20 días cargados · los otros 10 los pone el ciclo: 1, 2, 9, 10…»*, y el resumen los cuenta aparte (**«a medias»**). Los que tienen grupo y nada cargado, o grupo y el mes completo, se distinguen también en el texto.
- No se los marca como error: grupo + excepciones puntuales es un uso legítimo. Lo que se hace es **mostrar la mezcla**, que antes era invisible.
- Probado en navegador con los cinco casos: sin turnos, incompleto sin grupo, con grupo y carga parcial, con grupo y mes completo, y cargado día por día sin grupo.
- Archivos: `index2.html`.

#### 2026-09-14 — index2: quién tiene turnos y a quién le faltan

- Tarjeta nueva arriba del panel **Calendario** del supervisor: **«Quién tiene turnos»**, con el resumen siempre a la vista (*«12 con turnos · 3 incompletos · 5 sin turnos»*) y el detalle al desplegarla. Antes no había forma de saberlo salvo abriendo socio por socio.
- **Tres estados, según cómo llega el turno en esta app:**
  - **Con turnos** — está en un **grupo** (el ciclo le cubre todos los días) o tiene el mes **cargado día por día**. Se indica cuál de los dos.
  - **Incompletos** — tiene algunos días pero no todos, que es lo que queda si una importación de planilla se cortó. **Se listan los días que faltan** (los diez primeros y cuántos más), que es lo accionable.
  - **Sin turnos** — ni grupo ni excepciones.
- **Los que faltan van primero**, porque son sobre lo que hay que actuar; los que ya están, al final.
- **Tocar un socio abre su calendario** en el mes que se estaba revisando y baja hasta él, para cargarle los turnos sin buscarlo de nuevo en el selector.
- Tiene su **propio navegador de mes**, independiente del calendario de abajo: sirve para revisar la cobertura del mes que viene antes de que empiece.
- **Una sola consulta para todos los socios** (`.in('socio_id', …)` acotada al mes), no una por cabeza.
- Probado en navegador con los tres estados a la vez: socios con grupo, uno con el mes completo día por día, dos incompletos (uno al que le faltan 8 días y otro 28) y uno sin nada.
- Archivos: `index2.html`.

#### 2026-09-14 — Importar planilla: se aceptan más formatos y se explica cuál usar

- **Medición previa (por qué no se vuelve al OCR):** se probó Tesseract con la imagen **preprocesada** (ampliada 2,6×, gris, umbral Otsu y umbral local adaptativo) y además emparejando cada línea contra el vocabulario cerrado de 6 turnos posibles. Mejor resultado: **9 de 30 filas correctas**, con solo 13 de 30 detectadas. Peor aún, el vocabulario cerrado **empeora el fallo**: convirtió `"2,5 Hrs 20 30 a04. 30"` en `7,5 Hrs 20:30 a 04:30` para un día que es **LIBRE** — un error que parece válido y pasaría la revisión. Queda descartado con datos.
- **El pegado desde Excel ya funcionaba y ahora está documentado.** Es el camino rápido: seleccionar las tres columnas del socio en la planilla original, copiar y pegar. El tabulador ya venía soportado; los datos entran exactos y sin escribir nada.
- **Dos formatos que fallaban y ahora entran:**
  - **CSV con `;`** (el separador que usa Excel en Chile, justo porque la coma es el decimal). Antes se descartaba: el patrón exigía un espacio después del separador.
  - **Guion en vez de «a»** en el rango — `20:30 - 04:30`, también con guion largo. Se acepta además `hasta`.
- **La coma sigue sin ser separador, a propósito:** en `7,5 Hrs` es el decimal, y tomarla partiría el turno por la mitad. Verificado que `7,5` queda intacto.
- **Ayuda desplegable en el propio diálogo** («¿Cómo tengo que ordenar los datos?») con el orden de las columnas, los separadores válidos, los turnos que entiende y el atajo de Excel.
- Verificado con 18 formatos de entrada distintos: los 18 se interpretan bien (papel, Excel con y sin día de la semana, celdas con espacios, CSV, barra vertical, guion corto y largo, minúsculas sin tildes, punto decimal, LIBRE, LXF, VACAC, y encabezados que se descartan solos).
- Archivos: `index2.html`.

#### 2026-09-14 — Tarjeta de HOY en la vista del socio

- Al abrir la app, **lo primero que se ve es qué toca hoy**. Antes había que buscar el día dentro de la grilla del mes, que es justo lo que uno no quiere hacer a las seis de la mañana para saber si entra o no.
- Muestra en grande el **horario del día** (`20:30 a 04:30` con sus `7,5 Hrs`), o **LIBRE**, o **LXF (7,5)**, con el color del turno y una franja arriba.
- **Distingue el momento del día:** *«entras a las 20:30»* antes del turno, **EN TURNO** mientras está en curso, y *«turno terminado»* después.
- **Los turnos que cruzan la medianoche están contemplados.** A las 02:00 el día ya cambió, pero la persona sigue dentro del turno que arrancó ayer a las 22:30: la tarjeta mira también el turno de ayer y en ese caso muestra **EN TURNO · «turno que empezó anoche»** con el horario correcto. Sin esto, a esa hora la app habría mostrado el turno del día nuevo, que todavía no empezó.
- Segunda línea con **MAÑANA**, para saber de noche si al otro día se entra y a qué hora.
- Si no hay turno cargado lo dice y remite al supervisor, en vez de quedar en blanco.
- **La tarjeta usa su propia consulta** (ayer, hoy y mañana): tiene que seguir mostrando el día de hoy aunque se esté navegando por otro mes, y «mañana» puede caer en el mes siguiente.
- Probado en navegador con el reloj congelado en 12 escenarios: libre, LXF, antes de entrar, en turno, en turno desde anoche, turno terminado, justo al entrar y justo al salir, madrugada, sin turno y sin mañana cargado.
- Archivos: `index2.html`.

#### 2026-09-14 — Vista lista con el formato de la planilla de papel

- La lista pasa a leerse **igual que la hoja impresa**: tres columnas — **día de la semana completo · número · turno** — y el turno escrito tal cual: `7,5 Hrs 20:30 a 04:30`. Antes decía `14 LU · 20:30 a 04:30`, que obligaba a traducir de cabeza al cotejar contra el papel.
- **Las horas ("7,5 Hrs") no están en la base**: se calculan como la **duración del turno menos media hora de colación**. Comprobado contra la planilla en los cuatro turnos en uso: 20:30→04:30, 22:30→06:30 y 19:30→03:30 dan 8 h brutas → **7,5**; 18:30→23:30 da 5 h → **4,5**. Los cuatro calzan. Si algún turno tuviera otra colación, se cambia en un solo lugar: la constante `PL_COLACION_HRS`.
- El cálculo contempla los turnos que **cruzan la medianoche** (20:30 → 04:30 son 8 horas, no −16).
- Los días libres van en **bloque oscuro**, como en la hoja, y las filas alternan tono para seguir el renglón con la vista.
- **Etiqueta corta y larga por turno:** la celda del calendario tiene 47px y necesita la corta (`LXF`); la lista y la leyenda tienen espacio y usan la completa (`LXF (7,5)`). Para la corta se recorta el paréntesis final antes de truncar — cortar «LXF (7,5)» a la mitad quedaba peor que quitarle el paréntesis.
- El turno `LibreXF` se renombró a **`LXF (7,5)`** en `horarios_turnos`, que es como figura en la planilla. Para revertir: `update horarios_turnos set nombre='LibreXF' where id='tmrcib4eu1klx'`.
- **Verificado renglón por renglón contra la foto de la planilla de un socio: 30 de 30 idénticos.** Sin texto cortado a 390px ni a 360px, y sin desbordes en la grilla.
- Archivos: `index2.html`.

#### 2026-09-14 — index2: el día de hoy queda claro sin tapar el turno

- **Defecto que había:** el día de hoy **reemplazaba** el borde de color del turno por uno celeste (`esHoy ? '2px solid #38bdf8' : borde del turno`). Justo el día que más se mira era el único sin su pista de color, y el borde pasaba de 1px a 2px, distinto del resto.
- **Ahora el número de hoy va en una píldora celeste maciza.** Se ve de inmediato, ocupa la misma línea (no empuja nada) y **el borde sigue siendo el del turno**, así que no se pierde información.
- El contorno de la celda usa `outline` en vez de `border`: outline **no ocupa espacio**, así la celda de hoy mide exactamente igual que las demás. Verificado: 47×62 px, idéntica al resto.
- **Botón «Hoy» en la cabecera del mes**, que aparece **solo cuando se está mirando un mes que no es el actual**. Navegando hacia atrás o adelante es fácil perder de vista dónde uno está parado y creer que el calendario muestra la semana en curso. En el mes actual no aparece, para no agregar ruido.
- En la **vista lista** el día de hoy ya venía marcado (fondo, borde y etiqueta HOY); se verificó que sigue funcionando.
- Vale para las dos apps: el supervisor y la del socio comparten `pintarCalendario` y la etiqueta del mes.
- Archivos: `index2.html`.

#### 2026-09-13 — index2: se retira la lectura por foto · calendario legible

**1. Retirada la importación por foto**
- Se quitan los botones de cámara y galería, el recortador y la llamada a la Edge Function. La lectura de la planilla por imagen no llegó a un resultado utilizable y se descarta.
- **Se conserva la importación por texto**, que funciona, no cuesta nada y valida igual (día de la semana contra el calendario, turno contra los existentes, mes que rueda solo). Ahora es la vista principal del diálogo, no una sección plegada.
- El archivo `supabase/functions/leer-planilla/index.ts` queda en el repo, y la función sigue desplegada en Supabase pero **ya no se llama desde ninguna parte**. Sin la clave no puede gastar nada; se puede borrar cuando se quiera.

**2. Calendario: el horario ahora se lee**
- **Causa de la ilegibilidad:** el nombre del turno *es* el rango (`18:30-23:30`), y once caracteres a 9px en una celda de 47px se partían en dos líneas apretadas.
- **La celda se parte a propósito:** la **entrada** grande (12px, en el color del turno) y la salida debajo, más chica y atenuada. La entrada es el dato que uno busca — *«¿a qué hora entro el jueves?»*. La celda deja de ser cuadrada y crece a 62px de alto.
- **Franja de color arriba** de cada día: identifica el turno de un vistazo, sin leer.
- **Leyenda del mes** debajo del calendario (antes solo la veía el socio, no el supervisor): únicamente los turnos que ese socio hace ese mes, con el rango completo, un punto de color y **cuántos días** cae cada uno, más el total de **trabajados y libres**. Antes listaba todos los turnos del sistema, incluidos los que el socio no hace.
- **Vista lista** (botón 📋/🗓, se recuerda la elección): una fila por día — `14 LU · 20:30 a 04:30` — con el fin de semana sombreado y el día de hoy marcado. En un teléfono se revisa el mes de corrido mucho mejor que en la grilla.
- **Fix:** los días libres se veían todos iguales. `LibreXF` (libre por feriado) mostraba **LIBRE**, idéntico a un libre de ciclo, y en la leyenda salían dos chips «LIBRE» indistinguibles. Ahora cada libre muestra su nombre; las etiquetas largas achican la letra en vez de desbordar la celda.
- Verificado en navegador con el mes real de un socio a 390px y 360px: ninguna celda con texto desbordado y sin scroll horizontal.
- Archivos: `index2.html`.

#### 2026-09-12 — Fix: el 503 de la función se perdía y la app culpaba al despliegue

- **Síntoma:** con la función ya desplegada, subir una foto mostraba *«La lectura de fotos todavía no está activada»*, que apunta al despliegue cuando el problema era otro.
- **Diagnóstico por logs del servidor:** la función **arranca bien** (`booted 31ms`, sin errores) y responde **`POST → 503`**. Ese 503 era el `SIN_CLAVE` de la propia función, o sea: **el secret `ANTHROPIC_API_KEY` no estaba cargado**.
- **Causa del mensaje equivocado:** elegí **503** para «falta la clave», que es el mismo código con el que la plataforma de Supabase señala *worker caído*. La pasarela sustituye esas respuestas por la suya, **sin cabeceras CORS**, el navegador la bloquea y `fetch` revienta con `TypeError` — que mi código interpreta como «no desplegada».
- **Fix:** la función responde **siempre 200** y el motivo viaja en el campo `error`. Un código de estado que la pasarela pueda reinterpretar no sirve para transportar el detalle; el `error` sí llega siempre.
- **Casos nuevos con mensaje propio:** `CLAVE_INVALIDA` (Anthropic rechazó la clave: mal copiada, revocada o con espacios) y `SIN_SALDO` (la clave sirve pero la cuenta no tiene créditos). La clave se manda con `.trim()`, que es el error de copiado más común.
- Archivos: `index2.html`, `supabase/functions/leer-planilla/index.ts`. Desplegada la **v3** en el proyecto SOC.

#### 2026-09-12 — Planilla: subir imagen desde la galería y recortarla antes de leer

- Antes el campo de foto tenía `capture="environment"`, así que en el teléfono **solo dejaba abrir la cámara**. Ahora hay dos botones: **📷 Tomar foto** y **🖼️ Subir imagen** (galería, capturas, lo que sea).
- **Recorte antes de enviar.** Al elegir la imagen aparece con un marco ajustable: se arrastran las cuatro esquinas o el marco entero para dejar solo la tabla. Recortar mejora el acierto del lector (menos mesa, menos borde de hoja) y manda menos imagen.
- Botones **↻ Rotar** (las fotos salen de costado seguido), **⤢ Todo** (vuelve a la imagen completa) y **✕ Quitar**.
- La rotación se **hornea en un canvas** apenas se aplica, así el recorte es siempre un rectángulo simple sobre esa imagen. Arrastrar matrices de rotación por todo el cálculo es donde estos recortadores se equivocan.
- Se envía **solo la zona recortada**, a 1600px de lado máximo y JPEG 0.88.
- **Tres defectos encontrados y corregidos durante la prueba en navegador:**
  1. **Las asas de abajo quedaban fuera de la pantalla.** El lienzo se escalaba solo por el ancho y una planilla del mes es muy alta: en el teléfono no había forma de agarrar las esquinas inferiores. Ahora se escala por el lado que más apriete, para que entre entera.
  2. **La primera medición del alto salía mal**, y el lienzo quedaba al doble de lo que debía. Se reajusta después de que el layout se asienta, y se usa `visualViewport` en vez de `innerHeight`, que miente mientras la barra de direcciones del teléfono aparece o se esconde.
  3. **Los listeners de `window` se acumulaban** con cada foto elegida. Ahora se sueltan antes de volver a enganchar (verificado: quedan en 4 tras cuatro fotos, y en 0 al cerrar).
- Verificado en navegador a 390×844, 360×740 y 820×1180: la planilla entra entera, las cuatro asas quedan al alcance, sin scroll horizontal, y el JPEG exportado coincide con la zona elegida (proporción 0,456 vs 0,455).
- Archivos: `index2.html`.

#### 2026-09-12 — LXF es libre completo · función de lectura desplegada

- **Corrección de criterio:** `LXF (7,5)` es un **día libre completo**. Las 7,5 que trae al lado son **solo de referencia** (las horas que habría tocado), no un turno trabajado. Antes lo estaba contando como día que paga horas.
  - El turno **LibreXF** pasó a `es_libre = true` en `horarios_turnos` (antes `false`). Ahora el calendario lo pinta en verde como día libre, igual que un LIBRE normal, y no aporta horas.
  - Se mantiene como turno **aparte de LIBRE**, para poder distinguir un libre por feriado de uno de ciclo.
  - `plBuscarTurno('LIBRE')` ahora busca el turno **por nombre** antes que por `es_libre`: con dos turnos libres, un `find()` suelto podía devolver LibreXF por error.
  - Efecto en la planilla de septiembre de Carlos Pérez: **9 días libres y 22 trabajados (156 hrs)**, no 8 y 23 (163,5) como se había calculado antes.
- **`leer-planilla` quedó desplegada** en el proyecto SOC (`verify_jwt: false`, igual que `push-notify` y `pin-auth`). Solo falta cargarle la clave: `supabase secrets set ANTHROPIC_API_KEY=…`. Mientras no la tenga, responde `SIN_CLAVE` y la app muestra exactamente ese aviso con el comando.
- **Se descartó el OCR gratuito en el navegador (Tesseract.js).** Probado sobre la foto real de la planilla: convierte `04:30` en `04:40` y `4,5` en `4,2` — errores que *parecen válidos* y pasarían la revisión —, y destruye casi todas las filas en itálica gris (8 de 31 días). No es aceptable para turnos.
- Archivos: `index2.html`, `supabase/functions/leer-planilla/index.ts`.

#### 2026-09-12 — index2: importar la planilla mensual desde una foto o texto

- Nueva opción en el **panel Calendario del supervisor**: *📸 Importar planilla del mes*. Se elige el socio, el mes, y se sube la foto de la planilla (o se pegan las filas como texto); los turnos quedan cargados **día por día** en `horarios_excepciones`.
- **Nunca se guarda a ciegas.** Primero se muestra la tabla completa con el turno detectado en cada día, y recién al confirmar se escribe. Un `20:30` leído como `70:30` sería un turno equivocado todo el mes.
- **Dos verificaciones automáticas**, que son las que hacen esto confiable:
  1. **El día de la semana tiene que calzar con el calendario real.** Si la planilla dice *Lunes 20* y el 20 cae domingo, la fila se marca — casi siempre significa que el número se leyó mal.
  2. **El turno tiene que existir.** Un horario imposible (`70:30`) no encuentra turno y queda marcado en vez de guardarse.
  Toda fila marcada se puede corregir a mano desde una lista, o dejarse en *omitir*.
- Los turnos se buscan **por horario contra los que ya existen** (`hora_inicio`/`hora_fin`), no por ids fijos: no se crean turnos duplicados ni hay nada que mantener a mano. `LIBRE` va al turno con `es_libre`; `LXF (7,5)` a **LibreXF**; `VACAC` al de vacaciones.
- **El mes rueda solo:** cuando el número del día vuelve a 1 al final de la planilla, esa fila se asigna al mes siguiente (la planilla de septiembre termina en el 1 de octubre).
- El formato tolera lo que suele variar: con o sin el día de la semana, comas o puntos decimales (`7,5` / `7.5`), y separadores de hora `:` o `.`. Las líneas que no son días (el nombre, el mes) se descartan solas.
- **La foto se lee en el servidor, no en el navegador** (`supabase/functions/leer-planilla/index.ts`): la clave del modelo de visión vive en los secrets de Supabase y **nunca baja al front**. La función solo lee la imagen y devuelve texto — no escribe en la base. La imagen se achica a 1600px antes de subirla.
- **Mientras la función no esté desplegada**, la app lo dice con un aviso claro y la carga por texto funciona igual. Para activarla: `supabase secrets set ANTHROPIC_API_KEY=...` y `supabase functions deploy leer-planilla --no-verify-jwt`.
- **Fix (mismo día):** ese aviso no aparecía. Cuando la función no existe, Supabase responde 404 **sin cabeceras CORS**, el navegador bloquea la respuesta y `fetch` falla con `TypeError: Failed to fetch` — el chequeo de `r.status === 404` nunca llegaba a correr. La app mostraba el error rojo genérico *«No se pudo leer la foto… probá con más luz»*, que apuntaba al lado equivocado. Ahora el caso se detecta en el `catch` del propio `fetch` y cada situación tiene su mensaje: **no desplegada** (con los comandos), **sin conexión**, **401/403** (sugiere `--no-verify-jwt`) y error real de lectura. Los cinco caminos probados en navegador.
- Probado con la planilla real de un socio (31 filas, septiembre 2026): las 31 se reconocen, los 6 turnos calzan con los que ya existen, y los dos casos de error inducidos (hora imposible y día de semana que no calza) se marcan como corresponde.
- Archivos: `index2.html`, `supabase/functions/leer-planilla/index.ts` (nuevo). No toca la app principal ni su Service Worker.

#### 2026-09-11 — Donaciones: retiro de caja duplicado · Configuración en tres columnas (SW v103)

**1. "Retirado de la caja" mostraba el doble (duplicidad real en los datos)**
- En la colecta del fallecimiento de la madre del anfitrión Gonzalo Ojeda aparecía **$524.000 retirados** cuando de la caja salieron **$262.000**. Revisado contra la base: en `extras` hay **dos filas `DONACION_ENTREGA` de $262.000**, misma fecha (05-09), distinto `id`.
- **Causa:** el egreso se registró **dos veces, con dos versiones distintas de la app**. El primero (08-09 04:41) con la lógica de la **v91**, que solo descontaba la caja y dejaba la marca del retiro — no llegaba a ANTICIPOS (Nube). El segundo (08-09 05:40) con la versión actual, que sí hace el circuito completo (anticipo + desglose + marca + recibo). Cada uno dejó su propia marca.
- **ANTICIPOS (Nube) está bien:** hay **un solo** anticipo de $262.000 y **un solo** desglose. Lo que estaba mal era el **cartel** de "Retirado de la caja", que sumaba las dos marcas.
- **Ojo con el arqueo:** las dos versiones descuentan los billetes del conteo, así que **la caja se descontó dos veces** ($262.000 de menos). Conviene revisarlo en el arqueo del día.
- **Lo que se arregló en la app:**
  - Los **retiros se listan uno por uno** al abrir la colecta, cada uno con su fecha, quién lo hizo y un **🗑 para anularlo** — antes no había forma de corregir un retiro mal cargado desde la app.
  - **Aviso en rojo** cuando hay retiros repetidos (mismo monto y misma fecha) o cuando lo retirado supera lo juntado, con el borde de la colecta marcado. Ya no se suma en silencio.
  - Al registrar un egreso, un retiro **idéntico** (mismo motivo, monto y fecha) queda **bloqueado**: es casi siempre el mismo cargado dos veces. Sacar la plata en varias veces sigue permitido — con otra fecha o monto.
  - Anular un retiro borra **solo la marca**: no devuelve billetes al arqueo ni quita el monto de ANTICIPOS (Nube). Se avisa en el propio confirm para no dejar creyendo que se deshizo todo el egreso.

**2. Configuración del Sistema en tres columnas**
- Igual que Notas Admin: **menú** a la izquierda · **Seguridad** (PIN + clave de recuperación) al centro · **Responsables autorizados** a la derecha.
- PIN y clave van juntos porque son lo mismo — cómo se entra al sistema — y Responsables, que es una lista, se lleva su propia columna.
- Las columnas tienen **tope de ancho** (620px + 400px) y el conjunto se centra: son formularios cortos, y estirarlos a todo el monitor dejaba campos enormes para escribir un PIN de cuatro dígitos.
- Bajo 1280px se apilan como antes. Verificado en navegador a 1440px y 390px, sin scroll horizontal.

- Archivos: `js/donaciones.js`, `index.html`, `styles.css`. `js/donaciones.js?v=14`, `styles.css?v=103`, SW `fondo-admin-v103`, versión visible **v103**.

#### 2026-09-11 — Notas Admin en tres columnas para computador (SW v102)
- La sección estaba encerrada en una columna de 700px centrada: en un monitor quedaba el formulario arriba, la lista abajo y **mucho espacio vacío a los lados**.
- Ahora en computador se reparte en **tres columnas**: **menú** a la izquierda · **✏️ Nueva Nota** al centro · **📋 Notas guardadas** a la derecha.
- El formulario lleva **ancho fijo** (400px, 440px en pantallas muy anchas) porque no crece, y la lista de notas se queda con **todo el espacio que sobra** — que es la que necesita el ancho.
- La columna del formulario **acompaña al hacer scroll** (`sticky`), así se puede escribir una nota mientras se revisa la lista. Con **su propio alto máximo y scroll**, para que al abrir *⭐ Destacar para socios* se llegue igual hasta el botón Publicar (el problema que tuvo la columna de Anticipos en la v99).
- **En celular y tablet no cambia nada:** bajo 1280px vuelve a ser una sola columna, primero el formulario y después las notas.
- Verificado en navegador a 1440px, 1280px y 390px: tres columnas en computador, una sola en celular y **sin scroll horizontal** en ninguno.
- Archivos: `index.html`, `styles.css`. `styles.css?v=102`, SW `fondo-admin-v102`, versión visible **v102**.

#### 2026-09-11 — Saldos por período: un registro por socio · Cambistas dentro de Mesas (SW v101)

**1. Saldos anteriores por período — solo el de la fecha más reciente**
- Si a un socio se le guardó el saldo **más de una vez dentro del mismo período**, la lista los mostraba todos y el total del período los sumaba a los dos, como si fueran dos socios distintos.
- Un segundo registro no es un saldo aparte: es una **corrección** del primero, porque había una diferencia. El que vale es el **último**.
- Ahora, por cada socio y dentro de cada período, se deja **un solo registro: el de la fecha más reciente**. El total del período y el conteo de socios pasan a ser los correctos.
- Los anteriores **no se ocultan sin avisar**: el socio queda marcado **✏️ corregido**, con **de cuánto venía** debajo del monto, y la cabecera del período dice cuántos se corrigieron. El historial completo del socio sigue disponible en **📜 Saldos anteriores** (botón del panel del socio), que no cambia.
- Casos contemplados: registros que llegan desordenados, **empate exacto de fecha y hora** (gana el guardado después), socios sin `socio_id` (se agrupan por nombre) y el mismo socio en **períodos distintos** (no se mezclan).

**2. Cambistas va incluido en Mesas también en Anticipos y Ausencias**
- El buscador de socios de **Anticipos y Ausencias** mostraba *Mesas (Cambistas)* como un **área aparte**, mientras que en **Gestión de Socios** —que es como corresponde— los cambistas van **dentro de Mesas**. La misma área quedaba partida en dos según dónde se mirara.
- **Cambistas no es un área: es una sub-área de Mesas.** Ahora se agrupa igual que en Gestión de Socios: **Mesas (Planta)** o **Mesas (Part-Time)** según el contrato del socio.
- Para no perder de vista quién es cambista, cada uno lleva la etiqueta **💱 CAMB** junto a su nombre (equivale al *💱 Cambistas* de la tarjeta en Gestión de Socios).
- Verificado que las dos secciones agrupan **idéntico** en los 8 casos (Mesas planta y part-time, Cambistas planta y part-time, «Mesas Cambistas», Máquinas, Bóveda y Gastos Comisión).
- El *Remanente en vivo* ya sumaba bien los cambistas dentro de Mesas (`_remAreaNorm`); esto alinea el listado con ese mismo criterio.

- Archivos: `js/anticipos.js`, `js/socios.js`. `js/anticipos.js?v=54`, `js/socios.js?v=41`, SW `fondo-admin-v101`, versión visible **v101**.

#### 2026-09-11 — Fix: el Remanente en vivo no coincidía con el del cierre (SW v100)
- **Síntoma:** el **Remanente en vivo** del banner de *Anticipos y Ausencias* mostraba un total **más alto** que el que después salía al cerrar el mes.
- **Causa:** "en vivo" tiene que responder *«cuánto quedaría si se cierra hoy»*, pero el cálculo del banner no era el mismo que el del cierre real (`cierresMes_calcularSocio`). Tenía **tres diferencias**, y las tres inflaban el total:
  1. **No descontaba las donaciones.** Al cerrar, lo aportado a una colecta se descuenta igual que un anticipo; en vivo no se estaba restando.
  2. **Descartaba anticipos repetidos** (misma fecha y mismo monto se tomaban como uno solo). Dos anticipos de $3.250 el mismo día son dos anticipos, y el cierre los cuenta por separado.
  3. **Filtraba los anticipos por período.** El cierre suma **todos** los anticipos cargados; el filtro dejaba fuera los de antes del día 15 y esos montos desaparecían del descuento.
- **Fix:** el cálculo en vivo replica ahora paso a paso el del cierre — suma todos los anticipos sin descartar repetidos ni filtrar por fecha, agrega las donaciones a lo pedido, y reparte con la misma regla (`a pagar` en múltiplos de $1.000, el resto es remanente; si el saldo queda negativo, el remanente es ese negativo).
- **Por qué el error se notaba poco en algunos socios:** el remanente es justamente *lo que sobra de los miles*, así que una diferencia de monto redondo ($20.000, $15.000) se la comía el redondeo y no se veía. Se notaba con montos no redondos y con los saldos negativos, donde no hay redondeo que la absorba.
- **Verificado** contra el cálculo del cierre en 8 casos (planta con anticipos, socio con donación, dos anticipos iguales el mismo día, saldo negativo, Part-Time, montos no redondos y Gastos Comisión excluido): los dos dan **exactamente** el mismo remanente. Con el cálculo anterior, 4 de esos 8 socios diferían.
- No cambia el desglose por área de los chips ni la exclusión de *Gastos Comisión* (se retira completo, no deja remanente).
- Archivos: `js/anticipos.js`. `js/anticipos.js?v=53`, SW `fondo-admin-v100`, versión visible **v100**.

#### 2026-09-10 — Fix: la columna de Anticipo y Ausencias quedaba cortada (SW v99)
- **Causa:** esa columna quedó **fija al hacer scroll** (`position: sticky`) en el layout de cuatro columnas de la v79. Una columna fija que es **más alta que la pantalla** deja su parte de abajo inalcanzable: se queda pegada arriba y el scroll de la página no la mueve, así que el final del formulario de Ausencias no se podía ver.
- **Fix:** la columna tiene ahora **su propio alto máximo y su propio scroll** (`max-height: calc(100vh - 32px)` + `overflow-y: auto`). Sigue acompañando al hacer scroll, pero se puede llegar hasta el final de *Anticipo* y de *Ausencias*.
- Se agregó `overscroll-behavior: contain`, para que al llegar al final de la columna el scroll no se contagie a la página, y un poco de aire a la derecha para la barra de desplazamiento.
- **Mismo arreglo preventivo en Arqueo de Caja:** la columna de *Resultados* tenía exactamente el mismo `sticky` sin alto máximo, así que con muchas denominaciones se habría cortado igual.
- Los globos de ayuda (el botón **?**) no se ven afectados: usan `position: fixed`, así que ningún contenedor con scroll los recorta.
- Archivos: `styles.css`. `styles.css?v=99`, SW `fondo-admin-v99`, versión visible **v99**.

#### 2026-09-08 — El aviso nombra el día que falta (SW v98)
- Cuando falta **un solo día**, el título lo dice con nombre y fecha: **«Falta agregar la recaudación del Lunes, 7 de septiembre»**, en vez de solo *«Falta la recaudación de 1 día»*.
- Con varios días muestra el conteo y el detalle en los chips.
- El texto de apoyo se ajusta al singular y sigue indicando que se carga en diario.propi.
- Archivos: `js/recaudacion.js` (`_recPintarFaltantes`). `recaudacion.js?v=51`, SW `fondo-admin-v98`, versión visible **v98**.

#### 2026-09-08 — El aviso de recaudación faltante se ve en todas las secciones (SW v97)
- **Se revierte el recorte al período que había puesto la v96.** Un día sin recaudación de un **período ya cerrado** igual hay que saberlo para poder ingresarlo — es justo el caso de la captura del usuario, donde faltaba el **jueves 30-07** estando en septiembre. Vuelve la ventana de **45 días hacia atrás**.
- **La tarjeta ahora se ve en TODAS las secciones**, como la de presencia y la de actividad: `#recFaltantesCard` se mueve al área principal en `initLayout`, tanto en escritorio como en celular. Antes solo estaba dentro de *Montos Recaudados*, así que había que entrar a esa pestaña para enterarse.
- Se mantienen las mejoras de la v96: el título dice **«Falta la recaudación de N días»** y el aviso también aparece arriba de Montos Recaudados, además de junto al historial.
- Sigue sin avisar cuando aún no hay datos cargados, y nunca revisa antes del primer día que trajo la consulta.
- Verificado reproduciendo el caso de la captura (falta el 30/07 estando en septiembre → lo muestra) más cinco escenarios: sin datos, todo al día, falta ayer, falta un día del mes pasado, y un día de hace más de 45 días.
- Archivos: `index.html` (`#recFaltantesCard`), `js/app-init.js` (layout), `js/recaudacion.js`. `recaudacion.js?v=50`, `app-init.js?v=50`, SW `fondo-admin-v97`, versión visible **v97**.

#### 2026-09-08 — El aviso de recaudación faltante ahora se ve y dice qué falta (SW v96)
- **Mensaje explícito.** Antes decía *«Falta por recaudar · Hay 1 día sin recaudación registrada»*. Ahora el título es directo: **«Falta la recaudación de 1 día»** (o de N días), con los días como chips y una línea que dice dónde cargarlos.
- **Se muestra arriba de la sección, no solo abajo.** Estaba únicamente junto al historial por fecha, muy por debajo de las tarjetas de estadísticas — había que bajar bastante para verlo. Ahora aparece **también al principio de Montos Recaudados**, y el de abajo se mantiene, que es donde se corrige.
- **Ventana acotada al período.** El escaneo se limita al **período actual (del 15 en adelante)** en vez de arrastrar hasta 45 días hacia atrás, que podía cruzar el corte de mes. Nunca revisa antes del primer día que trajo la consulta, para no marcar como faltantes días que sí tienen recaudación pero no vinieron cargados.
- **No avisa si aún no hay datos:** al abrir la app, antes de que llegue la consulta, no aparece nada — si no, saldría el período entero como faltante.
- Verificado sobre siete escenarios: sin datos, período completo salvo ayer, un día del medio, dos días, todo al día, lista que arranca a mitad de período e historial largo. En todos responde lo esperado.
- Archivos: `js/recaudacion.js` (`_recDiasFaltantes`, `_recPintarFaltantes`), `index.html`. `recaudacion.js?v=49`, SW `fondo-admin-v96`, versión visible **v96**.

#### 2026-09-05 — Desglose de Anticipos: todo se maneja dentro del período 15 → 14 (SW v95)
- **Causa 1 — el listado no estaba acotado al período.** El desglose traía **todos** los registros sin archivar, mezclando el período actual con los anteriores. El informe salía con fechas de más de un mes, y como el orden es por creación, los del período quedaban repartidos entre medio de los viejos.
- **Causa 2 — había un tope de 300 registros.** Si la cuenta pasaba de ahí, el resto simplemente no llegaba, y el informe salía incompleto sin ningún aviso. El tope subió a 5.000.
- **Fix:** el período manda. Se calcula el rango real —**del 15 al 14 del mes siguiente**— y el listado se acota a esas fechas **antes** de aplicar los filtros de búsqueda. El informe usa esa misma lista, así que hereda el recorte.
- **Los registros sin fecha utilizable no se descartan:** se siguen mostrando, para poder corregirlos en vez de que desaparezcan sin aviso.
- **El rango queda a la vista:** una línea sobre el listado dice *«Período 15/08/2026 al 14/09/2026 · N registros · Total $X»*, y el encabezado del informe lleva las mismas fechas.
- El aviso de registros de períodos anteriores ahora explica **cuántos son y que no se listan** porque quedan fuera del período, invitando a archivarlos.
- Verificado sobre los bordes: con fecha 05/09 el rango es 15/08 → 14/09; el día 15 salta al período siguiente; el día 14 todavía pertenece al anterior; y febrero cierra bien (15/01 → 14/02). Del set de prueba, el 14/08 y el 15/09 quedan fuera y los tres del período más el que no tiene fecha se listan.
- Archivos: `js/desglose-anticipos.js` (`_dsgRangoPeriodo`, `_dsgRangoVis`, `dsg_filtrar`, `dsg_cargarHistorial`, `dsg_informe`), `index.html`. `desglose-anticipos.js?v=35`, SW `fondo-admin-v95`, versión visible **v95**.

#### 2026-09-05 — El egreso de donación pasa a ser general, con buscador de motivo (SW v94)
Segunda corrección de forma: en la v92 quedó como una tarjeta **dentro del panel del socio**, o sea que había que seleccionar un socio antes. Pero el egreso **no es de un socio**: es de una colecta.

- **Ahora es general.** Botón **💝 Egreso de donación** siempre visible en *Anticipos y Ausencias*, arriba del buscador. No hace falta tener ningún socio seleccionado.
- **El motivo se busca:** campo con autocompletado de las colectas registradas. Se escribe y van apareciendo; también se puede escribir un motivo distinto, porque el egreso no obliga a que la colecta exista.
- **El monto se escribe a mano**, siempre en blanco al abrir. Al reconocer el motivo se muestran los totales de esa colecta **solo como referencia** —total juntado, de socios (está en la caja), de ajenos (no pasó por caja) y si ya tuvo un retiro—, pero la app no rellena el monto.
- Si el motivo no coincide con ninguna colecta, avisa para revisar cómo está escrito, sin bloquear.
- Se mantiene todo lo de la v93: **descuenta los billetes de la caja**, **suma a ANTICIPOS (Nube)**, queda en Desglose de Anticipos e **imprime el recibo** con folio `DON-`.
- **Se unificó el código:** quedaba una implementación duplicada (la tarjeta y el modal). Ahora hay una sola.
- Verificado: el buscador ofrece la colecta, la referencia muestra $283.000 juntados de los cuales $267.000 son de socios, las cuatro validaciones responden bien, y un egreso de $267.000 baja la caja por el desglose exacto y sube la nube de $80.000 a $347.000 sin tocar el balance de ningún socio.
- Archivos: `index.html` (botón general y modal con buscador), `js/donaciones.js`, `js/anticipos.js`. `donaciones.js?v=13`, `anticipos.js?v=52`, SW `fondo-admin-v94`, versión visible **v94**.

#### 2026-09-05 — El egreso de donación se comporta igual que un anticipo (SW v93)
Faltaba que el egreso hiciera todo lo que hace un anticipo, no solo bajar la caja.

- **Imprime el recibo** con el mismo formato y el mismo diálogo de una o dos copias (copia socio / copia administración). Folio propio con prefijo **DON-**, para distinguirlo de los `ATC-` de anticipos.
- **Suma a ANTICIPOS (Nube)**, y por lo tanto al total que el arqueo agrega al conteo para cuadrar contra lo esperado. Sin esto, la caja bajaba pero nada compensaba esa salida y el arqueo quedaba corto por ese monto.
- **Descuenta de la caja** las cantidades exactas de billetes retiradas (ya venía de la v92).
- **Queda en Desglose de Anticipos** con su detalle de billetes, y aparece en vivo si esa sección está abierta.
- Refresca los totales del período igual que al registrar un anticipo.

**Cómo se logra sin afectar a ningún socio:** el egreso se guarda como un anticipo con un `socio_id` propio, `DONACION`. Los totales suman por período sobre todas las claves, así que entra en la cifra de la nube; pero el balance de cada socio se calcula leyendo **su propia** lista de anticipos, y ninguno tiene ese id. Los aportes ya se descontaron a cada donante al registrarlos en Donaciones.

**Un desajuste que esto abría, y quedó cerrado:** el informe **Detalle de Anticipos** recorre los socios, así que un anticipo con id `DONACION` habría quedado fuera y su total ya no cuadraría con ANTICIPOS (Nube). Se agregó al final del informe una línea **EGRESOS DE DONACIÓN**, con lo que ambos números vuelven a coincidir.
- Verificado: con dos anticipos ($50.000 y $30.000) y un egreso de donación ($267.000), la nube marca **$347.000**, el informe también, la caja baja exactamente por el desglose y ninguno de los dos socios ve alterado su descuento.
- Archivos: `js/donaciones.js` (`don_egresoManual`), `js/reports.js` (`informeAnticipos`). `donaciones.js?v=12`, `reports.js` +1, SW `fondo-admin-v93`, versión visible **v93**.

#### 2026-09-05 — El egreso de donación pasa a Anticipos y Ausencias, con monto manual (SW v92)
Corrección de ubicación y de forma respecto de la v91: se había puesto como un botón en la barra superior de Gestión, con la colecta elegida de una lista y el monto calculado por la app. Lo pedido era **una opción dentro de Anticipos y Ausencias** y **hacerlo a mano**.

- **Tercera tarjeta en el panel del socio**, junto a *Anticipo* y *Ausencias*: **💝 Egreso de donación**. Se quitó el botón de la barra superior.
- **El monto se escribe a mano.** La app no lo calcula ni lo precarga — sigue siendo quien registra el que decide cuánto sale.
- El motivo también es texto libre, con las colectas existentes como **sugerencias** (no obliga a elegir una).
- Pide el **desglose de billetes** y exige que cuadre con el monto, porque es exactamente lo que se descuenta del conteo del arqueo.
- **Deja claro que no toca el balance del socio:** lo dice en la propia tarjeta y en la confirmación. Los aportes ya se le descontaron a cada donante al registrarlos en Donaciones; esto solo saca el efectivo de la caja.
- Si el motivo coincide con una colecta que ya tuvo un retiro, avisa antes de registrar otro.
- Las colectas siguen mostrando su estado (**✅ Retirado** / **⏳ Pendiente**) y conservan su botón *💵 Egreso de caja* en la sección Donaciones.
- Verificado: las cuatro validaciones (sin monto, sin motivo, sin desglose, desglose que no cuadra) responden bien, y con un retiro de $267.000 la caja baja exactamente por el desglose sin alterar el saldo del socio.
- Archivos: `index.html` (tarjeta), `js/donaciones.js` (`don_egrMInit`, `don_egresoManual`), `js/anticipos.js`. `donaciones.js?v=11`, `anticipos.js?v=51`, SW `fondo-admin-v92`, versión visible **v92**.

#### 2026-09-05 — Donaciones: egreso de la colecta descontado de la caja (SW v91)
Faltaba cerrar el círculo del dinero. Lo que aportan los socios **no sale de su bolsillo**: se les descuenta del balance, así que ese efectivo **ya está en la caja**. Cuando se le entrega la colecta al beneficiado, esa plata sale — y si no se registraba, el arqueo dejaba de cuadrar.

- **Botón nuevo 💝 Egreso de donación** en la fila de acciones de *Anticipos y Ausencias*, y también **💵 Egreso de caja** en cada colecta de la sección Donaciones.
- El modal muestra los tres números que importan: **total juntado**, **de socios (está en la caja)** y **de personas ajenas (no pasó por caja)**.
- **El monto viene precargado con el subtotal de socios**, que es lo que de verdad hay que sacar del conteo: lo que aportó gente de fuera del fondo lo entregaron directo y nunca entró a la caja. Es editable por si el caso es otro.
- Pide el **desglose de billetes** y exige que cuadre con el monto, porque es exactamente lo que se descuenta del conteo del arqueo.
- Al confirmar descuenta de la caja por el mismo camino que un anticipo pagado (`aq_aplicarBilletesAnticipo`), queda en la auditoría y avisa si esa colecta **ya tenía un retiro registrado**.
- Cada colecta muestra ahora su estado: **✅ Retirado de la caja: $X** o **⏳ Pendiente de retirar de la caja**.

**Dos errores encontrados al probarlo, antes de publicar:**
- La marca `[entrega]` no se recortaba del motivo, así que el retiro caía en una **colecta distinta** y la original nunca aparecía como entregada.
- `_donDatosColecta()` no excluía las entregas, con lo que el retiro **se sumaba al total juntado y al subtotal de socios** — el comprobante habría mostrado el doble.
- Ambos corregidos y verificados: con 2 aportes de socios ($15.000), 1 externo ($20.000) y 1 entrega ($15.000), el total juntado queda en **$35.000**, se listan **3 aportes** y el retiro se registra sin descontarle a ningún socio.
- Archivos: `js/donaciones.js`, `index.html`. `donaciones.js?v=10`, SW `fondo-admin-v91`, versión visible **v91**.

#### 2026-09-05 — El comprobante ahora corta las hojas por su cuenta (SW v90)
Tercer intento sobre el mismo problema, y esta vez atacando la raíz: **el reparto entre hojas ya no lo hace el navegador**.

- **Por qué seguía fallando:** v88 y v89 cambiaron *cómo* se dibujan las filas (tabla → bloques) y le pidieron al navegador que no las partiera, pero **quien decidía dónde termina cada hoja seguía siendo él**. Al llegar al borde seguía descartando la entrada que quedaba justo ahí.
- **Fix:** el comprobante se arma en **hojas explícitas**. Se cuentan las líneas (fila = 1, encabezado de área = 2, cabecera de columnas = 1, subtotal = 1) con un tope de **39 líneas por hoja** — 28 en la primera, porque el título, el motivo y los indicadores ocupan 11 — y se inserta un salto de página real. El navegador ya no elige nada.
- **Al continuar un área en la hoja siguiente** se repiten su encabezado —marcado *(continuación)*— y la fila de columnas, para no perder el contexto.
- **El bloque de cierre** (resumen, nota, firmas y pie) no se parte: si no cabe en lo que queda, arranca en hoja nueva.
- **Línea de verificación al pie:** *«Este comprobante lista 44 de 44 aportes»*. Si alguna vez no cuadrara, lo dice en rojo en el mismo papel.
- Verificado sobre cinco escenarios, incluido el caso real de la impresión (27 Mesas + 9 Máquinas + 5 Bóveda + 1 Cambistas + 2 externos) y un área sola de 100 aportantes: **ninguna hoja pasa del tope y no falta ni una entrada** en ninguno.
- Archivos: `js/donaciones.js`. `donaciones.js?v=9`, SW `fondo-admin-v90`, versión visible **v90**.

#### 2026-09-05 — Fix definitivo: el comprobante ya no puede perder filas (SW v89)
El intento anterior (v88) no bastó: en el papel seguía imprimiéndose hasta el aporte **40** y saltando al **42** — la fila 41, la quinta de Bóveda, caía justo en el corte entre hojas y desaparecía, aunque el subtotal decía «5 aportes».

- **Causa de fondo:** el listado se armaba con `<table>`. Cuando una tabla se parte entre páginas, el navegador fragmenta las filas por su cuenta y **puede descartar la que queda en el borde**. Ajustar `overflow`, `table-layout` y las reglas de corte —lo que se probó en v87 y v88— reduce el problema pero **no lo elimina**.
- **Fix:** el listado dejó de usar tablas. Cada línea es ahora un **bloque independiente** (`div` en grilla CSS) con el mismo aspecto: columnas alineadas, bordes y cabecera. El navegador reparte bloques de a uno y **no descarta ninguno**.
- **Los subtotales ahora dicen cuántos aportes tienen** — *SUBTOTAL BÓVEDA — 5 aportes* —, así una fila faltante se detecta contando, sin depender de la vista.
- Los nombres largos ya no se cortan con «…»: se acomodan en dos líneas dentro de su columna.
- La cabecera de columnas no puede quedar sola al final de una hoja.
- Verificado reproduciendo el caso real de la impresión (27 Mesas + 9 Máquinas + 5 Bóveda + 1 Cambistas + 2 externos = 44): las 42 filas de socios salen numeradas del 1 al 42 **sin saltos**, y las 2 de externos completas.
- Archivos: `js/donaciones.js` (armado del comprobante y su CSS). `donaciones.js?v=8`, SW `fondo-admin-v89`, versión visible **v89**.

#### 2026-09-05 — Fix: al imprimir se saltaban filas (del 40 al 42) (SW v88)
- **Causa:** las celdas de las tablas usan `overflow:hidden` + `white-space:nowrap` para recortar los nombres largos con «…», y la tabla usa `table-layout:fixed`. Esa combinación, **al paginar**, hace que el navegador **descarte filas enteras** en el borde entre páginas en vez de pasarlas a la hoja siguiente. Por eso la numeración saltaba del 40 al 42: la fila 41 sí estaba en el documento, pero no se pintaba.
- **Fix:** solo al imprimir, las celdas dejan de recortar (`overflow:visible`, `white-space:normal`) y la tabla pasa a `table-layout:auto`. En papel conviene el nombre completo en dos líneas antes que perder una fila; en pantalla el recorte con «…» sigue igual.
- **Se aplicó también a los informes de `reports.js`** (Detalle de Anticipos, Montos Diarios, Socios y Puntos), que tenían exactamente el mismo patrón y por lo tanto el mismo defecto latente. De paso recibieron la impresión de fondos de color, la cabecera repetida por hoja y las filas que no se parten al medio.
- Verificado generando un comprobante de **57 aportantes** con apellidos largos: la numeración va del 1 al 57 **sin un solo salto**.
- Archivos: `js/donaciones.js`, `js/reports.js`. `donaciones.js?v=7`, `reports.js` +1, SW `fondo-admin-v88`, versión visible **v88**.

#### 2026-09-05 — Fix: el comprobante de donación se cortaba al imprimir (SW v87)
Eran **dos problemas distintos** que daban el mismo síntoma: datos que no aparecían en el papel.

**1 · Las barras de color salían en blanco**
- Los títulos van en **texto blanco sobre fondo de color** (el motivo, las cabeceras de área, el bloque de externos, el total del resumen). Los navegadores **no imprimen fondos** salvo que se les pida, así que ese texto blanco quedaba sobre papel blanco: **invisible**.
- Se agregó `print-color-adjust: exact`, con lo que los fondos se imprimen y el texto vuelve a leerse.

**2 · El final de la hoja quedaba cortado**
- `.area` estaba marcada como **"no partir"** (`page-break-inside: avoid`). Con pocos aportantes andaba, pero al crecer la lista la tabla supera el alto de la hoja y el navegador **la recorta** en vez de pasarla a la página siguiente — y con ella se perdía todo lo que venía después: la nota de respaldo, las firmas y el pie.
- Ahora la tabla **sí se parte**, pero con cuidado: la cabecera no se separa de sus filas, **la cabecera se repite en cada hoja**, y ninguna fila se corta al medio. La nota, las firmas y el pie tampoco se parten.
- El tamaño de hoja pasó de **oficio fijo** a `size: auto`. Con un tamaño fijo, si la impresora tiene carta o A4 el navegador escala o recorta, y lo primero que se pierde es justamente el final de la página.
- Verificado generando el comprobante con 14 socios y 6 externos: están las siete reglas de impresión y todo el contenido de cierre.
- Archivos: `js/donaciones.js` (CSS del comprobante). `donaciones.js?v=6`, SW `fondo-admin-v87`, versión visible **v87**.

#### 2026-09-05 — PIN Diario: vista en dos columnas (SW v86)
- Mismo mosaico que Montos Recaudados y Desglose. El botón **▦ Dos columnas** va al final de la fila de áreas (Mesas · Máquinas · Técnicos · Cambistas), y se pinta azul cuando está activo.
- **Encendido por defecto** en pantalla ancha, con su propia preferencia guardada. Bajo **1100 px** el botón no aparece y la lista sigue en una columna.
- El ancho mínimo por tarjeta es de **400 px**, así que en un notebook quedan **dos columnas** y en un monitor grande tres, sin saltos bruscos.
- Las tarjetas traen `margin-bottom` inline, que dentro de una grilla sobraba y dejaba doble separación; se anula solo dentro del mosaico.
- La vista se re-aplica al final de cada render, porque la lista se repuebla entera al cambiar de área.
- Archivos: `index.html` (botón), `js/diario-pins.js` (`dp_aplicarVista`, `dp_toggleVista`), `js/app-init.js`, `styles.css`. `diario-pins.js?v=34`, `app-init.js?v=49`, `styles.css?v=86`, SW `fondo-admin-v86`, versión visible **v86**.

#### 2026-09-05 — Fix: el mosaico de Desglose Anticipos no se aplicaba (SW v85)
- **Causa:** `#dsg-lista` traía `style="display:flex;flex-direction:column"` **escrito en el HTML**. Un estilo inline le gana siempre a la hoja de estilos, así que anulaba el `display:grid` del mosaico y la lista seguía en una sola columna aunque el botón cambiara de estado. Es el mismo tropiezo del panel del socio en la v79.
- **Fix:** el apilado base se movió del HTML al CSS, donde la clase `.mosaico` sí puede reemplazarlo.
- **Columnas que se acomodan solas:** en vez de fijar dos columnas y saltar a tres en 1700 px, ahora se usa `repeat(auto-fill, minmax(…))` — el mismo criterio del mosaico de socios. Caben las que entren según el ancho real: dos en un notebook, tres o cuatro en un monitor grande, sin saltos bruscos.
- **El mosaico queda encendido por defecto** en Montos Recaudados y en Desglose, que es lo que se esperaba al pedirlo. Apagarlo es un clic y la preferencia se guarda; solo queda apagado si se apagó a mano.
- Archivos: `index.html`, `styles.css`, `js/recaudacion.js`, `js/desglose-anticipos.js`. `recaudacion.js?v=48`, `desglose-anticipos.js?v=34`, `styles.css?v=85`, SW `fondo-admin-v85`, versión visible **v85**.

#### 2026-09-05 — Dos columnas en Desglose Anticipos y tres en Donaciones (SW v84)

**Desglose de Anticipos — vista mosaico**
- Mismo botón **▦ Dos columnas** que Montos Recaudados, en la barra morada junto a *Actualizar*. Los desgloses pasan a ir uno al lado del otro, y desde **1700 px** a tres columnas.
- Opcional, se recuerda entre sesiones y con su propia preferencia, aparte de la de Montos Recaudados. Bajo **1100 px** el botón no aparece.
- La vista se re-aplica al final de cada render, porque la lista se repuebla entera al recargar o al cambiar de período.

**Donaciones — tres columnas**
- Antes todo iba en una columna larguísima: había que bajar hasta el final para ver las colectas ya registradas. Ahora, desde **1280 px**:

  | 1 · Menú | 2 · Cargar la colecta | 3 · Colectas registradas |
  |---|---|---|
  | barra lateral | resto del ancho | 400 px (460 desde 1700 px) |

- La columna de colectas **queda fija al hacer scroll**, con su propio desplazamiento. Eso se apoya directamente en el aviso de repetidos de la v82: se ve quién ya aportó mientras se cargan los montos nuevos, sin perder de vista el formulario.
- Bajo 1280 px vuelve a una sola columna, sin cambios.
- Archivos: `index.html` (botón de desglose, `.don-layout`), `js/desglose-anticipos.js` (`dsg_aplicarVista`, `dsg_toggleVista`), `js/app-init.js`, `styles.css`. `desglose-anticipos.js?v=33`, `app-init.js?v=48`, `styles.css?v=84`, SW `fondo-admin-v84`, versión visible **v84**.

#### 2026-09-05 — Montos Recaudados: vista en dos columnas (SW v83)
- En un computador la lista de fechas iba en **una sola columna**, dejando media pantalla vacía y obligando a bajar mucho para revisar varios días.
- Botón nuevo **▦ Dos columnas** junto a *Historial Detallado por Fecha*: pone las fechas **una al lado de la otra**. Desde **1700 px** pasa a **tres columnas**, para aprovechar los monitores grandes.
- Es **opcional y se recuerda** entre sesiones. El botón cambia a *☰ Una columna* y se pinta activo cuando el mosaico está encendido.
- En pantallas de menos de **1100 px el botón ni aparece** y la lista sigue en una columna, que es lo correcto ahí.
- Los filtros (fecha, tipo, con/sin divisor) siguen funcionando igual: las tarjetas ocultas salen de la grilla y las visibles se reacomodan solas.
- La vista se re-aplica después de cada recarga de datos, porque el contenedor se repuebla entero en cada render.
- Archivos: `index.html` (botón), `js/recaudacion.js` (`rec_aplicarVista`, `rec_toggleVista`), `js/app-init.js`, `styles.css`. `recaudacion.js?v=47`, `app-init.js?v=47`, `styles.css?v=83`, SW `fondo-admin-v83`, versión visible **v83**.

#### 2026-09-05 — Donaciones: aviso de aporte repetido en la misma colecta (SW v82)
Como una colecta sigue abierta y se le suma gente en varias tandas, era fácil registrarle a alguien un segundo aporte sin darse cuenta. Ahora se avisa en **tres momentos**, del más temprano al último:

1. **En la lista, mientras se carga.** El socio que ya aportó a la colecta escrita en el motivo se pinta en ámbar con **"⚠ Ya aportó $X a esta colecta"** (y cuántos aportes, si fueron varios). Las marcas se recalculan solas al cambiar el motivo o elegir otra colecta del selector.
2. **Al agregar una persona externa.** Se revisa contra las que ya están en la lista sin registrar **y** contra las ya guardadas en esa colecta. La comparación de nombres ignora mayúsculas, tildes y espacios de más, así que *"PEDRO LAGOS"* y *"Pédro Lagos"* se reconocen como la misma persona. En la lista pendiente quedan marcadas en rojo.
3. **Al presionar Registrar.** Última barrera: se listan todos los repetidos —socios y externos, con lo que ya tenían aportado— y se pide confirmación explícita. Se revisa contra lo guardado, por si otro encargado registró aportes desde otro equipo después de que se cargó la pantalla.

- **"Mismo monto para todos"** también avisa: si entre los socios visibles hay quienes ya aportaron, pregunta si ponerles el monto igual o **dejarlos fuera y cargar solo a los que faltan**.
- En ningún caso se bloquea: a veces alguien aporta dos veces a propósito. Solo se pide confirmar.
- El aviso es **por colecta**: haber aportado a otra colecta no marca nada.
- Verificado con datos simulados: detecta al socio con dos aportes sumando $15.000, ignora al que aportó a otra colecta, y reconoce al externo repetido pese a mayúsculas y tildes.
- Archivos: `js/donaciones.js` (`don_sociosYaAportaron`, `don_externosYaAportaron`, `_donMismoNombre`, `don_motivoCambio`), `index.html`. `donaciones.js?v=5`, SW `fondo-admin-v82`, versión visible **v82**.

#### 2026-09-05 — Donaciones: seguir una colecta abierta y sumar gente ajena al fondo (SW v81)

**1 · Seguir una colecta que sigue abierta**
- Una colecta no se cierra sola: puede seguir sumando gente días después. Se agregó un selector **"— Colecta nueva —" / colectas abiertas** que rellena el motivo exacto y lo deja de solo lectura.
- Importa porque el motivo es la **clave que agrupa** los aportes: retipearlo a mano con una coma de diferencia habría partido la colecta en dos.

**2 · Aportantes que no pertenecen al fondo**
- Bloque nuevo para agregar personas de fuera con **nombre, área o procedencia y monto**. Suman al total juntado, pero **no se les descuenta nada**, porque no tienen saldo en el fondo — entregan el dinero aparte.
- Se guardan como `extras` con tipo `DONACION_EXTERNA` y un `socio_id` ficticio (`EXTERNO`), separado del tipo `DONACION` de los socios.
- **La detección de descuentos se hizo más estricta en las dos apps:** `don_esDonacion()` (socios-comicion) y `_esDonacion()` (propi.solicitada) ahora exigen que el tipo contenga *donacion* **y no** *extern*. Sin este cambio los aportes externos habrían descontado un saldo inexistente. Se agregó `don_esAporte()` para lo que sí debe sumar al total de la colecta.
- El nombre y el área del externo viajan al final del `detalle`, entre corchetes (`[ext:Nombre|Área]`), y `don_motivoDe()` los recorta — así el aporte externo cae en la **misma colecta** que los de socios.
- **Verificación al guardar:** los externos usan un `socio_id` que no existe; si la base lo rechazara, la capa de respaldo devolvería "success" igual. Se comprueba contra lo que quedó guardado y se avisa si no entraron, en vez de dar por hecho algo falso.

**3 · El informe los detalla por separado**
- Bloque naranjo aparte: **"APORTES DE PERSONAS QUE NO PERTENECEN AL FONDO"**, con nombre, procedencia, fecha y monto, más la leyenda de que no se les descontó nada.
- El resumen pasó de *"Resumen por área"* a **"Resumen de la colecta"**, con tres renglones: áreas de socios, **subtotal socios (con descuento)**, **subtotal ajenos (sin descuento)** y el total juntado.
- KPIs nuevos arriba: socios con descuento, ajenos sin descuento y total.
- El CSV lleva una columna **Origen** que dice si el aporte descuenta o no.
- La lista en pantalla marca los externos en ámbar con *"no pertenece al fondo"*, y la cabecera de cada colecta indica cuántos son de fuera.
- Verificado con datos simulados: dos socios y dos externos caen en una sola colecta, descuentan $15.000 (solo socios) y el total juntado suma $38.000.
- Archivos: `js/donaciones.js`, `index.html`. `donaciones.js?v=4`, SW `fondo-admin-v81`, versión visible **v81**.

#### 2026-09-05 — Arqueo de Caja: tres columnas en pantalla ancha (SW v80)
- Mismo criterio que Gestión. Desde **1280 px** la sección se reparte así:

  | 1 · Menú | 2 · Datos Esperados + Análisis | 3 · Resultados |
  |---|---|---|
  | barra lateral | resto del ancho | 360 px |

- **Análisis se movió**: estaba debajo de *Resultados* en la columna derecha; ahora va **debajo de Datos Esperados**, que es con lo que se compara. Quedan juntos lo que se espera y el cálculo sobre eso.
- **Resultados queda solo a la derecha y fijo al hacer scroll** — es lo que se mira mientras se cuenta la caja, así que ahora acompaña sin tener que subir.
- Bajo 1280 px se mantiene el reparto de dos columnas de siempre, y bajo 768 px todo apilado.
- Archivos: `index.html` (se movió la tarjeta de Análisis a la primera columna), `styles.css`. `styles.css?v=80`, SW `fondo-admin-v80`, versión visible **v80**.

#### 2026-09-05 — Gestión: "Cierre de Mes" minimizable y cuatro columnas en pantalla ancha (SW v79)

**Cierre de Mes minimizable**
- La tarjeta morada ocupaba media pantalla arriba de Gestión aunque no se la esté usando. Ahora **arranca cerrada** en una sola línea, con un resumen de lo que de verdad se mira al pasar: **el período y el total de anticipos**.
- Se abre y cierra tocando la barra, y **el estado se recuerda** entre recargas. Al abrirla vuelven los tres montos completos y los botones (*Saldo real a pagar*, *Detalle Anticipos*, *Saldos por período*).
- El resumen se repinta cuando llegan los totales, así que no se queda mostrando `...`.

**Cuatro columnas al seleccionar un socio**
- En pantallas de **1280 px o más**, la sección se reparte así:

  | 1 · Menú | 2 · Buscar socio | 3 · Ficha del socio | 4 · Anticipos y ausencias |
  |---|---|---|---|
  | barra lateral | 280 px | resto | 310 px |

- Antes los formularios de **Anticipo** y **Ausencia** iban lado a lado *debajo* de la ficha, así que había que bajar para registrar algo. Ahora quedan **a la derecha, uno bajo el otro y fijos al hacer scroll**: la ficha, el historial y los movimientos se leen a la izquierda mientras el formulario sigue a la vista.
- Bajo 1280 px todo vuelve al apilado de siempre, sin cambios.
- **Detalle técnico:** la ficha y las acciones viven en el mismo `.detail-panel`, así que se reparten con grid — todo cae en la columna 1 y `.action-grid` se manda a la 2 con `grid-row: 1 / span 100` (sin ese span, la primera fila se estiraría al alto de los formularios y dejaría un hueco bajo la ficha). Para que el grid funcione hubo que **dejar de mostrar el panel con `style.display`** desde JS y pasar a una clase `.visible`: un estilo inline siempre le gana al CSS, y habría anulado el `display:grid`.
- Archivos: `index.html` (tarjeta plegable), `js/anticipos.js` (`cierreMes_pintarCard`, `cierreMes_toggleCard`, clase `.visible`), `js/app-init.js`, `styles.css`. `anticipos.js?v=50`, `app-init.js?v=46`, `styles.css?v=79`, SW `fondo-admin-v79`, versión visible **v79**.

#### 2026-09-05 — Aviso de nueva versión: ya no hay que recargar a mano (SW v78)
- **Causa:** la actualización era **silenciosa a propósito**. El Service Worker hacía `skipWaiting()` al instalarse, tomaba el control solo y no avisaba nada — pero **la pestaña ya abierta seguía corriendo el código viejo** hasta que alguien recargaba a mano. Se había hecho así para evitar un banner anterior que se quedaba pegado en "actualizando".
- **Fix:** se quitó el `skipWaiting()` del `install`. Ahora la versión nueva **queda en espera** y aparece una barra arriba:

  > 🔄 **Nueva versión disponible** — Actualiza para ver los cambios &nbsp;&nbsp; **[ Actualizar ]** [ Después ]

- **Actualizar** aplica la versión y recarga; **Después** oculta la barra hasta la próxima. No se recarga nunca sin permiso: en esta app se está en medio de un arqueo o registrando un anticipo, y perder eso sería peor que ver la versión vieja un rato.
- **No se puede quedar pegado.** Es el mismo patrón ya probado en propi.solicitada: sin cuenta regresiva automática (eso era lo que colgaba el banner anterior) y con un guard que garantiza **una sola recarga**, más un respaldo a los 1,5 s por si `controllerchange` no dispara.
- La app revisa si hay versión nueva **cada 60 segundos** y también al volver a primer plano, así que una pestaña abierta se entera sola en menos de un minuto.
- Verificado con una simulación del ciclo de vida del SW: antes no había banner y sí recarga sin avisar; ahora el banner aparece, aplica al presionar y recarga exactamente una vez aunque se insista.
- Archivos: `index.html` (barra + registro del SW), `sw.js` (sin `skipWaiting` en install). SW `fondo-admin-v78`, versión visible **v78**.

#### 2026-09-05 — Fix: el menú quedaba inservible al minimizar y maximizar la ventana (SW v77)
- **Causa:** `initLayout()` armaba la estructura **una sola vez al iniciar** y no reaccionaba a cambios de tamaño. Hay dos layouts distintos según el ancho, con el corte en **900 px**: en escritorio los botones van a una barra lateral (`.app-sidebar`); en celular se mueven **dentro del cajón** (`#mobileDrawer`, oculto salvo que se abra) y se crea una barra con el botón ☰.
- **Efecto al cruzar los 900 px:**
  - Si la app había arrancado en tamaño chico y luego se maximizaba, los botones seguían **dentro del cajón**, que en escritorio está oculto — y la barra lateral nunca se creó. **Menú invisible.**
  - Al revés, achicando desde escritorio, la barra lateral quedaba escondida por CSS y **nunca se creaba la barra de celular**, así que tampoco había botón ☰.
  - En ambos casos solo se arreglaba recargando la página.
- **Fix:** el layout ahora se puede **desmontar y volver a montar**. Antes de mover nada se guarda la posición y el estilo original de cada pieza (`.nav-tabs`, las dos tarjetas y todas las secciones); al desmontar se reinsertan en cadena después del encabezado, en su orden original, y se borra lo creado (`.app-layout`, la barra y el cajón).
- Un `resize` con 150 ms de espera recalcula el modo. `initLayout()` **sale de inmediato si el modo no cambió**, así que arrastrar el borde de la ventana no cuesta nada.
- Al volver a montar en modo celular, la barra recupera el nombre de la sección abierta, y el listener que cierra el cajón lleva un guard para no duplicarse en cada remontaje.
- También cubre **rotar el dispositivo** y abrir la app en pantalla dividida, que tenían el mismo problema.
- Verificado con una simulación de cinco cambios de tamaño encadenados: el menú queda alcanzable en todos y la estructura vuelve idéntica al HTML original.
- Archivos: `js/app-init.js` (`initLayout`, `_layoutGuardarOriginal`, `_layoutDesmontar`, listener de `resize`). `app-init.js?v=45`, SW `fondo-admin-v77`, versión visible **v77**.

#### 2026-09-05 — "Actividad reciente" arranca minimizada (SW v76)
- La tarjeta ocupaba seis filas fijas en **todas** las secciones. Ahora arranca **minimizada en una sola línea**: el título, el **último movimiento** (quién, qué y a qué hora), un contador con cuántos hay y la flecha para desplegar.
- Se abre y se cierra tocando la barra, y **el estado se recuerda** entre recargas: si la dejas abierta, sigue abierta.
- Minimizada usa menos relleno y menos margen inferior, así que el ahorro de espacio no es solo por las filas ocultas.
- Sin actividad registrada la tarjeta sigue sin aparecer, como antes.
- Archivos: `js/conexiones-log.js` (`conexionesLog_estaAbierta`, `conexionesLog_toggle`, render). `conexiones-log.js?v=3`, SW `fondo-admin-v76`, versión visible **v76**.

#### 2026-09-05 — Los anticipos se actualizan solos, aquí y en los otros dispositivos (SW v75)
Se revisó el refresco tras registrar un anticipo y había **dos huecos**, uno en el propio equipo y otro entre equipos.

**1 · En el mismo equipo faltaban las tarjetas de totales**
- Al registrar, solo se refrescaba el historial del socio y el arqueo. **No** se refrescaban `Total anticipos`, `Total remanentes` ni `Remanente vivo`, así que esas tarjetas quedaban con el valor viejo hasta cambiar de pestaña — parecía que el anticipo no se había guardado.
- Se agregó `anticipos_refrescarTodo()`, que limpia las cachés y recarga **todo lo que depende de un anticipo**: historial del socio, total de anticipos del período, remanentes (total y en vivo), total del arqueo y el recálculo de recaudación. La usan por igual el registro, la edición y el borrado.

**2 · Entre dispositivos no se avisaba nada**
- **No existía ningún canal de tiempo real para `anticipos`** (sí lo hay para egresos, días PT, cierres de mes, mensajes y recaudación). Un segundo encargado no veía el anticipo del primero hasta recargar la app entera.
- Se agregó el canal `anticipos-rt`, que escucha por **dos vías** a propósito:
  - `postgres_changes` sobre la tabla — la vía natural, pero solo llega si la tabla está publicada en Realtime dentro de Supabase.
  - Un **aviso propio** (broadcast) que la app emite al guardar — no depende de ninguna configuración en la base, así que funciona igual sin tocar nada.
  - Las dos caen en el mismo agrupador con 700 ms de espera, así que si llegan ambas se recarga una sola vez. El emisor no se recibe a sí mismo.

**3 · La caché interna tapaba el refresco (lo que habría dejado el fix a medias)**
- Al llegar el aviso, el otro equipo limpiaba su caché y volvía a pedir los datos… pero el **interceptor de Supabase respondía con lo que tenía guardado** (`_allDataCache`, TTL de 5 minutos), porque ese equipo nunca ejecutó el registro y nadie invalidó su caché. El anticipo seguía sin verse.
- Se expuso `window.sbInvalidarCacheDatos()` para poder tirar esa caché desde afuera, y `anticipos_refrescarTodo()` la llama siempre.

- **SQL opcional:** `sql/realtime_anticipos.sql` publica la tabla en Realtime. No hace falta para que esto funcione — cubre además los cambios hechos fuera de la app, como editar una fila a mano en el panel de Supabase.
- Archivos: `js/anticipos.js` (`anticipos_refrescarTodo`, `anticipos_cambioLocal`, `anticipos_initRealtime`, `anticipos_avisarCambio`), `js/supabase-config.js`, `js/app-init.js`. `anticipos.js?v=49`, `supabase-config.js?v=58`, `app-init.js?v=44`, SW `fondo-admin-v75`, versión visible **v75**.

#### 2026-08-02 — Fix: el menú de secciones no se podía desplazar en celular + ojo para ver la contraseña (SW v74)

**Scroll del menú en celular**
- **Causa:** el arrastre táctil para reordenar llamaba a `e.preventDefault()` apenas el dedo se movía 10 px **en cualquier dirección**. Un deslizamiento vertical —que en un menú largo es "quiero hacer scroll"— arrastraba una sección en vez de desplazar la lista, así que **no se llegaba a las secciones de abajo**. En computador no pasaba porque ahí el reordenamiento usa HTML5 drag, no eventos táctiles.
- **Fix:** el reordenamiento pasa a un **modo aparte**. Con el modo apagado (lo normal) los handlers táctiles no hacen nada y el dedo **solo hace scroll**.
- **Modo "↕ Mover"** — botón nuevo en la cabecera del menú. Al activarlo:
  - Cada sección muestra un asa ⠿ y **tocarla la selecciona** en vez de abrirla (el clic se intercepta en fase de captura, antes del `onclick` del botón).
  - Aparece una barra fija con **▲ Subir / ▼ Bajar / ✓ Listo** que mueve la sección seleccionada de a una posición y **guarda el orden** al instante.
  - El arrastre táctil también queda habilitado, pero solo dentro de este modo.
  - El modo se apaga solo al cerrar el menú.
- Se eligió seleccionar-y-mover con flechas en vez de solo arrastrar porque en un menú de 18 secciones con scroll, arrastrar hasta el otro extremo en un celular es poco práctico.
- Verificado con una simulación del reordenamiento: sube, baja y respeta los bordes (la primera no sube, la última no baja).

**Ojo para ver la contraseña**
- Se agregó el botón 👁 / 🙈 a **todos** los campos de contraseña: PIN de ingreso al iniciar sesión, cambiar PIN del sistema (actual, nuevo y repetir), clave de recuperación, el PIN personal de cada responsable y la clave maestra de recuperación.
- `cfg_ponerOjo()` envuelve el input y cuelga el botón adentro; es **idempotente**, así que se puede llamar cada vez que se redibuja un formulario sin duplicarlo. Los campos de PIN quedan acolchados por ambos lados para que el texto centrado no se descentre.
- Archivos: `js/app-init.js` (modo mover, ojo en el login), `js/config.js` (`cfg_ponerOjo`, `cfg_ojosEnTodos`), `styles.css`, `index.html`. `config.js?v=34`, `app-init.js?v=43`, `styles.css?v=74`, SW `fondo-admin-v74`, versión visible **v74**.

#### 2026-08-02 — Fix: no se podía cambiar el PIN personal en Configuración (SW v73)
- **Causa — una carrera al iniciar la app.** `app-init.js` lanza en paralelo `cargarCredenciales()` (trae los PINs desde `responsable_creds`) y `cfg_cargarDesdeSupabase()` (trae la lista de responsables desde `config_sistema`). Esa lista se guarda **a propósito sin PINs**, y se escribía **tal cual** sobre `localStorage`, borrando el `pin` que la otra carga acababa de poner. Ganaba la que respondiera última — por eso "antes funcionaba y de repente no".
- **Efecto:** con el PIN local borrado, el responsable se dibujaba como *"Crear mi PIN personal"* y **el campo "PIN actual" no se renderizaba**. Pero al guardar, la validación sí encontraba el PIN en la nube (`credencialesCache`) y lo exigía: leía un campo inexistente, obtenía `''` y respondía **"❌ El PIN actual no es correcto"**, sin manera de escribirlo. Cambio bloqueado.
- **Fix 1:** `cfg_cargarDesdeSupabase()` ahora **fusiona** en vez de sobrescribir: conserva el PIN de la nube o el local para cada responsable.
- **Fix 2 (defensivo):** `cfg_renderResponsables()` decide "tiene PIN propio" con **la misma fuente que usa la validación** (nube primero, local después). Así nunca puede exigirse un campo que no se dibujó.
- **Fix 3:** si aun así faltara el campo, `cfg_guardarRespPin()` **redibuja el formulario y lo abre** en vez de rechazar con "PIN incorrecto".
- **Claridad en las etiquetas** (había confusión sobre qué significaba "Confirmar"): "PIN actual" → **"PIN actual — el que usas hoy para entrar"**, "Confirmar" → **"Repetir el nuevo PIN"**, más una línea que explica el orden. El error de PIN equivocado ahora sugiere la opción *"¿Olvidaste tu PIN personal?"*.
- Verificado con una simulación de la carrera en los dos órdenes posibles: antes quedaba trabado cuando `config` respondía última; ahora funciona en ambos.
- Archivos: `js/config.js`. `config.js?v=33`, SW `fondo-admin-v73`, versión visible **v73**.

#### 2026-08-02 — Donaciones: el motivo se escribe y se lee completo (SW v72)
- El campo **Motivo** pasó de ser un `<input>` de una línea a un **textarea de 3 líneas que crece solo** hasta 200 px, con contador de caracteres. El límite subió de **90 a 220** caracteres, así se puede explicar bien de qué se trata la ayuda sin quedar cortado.
- **Los saltos de línea se guardan como espacios** (`don_normalizarMotivo`): el motivo es la clave que agrupa la colecta y el texto que ve el socio en su app, así que se almacena en una sola línea limpia. El textarea es para escribir y releer cómodo, no para maquetar.
- **El título de cada colecta ya no se corta:** antes usaba `text-overflow: ellipsis` y con un motivo largo solo se veía el principio. Ahora hace salto de línea y la cabecera se alinea arriba.
- Archivos: `index.html` (textarea + contador), `js/donaciones.js` (`don_autoAltoMotivo`, `don_normalizarMotivo`, título de la colecta). `donaciones.js?v=3`, SW `fondo-admin-v72`, versión visible **v72**.

#### 2026-08-02 — Donaciones: comprobante imprimible y copia de respaldo (SW v71)
Cada colecta tiene ahora dos botones que resuelven el respaldo del descuento.

- **🖨 Imprimir comprobante** — genera un documento tamaño oficio (mismo formato que los demás informes de la app) con:
  - Encabezado del Fondo y el **motivo de la colecta** destacado.
  - KPIs: aportes, áreas, total juntado y rango de fechas de los aportes.
  - Una **tabla por área** (# · socio · RUT · fecha · quién lo registró · aporte) con subtotal por área.
  - **Resumen por área** y total general.
  - Una nota que deja constancia de que a cada socio de la lista **se le descontó ese monto de su balance a recibir**, y de que el total no se abona al beneficiado.
  - Dos líneas de firma: *Administración del Fondo* y *Recibí conforme*.
- **💾 Guardar copia** — sube el comprobante **HTML** y una **planilla CSV** al bucket `documentos`, quedando listados en **Documentación → Generales**, descargables para siempre. Se eligió guardarlos como archivos reales (y no en una tabla) para que sean un respaldo que se puede abrir, imprimir y enviar sin depender de la app.
- **Aviso antes de "Reiniciar Ausencias":** esa acción limpia toda la tabla `extras` y con ella los aportes. Ahora, antes de ejecutarla, la app revisa qué colectas **no tienen copia guardada**, las lista por nombre y pide confirmación explícita. Si la revisión falla por cualquier motivo, no bloquea el reinicio.
- Verificado con datos simulados: agrupación por área y totales correctos, HTML balanceado, sin mezclar aportes de otras colectas, y el CSV sale con BOM para que Excel respete los acentos.
- Archivos: `js/donaciones.js` (`_donDatosColecta`, `_donComprobanteHTML`, `don_imprimirColecta`, `_donCSV`, `don_guardarCopia`, `don_colectasSinCopia`), `js/anticipos.js` (aviso en `ejecutarReiniciarAusencias`), `js/help.js`. `donaciones.js?v=2`, `anticipos.js?v=48`, `help.js?v=38`, SW `fondo-admin-v71`, versión visible **v71**.

#### 2026-08-02 — Nueva sección: Donaciones (colectas entre socios) (SW v70)
Sección nueva **💝 Donaciones** para organizar una colecta cuando un socio necesita ayuda. El aporte se descuenta del balance a recibir del donante y le aparece en propi.solicitada.

**Cómo se usa**
1. Se escribe el **motivo** (para quién es la ayuda) — obligatorio. Ese texto es el que ve el socio en su app y el que agrupa los aportes en una misma colecta.
2. Se elige el **área** (o "Todas") y, si hace falta, se busca al socio por nombre.
3. Se le escribe el **monto** a cada socio que aporta. Hay un campo **"Mismo monto para todos"** que lo aplica de una vez a todos los socios visibles del filtro.
4. El resumen muestra cuántos socios aportan y cuánto se junta; **Registrar aportes** los guarda todos juntos con confirmación previa.
5. Más abajo, las **colectas registradas** se agrupan por motivo, con el total juntado y el detalle de cada aporte (socio, área, fecha, quién lo registró).

**Decisiones de diseño**
- **Sin tabla nueva:** cada aporte es una fila de `extras` con `tipo = 'DONACION'` y `detalle = 'Donación: <motivo>'`. Se eligió `extras` a propósito, porque es la misma vía por la que ya viajan las ausencias hasta la app del socio (`getDatosSocio` → `data.extras`) — así la función quedó operativa **sin ninguna migración en Supabase**.
- **Lo recaudado NO se abona al beneficiado.** A los donantes se les descuenta; al socio ayudado se le entrega el dinero aparte y la app solo lleva la cuenta.
- **El descuento se aplica al registrar**, igual que los anticipos y las ausencias. No hay confirmación del socio.

**Cálculo del saldo — se tocaron los dos lugares**
- `cargarHistorialSocio()`: las donaciones ahora entran en `sumaTotalPedido` (antes los extras que no eran ausencia se registraban con monto 0 y no descontaban nada). Bajo "Total pedido" aparece un aviso *"💝 incluye $X en donaciones"* para no confundirlas con anticipos en efectivo.
- `cierresMes_calcularSocio()`: las donaciones también suman a `sumaPedido`, así el cierre de mes queda con el mismo saldo que la pantalla.
- Verificado con una simulación de los dos cálculos (socios-comicion y propi.solicitada) sobre 7 escenarios y 10 variantes del tipo: dan el mismo saldo en todos.
- La fila del historial muestra la etiqueta **💝 DONACIÓN**, y el 🗑 de cada aporte lo anula devolviendo el monto al socio.

**A tener en cuenta**
- **Reiniciar Ausencias borra también las donaciones**, porque limpia toda la tabla `extras`. Es lo correcto para el saldo (el descuento es del período, como un anticipo), pero significa que el detalle de quién aportó qué queda solo en el archivo de GAS y en el respaldo JSON — `extras` ya estaba incluido en el respaldo, así que no hubo que tocar nada ahí.
- Archivos: `js/donaciones.js` (nuevo), `js/anticipos.js`, `js/app-init.js`, `js/help.js`, `index.html`. `donaciones.js?v=1`, `anticipos.js?v=47`, `app-init.js?v=42`, `help.js?v=37`, SW `fondo-admin-v70`, versión visible **v70**.

#### 2026-08-02 — Documentación: se puede subir cualquier tipo de archivo (SW v69)
- La sección **Documentación** aceptaba solo **PDF e imágenes** (`accept="application/pdf,image/*"` en los dos selectores). Ahora acepta **cualquier archivo**: Word, Excel, PowerPoint —**también los de macros**—, PDF, imágenes, comprimidos, texto, video, audio.
- **MIME deducido de la extensión:** los navegadores dejan `file.type` **vacío** en varios formatos de Office, sobre todo los de macros (`.xlsm`, `.docm`, `.pptm`). Sin `contentType` el archivo se guardaba como binario genérico y después no abría con su programa. Se agregó `DOC_MIME_POR_EXT` con ~35 extensiones y `_docMime(file)`, que usa el tipo del navegador y, si viene vacío, lo deduce de la extensión.
- **Icono y tipo por archivo:** 📄 PDF · 📝 Word · 📊 Excel · 📽️ PowerPoint · 🗜️ Comprimido · 🖼️ Imagen · 🎬 Video · 🎵 Audio · 📃 Texto · 📎 otros. Antes solo había dos iconos (PDF o imagen) y todo lo demás se veía como imagen. La fila ahora muestra **tipo · tamaño · fecha**, con el tamaño en MB cuando corresponde (antes siempre en KB: un Excel de 5 MB decía "5120 KB").
- **Botón según el archivo:** *👁 Ver* para lo que el navegador puede mostrar (PDF, imagen, texto) y *⬇ Abrir* para Word/Excel/PowerPoint, que se descargan para abrirse con su programa — así no parece que fallara.
- **Error entendible:** si el bucket rechaza el tipo, el mensaje lo dice en vez de mostrar el error crudo de Supabase.
- **Puede requerir un paso en Supabase:** si el bucket `documentos` se creó con `allowed_mime_types` limitado a PDF/imagen, Storage rechaza el resto aunque la app los deje elegir. Se dejó `sql/storage_documentos_tipos.sql` con la consulta para revisarlo y liberarlo. El bucket sigue **privado** (se abre con URL firmada).
- Límite por archivo: **20 MB** (sin cambios).
- Archivos: `js/documentacion.js`, `index.html`, `sql/storage_documentos_tipos.sql`. `documentacion.js?v=33`, SW `fondo-admin-v69`, versión visible **v69**.

#### 2026-08-02 — Gestión de Efectivo: el rastro del conteo queda como fórmula de Excel (SW v68)
- El rastro de cada denominación ya **no muestra palabras ni paréntesis**: solo números y los signos `+` y `−`, como una fórmula de planilla.
  - Antes: `Manual+(40)+(20)+(1)+(30)+(6)`
  - Ahora: `40+20+1+30+6`
- **De dónde salía "Manual":** `aq_manualEdit()` escribía literalmente esa palabra al editar la cantidad a mano. Ahora anota el número que quedó.
- **De dónde salían los paréntesis:** `aq_actCant()` guardaba la fórmula escrita envuelta en paréntesis (`+(40)`). Ahora guarda el **resultado** de la fórmula como número con signo, así el rastro queda plano y la cuenta no cambia aunque se escriba `2+3` y se presione `−` (se anota `−5`, no `-2+3`).
- **Los rastros ya guardados se limpian solos** al abrir el arqueo y al recuperarlo de la nube (`aq_normTraceTodos`). Los paréntesis no se borran a secas: cada grupo se **resuelve a su valor** antes de quitarlo, porque `-(2+3)` vale −5 y `-2+3` vale +1 — así el rastro se ve limpio y sigue sumando igual.
- Verificado con los rastros reales de las cinco denominaciones: el neto de cada una se conserva exacto (508, 85, 22, 4 …) y el total de retiros no varía.
- **Efecto lateral conocido:** un retiro hecho con fórmula (`−` con `2+3`) quedaba como `-(2+3)`, que el contador de retiros **no sabía leer** y no sumaba a "Total retiros". Al quedar como `-5` ahora sí se cuenta, que es lo correcto. En los datos actuales no hay ningún caso así, por lo que el total no cambia.
- Archivos: `js/arqueo.js` (`aq_normTrace`, `aq_normTraceTodos`, `aq_actCant`, `aq_manualEdit`, `aq_generarCampos`, `aq_abrirModalEdicion`, `aq_guardarEdicionDetalle`, `aq_recuperarDeNube`). `arqueo.js?v=33`, SW `fondo-admin-v68`, versión visible **v68**.

#### 2026-08-02 — Fix: no se borraban las ausencias al mantener presionado (SW v67)
- **Causa:** en `mostrarModalBorrar()` el tipo de movimiento se deducía del monto — `item.montoTotal > 0 ? 'Anticipo' : 'Extra'`. Las ausencias muestran su **monto informativo** (`punto_noche × puntos`), que es mayor que 0, así que se enviaban como `'Anticipo'` y el borrado buscaba en la tabla `anticipos`, donde la ausencia no está. No se borraba nada — y si ese mismo día había un anticipo, **se borraba el anticipo en su lugar**.
- **Fix:** el tipo ahora se deduce de `item.tipos` (`AUSENCIA` → `Extra`), no del monto.
- **Fix 2 — borrado impreciso:** `borrarMovimiento` eliminaba por `socio_id + fecha`, o sea **todos** los movimientos del socio en ese día. Ahora borra por `id` y solo cae a `socio_id + fecha` cuando la fila no trae id (registros heredados de GAS).
- **Fix 3 — éxito falso:** si el borrado no encontraba la fila, igual respondía `success` y la app decía *"Eliminado correctamente"*. Ahora se verifica cuántas filas se borraron y, si son cero, se informa el error.
- **Descuento revertido:** el descuento de una ausencia no está almacenado, se calcula excluyendo esas fechas del alcance. Al borrar el registro, `cargarHistorialSocio()` recalcula alcance, saldo real, a pagar y remanente sin él. El refresco ahora se hace **siempre**, incluso si algún borrado falla, para que la pantalla muestre el estado real.
- Archivos: `js/anticipos.js` (`mostrarModalBorrar`, `borrarItemConfirmado`), `js/supabase-config.js` (`borrarMovimiento`). `anticipos.js?v=46`, `supabase-config.js?v=57`, SW `fondo-admin-v67`, versión visible **v67**.

#### 2026-08-02 — Egresos: desglose del dinero entregado, billete por billete (SW v66)
- La tarjeta de **Egresos pendientes** ahora muestra el **desglose del dinero** que el socio declaró al solicitar el egreso desde propi.solicitada: **💵 3×$20.000 · 1×$10.000 = $70.000**.
- Si la suma del desglose **no cuadra** con el monto solicitado, se marca con el aviso *(no cuadra con lo solicitado)* en ámbar, para revisarlo antes de aprobar.
- El desglose llega en la columna `billetes` (jsonb) de `solicitudes_egreso`; mientras esa columna no exista, propi.solicitada lo anexa a la nota y se ve igual en la tarjeta.
- Archivos: `js/egresos.js` (`_egrDesglose`). `egresos.js?v=39`, SW `fondo-admin-v66`, versión visible **v66**.

#### 2026-08-02 — Egresos: se muestra el encargado que entregó el dinero (SW v65)
- La tarjeta de **Egresos pendientes** ahora muestra **👤 Entregado por: \<encargado\>** cuando el socio lo indicó al solicitar el egreso desde propi.solicitada.
- Archivos: `js/egresos.js`. `egresos.js?v=38`, SW `fondo-admin-v65`, versión visible **v65**.

#### 2026-08-02 — Escalamientos en orden cronológico (SW v64)
- Las tres tablas ahora van en orden natural: **✅ Subieron el mes pasado → ⬆ Suben este mes → 🔮 Suben el próximo mes** (antes el mes actual iba primero).
- Archivos: `js/reports.js`. `reports.js?v=41`, SW `fondo-admin-v64`, versión visible **v64**.

#### 2026-08-02 — Escalamientos: se agrega "Suben el próximo mes" (SW v63)
- El informe ahora muestra **tres tablas** de escalamiento de puntos: **✅ Subieron el mes pasado**, **⬆ Suben este mes** y **🔮 Suben el próximo mes** (azul), cada una con su total de puntos.
- El **estado** se ajusta al período: en el próximo mes siempre es *"Sube el día N"*; en el mes actual distingue *Aplicado* / *Pendiente de aplicar* / *Sube el día N* según la fecha; en el mes pasado, *Aplicado* o *Pendiente de aplicar*.
- Maneja el cambio de año (diciembre → enero) tanto hacia atrás como hacia adelante.
- Verificado con simulación de los tres casos.
- Archivos: `js/reports.js`. `reports.js?v=40`, SW `fondo-admin-v63`, versión visible **v63**.

#### 2026-08-02 — Escalamientos: se agregan fecha de ingreso y fecha base de puntos (SW v62)
- En las tablas **⬆ Suben este mes** y **✅ Subieron el mes pasado** se agregaron dos columnas:
  - **INGRESO** — fecha de ingreso del socio.
  - **BASE PUNTOS** — la fecha que **realmente define el aumento** (`fecha_inicio_puntos`). Cuando difiere del ingreso se marca en **violeta con un asterisco**, y el pie de tabla lo aclara.
- Esto permite verificar de un vistazo por qué a un socio le corresponde subir en ese mes, sobre todo cuando su fecha base fue ajustada y no coincide con su ingreso.
- Archivos: `js/reports.js`. `reports.js?v=39`, SW `fondo-admin-v62`, versión visible **v62**.

#### 2026-08-02 — Fix real: los escalamientos salían en 0 en el informe (SW v61)
- **Causa de fondo:** el panel "Socios próximos a subir de puntaje" es una **alerta** y por diseño **oculta a quien ya tiene el aumento aplicado** (`socio.puntos >= puntosDespues` → se descarta). Como los aniversarios caen el **día 15** y esa fecha ya pasó, Cristóbal y Rodrigo ya tenían sus puntos actualizados → la alerta los quitaba → el informe (que leía esa lista) mostraba 0.
- **Fix:** un informe necesita lo contrario: **dejar constancia de todos**. Ahora lista a **todo socio cuyo aniversario de puntos cae en el mes** (actual y anterior), esté aplicado o no, con una columna **ESTADO**: *Aplicado* (verde), *Pendiente de aplicar* (ámbar) o *Sube el día N*.
- Los puntos se calculan con las **mismas funciones de la app** (`calcularPuntosPorAnios` / `calcularPuntosMaximos`), respetando el tope por área y excluyendo Gastos Comisión. Cada tabla trae el total de puntos que se suman.
- Verificado con una simulación: con aniversarios día 15 y fecha posterior, aparecen correctamente en su mes con el estado correspondiente.
- Archivos: `js/reports.js`. `reports.js?v=38`, SW `fondo-admin-v61`, versión visible **v61**.

#### 2026-08-02 — Fix: el informe mostraba 0 en "suben este mes / subieron el mes pasado" (SW v60)
- **Causa:** el informe **recalculaba por su cuenta** los escalamientos con una versión propia de la regla, que no coincidía con la de la app y devolvía listas vacías.
- **Fix:** ahora **no recalcula nada**. `verificarEscalamientos()` expone su resultado en `window._escalamientos` (siempre, incluso sin avisos) y el informe **lee esas mismas listas** — las que muestra "Socios próximos a subir de puntaje". Así el informe no puede contradecir la pantalla.
- Se incluyen tanto `subenEsteMes` como `subieronMesPasado` + `subieronReciente`, con día de aniversario, años cumplidos y puntos **antes → después**. Si el cálculo aún no se ejecutó, el informe lo dispara antes de generarse.
- Archivos: `js/socios.js` (expone `window._escalamientos`), `js/reports.js`. `socios.js?v=40`, `reports.js?v=37`, SW `fondo-admin-v60`, versión visible **v60**.

#### 2026-08-02 — Informe: los Part-Time van en bloque aparte dentro de cada área (SW v59)
- **Corrección:** los Part-Time estaban mezclados en la misma lista del área. Como puede haber Part-Time de **Mesas, Máquinas o Bóveda**, ahora cada área muestra **dos bloques separados**:
  1. **Planta** del área (incluye Cambistas como sub-área) con su *SUBTOTAL PLANTA*.
  2. **PART-TIME DE \<ÁREA\>** —, en bloque ámbar propio, con sus socios, sus puntos y su *TOTAL PART-TIME*.
- Cierra con una barra **TOTAL \<ÁREA\> (planta + part-time)** con la cantidad de socios y los puntos sumados.
- Si un área no tiene Part-Time, ese bloque simplemente no aparece; si no tiene planta, lo indica.
- Archivos: `js/reports.js`. `reports.js?v=36`, SW `fondo-admin-v59`, versión visible **v59**.

#### 2026-08-02 — Informe: Part-Time como sub-área + quiénes suben de puntaje (SW v58)
- **Part-Time como sub-área:** igual que Cambistas, los Part-Time ya no se mezclan: dentro de cada área la columna **SUB-ÁREA** los identifica (Part-Time en ámbar, Cambistas en violeta, área principal en gris) y se ordenan **área principal → Cambistas → Part-Time**. El encabezado indica "(incluye Cambistas y Part-Time)".
- **Escalamientos de puntos:** dos secciones nuevas — **⬆ SUBEN ESTE MES** y **✅ SUBIERON EL MES PASADO** — con nombre, sub-área, área, **día en que sube**, años cumplidos, **puntos antes → después** y el aumento (+2). Si no hay nadie, lo indica explícitamente.
- **Mismo criterio que la app:** reutiliza la regla de `verificarEscalamientos` (aniversario según `fechaInicioPuntos`, regla del día 15, tope de puntos por área, excluye Gastos Comisión y a quienes ya tienen el aumento aplicado), así el informe no puede contradecir la pantalla.
- Archivos: `js/reports.js`. `reports.js?v=35`, SW `fondo-admin-v58`, versión visible **v58**.

#### 2026-08-02 — Informe: Cambistas pasa a ser sub-área de Mesas (SW v57)
- **Corrección:** Cambistas se listaba como un área independiente. Ahora se agrupa **dentro de MESAS**, que es a lo que pertenece.
- **Se mantiene la distinción:** columna **SUB-ÁREA** que marca "Cambistas" (en violeta) frente a "—" para los de Mesas; dentro de la sección van primero los de Mesas y después los Cambistas; el encabezado del área indica "(incluye Cambistas)".
- **Totales:** el subtotal de Mesas agrega el desglose *"incluye Cambistas: N (X pts)"*, y en el resumen por área aparece una sub-fila **"↳ de los cuales Cambistas"** marcada como *(incluido en el total del área)* para que no se sume dos veces.
- Archivos: `js/reports.js`. `reports.js?v=34`, SW `fondo-admin-v57`, versión visible **v57**.

#### 2026-08-02 — Informe "Socios y Puntos por Área" (SW v56)
- **Qué se hizo:** nuevo informe imprimible (mismo estilo que los existentes) con **toda la información de cada socio agrupada por área**: nombre, contrato (Planta / Part-Time), RUT, fecha de ingreso, años, puntos y estado (Activo / Por activar).
- **Totales:** subtotal por área separando **Planta** y **Part-Time** (cantidad de socios y puntos de cada uno), tarjetas KPI arriba (total socios, planta, PT, puntos planta, puntos PT, puntos totales) y una **tabla de resumen por área** al final con el total general.
- **Orden:** áreas en el orden habitual (Mesas → Cambistas → Máquinas → Técnicos → Bóveda → Gastos Comisión) y socios alfabéticos dentro de cada una. Cada área evita cortarse entre páginas al imprimir.
- **Dónde:** botón **📄 Informe** en *Gestión de Socios*, junto al buscador y al botón de IDs.
- Archivos: `js/reports.js` (`informeSociosPuntos`), `index.html`. `reports.js?v=33`, SW `fondo-admin-v56`, versión visible **v56**.

#### 2026-08-02 — El motivo del cierre masivo ahora se escribe en varias líneas (SW v55)
- **Problema:** el motivo se pedía con `prompt()`, que es de **una sola línea**: al escribir un texto largo no se alcanzaba a leer ni revisar si había errores.
- **Fix:** cuadro propio con **área de texto de varias líneas** (5 filas, redimensionable), con **contador de caracteres**, aviso de mínimo requerido y el botón *Continuar* **deshabilitado** hasta cumplirlo. Incluye ejemplos de motivos. Se cierra con *Cancelar* o tocando fuera; si por algún motivo faltara el modal, cae al `prompt` como respaldo.
- Archivos: `index.html` (`#modalMotivoMasivo`), `js/anticipos.js` (`cierresMes_pedirMotivo`). `anticipos.js?v=45`, SW `fondo-admin-v55`, versión visible **v55**.

#### 2026-08-02 — Botón "Cerrar mes a TODOS" con motivo obligatorio y archivado incluido (SW v54)
- **Qué se hizo:** en *Estado de Cobros del Período* se agregó **🔒 Cerrar mes a TODOS (N pendientes)**, que hace por cada socio **exactamente lo mismo que el botón "Cerrar" individual**: calcula alcance (valor punto × puntos, sin ausencias) + saldo anterior − anticipos, determina *A Pagar* (al millar) y el remanente, y **guarda el remanente como saldo del próximo mes**. Guarda además el mismo detalle (alcance, saldo anterior, anticipos).
- **Sin duplicar lógica:** el cálculo se extrajo a `cierresMes_calcularSocio()`, que ahora usan **tanto el cierre individual como el masivo** — así no pueden dar resultados distintos.
- **Motivo obligatorio:** pide una nota (mínimo 5 caracteres) explicando por qué se cerró a todos de una vez; queda en la auditoría (`logAccion` + `sbAuditLog`) junto con totales y socios fallidos, y también en el registro de cada socio (`motivoMasivo`).
- **Archivado incluido:** ofrece ejecutar en el mismo paso el *Archivar anticipos y empezar nuevo mes* (`cierresMes_finalizarPeriodo`), que además registra el motivo.
- **Protecciones:** todos quedan 📩 *en sobre* (no se archivan sus anticipos, igual que al elegir "queda en sobre" en el cierre individual); si algún socio falla, **no se archiva** para no perder su remanente y se listan los pendientes.
- La interfaz explica en el propio panel qué hace el botón y cuándo usarlo.
- Archivos: `js/anticipos.js`, `index.html`. `anticipos.js?v=44`, SW `fondo-admin-v54`, versión visible **v54**.

#### 2026-08-02 — Aviso de "falta por recaudar" en Recaudaciones (SW v53)
- **Qué se hizo:** igual que en propi.solicitada, la sección **Recaudaciones** ahora muestra un aviso ámbar **"📅 Falta por recaudar"** con los días **sin recaudación registrada**, cada uno como una etiqueta (día de semana + fecha).
- **Criterio:** revisa desde el día más antiguo con datos hasta **ayer** (el día en curso no se marca como faltante). Rango acotado a los últimos 45 días. Si no falta ninguno, el aviso no se muestra.
- Se ubica arriba de la lista de fechas y se recalcula en cada carga/refresco de recaudaciones.
- Archivos: `js/recaudacion.js` (`_recDiasFaltantes`, `_recPintarFaltantes`), `index.html` (`#recFaltantesAviso`). `recaudacion.js?v=46`, SW `fondo-admin-v53`, versión visible **v53**.

#### 2026-08-02 — "Importar JSON" ahora restaura TODO (antes solo recaudaciones) (SW v52)
- **Hallazgo:** tras arreglar el exportador, el respaldo era completo pero **la restauración no**: "Importar JSON" solo devolvía recaudaciones vía GAS. Socios, anticipos, extras, saldos, cierres de mes, arqueo, certificados, auditoría, horarios, etc. **no se restauraban** — había copia, pero no camino de vuelta.
- **Fix:** la importación ahora restaura **todas las tablas** del archivo (`soc.*` y `rec.*`), haciendo **upsert por la llave primaria real de cada tabla** (verificadas contra la base: `arqueo_estado`→`periodo`, `cierres_mes`→`socio_id`, `cierres_mes_historial`→`socio_id,periodo`, `responsable_creds`→`ini,area`, `horarios_pins`→`usuario`, etc.).
- **Verificación previa sin escribir:** antes de restaurar muestra una comparación **archivo vs. base** tabla por tabla (⬆ / = / ⬇) y pide confirmación. Se puede cancelar sin haber tocado nada.
- Restaura en lotes de 200 filas, con orden de dependencias (`socios` primero) y **sin borrar** lo que no venga en el archivo. Informa errores por tabla en vez de fallar en silencio. Compatible con respaldos antiguos.
- Archivos: `js/carpetas.js`, `index.html`. `carpetas.js?v=46`, SW `fondo-admin-v52`, versión visible **v52**.

#### 2026-08-02 — CRÍTICO: el "respaldo completo" solo copiaba recaudaciones (SW v51)
- **Hallazgo:** el botón ⚙️ Mantenimiento → "Exportar JSON" decía *"copia completa de la nube"*, pero **solo respaldaba** recaudaciones, notas y divisores (proyecto REC). **No incluía nada del proyecto de socios**: socios, anticipos, extras, saldos, cierres de mes, arqueo, certificados, materiales, auditoría, horarios, mensajes, documentos, etc. Un restore habría perdido casi todo.
- **Fix:** `carpetas_exportarJson()` ahora respalda **las 40 tablas del proyecto de socios + las 3 de recaudaciones**, con **paginación de 1000 en 1000** (Supabase corta las consultas en 1000 filas, así que tablas grandes como `historial_conexiones` —6.500+ filas— se truncaban).
- El archivo incluye `_meta.conteos` (filas por tabla) para verificar de un vistazo que no falte nada, y `errores[]` si alguna tabla falla. Se mantiene la compatibilidad con el importador (`datos`/`notes`/`divisores`/`archivero`).
- Nombre del archivo: `BACKUP_COMPLETO_<fecha>.json`. **Contiene datos sensibles (PIN, RUT): guardar en lugar seguro.**
- Archivos: `js/carpetas.js`, `index.html`. `carpetas.js?v=45`, SW `fondo-admin-v51`, versión visible **v51**.

#### 2026-08-02 — Tarjeta fija de "Actividad reciente" (visible en todas las secciones) (SW v50)
- **Qué se hizo:** además del aviso en la campana, ahora hay una **tarjeta permanente** con la actividad de los socios (últimos 6 eventos), junto a la tarjeta de presencia: se ve **en todo momento y en todas las secciones**, en escritorio y en móvil.
- Cada línea muestra **quién**, **qué hizo** (🟢 se conectó · 📊 entró a Recaudación del Día · ⚪ cerró sesión) y la **fecha y hora**.
- Se actualiza al instante (realtime) y desaparece si no hay actividad reciente.
- Archivos: `js/conexiones-log.js` (render), `index.html` (`#actividadCard`), `js/app-init.js` (la mueve dentro del layout). `conexiones-log.js?v=2`, `app-init.js?v=41`, SW `fondo-admin-v50`, versión visible **v50**.

#### 2026-08-02 — Actividad de socios en la campana: conexión y entrada a Recaudación (SW v49)
- **Qué se hizo:** cuando un socio **se conecta a propi.solicitada** o **entra a "Recaudación del Día"**, queda registrado con **fecha y hora** y aparece en el **centro de notificaciones (campana)** con la etiqueta **ACTIVIDAD** — estilo Telegram, dentro de socios-comicion.
- **Detalles:** módulo nuevo `js/conexiones-log.js` (tabla `conexiones_log`): carga las últimas 24 h (tope 40), realtime para avisos al instante (toast + sonido) y marca de "visto" al cerrar la campana. Al tocar el ítem se abre la ficha del socio. Limpieza automática de eventos de más de 7 días.
- Archivos: `js/conexiones-log.js` (nuevo), `js/mensajes-admin.js` (ítems + etiqueta + navegación), `js/app-init.js` (init), `index.html`. `supabase-config.js?v=56`, `app-init.js?v=40`, SW `fondo-admin-v49`, versión visible **v49**.

#### 2026-08-02 — Fix: el mismo socio aparecía dos veces en la tarjeta (SW v48)
- **Causa:** la misma persona llegaba por el **canal en vivo** (clave aleatoria de sesión) y por la **tabla** (clave `app:socio`); al no coincidir las claves, el filtro de duplicados no la detectaba.
- **Fix:** dedupe por **identidad estable** (`app + socio_id`, o nombre si no hay id) → una sola línea por persona. `supabase-config.js?v=55`, SW `fondo-admin-v48`, versión visible **v48**.

#### 2026-08-02 — Fix: en escritorio la tarjeta de presencia caía al final de la página (SW v47)
- **Causa:** en pantallas ≥900px, `initLayout()` mueve la barra de secciones y los `.tab-content` a un layout nuevo (sidebar + columna principal). La tarjeta `#recPresenciaCard` no era un `.tab-content`, así que **se quedaba fuera del layout y caía al final** de la página.
- **Fix:** `initLayout()` ahora inserta la tarjeta **al inicio de la columna principal** en escritorio, y **justo debajo de la barra de secciones** en móvil. Queda arriba, bien ubicada y sin tapar nada en ambos formatos.
- Archivos: `js/app-init.js`. `app-init.js?v=39`, `supabase-config.js?v=54`, SW `fondo-admin-v47`, versión visible **v47**.

#### 2026-08-02 — Tarjeta de presencia dentro del contenido (ya no tapa el encabezado) (SW v46)
- **Problema:** la tarjeta flotante arriba-izquierda **obstruía el encabezado** (título, fecha, badge de responsable y campana).
- **Fix:** ahora es una tarjeta **en el flujo del contenido** (`#recPresenciaCard`), ubicada **después de la barra de secciones y antes de las pestañas** → se ve en **TODAS las secciones**, empuja el contenido hacia abajo en vez de taparlo, y desaparece sola cuando no hay nadie. Se elimina automáticamente la tarjeta flotante de versiones anteriores.
- Muestra "🟢 EN RECAUDACIONES (n)" + una línea por persona: **nombre** + *en \<app\> · \<tipo\>*.
- Archivos: `index.html` (contenedor), `js/supabase-config.js`. `supabase-config.js?v=53`, SW `fondo-admin-v46`, versión visible **v46**.

#### 2026-08-02 — Tarjeta sutil de presencia arriba (reemplaza el aviso flotante) (SW v45)
- **Qué se hizo:** cuando un socio está conectado en recaudaciones, socios-comicion muestra una **tarjeta discreta arriba a la izquierda** (no un toast) con el encabezado "EN RECAUDACIONES (n)" y una línea por persona: **nombre** + *en \<app\> · \<tipo\>*.
- **Ubicación:** arriba-izquierda para no tapar la campana ni el encabezado; ancho acotado, borde suave y barra verde lateral. Permanece mientras haya gente y desaparece sola cuando no queda nadie.
- Archivos: `js/supabase-config.js`. `supabase-config.js?v=52`, SW `fondo-admin-v45`, versión visible **v45**.

#### 2026-08-02 — Fix: el filtro ocultaba presencias de otras apps (SW v44)
- Se oculta solo la propia línea de esta app, no cualquier presencia con el mismo id. `supabase-config.js?v=51`, SW `fondo-admin-v44`, versión visible **v44**.

#### 2026-08-02 — Presencia: una sola fila por usuario (sin duplicados) (SW v43)
- Id de fila fijo por usuario + app: al recargar se sobreescribe la misma fila, evitando presencias duplicadas de sesiones anteriores. `supabase-config.js?v=50`, SW `fondo-admin-v43`, versión visible **v43**.

#### 2026-08-01 — Presencia con `socio_id` (no verse a sí mismo) (SW v42)
- La presencia viaja con `socio_id` y se filtra la propia. `supabase-config.js?v=49`, SW `fondo-admin-v42`, versión visible **v42**.

#### 2026-08-01 — Presencia: no se pierde en segundo plano + se anuncia en Recaudación (SW v41)
- `pagehide` ya no borra la presencia al apagar pantalla/cambiar de app; al volver al frente se re-marca y re-lee. Vigencia ampliada a 3 minutos.
- La comisión ahora **se anuncia** al entrar a la pestaña **Recaudación** (antes solo recibía).
- Etiqueta de versión visible: **v41**. `supabase-config.js?v=48`, `app-init.js?v=38`, SW `fondo-admin-v41`.

#### 2026-07-20 — Montos Recaudados: remanente guardado con mes correcto + remanente en vivo (SW v30)
- El **"Remanente guardado"** mostraba el período **actual** ("15 jul – 14 ago") cuando el dato es del **mes pasado** (el período que se cerró). Ahora muestra el **mes en palabras del mes pasado** (ej. "Junio 2026"), consistente con las carpetas.
- Nueva tarjeta **"Remanente en vivo"**: el remanente del **mes actual** que se va formando con las recaudaciones del período (usa `calcularRemanenteVivo`, excluye Gastos Comisión), etiquetado con el mes actual.
- Archivos: `js/recaudacion.js` (`recalcularRemanentes`, `_recRemanenteVivo`), `index.html` (tarjeta nueva). Cache-bust ?v=45. SW `fondo-admin-v30`.

#### 2026-07-20 — Carpetas archivadas: mostrar el mes en palabras (SW v29)
- Cada carpeta archivada ahora muestra el **nombre del mes** del período (regla del 15): ej. 15/06 al 14/07 → **"Junio"**, 15/07 al 14/08 → **"Julio"**. Se calcula desde la `fecha_inicio` del período (o la fecha más antigua de sus recaudaciones). El rango de fechas queda como subtítulo. También se muestra en el título del modal de detalle.
- Archivos: `js/carpetas.js` (`_mesNombreArchivo`, `select` incluye `fecha_inicio/fecha_fin`). Cache-bust ?v=44. SW `fondo-admin-v29`.

#### 2026-07-20 — Saldos anteriores por período (todos los socios) (SW v28)
- Nueva sección **"📜 Saldos por período"** (botón en Anticipos y Ausencias, junto a "Saldo real a pagar" / "Detalle Anticipos"). Muestra todos los saldos guardados **agrupados por período de cierre**, cada período con su total y el saldo de cada socio; se despliega al tocarlo y tiene buscador por socio/período.
- Backend: acción `getSaldosAnterioresTodos`. Archivos: `js/supabase-config.js`, `js/anticipos.js` (`verSaldosPorPeriodo`, `_saldosPerRender`), `index.html` (botón + `#modalSaldosPeriodos`). Cache-bust ?v=43. SW `fondo-admin-v28`.

#### 2026-07-20 — Historial de saldos anteriores por socio (no se borran) (SW v27)
- Ahora **cada vez que se guarda el saldo anterior** de un socio (manual o en cierre) se registra en una tabla **append-only** `saldos_anteriores_hist` con la **fecha de guardado**, el monto, el valor anterior y el origen. **No se borra** — así, ante cualquier error de meses anteriores, quedan los datos. (Empieza a acumular desde ahora; el histórico previo que ya se sobrescribió no se puede recuperar.)
- Nueva vista: en el modal **"Saldo Mes Anterior"** hay un botón **"📜 Ver historial de saldos guardados"** que abre la lista de todos los saldos del socio con fecha, monto, cambio (antes → ahora) y origen (manual / cierre socio / cierre mensual).
- Backend: tabla `saldos_anteriores_hist`, se inserta en `registrarSaldoAnterior` y `procesarCierreMensual`, nueva acción `getSaldosAnterioresHist`. Archivos: `js/supabase-config.js`, `js/anticipos.js` (`verSaldosAnterioresSocio`), `index.html` (botón + `#modalSaldosHist`). Cache-bust ?v=42. SW `fondo-admin-v27`.

#### 2026-07-20 — Gastos Comisión no genera remanente (retira todo) (SW v26)
- Los socios de **Gastos Comisión** ahora tienen **remanente 0** en todos los cálculos: al abrir su estado financiero, en el modal de desglose y en la tabla "Saldos Reales de todos". Su "A Pagar" pasa a ser el **saldo completo** (retiran todo, sin remanente). Antes se les calculaba un remanente que se sumaba en los totales.
- Complementa el cambio anterior (el total guardado ya los excluía): ahora tampoco aparecen con remanente en ningún cálculo en vivo ni en el cierre.
- Nuevo helper `_esGastoComision(area)`. Archivos: `js/anticipos.js` (estado financiero, `_calcSaldoRealSocio`, modal resumen). Cache-bust ?v=41. SW `fondo-admin-v26`.

#### 2026-07-20 — Total Remanentes excluye a Gastos Comisión (SW v25)
- El **total de remanentes** guardado (`getTotalRemanentes`, que suma `saldos_socio`) ahora **excluye a los socios de Gastos Comisión** (Carlos, Patricia, Nicol, Materiales) — su remanente no se suma, igual que ya lo hacía el remanente "en vivo". Antes el total sí los podía incluir.
- Archivos: `js/supabase-config.js` (`getTotalRemanentes`: filtra por área con "gasto"/"comisión"). Cache-bust ?v=40. SW `fondo-admin-v25`.

#### 2026-07-20 — Etiqueta de área en dos líneas para todas las tarjetas (SW v24)
- Todas las tarjetas de socio ahora muestran la etiqueta de área en **dos líneas**: el paréntesis baja a la segunda línea (ej. "Mesas" / "(Planta)", "Mesas" / "(Part-Time)"). Así la etiqueta queda angosta y no tapa nombres largos (ej. "Nicol Alejandra"). Cambistas mantiene su tercera línea "💱 Cambistas". Áreas de una palabra (Máquinas, Bóveda, Técnicos) quedan en una línea.
- Archivos: `js/socios.js`. Cache-bust ?v=39. SW `fondo-admin-v24`.

#### 2026-07-20 — Etiqueta de Cambistas en dos líneas (no tapa el nombre) (SW v23)
- La etiqueta "Mesas (Planta) · 💱 Cambistas" en una sola línea era muy ancha y tapaba el nombre del socio. Ahora se muestra en **dos líneas** (alineada a la derecha, angosta): "Mesas (Planta)" arriba y "💱 Cambistas" abajo.
- Archivos: `js/socios.js`. Cache-bust ?v=38. SW `fondo-admin-v23`.

#### 2026-07-20 — Cambistas se agrupa dentro de Mesas (Planta), sub-área "Cambistas" (SW v22)
- Los socios **Cambistas** ya no aparecen como bloque aparte: se agrupan **dentro de "Mesas (Planta)"** (o Part-Time según contrato) con la etiqueta de sub-área **"· 💱 Cambistas"** en su tarjeta. Pertenecen a Mesas; Cambistas es su sub-área. (Los Part-Time se mantienen igual.)
- Nota: el **tope de puntos** de Cambistas sigue igual (8) por ahora — cambiarlo afecta el reparto y queda pendiente de confirmación.
- Archivos: `js/socios.js` (agrupación + etiqueta sub-área). Cache-bust ?v=37. SW `fondo-admin-v22`.

#### 2026-07-19 — Puntos: Bóveda comienza en 2 (no 4) + Cambistas es sub-área de Mesas (SW v21)
- **Bóveda** ahora comienza en **2 puntos** base (antes 4), +2 por año, tope 10. Nuevo helper `calcularPuntosBase(area)` usado en `socios.js` (fórmula y "Próximos a subir") y `api.js`. Los socios de Bóveda actuales tienen ≥4 años de antigüedad, así que ya estaban en el tope de 10 y **no cambian**; el ajuste aplica a socios de Bóveda nuevos/jóvenes.
- **Cambistas**: ya se muestra como **"Mesas (Cambistas)"** y se agrupa junto a Mesas (Planta/Part-Time) — es una sub-área de Mesas. Se dejó explícito en la ayuda.
- Texto de ayuda actualizado (fórmula `base + años×2`, base 4 / Bóveda 2).
- Archivos: `js/socios.js`, `js/api.js`, `js/help.js`. Cache-bust ?v=36. SW `fondo-admin-v21`.

#### 2026-07-19 — Campana suma recaudaciones + recargas agrupadas (fluidez) (SW v20)
- La campana ahora también lista **📊 recaudaciones nuevas** (cada entrada con su tipo, monto, **divisor** y quién la registró). Se marcan "vistas" al abrir la campana y en la primera carga se da por visto el histórico, así no se atocha. Al tocar una lleva a la pestaña Montos Recaudados.
- **Fluidez bajo uso masivo:** las recargas de egresos y días PT por realtime ahora van **agrupadas (debounce ~450ms)** — si llegan muchos eventos juntos se hace una sola recarga en vez de una por evento; las notificaciones siguen siendo por evento (no se pierde ninguna).
- Archivos: `js/mensajes-admin.js` (sección recaudaciones + seen), `js/recaudacion.js` (baseline visto + refresco campana), `js/supabase-config.js` (`created_at` en `get`), `js/egresos.js` y `js/pt-dias.js` (debounce). Cache-bust ?v=36. SW `fondo-admin-v20`.

#### 2026-07-19 — Campana: ahora es un centro de notificaciones real (SW v19)
- La campana (🔔) solo mostraba **mensajes de socios sin leer** y su dato se cargaba recién al abrir la pestaña Mensajes → parecía "no funcionar". Ahora **agrega tres tipos**: 💬 mensajes sin leer, 💸 egresos pendientes y 🕒 días Part-Time por confirmar. El contador (badge) suma todo, y cada ítem lleva a donde se resuelve (mensaje → hilo del socio; egreso/día PT → pestaña "Anticipos y Ausencias" y abre la ficha del socio).
- Egresos y días PT ahora se **cargan y escuchan en tiempo real desde el arranque** (antes solo al entrar a Gestión), así la campana y sus avisos funcionan desde cualquier pestaña.
- Archivos: `js/mensajes-admin.js` (agregación + navegación por tipo), `js/egresos.js` y `js/pt-dias.js` (refrescan la campana), `js/app-init.js` (carga al arrancar), `index.html` (tooltip). Cache-bust ?v=35. SW `fondo-admin-v19`.

#### 2026-07-19 — Menú lateral (escritorio): cursor de mano → cursor de clic (SW v18)
- En el menú lateral de escritorio los botones mostraban `cursor: grab` (mano) por la función de reordenar arrastrando, lo que confundía. Ahora muestran `cursor: pointer` (clic); el cursor de "agarre" solo aparece mientras se arrastra de verdad (`.nav-btn.dragging`). El reordenar sigue funcionando igual.
- Archivos: `styles.css` (`.app-sidebar .nav-btn`). SW `fondo-admin-v18`.

#### 2026-07-19 — Días PT por confirmar: botón "Ver ficha del socio" (cache-bust v34, SW v17)
- En el aviso "🕒 Días Part-Time por confirmar" cada socio ahora es **clickeable** (nombre subrayado) y tiene un botón **"👤 Ver"** que abre su ficha en el panel de detalle y hace scroll hacia ella — para revisarlo antes de confirmar, igual que el aviso de egresos.
- Archivos: `js/pt-dias.js` (`ptdias_irASocio` → `seleccionarSocio` + scroll a `#panelDetalle`). Cache-bust ?v=34. SW `fondo-admin-v17`.

#### 2026-07-19 — Días Part-Time por confirmar (autogestión desde propi.solicitada)
- Los socios **Part-Time** marcan sus días trabajados desde su app. Aquí llegan como **aviso "🕒 Días Part-Time por confirmar"** en la sección *Anticipos y Ausencias* (bajo el aviso de egresos), agrupados por socio con el día y su **valor estimado**.
- El encargado **valida** cada día (✓) o todos los del socio (✓ Todos): el día se agrega a la **planilla real** (`dias_pt`, merge sin duplicar) y se recalcula el total PT. También puede **rechazar** (✖) indicando un motivo. En ambos casos se **notifica al socio** por mensaje privado, y en su app el día pasa de ámbar a verde (o muestra el rechazo).
- **Push:** cuando un socio marca un día, el admin recibe una notificación **"Día Part-Time por confirmar"** aunque tenga la app cerrada (trigger en `dias_pt_solicitados` → Edge Function `push-notify` v4).
- Realtime: el aviso se refresca solo al llegar/cambiar solicitudes (`dias_pt_solicitados`).
- Archivos: `js/pt-dias.js` (nuevo módulo), `index.html` (caja `#ptDiasPendientesBox` + script), `js/app-init.js` (init al entrar a *gestion*). Backend: tabla `dias_pt_solicitados` (proyecto socios) + trigger push + realtime. SW `fondo-admin-v16`. Cache-bust ?v=33.

#### 2026-07-16 — Notificaciones PUSH al admin (llegan aunque la app esté cerrada)
- **Antes** las notificaciones (egreso, mensaje de socio, recaudación) solo llegaban con la app **abierta** (realtime). **Ahora** llegan como **push real**, aunque la app esté cerrada.
- **Cómo:** el dispositivo del admin se suscribe a Web Push con `socio_id='ADMIN'` (al dar permiso de notificaciones). **Triggers de base de datos** (pg_net) en `solicitudes_egreso`, `mensajes_admin` (SOC) y `recaudaciones` (REC) llaman a la Edge Function **`push-notify`**, que envía la notificación a las suscripciones del ADMIN.
- **Notificaciones que llegan:** 🔔 Nueva solicitud de egreso · ❌ Egreso cancelado (cuando el socio cancela su solicitud) · 💬 Mensaje de socio · 💵 Nueva recaudación. (La Edge Function también sigue notificando al socio cuando el admin le escribe.)
- Nuevas acciones `savePushSub`/`deletePushSub` (guardan la suscripción del admin). SW `fondo-admin-v15` con handler `push` + `notificationclick`.
- Archivos: `sw.js` (push handler), `js/utils.js` (suscripción admin), `js/supabase-config.js` (savePushSub) + Edge Function `push-notify` v2 + triggers SQL. Cache-bust ?v=32.
- Nota: requiere que el admin **abra la app una vez y dé permiso** de notificaciones para suscribir el dispositivo.

#### 2026-07-16 — Logo de marca "CarlosPN Interactive" en el modal Acerca de
- Se agregó el logo oficial (`img/carlospn-logo.png`) arriba de la marca en el modal **Acerca de**, reemplazando el ícono 💻 placeholder. Debajo queda el subtítulo "Sistema Profesional de Gestión · 2026".
- Archivos: `index.html`, `img/carlospn-logo.png` (nuevo). Cache-bust ?v=31, SW `fondo-admin-v14`.

#### 2026-07-16 — Fix: "Remanente guardado" no cuadraba con Meses Anteriores (saldo huérfano)
- **Incongruencia:** en Anticipos y Ausencias el "Remanente guardado (último cierre)" mostraba **$47.741**, pero en Meses Anteriores el remanente de junio-julio era **$46.742** (diferencia $999).
- **Causa:** una fila en `saldos_socio` de un socio **ya borrado** (Ivan Monje, $999) seguía sumando al total del "Remanente guardado", pero no aparecía en Meses Anteriores (solo socios actuales).
- **Fix:** se borró el saldo huérfano (ahora ambos totales = **$46.742**) y `getTotalRemanentes` ahora **solo suma saldos de socios que existen**, para que un socio borrado no vuelva a descuadrar el total.
- Archivos: `js/supabase-config.js` (`getTotalRemanentes`) + limpieza SQL. Cache-bust ?v=30, SW `fondo-admin-v13`.

#### 2026-07-16 — Meses Anteriores: agrupar y filtrar por área
- Se agregaron **chips de área** (Todas + cada área presente, con conteo de socios) para filtrar rápido.
- Con "Todas" la lista se **agrupa por área** (encabezado + subtotal de anticipos por área); al elegir un área se muestra solo esa. El buscador por nombre se combina con el filtro de área.
- Facilita encontrar a alguien o revisar por sección (Mesas, Máquinas, Bóveda, etc.).
- Archivos: `index.html` (contenedor de chips), `js/meses-anteriores.js`. Cache-bust ?v=29, SW `fondo-admin-v12`.

#### 2026-07-16 — Meses Anteriores: mostrar el total recaudado del período (desde Carpetas)
- Se agregó un banner con el **total recaudado del período** y el **valor punto**, tomados del archivo de Carpetas (`periodos_archivados.datos.totalRec` / `totalPtos`), matcheando el período por mes.
- **Verificación de cuadre:** la suma de los alcances de los socios de Planta (ej. Julio $26.643.242) + los Part-Time ≈ el total recaudado ($26.948.680). La reconstrucción es consistente con lo recaudado.
- Backend `getMesAnteriorDetalle` ahora devuelve `totalRecaudado`, `totalPuntos` y `rangoPeriodo`.
- Archivos: `js/supabase-config.js`, `js/meses-anteriores.js`. Cache-bust ?v=28, SW `fondo-admin-v11`.

#### 2026-07-16 — Meses Anteriores: socios Part-Time salían en $0 → ahora con datos reales
- **Problema:** algunos socios (ej. Florencia Vargas, Giorgiana Kortmann) aparecían en $0 en junio-julio. Causa: son **Part-Time** y se excluyeron de la reconstrucción (su alcance depende de los días trabajados, no de puntos × valor punto), así que no tenían fila en el histórico.
- **Fix:** para el último mes cerrado (junio-julio) se les creó la fila con sus **datos reales** del cierre (`cierres_mes`): a pagar, remanente (= saldo real actual) y anticipos. El alcance teórico queda vacío (no reconstruible para Part-Time) con una nota que lo explica.
- Archivos: `js/meses-anteriores.js` (nota) + inserción SQL en `cierres_mes_historial`. Cache-bust ?v=27, SW `fondo-admin-v10`.

#### 2026-07-16 — Fix: los anticipos archivados (cobrados) reaparecían desde Google Sheets
- **Bug:** al marcar un socio como Cobrado, sus anticipos se archivaban/borraban de Supabase, pero **seguían en Google Sheets**. Cuando la tabla de Supabase quedaba vacía, la app hacía fallback a GAS y **re-migraba** los anticipos viejos → reaparecían en "Anticipos y Ausencias".
- **Fix:** marcador global `anticipos_modo_supabase` en `config_sistema`. Una vez que los anticipos se gestionan en Supabase, un Supabase vacío significa **"archivado"**, no "re-migrar desde Sheets". Así los cobrados no vuelven. La migración desde GAS solo corre la **primera vez** (pre-migración); después nunca resucita datos archivados. Vale para **todos los dispositivos** (marcador global, no por dispositivo).
- Afecta `getAllDataDesdeSheets` y `getDatosSocio` (respetan el marcador). El marcador ya quedó activo en la base.
- Archivos: `js/supabase-config.js`. Cache-bust ?v=26, SW `fondo-admin-v9`.

#### 2026-07-16 — Meses Anteriores: anclar el último mes al saldo real del socio
- **Incongruencia:** el remanente reconstruido de junio-julio no coincidía con el saldo que el socio tiene realmente hoy (p. ej. Alexandra: reconstruido $980 vs real $969). El remanente del último mes cerrado debe ser igual al saldo actual (`saldos_socio`).
- **Fix:** para el último período cerrado (CIERRE_JULIO_DE 2026 = junio-julio) se usan los datos **reales** del cierre (`cierres_mes`) y el remanente se ancla al **saldo real actual** del socio (`saldos_socio`); el saldo anterior se deriva para que cuadre con el alcance teórico. Verificado: los 64 socios ahora tienen remanente = su saldo real.
- Mayo y Junio quedan reconstruidos (teórico encadenado desde Mayo=$0), ya que no hay un saldo real histórico por mes; solo el último mes cerrado tiene el ancla real.
- Cambio de datos (SQL en `cierres_mes_historial`) + nota del UI. Cache-bust ?v=25, SW `fondo-admin-v8`.

#### 2026-07-16 — Meses Anteriores: encadenar el saldo anterior (remanentes correctos)
- **Problema:** en la reconstrucción el saldo anterior quedaba en $0 para todos los meses, así que los remanentes salían mal.
- **Fix:** el saldo anterior ahora se **encadena** — el saldo anterior de un mes = el **remanente del mes anterior** (Mayo→Junio→Julio). Mayo parte de $0 porque Abril no tiene recaudación archivada. Así el remanente que sobra (o la deuda, si es negativo) se arrastra correctamente al mes siguiente.
- Ejemplo verificado (Alexandra Miranda): remanente Mayo $820 → saldo anterior Junio $820 → remanente Junio $560 → saldo anterior Julio $560 → remanente Julio $980.
- Reconstrucción SQL en `cierres_mes_historial`; nota del UI actualizada. Cache-bust ?v=24, SW `fondo-admin-v7`.

#### 2026-07-16 — Meses Anteriores: reconstruir el alcance teórico desde la recaudación archivada
- Se reconstruyó el **alcance teórico** de los meses ya cerrados usando el `totalPtos` (valor punto total) guardado en el archivo de Carpetas (`periodos_archivados`): **alcance = puntos del socio × totalPtos del período**. Con eso se calcula también saldo real, a pagar y remanente.
- Aplicado a **Mayo, Junio y Julio 2026** (los períodos que tienen recaudación archivada) para **todos los socios de Planta** (los Part-Time dependen de días trabajados y no se reconstruyen). Abril y "Sin período" no tienen archivo de recaudación, quedan solo con anticipos.
- Las filas reconstruidas se marcan con **🔧 reconstruido** y una nota: es teórico (no descuenta ausencias ni saldo anterior; usa los puntos actuales del socio).
- Nueva columna `reconstruido` en `cierres_mes_historial`; backend `getMesAnteriorDetalle` la devuelve.
- Archivos: `js/supabase-config.js`, `js/meses-anteriores.js` + reconstrucción SQL en Supabase. Cache-bust ?v=23, SW `fondo-admin-v6`.

#### 2026-07-16 — Meses Anteriores: mostrar TODOS los socios (con o sin anticipos)
- **Antes** solo aparecían los socios que tuvieron anticipos ese mes (porque el detalle salía únicamente de la foto/backfill). **Ahora** `getMesAnteriorDetalle` une con la nómina completa de `socios`: se listan **todos**, con o sin anticipos. Los que no tuvieron aparecen con $0 y su tarjeta indica "Sin datos guardados para este socio este mes".
- También se incluyen socios que estaban en el histórico pero ya no están en la nómina actual.
- El resumen muestra el total de socios y cuántos tuvieron anticipos ("Socios · N c/ant").
- Archivos: `js/supabase-config.js` (`getMesAnteriorDetalle`), `js/meses-anteriores.js`. Cache-bust ?v=22, SW `fondo-admin-v5`.

#### 2026-07-16 — Meses Anteriores: agregar "Saldo real" y "Alcance teórico" por socio
- En el detalle de cada socio ahora se muestra explícitamente: **Alcance teórico**, **Saldo anterior**, **Total anticipos**, **Saldo real** (resaltado = alcance + saldo anterior − anticipos, equivale a a pagar + remanente), **A pagar** y **Remanente**, más el detalle de anticipos del mes. El encabezado de la tarjeta muestra el saldo real (o el total de anticipos si el mes no tiene la foto completa).
- `archivarCierresMes` ahora completa los anticipos del socio desde la tabla `anticipos` activa si el cierre no capturó el detalle (para cierres viejos), así el mes que se archiva conserva los anticipos.
- Nota: alcance teórico y saldo anterior existen para los cierres nuevos (se capturan al cerrar). Los meses ya cerrados muestran anticipos (+ saldo real / a pagar / remanente si estaban guardados).
- Archivos: `js/meses-anteriores.js`, `js/supabase-config.js`. Cache-bust ?v=21, SW `fondo-admin-v4`.

#### 2026-07-16 — Nueva sección "Meses Anteriores": detalle completo del mes cerrado por socio
- Nueva pestaña **🗓️ Meses Anteriores**: por cada mes cerrado muestra a **todos los socios** con su detalle: **anticipos** (lista + total), **alcance**, **saldo anterior**, **remanente** y **lo pagado (a pagar)**, más el estado (Cobrado / En sobre). Tarjetas expandibles por socio, chips para elegir el período, resumen con totales y buscador por nombre.
- **Cómo se guarda la "foto":** al cerrar cada socio se capturan ahora alcance, saldo anterior, total de anticipos y el detalle de anticipos (en `cierres_mes`). Al **Archivar y empezar nuevo mes** se copia todo a la tabla `cierres_mes_historial` (acción `archivarCierresMes`).
- **Backfill:** los meses ya cerrados se rellenaron desde `anticipos_historial`, así que muestran los anticipos por socio de inmediato (el alcance/saldo/remanente aparece a partir de los cierres nuevos).
- Nuevas acciones backend: `archivarCierresMes`, `getMesesAnteriores`, `getMesAnteriorDetalle`; `guardarCierreMes` ampliado. Nueva tabla Supabase `cierres_mes_historial` (+ columnas nuevas en `cierres_mes`).
- Archivos: `js/meses-anteriores.js` (nuevo), `index.html` (pestaña + nav), `js/app-init.js` (switchTab), `js/anticipos.js` (captura + snapshot), `js/supabase-config.js` (acciones). Cache-bust ?v=20, SW `fondo-admin-v3`.
- Verificado renderizando la pestaña en escritorio.

#### 2026-07-16 — Fix: las imágenes de las notas admin desaparecían al "Vaciar Nube y Archivar"
- **Bug:** al usar "Vaciar Nube y Archivar Todo" (Carpetas), la acción `importAll` borraba y **reinsertaba las notas solo con `id, created_at, autor, mensaje`**, perdiendo `foto_url`, `destacados`, `pinned` y `reactions`. Por eso las imágenes (y lo destacado) de las notas desaparecían, aunque las fotos seguían en el bucket de Storage.
- **Fix:** `importAll` ahora preserva `foto_url`, `destacados`, `pinned` y `reactions` al reinsertar las notas.
- **Recuperación de datos:** se restauró el `foto_url` de 3 notas cuyas fotos seguían en Storage (matcheando por fecha/hora). Otras 2 fotos (del 09-jul) no se pudieron recuperar porque sus notas ya habían sido eliminadas.
- Archivos: `js/supabase-config.js`. Cache-bust ?v=19.

#### 2026-07-16 — Fix: layout de escritorio (espacio gigante en Notas/Configuración/Auditoría)
- **Bug:** en computador, las pestañas **Notas Admin, Configuración y Auditoría** aparecían muy abajo con un espacio vacío enorme arriba. Causa: el `</div>` que cierra `.container` estaba mal ubicado (cerraba justo después de la pestaña Arqueo), dejando esas 3 pestañas **fuera** del contenedor. `initLayout()` solo mueve al panel las pestañas que están dentro de `.container`, así que esas 3 quedaban sueltas al final del `body`.
- **Fix:** se movió el cierre de `.container` a después de la última pestaña, para que las 15 pestañas queden dentro del layout con sidebar.
- **Extra:** en escritorio el contenedor ahora usa mejor el ancho del monitor (`max-width: min(1600px, 95vw)` en vez de 1100px fijo), reduciendo los márgenes vacíos.
- Verificado renderizando la página en escritorio (1920px) con navegador headless.
- Archivos: `index.html` (cierre de `.container`), `styles.css` (ancho desktop). Cache-bust ?v=18.

#### 2026-07-16 — Fix: "NaN undefined NaN" en el período del Desglose de Anticipos
- **Bug:** el selector/resumen del Desglose mostraba "NaN undefined NaN – NaN undefined NaN". Causa: al marcar un socio como Cobrado, `archivarAnticiposSocio` guardaba el `periodo` del desglose como texto (`CIERRE_JULIO_DE 2026`), pero `_dsgFormatPeriodo` esperaba una fecha `YYYY-MM-DD` y al parsear daba NaN.
- **Fix (3 partes):**
  1. `_dsgFormatPeriodo` ahora es robusto: si la clave no es fecha, la muestra legible (ej. "Julio De 2026") en vez de NaN.
  2. `archivarAnticiposSocio` ahora marca el desglose con la clave de período por **fecha** (`YYYY-MM-DD` del inicio 15→14), consistente con `reiniciarAnticipos` y con lo que espera el selector.
  3. Migración de datos: los 69 desgloses ya archivados con `CIERRE_JULIO_DE 2026` se reasignaron a `2026-06-15` (período 15 jun – 14 jul).
- Archivos: `js/desglose-anticipos.js`, `js/supabase-config.js` + migración en tabla `retiros_anticipos`. Cache-bust ?v=17.

#### 2026-07-16 — Fix: "Error al archivar anticipos" al empezar nuevo mes (.catch en queries Supabase)
- **Bug:** al presionar "Archivar y empezar nuevo mes" salía "Error al archivar anticipos". Causa: varias consultas de Supabase usaban `.catch()` encadenado directamente sobre el query (que es *thenable* pero no Promise completa), lanzando "catch is not a function" y abortando el archivado.
- **Fix:** se corrigieron **8** casos en `js/supabase-config.js` (acciones `reiniciarAnticipos`, cierre mensual, archivar desglose, sync de `dias_pt` y `materiales`): ahora se hace `await` + revisión de `error`, o `.then(({error})=>…)`, en vez de `.catch()` sobre el query.
- Archivos: `js/supabase-config.js`. Cache-bust ?v=16.

#### 2026-07-16 — Estado de Cobros: sincronizado entre dispositivos (Supabase + realtime)
- **Problema:** los cierres/cobrados se guardaban solo en `localStorage`, así que aparecían únicamente en el dispositivo donde se cerraban. En otros teléfonos/PC no se veían.
- **Fix:** ahora el Estado de Cobros se guarda en Supabase (tabla nueva `cierres_mes`, una fila por socio) y se **sincroniza entre todos los dispositivos**:
  - Al cerrar/cobrar un socio se sube a Supabase (`guardarCierreMes`).
  - Al abrir Estado de Cobros y al iniciar la app se descarga (`getCierresMes`).
  - **Realtime:** si otro dispositivo cierra/cobra, la vista se actualiza sola.
  - Al **archivar el mes** se limpia la tabla en todos los dispositivos (`limpiarCierresMes`).
  - **Migración única** por dispositivo: sube a la nube los cierres que estaban solo en local (para no perder los ya hechos), con un flag que evita "resucitar" cierres ya limpiados en otro dispositivo.
- `localStorage` se mantiene como caché para respuesta instantánea; Supabase es la fuente compartida.
- Archivos: `js/anticipos.js` (sync/realtime/push), `js/supabase-config.js` (acciones `getCierresMes`/`guardarCierreMes`/`eliminarCierreMes`/`limpiarCierresMes`), `js/app-init.js` (init). Tabla Supabase `cierres_mes`. Cache-bust ?v=15.

#### 2026-07-16 — Estado de Cobros: robustez de ids y migración (cierres que no aparecían)
- Refuerzo del fix anterior: la comparación socio↔cierre ahora normaliza el id con `String()` en todos lados (registrar, actualizar estado, render y resumen de pago), evitando que un cierre no "matchee" a su socio por diferencia de tipo (número vs texto).
- La migración de claves viejas ahora recupera **cualquier** clave `cierresMes_*` (no solo las con fecha) y **solo borra las viejas si el consolidado se guardó bien** (no se pierde nada si localStorage está lleno / modo privado).
- Archivos: `js/anticipos.js`. Cache-bust ?v=14.

#### 2026-07-16 — Estado de Cobros: los socios ya cerrados se mantienen visibles (clave estable)
- **Problema:** los socios a los que ya se les había cerrado el mes desaparecían del Estado de Cobros, con riesgo de volver a cerrarlos. Causa: el seguimiento se guardaba con una clave que dependía del período (`cierresMes_FECHA_FECHA`); al cambiar el período activo (regla del día 15 / última recaudación) los cierres quedaban "huérfanos" bajo otra clave.
- **Fix:** el seguimiento ahora usa una **clave única y estable** (`cierresMes_seguimiento`). Se **migra automáticamente** cualquier cierre guardado con la clave antigua (conservando por socio el cierre más reciente) para no perder nada. Así los cerrados (📩 En Sobre / 💵 Cobrado) siguen apareciendo hasta que se archiva el mes o se reinicia el seguimiento.
- Al **archivar anticipos y empezar nuevo mes** (o "Reiniciar seguimiento") se limpian todas las claves de cierres (nueva y antiguas).
- Archivos: `js/anticipos.js` (`CIERRES_MES_KEY`, `_cierresMesMigrarLegacy`, `cierresMes_limpiarTodo`). Cache-bust ?v=13.

#### 2026-07-16 — Fix: error "catch is not a function" al cerrar mes del socio (Cobrado)
- **Bug:** al marcar un socio como **Cobrado** en Estado de Cobros aparecía "No se pudieron archivar los anticipos: dbSoc.from(...).update(...).is(...).eq(...).catch is not a function". El query de Supabase es *thenable* pero no una Promise completa, así que `.catch()` encadenado directamente lanzaba error. Los anticipos igual se archivaban/borraban (el error ocurría después), pero el mensaje asustaba y se veía como fallo.
- **Fix:** en la acción `archivarAnticiposSocio` se reemplazó el `.catch()` por `await` + revisión de `error` (no rompe el archivado si el marcado del desglose falla; solo se registra en consola).
- Archivos: `js/supabase-config.js`. Cache-bust ?v=12.

#### 2026-07-16 — Período activo: no se adelanta solo al pasar el día 15 (bug: se ocultaban montos y anticipos)
- **Bug:** al cruzar el día 15 del calendario, el período activo saltaba al mes nuevo aunque todavía no se hubiera cerrado el mes en curso. Resultado: en **Montos Recaudados** el **Informe Montos Diarios** salía vacío y en **Anticipos** ya no aparecían los anticipos del período. Los datos seguían ahí, pero quedaban fuera del rango del "período nuevo".
- **Fix:** `aq_calcularPeriodoActual()` ahora toma como fecha de referencia la **última recaudación cargada** (no "hoy"). Así el período se mantiene en el mes que se está trabajando —donde hay datos— hasta que entren recaudaciones del período nuevo (o se cierre el mes y empiece otro). Si no hay recaudaciones aún, cae a la fecha de hoy como antes.
- Esto mantiene visibles el informe de montos diarios y los anticipos del período hasta que efectivamente se cierra el mes, y deja consistentes también arqueo, remanente en vivo y días part-time (todos usan el mismo período activo). Certificados no se ve afectado (usa su propia lógica).
- Archivos: `js/arqueo.js` (`aq_fechaReferenciaPeriodo` + `aq_calcularPeriodoActual`). Cache-bust ?v=11, SW `fondo-admin-v2`.

#### 2026-07-16 — Desglose Anticipos: orden visual nuevo→viejo con #1 = más antiguo
- La lista ahora se ordena explícitamente del **más nuevo arriba** al **más antiguo abajo**. Como el número se asigna por orden de creación (`#1` = más antiguo), la tarjeta de arriba muestra el número más alto (ej. `#81`) y la de más abajo el `#1`.
- Corrige que la tarjeta superior (más reciente) mostrara `#1`; ahora refleja correctamente su posición cronológica.
- Archivos: `js/desglose-anticipos.js` (orden de `_dsgFiltrados` por `_dsgClaveOrden` desc). Cache-bust ?v=10.

#### 2026-07-16 — Desglose Anticipos: la numeración sigue el orden de creación
- El número de cada tarjeta ahora representa el **orden de creación real**: `#1` es el anticipo **más antiguo** (primero creado), sin importar el orden de despliegue ni los filtros aplicados.
- Se ordena por `created_at` (con respaldo a la fecha registrada). Al eliminar una entrada, la numeración se recalcula manteniendo `#1` como el más antiguo de los que quedan.
- Archivos: `js/desglose-anticipos.js` (`_dsgClaveOrden`, `_dsgAsignarOrdenCreacion`, `_numCreacion` en el render). Cache-bust ?v=9.

#### 2026-07-16 — Desglose Anticipos: numeración por tarjeta y botón eliminar
- Cada tarjeta del **Desglose Anticipos** ahora muestra un **número correlativo** (`#1`, `#2`, …) en una insignia junto al nombre del socio, para referenciar entradas fácilmente.
- Se agregó un **botón 🗑️ Eliminar** por entrada. Al eliminar, se pide confirmación y el **PIN personal** del responsable en sesión (misma protección que Editar); luego se borra de `retiros_anticipos` y de la vista.
- Nueva acción backend `eliminarRetiroAnticipo` (Supabase): borra por `firma` y deja auditoría (`Eliminar Desglose Anticipo`).
- Archivos: `js/desglose-anticipos.js` (numeración en `_dsgRenderCard`, `dsg_eliminar`), `js/supabase-config.js` (acción). Cache-bust ?v=8.

#### 2026-07-09 — Estado de Cobros: al marcar COBRADO se archivan los anticipos del socio
- Antes, los anticipos del socio solo se archivaban al cerrar TODO el mes. Ahora, cuando un socio queda **💵 Cobrado** (toggle en Estado de Cobros, o al cerrar con "está cobrando ahora"), sus **anticipos activos se archivan a `anticipos_historial` y se borran de los activos** → aparecen en **"Anticipos Anteriores"** del socio.
- Nueva acción backend `archivarAnticiposSocio` (Supabase): archiva por socio con `periodo` tipo `CIERRE_MES_AÑO`, borra sus anticipos activos y marca su desglose. Con confirmación (no se puede deshacer). En el cierre con recibo, se archiva **después** de imprimir para no perder el detalle.
- Archivos: `js/supabase-config.js` (acción), `js/anticipos.js` (`_cierreArchivarAnticiposSocio` + wiring en `cierresMes_actualizarEstado`, `cierresMes_ejecutarCierreSocio`, `cerrarMesSocio`). Cache-bust ?v=7.

#### 2026-07-09 — Notificaciones al admin: egresos, mensajes de socios y recaudaciones
- socios-comicion ahora **notifica** (sonido + toast + notificación del sistema si hay permiso) cuando: (1) un socio **solicita un egreso** desde propi, (2) un socio **envía un mensaje** al admin, (3) se **registra una recaudación** (desde cualquier app).
- Usa Supabase Realtime (tablas `solicitudes_egreso`, `mensajes_admin`, `recaudaciones`, que ya tienen realtime). Las recaudaciones se agrupan con debounce (una "Recaudación del Día" con varias filas = 1 aviso). Pide permiso de notificaciones en la primera interacción.
- Archivos: `js/utils.js` (`notificarAdmin` + beep + permiso), `js/egresos.js`, `js/mensajes-admin.js`, `js/supabase-config.js`. Cache-bust ?v=6.

#### 2026-07-09 — Notas: se quitó el parpadeo del auto-refresco
- Las notas se re-renderizaban completas (borrar innerHTML + fade-in) cada 5 s aunque no hubiera cambios → parpadeo molesto al leer.
- Fix: `notasRenderizar` ahora calcula una firma de las notas y **solo re-renderiza si algo cambió** (mensaje, foto, pin, reacciones, destacados). El fade-in queda solo en la primera carga. Archivos: `js/notas.js`. Cache-bust ?v=5.

#### 2026-07-09 — Enlaces entre apps: 📔 Diario y 📱 App Socios en el header
- En el header de socios-comicion se agregaron accesos directos a **Diario de Recaudación** (`diario-propi.vercel.app`) y a la **App de Socios** (`propi-solicitada.vercel.app`), abren en pestaña nueva. URLs editables en `index.html`.

#### 2026-07-09 — Notas admin: destacar una nota para socios específicos
- En **Notas de Administración** se agregó **"⭐ Destacar para socios"**: al crear una nota (visible para todos) puedes **seleccionar uno o más socios** (buscador + checkboxes). La nota queda **destacada para ellos**.
- Se guarda en `notas_recaudacion.destacados` (Supabase, IDs separados por coma). Cada nota muestra un badge "⭐ Destacado para: …". En **propi.solicitada** (chat Soporte) esa nota le aparece al socio seleccionado con un **anillo dorado + etiqueta "⭐ PARA TI"**.
- Archivos: `js/notas.js` (selector + envío + badge), `js/supabase-config.js` (getNotes/addNote con `destacados`), `index.html` (UI selector). Migración Supabase (REC): `add_destacados_to_notas_recaudacion`. Cache-bust ?v=4.

#### 2026-07-09 — Correo en tarjetas de Gestión + app admin instalable (PWA) y auto-actualizable
- **Correo en Gestión de Socios**: además del detalle y el formulario, el correo (✉️) ahora aparece en cada **tarjeta de socio** (junto al RUT; muestra "— pendiente" si falta).
- **App admin instalable (descargable) + auto-actualizable**: se agregó `manifest.json` + iconos propios (`img/fondo-192/512.png`, moneda dorada sobre navy) + `sw.js` (Service Worker network-first) y el registro en `index.html`, con **banner de "Nueva versión disponible"** (cuenta 10s y recarga; o al tocar Actualizar). Chequea updates cada 45s. Ahora la app se puede "Agregar a pantalla de inicio" y se actualiza sola con cada versión nueva.
- `vercel.json` ampliado (sw.js/manifest.json/js/css/html con no-cache).
- Archivos: `js/socios.js` (correo en tarjeta), `manifest.json` (nuevo), `sw.js` (nuevo), `img/fondo-192/512.png` (nuevos), `index.html` (manifest + registro SW + banner), `vercel.json`, `certificados.js`.

#### 2026-07-09 — Fix: el correo no aparecía (caché de JS) + correo en certificados
- **Causa**: la app admin (`index.html`) no registra Service Worker y cargaba los JS sin cache-busting, así que el navegador servía versiones viejas de `socios.js`/`api.js`/`supabase-config.js` (sin el código del correo) — por eso el correo (que sí está en Supabase) no aparecía.
- **Fix**: se agregó **`?v=2`** a todos los `<script src="js/…">` de `index.html` (fuerza descarga fresca) y un **`vercel.json`** con `Cache-Control: no-cache, must-revalidate` para JS/CSS/HTML, para que no se vuelva a quedar pegado en versiones viejas.
- **Correo en certificados**: el certificado ahora incluye el correo del socio (tras el RUT en el cuerpo) y queda disponible en los datos para otros documentos. Archivos: `certificados.js`.
- Archivos: `index.html` (cache-busting), `vercel.json` (nuevo), `certificados.js` (correo).

#### 2026-07-09 — Correo del socio: se ve y se puede agregar/editar desde Gestión
- El **correo electrónico** del socio (que el socio agrega desde propi.solicitada) ahora aparece en **Gestión de Socios → detalle del socio** (✉️), y se puede **agregar/editar manualmente** desde ahí (botón ✏️ / "Agregar correo") y también desde el **formulario de edición del socio** (campo Correo).
- Se guarda en Supabase (`socios.correo`, acción `guardarCorreoSocio`) con auditoría. Los mapeos `getSocios` (supabase-config.js) y `procesarSocioDesdeGoogle` (api.js) ahora incluyen `Correo`/`correo`.
- Archivos: `supabase-config.js` (handler + mapeo), `api.js` (mapeo), `index.html` (campo Correo + `#detCorreo`), `socios.js` (`gest_renderCorreo`/`gest_editarCorreo`/`gest_guardarCorreo`, pre-llenado), `app-init.js` (guardado en edición), `anticipos.js` (render en detalle). SW `horarios-mesas-v2`.

#### 2026-07-09 — Recibo de cierre: impresión copia a copia automática (Admin → Socio)
- En **imprimir recibo del socio** (al Cerrar Mes desde el detalle del socio), la opción **"por separado"** ahora imprime **primero la copia ADMINISTRADOR y enseguida, sola y automática, la del SOCIO** — ya no hay que volver a elegir ni presionar.
- La otra opción sigue igual: **"las dos copias en una sola hoja"** (Admin + Socio con corte entre ambas).
- Se quitó la segunda pregunta ("¿qué copia imprimir?") que obligaba a imprimir de a una.
- Nota: entre una impresión y otra hay un pequeño retardo; si el navegador bloquea la segunda ventana emergente, el recibo del socio se descarga como archivo (igual queda disponible).
- Archivos: `js/reports.js` (`imprimirReciboSocio`).

#### 2026-07-09 — Estado de Cobros: "Saldo real a pagar" en vivo que se vacía al ir cobrando
- Dentro del panel **📊 Estado de Cobros del Período** (Anticipos y Ausencias) se agregó el bloque **💵 Saldo real a pagar (falta entregar)** con el total real que queda por entregar a los socios.
- Muestra el **saldo real a pagar en vivo de TODOS los socios** (mismo cálculo del informe): al abrir el panel calcula el `aPagar` de los socios que aún no están cerrados y lo suma a los ya cerrados. Así el total **ya no aparece en $0** cuando todavía no cierras a nadie.
- El monto **se va vaciando** a medida que marcas a cada socio como 💵 Cobrado (barra de progreso + desglose "Total del período" / "Ya cobrado"), y llega a **$0** cuando están todos pagados. Sirve para **cuadrar lo recaudado contra los anticipos**.
- Los socios ya cerrados usan su `aPagar` congelado del cierre; los sin cerrar usan el cálculo en vivo (con caché `cacheSocioIndividual`, hasta 6 en paralelo). Botón 🔄 para recalcular.
- **Desglose en 3 montos**: **📩 En sobres** (cerrados listos para pagar, apartados), **⏳ Sin cerrar** (aún no cerrados) y **💵 Ya cobrado**. El monto **En sobres** baja cada vez que un socio pasa a Cobrado (botón 💵/📩 por socio en la lista). Sirve para saber cuánta plata queda físicamente en sobres esperando ser retirada.
- Archivos: `js/anticipos.js` (`_cierresMesResumenPagoHTML`, `cierresMes_cargarSaldosLive`, disparo en `toggleCierreMes`).

#### 2026-07-09 — Saldo real a pagar: vista consolidada de todos los socios (solo consulta)
- Nuevo botón **"📊 Saldo real a pagar"** en la cabecera de **Anticipos y Ausencias**. Abre un modal que calcula **en vivo** (sin modificar nada) cuánto le queda a **cada socio**: Alcance, **Saldo Real**, A Pagar y Remanente, con totales.
- Antes había que abrir socio por socio (o ejecutar el Cierre de Mes) para ver estos números; ahora se ven todos juntos de una sola vez.
- Mismo cálculo que el Cierre de Mes (`alcance + saldo anterior − anticipos pedidos`), pero es **solo lectura**: no guarda remanentes ni archiva nada.
- Incluye **buscador** por nombre y botón **🖨 Imprimir / PDF** con el listado completo.
- Consulta hasta 6 socios en paralelo para ir más rápido. Archivos: `index.html` (botón + `#modalSaldosReales`), `js/anticipos.js` (`verSaldosRealesTodos`, `_calcSaldoRealSocio`, `_saldosRealesRender`, `_saldosRealesImprimir`).

#### 2026-07-09 — Documentación: enviar documentos a un socio (le aparecen en "Mis Documentos")
- En **Documentación → pestaña Socios**, al abrir un socio ahora hay un botón **"📤 Enviar documento a este socio"** (PDF o imagen, hasta 20 MB).
- El documento se sube al bucket `documentos` (ruta `socio/<id>/…`) y se registra en la tabla `documentos` con `categoria='socio'`, `socio_id` y `subido_por='Administración (…)'`.
- Así **le aparece al socio en propi.solicitada → Perfil → Mis Documentos** (destacado como "Enviado por administración"; el socio no puede borrarlo, solo verlo).
- Queda registrado en Auditoría como "Enviar Documento".
- Archivos: `js/documentacion.js` (`doc_subirSocio` + botón en `doc_verSocio`).

#### 2026-07-09 — Campana de notificaciones + ir directo a escribir + FAB no tapa Enviar
- **Campana de notificaciones (🔔) en el encabezado**: muestra un contador de socios con mensajes sin leer y, al pincharla, despliega un menú con cada socio (foto, último texto y hora). Al tocar un ítem lleva directo a **Mensajes** y abre esa conversación. Mismo comportamiento que la campana de propi.solicitada.
- **Abrir un socio lleva a escribir**: al pinchar un socio en Mensajes, ahora se hace scroll a la conversación y se enfoca el campo de texto (útil en móvil).
- **FAB "⬆ Inicio" ya no interfiere**: en la sección Mensajes el botón flotante de volver arriba se oculta para no tapar el botón Enviar.
- Archivos: `index.html` (botón campana + menú), `js/mensajes-admin.js` (funciones `msgAdminBell_*`, resumen ahora trae `mensaje`/`autor`/`foto_url`, scroll+focus al abrir), `js/utils.js` (`checkScroll` oculta el FAB en Mensajes).

#### 2026-07-07 — Mensajes a socios: enviar fotos (visibles en propi.solicitada)
- En **Mensajes** (conversación privada con el socio) el responsable puede **adjuntar una foto** (botón 📷). Se sube al bucket público `avatares` (carpeta `chat/`) y se guarda en `mensajes_admin.foto_url` (nueva columna).
- Las fotos se muestran en el hilo (ampliables al tocarlas) y **le llegan al socio** en propi.solicitada (canal "Admin").
- Archivos: `js/mensajes-admin.js` (foto + render), `index.html` (botón 📷 + preview).

#### 2026-07-07 — Notas: adjuntar foto (visible también en propi.solicitada)
- En la sección **Notas** ahora se puede **adjuntar una foto** opcional a la nota (📷 Cámara / 🖼️ Foto). Se muestra en la nota, ampliable al tocarla.
- Las notas van a `notas_recaudacion` (el mismo tablero que el socio ve en **Soporte** de propi.solicitada), así que la **foto también le llega al socio**.
- La imagen se sube al bucket público `avatares` (carpeta `notas/`) y su URL se guarda en `notas_recaudacion.foto_url` (nueva columna).
- Archivos: `js/notas.js` (foto + render), `js/supabase-config.js` (addNote/getNotes con `foto_url`), `index.html` (botones de foto en Notas).

#### 2026-07-07 — Materiales: foto opcional del gasto, "comprado por" y montos con separador de miles
- **Foto opcional en el gasto:** al registrar un Gasto se puede adjuntar una foto (📷 Cámara / 🖼️ Galería) de la compra. Se sube al bucket público `avatares` (carpeta `materiales/`) y se muestra como miniatura en la lista, **ampliable al tocarla** (lightbox). Es opcional.
- **Comprado por:** campo opcional en el gasto para indicar quién realizó la compra cuando no fue el responsable. Se muestra en la lista.
- **Montos con separador de miles:** el campo Monto ahora formatea con puntos de mil mientras se escribe (`formatearInputMonto`).
- Migración: columnas `foto_url` y `comprador` en `materiales`; lectura/escritura actualizadas (`registrarMaterial`, `getAllMaterialesDesdeSheets`).
- Archivos: `index.html` (modal), `js/materiales.js` (foto + comprador + formato + render), `js/supabase-config.js` (handler + select).

#### 2026-07-07 — Informe "Montos Diarios" incluye Remanente por área
- El **informe de Montos Diarios** (sección Montos Recaudados) ahora agrega al final una tabla **"REMANENTE POR ÁREA"** (en vivo, proyectado si se cierra hoy), con el mismo criterio del banner: Part-Time aparte, GastosComisión excluida, Mesas+Cambistas unidas, y su total.
- Se refactorizó el cálculo a una función reutilizable `calcularRemanenteVivo()` (usada por el banner y el informe).
- Archivos: `js/anticipos.js` (`calcularRemanenteVivo`), `js/reports.js` (sección en `informeMontosDiarios`).

#### 2026-07-07 — Remanente en vivo: incluye Part-Time, excluye GastosComisión, une Mesas+Cambistas
- **Part-Time incluido:** el remanente en vivo ahora lee los días PT directo de `dias_pt` (evita que faltaran si `globalDiasPT` no había cargado). Sus remanentes suman al total y a su área.
- **GastosComisión excluida:** ese dinero se retira completo (no tiene remanente), así que sus socios ya no cuentan en el total ni aparecen como área.
- **Mesas + Mesas‑Cambistas unidas:** se muestran como una sola área "Mesas" (misma bolsa de remanente). También se fusionan variantes por mayúsculas/minúsculas.
- Nuevo helper `_remAreaNorm` (normaliza/excluye áreas).
- Archivos: `js/anticipos.js`.

#### 2026-07-07 — Remanente en vivo desglosado por área
- Bajo el remanente en vivo se muestran **chips por área** (Mesas, Máquinas, Bóveda…) con el remanente proyectado en vivo de cada una, ordenadas de mayor a menor. Se fusionan variantes por mayúsculas/minúsculas.
- Archivos: `index.html` (contenedor `gestionRemVivoAreas`), `js/anticipos.js` (acumulación por área en `gestion_cargarRemanenteVivo`).

#### 2026-07-07 — Remanente EN VIVO + período más legible en Anticipos y Ausencias
- El banner ahora distingue **💜 Remanente guardado (último cierre)** — la suma de `saldos_socio`, que solo cambia al cerrar el mes — de **📈 Remanente en vivo (si se cierra hoy)**, que **se recalcula día a día** con las recaudaciones actuales.
- El remanente en vivo suma, socio por socio, lo que le quedaría de remanente si se cerrara hoy (mismo cálculo que el detalle: alcance por puntos/días − anticipos + saldo anterior, redondeo al mil). Se calcula en el cliente con los datos ya cacheados (`fetchAllDataCached`) + `saldos_socio`, sin llamadas por socio.
- **Fecha/período más legible:** ahora se muestra el **período actual** en una etiqueta destacada (`📅 Período actual: 15 jun – 14 jul 2026`), calculado con `aq_calcularPeriodoActual` (ciclo 15‑a‑14), en vez de derivarlo de la última fecha guardada.
- Archivos: `index.html` (banner), `js/anticipos.js` (`gestion_cargarRemanenteVivo`, `_remFmtPeriodo`), `js/app-init.js` (llamada al entrar a Gestión).

#### 2026-07-07 — Subir foto del socio: elegir Cámara o Galería
- Al agregar/cambiar la foto desde Gestión ahora hay **dos opciones**: **📷 Cámara** (abre la cámara — `capture="environment"`) y **🖼️ Galería** (elegir una imagen existente), como en propi.solicitada.
- Archivos: `js/socios.js` (`gest_renderFoto` con dos inputs).

#### 2026-07-07 — Foto del socio en todas las secciones + subir foto desde Gestión
- **Foto ampliable:** helper reutilizable `avatarHTML(fotoUrl, nombre, size)` + **lightbox** (`verFotoGrande`) — al tocar cualquier avatar con foto se ve en grande. En `js/utils.js` + overlay en `index.html`.
- **La foto del socio ahora aparece** donde aparece el socio: Gestión de Socios (ampliable), **panel de detalle de Anticipos y Ausencias**, **Certificados** (búsqueda + ficha), **Mensajes** (lista y cabecera), **PIN Diario** y **Documentación** (búsqueda y ficha por socio).
- **Subir foto desde Gestión:** en el panel de detalle (junto al RUT) el responsable puede **📷 Agregar/Cambiar foto** del socio si no tiene. Sube al bucket público `avatares` (`dbSoc.storage`) y guarda `socios.foto_url` con el nuevo handler `guardarFotoSocio` (espejo de `guardarRutSocio`, con auditoría). Se refleja en cache y en propi.solicitada.
- Archivos: `js/utils.js`, `index.html`, `js/socios.js` (avatar card + `gest_renderFoto`/`gest_subirFoto`), `js/anticipos.js` (llamada en seleccionarSocio), `js/supabase-config.js` (handler), `js/mensajes-admin.js`, `js/diario-pins.js`, `js/documentacion.js`, `js/certificados.js`.

#### 2026-07-07 — Horarios: tipo de contrato (Planta/Part-Time) + intercambio de días
- Se trae el campo `contrato` de `socios` y se muestra el badge **Planta / Part-Time** en la ventana de calendarios del grupo, en la lista de asignación, en los integrantes del grupo y en la cabecera del socio.
- **Flexibilidad Part-Time:** el editor de día ahora tiene acciones rápidas **💼 Trabajar** / **🌴 Dejar libre** y un botón **🔁 Intercambiar con otro día** (elige otro día y se cruzan los turnos: trabaja un día que no le tocaba y se libera otro). Para Part-Time se muestra un aviso de "horario flexible".
- Todos siguen su ciclo; los cambios se guardan como excepciones por día (no alteran el ciclo del grupo).
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: sistema de vacaciones (v15 hábiles / v6 corridos)
- Se implementó el sistema de **vacaciones** de Turnos Pro en `index2.html`. En la ventana de calendarios del grupo, cada socio tiene un botón **"🏖️ Vacaciones"**.
- Dos tipos: **v15 = 15 días hábiles** (cuenta solo días hábiles, **saltando fines de semana y feriados chilenos**; marca toda la franja) y **v6 = 6 días adicionales** (corridos). Calcula la **fecha de regreso** (siguiente día hábil).
- Feriados de Chile calculados por año (fijos + Viernes/Sábado Santo vía cálculo de Pascua).
- Los días de vacaciones se marcan en el calendario (ámbar v15 / morado v6, con "VAC") y el socio los ve en su app. Se pueden **listar y quitar**.
- Implementación: se guardan en `horarios_vacaciones` (registro con inicio/regreso/días) y los días se marcan como excepciones con turnos base `t_vac15`/`t_vac6` (protegidos). Migración de tablas/turnos incluida.
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: ventana de calendarios por socio del grupo (comparar y editar)
- Al **pinchar un grupo** (o "📅 Ver calendarios") se abre una **ventana** con el **calendario de cada socio** del grupo, uno debajo del otro, para **compararlos** en el mismo mes (con navegación de mes).
- Desde ahí, **tocar un día** de cualquier socio abre el selector de turno y **cambia el turno de ese socio solo ese día** (excepción sobre el ciclo). Los días con cambio se marcan con borde ámbar.
- Reemplaza el calendario único por grupo por esta vista comparativa por socio.
- Nuevas funciones: `grupoCalendarios`, `gcalRender`, `gcalSocioCard`, `gcalDia`, `gcalPoner`, `gcalQuitar`.
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: comparar grupos con su calendario de turnos
- En la pestaña **Grupos** cada grupo se puede **desplegar** ("📅 Ver calendario") para ver un **mini calendario mensual de su rotación** (días libres en verde), además de sus socios (que ya se listaban).
- **Navegación de mes compartida** en el panel: al cambiar de mes se actualizan todos los calendarios abiertos, para **comparar** entre grupos cuándo descansa cada uno en el mismo mes.
- Nuevas funciones: `turnoDeGrupoEnFecha`, `miniCalGrupo`, `gruposMes`, `toggleGrupoCal`.
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: el botón "Instalar" se oculta si ya está instalada
- **Fix:** el botón "📲 Instalar app" ahora **arranca oculto** y solo aparece cuando el navegador confirma que se puede instalar (evento `beforeinstallprompt`) o en iPhone que aún no esté en modo app.
- Si la app ya está instalada / abierta en modo standalone (`display-mode: standalone` o `navigator.standalone`), el botón **no se muestra**. También se oculta tras instalarse (`appinstalled`).
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: PWA instalable (manifest + service worker)
- La app de Horarios (`index2.html`) ahora es **instalable** en celular y computador (PWA).
- Nuevos archivos: `manifest2.json`, `sw2.js` (Service Worker) e iconos `img/horarios-192.png` / `img/horarios-512.png` (calendario, generados a medida).
- **Aislamiento:** el Service Worker se registra con **scope `/index2`**, así **no afecta la app principal** (`index.html`, que sigue sin SW). Cachea `index2.html` para abrir rápido.
- Se agregaron metas de iOS (apple-touch-icon, standalone) y un botón **"📲 Instalar app"** en la pantalla inicial (usa el prompt nativo en Android/Chrome/Edge; en iPhone muestra las instrucciones de "Agregar a inicio").
- Archivos: `index2.html` (link manifest + metas + registro SW + botón instalar), `manifest2.json`, `sw2.js`, `img/`.

#### 2026-07-07 — Horarios: grupo solo-rotativo + días libres bien marcados
- El **editor de grupo** ahora es **solo la rotación**: nombre, color, **día en que comienza el ciclo (primer día libre)**, **días libres seguidos** y **días de trabajo**. Se quitó la selección de horarios/turnos y el editor manual del ciclo.
- En el **calendario del socio los días libres se ven bien marcados y legibles**: fondo verde, borde verde y texto **"LIBRE"** en negrita. Los días de trabajo se muestran como "Trabaja".
- Se guardan `dias_libres` y `dias_trabajo` en el grupo; el ciclo se arma con dos turnos base: **Libre** (verde) y **Trabaja** (azul), protegidos contra borrado.
- La lista de grupos muestra la rotación como chips: 🌴 N libres · 💼 M trabajo · Comienza FECHA, con sus integrantes.
- Migración: columnas `dias_libres`/`dias_trabajo` en `horarios_grupos`, turno `t_trabajo`, `t_libre` en verde.
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: ciclo rotativo por días libres + trabajo (como Turnos Pro)
- El editor de grupo ahora arma el ciclo como se piensa realmente: **"Primer día libre" (fecha base)** + **días libres seguidos** + **días de trabajo** + **turno de trabajo** → botón **"Generar rotación"**.
- Ejemplo confirmado: primer libre 7, 2 libres y 6 trabajo → libres 7‑8, trabajo 9‑14, libres 15‑16, trabajo 17‑22… (rota en bucle).
- Internamente genera el `ciclo` = [Libre×N, Trabajo×M]; se mantiene el editor manual (avanzado) para ajustes finos.
- Etiqueta del grupo actualizada a "Ciclo de N días · primer libre: FECHA".
- Archivos: `index2.html`.

#### 2026-07-07 — Horarios: elegir los socios desde el propio grupo
- En el editor de grupo (`index2.html`) ahora se **eligen los socios del grupo** con una lista de casillas (con buscador). Todos los socios marcados comparten el mismo ciclo, turnos y **días libres**.
- Al guardar, se aplican las asignaciones: los marcados pasan a este grupo (moviéndolos de otro si estaban), y los desmarcados que estaban antes se quitan.
- La lista de grupos muestra ahora los **nombres de los integrantes**. Si un socio ya está en otro grupo, la casilla lo indica.
- Sigue disponible también la pestaña "Asignar" (por socio). Archivos: `index2.html`.

#### 2026-07-07 — Horarios: importar JSON desde la app de Horarios (Turnos Pro)
- Nuevo botón **⬇️ Importar JSON** en el supervisor (pestaña Turnos) de `index2.html`.
- Acepta el archivo JSON exportado de Turnos Pro (`{ profiles:[ { name, shifts:[{id,name,color,startTime,endTime}], assignedShifts:{"YYYY-MM-DD":shiftId} } ] }`), por archivo o pegado.
- **Importa los turnos** (dedup por nombre, con su color y horario) y permite **mapear cada perfil a un socio**, trayendo su horario **día por día** como excepciones (`horarios_excepciones`).
- El calendario del socio ahora se muestra aunque no tenga grupo, si tiene turnos asignados por día (import).
- Archivos: `index2.html`.

#### 2026-07-07 — Nueva app separada de Horarios (`index2.html`)
- **App independiente** en el mismo repo (`index2.html`), no toca ni interfiere con la app principal (`index.html`). Se accede en `…/index2.html`.
- **Para el equipo de Mesas**: toma los socios cuya área contiene "mesa" desde la tabla `socios`.
- **Login con dos accesos**: "Soy Socio" (elige su nombre y crea/ingresa su PIN de 4 dígitos) y "Soy Supervisor" (PIN de 4 dígitos propio, lo crea la primera vez).
- **Modelo: ciclo rotativo por grupos.** El supervisor crea **turnos predefinidos** (nombre, color, horario), crea **grupos** con un **ciclo** de turnos (se repite en bucle desde una fecha base) y **asigna** socios a grupos. Cada socio ve su **calendario mensual** con sus turnos calculados desde el ciclo de su grupo.
- El supervisor también puede poner **excepciones por día** (cambiar el turno de un socio solo esa fecha) y **reiniciar el PIN** de un socio que lo olvidó.
- **Backend Supabase** (proyecto socios, RLS anon): tablas `horarios_turnos`, `horarios_grupos` (con `ciclo` jsonb + `fecha_base`), `horarios_socio_grupo`, `horarios_pins`, `horarios_excepciones`. Se sembraron 4 turnos de ejemplo (Mañana/Tarde/Noche/Libre).
- Un solo archivo autocontenido (HTML+CSS+JS inline, Tailwind CDN + supabase-js). Sin Service Worker.

#### 2026-07-07 — Ayuda: Cierre de Mes / "Estado de Cobros del Período" explicado a fondo
- Nueva categoría **🔒 Cierre de Mes** en el Centro de Ayuda con **6 entradas** que explican todo el panel de "Estado de Cobros del Período":
  - Qué es el panel y sus estados (⏳ Pendiente / 📩 En Sobre / 💵 Cobrado) y la etiqueta "X/Y · 💵N 📩M".
  - Qué hace **🔒 Cerrar** un socio (cálculo Alcance + Saldo anterior − Anticipos, redondeo a mil, remanente que pasa al próximo mes, recibo, cobra ahora / en sobre).
  - Significado de Pendiente/En Sobre/Cobrado y el botón 💵/📩.
  - Qué hace **"Archivar anticipos y empezar nuevo mes"** (mueve a pestaña de respaldo y limpia; irreversible).
  - Qué hace **"Reiniciar seguimiento"** (solo el marcado local, no datos).
  - Qué muestran los totales **ANTICIPOS (Nube)** y **REMANENTES** del banner.
- Archivos: `js/help.js` (entradas + ícono `cierre`), `index.html` (botón de categoría).

#### 2026-07-07 — Centro de Ayuda completo: todas las secciones documentadas
- Se amplió la base de conocimiento del **Centro de Ayuda** (`js/help.js`, `BASE_CONOCIMIENTO`) para que **no quede nada sin explicar**. Nuevas entradas:
  - **Egresos** (3): qué es un egreso pendiente, cómo procesarlo, cómo rechazarlo con motivo.
  - **Mensajes** (2): enviar mensaje privado a un socio, ver respuestas/no leídos.
  - **Documentación** (3): qué es, subir documento general, ver documentos por socio.
  - **Certificados** (1), **Dineros Sobrantes** (1), **PIN Diario** (1), **Carpetas** (1), **Notas de Administración** (1).
  - **Socios** (2): agregar/editar RUT (y para qué sirve), origen de la foto del socio.
- Nuevas **categorías/filtros** en el modal de ayuda: 💸 Egresos, 💬 Mensajes, 📁 Documentación, 📜 Certificados, 💵 Dineros, 🔑 PIN Diario, 🗂️ Carpetas, 📝 Notas. Íconos añadidos al mapa `catIcon`.
- Todo el contenido es buscable (título, tags, respuesta y pasos).
- Archivos: `js/help.js` (entradas + íconos), `index.html` (botones de categoría).

#### 2026-07-07 — Egresos: procesar o rechazar (con notificación al socio)
- En el aviso **"💸 Egresos pendientes"** cada solicitud ahora tiene dos botones: **✅ Procesar** y **✖️ Rechazar**.
- **Procesar**: abre el socio con el monto pre-cargado (igual que antes) y, al registrar el anticipo, marca la solicitud `PROCESADO` y le envía al socio un mensaje **"✅ Egreso procesado"**.
- **Rechazar**: pide el **motivo** (nota), marca la solicitud `RECHAZADO` guardando `motivo_rechazo`, y le envía al socio una **notificación privada** (apartado "Admin" de su app): **"❌ Egreso rechazado"** + el motivo. La tarjeta de "pendiente" desaparece de su app.
- Nueva columna `solicitudes_egreso.motivo_rechazo`. Reutiliza la tabla `mensajes_admin` para notificar.
- Archivos: `js/egresos.js` (botones + `egresos_rechazar` + notificación al procesar).

#### 2026-07-07 — Nueva sección "💬 Mensajes" (privado con cada socio)
- **Nueva pestaña** para que el responsable envíe **mensajes privados** a un socio. Se elige el socio de una lista con búsqueda, se abre la conversación y se escribe.
- El socio los recibe en la app propi.solicitada (Mensajes → **"Admin"**) y puede **responder**; las respuestas llegan aquí en **tiempo real**.
- La lista marca con **💬** a los socios con conversación y con **NUEVO** (y punto rojo en el nav) cuando hay respuestas sin leer.
- Fuente: nueva tabla `mensajes_admin` (proyecto socios `teemahksasdougehrcly`, `dbSoc`, RLS anon, realtime).
- Archivos: `js/mensajes-admin.js` (nuevo), `index.html` (pestaña + nav + script), `js/app-init.js` (branch en switchTab + init de aviso).

#### 2026-07-07 — Egresos pendientes: solicitudes de anticipo desde propi.solicitada
- **Nueva funcionalidad:** en **Anticipos y Ausencias** aparece un aviso **"💸 Egresos pendientes"** con las solicitudes que los socios envían desde la app propi.solicitada (botón "Solicitar Egreso").
- Al **tocar un aviso**, se selecciona automáticamente al socio y se **pre-carga el monto** solicitado en el formulario de anticipo, con una nota destacada. Al **registrar el anticipo**, la solicitud pasa a `PROCESADO`.
- La lista de socios muestra un badge **💸 EGRESO** en quienes tienen una solicitud pendiente. Actualización en **tiempo real** (postgres_changes sobre `solicitudes_egreso`).
- Fuente: nueva tabla `solicitudes_egreso` (proyecto socios `teemahksasdougehrcly`, cliente `dbSoc`, RLS anon).
- Archivos: `js/egresos.js` (nuevo), `index.html` (aviso + nota + script), `js/app-init.js` (carga en tab gestion), `js/anticipos.js` (marcar procesado tras registrar), `js/socios.js` (badge).

#### 2026-07-06 — Foto del socio visible en Gestión de Socios
- Las tarjetas de Gestión de Socios ahora muestran la **foto de perfil** del socio (si la subió en propi.solicitada) como avatar; si no tiene, muestra su inicial.
- Se lee de `socios.foto_url` (bucket público `avatares`). Nuevo mapeo `FotoUrl` en getSocios y `fotoUrl` en el objeto socio.
- Archivos: `js/supabase-config.js` (select+map), `js/api.js` (fotoUrl en socio), `js/socios.js` (avatar en tarjeta).

#### 2026-07-06 — Nueva sección "Documentación" (documentos generales + por socio)
- Nueva pestaña **📁 Documentación** con dos vistas:
  - **Generales**: subir/ver/eliminar documentos compartidos (ej. reglamento de la propina) en PDF/imagen, listos para descargar y enviar.
  - **Por socio**: buscar un socio y ver/descargar los documentos que él subió desde propi.solicitada (ej. su contrato).
- Almacenamiento en **Supabase Storage** (bucket privado `documentos`) + tabla de metadatos `documentos`. Ver usa URL firmada (1h). Cada subida/eliminación queda en auditoría.
- Archivos: nuevo `js/documentacion.js`; `index.html` (nav, tab, script), `js/app-init.js` (switchTab).

#### 2026-07-06 — RUT visible en las tarjetas de Gestión de Socios + editable en el modal Editar
- Cada tarjeta de socio ahora muestra el **RUT** ("🪪 RUT: …" o "🪪 RUT: — pendiente").
- El modal **Editar Socio** tiene un campo **RUT**: se pre-llena con el actual y al guardar se persiste en `socios.rut` (vía `guardarRutSocio`), sin pisar el resto de la edición (que va por el flujo normal).
- Complementa la edición inline del RUT en el detalle de Anticipos y Ausencias.
- Archivos: `js/socios.js` (RUT en tarjeta + pre-llenar edición), `index.html` (campo RUT en modal), `js/app-init.js` (guardar RUT al editar).

#### 2026-07-06 — RUT editable por el responsable en Gestión de Socios
- En el detalle del socio, el RUT ahora es **editable**: si no tiene, aparece "➕ Agregar RUT"; si tiene, un ✏️ para editarlo. Valida RUT chileno y lo formatea.
- Se guarda en `socios.rut` (acción `guardarRutSocio`, con auditoría "Registrar RUT"). Como es la misma columna que llena propi.solicitada, **al socio que ya tenga RUT (cargado por él o por el responsable) no le vuelve a aparecer el modal** en la app.
- Archivos: `js/socios.js` (helpers + editar/guardar RUT), `js/anticipos.js` (usar gest_renderRut), `js/supabase-config.js` (handler `guardarRutSocio`).

#### 2026-07-06 — RUT del socio: capturado en propi.solicitada, usado en Gestión y Certificados
- Nueva columna `socios.rut`. propi.solicitada pide el RUT al abrir (modal) y lo guarda ahí; se refleja automáticamente en socios-comicion.
- Gestión de Socios: el detalle del socio ahora muestra el **RUT** (o "— (pendiente)" si aún no lo cargó).
- Certificados: el certificado impreso ahora incluye el **RUT** del socio en el cuerpo ("…el(la) Sr./Sra. NOMBRE, RUT XX.XXX.XXX-X, ha percibido…"), tanto al generar como al reimprimir (busca el RUT actual del socio).
- Archivos modificados: `js/supabase-config.js` (select+map rut), `js/api.js` (rut en objeto socio), `index.html` (detRut), `js/anticipos.js` (mostrar rut), `js/certificados.js` (rut en certificado).

#### 2026-07-06 — Montos Recaudados: guardar y mostrar el responsable de la verificación
- Al verificar una recaudación en caja, ahora se guarda **quién** la verificó (responsable en sesión) en `recaudaciones.arqueado_por`.
- En el detalle (🔍) de un monto verificado se agregó la fila **"Verificado por ✅ [responsable]"**, junto a la hora que ya se mostraba.
- Archivos modificados: `js/recaudacion.js`, `js/supabase-config.js` (handler `arqueado` guarda `arqueado_por` + lectura `get` lo incluye).

#### 2026-07-06 — Desglose de Anticipos: fechas corregidas para coincidir con los anticipos
- Causa: 5 retiros antiguos tenían `fecha` en NULL, así que el desglose mostraba su fecha de creación (19/06) en vez de la fecha real del anticipo (18/06), no coincidiendo con Anticipos y Ausencias.
- Data fix: se rellenó la `fecha` de esos registros tomándola de la `firma` (que la lleva embebida: `SOC-…|YYYY-MM-DD|…`). Quedaron 4 en 18/06 y 1 en 19/06 (correctos).
- Red de seguridad en código: `_dsgFechaISO` ahora, si un registro no tiene `fecha`, extrae la fecha de la `firma` antes de caer a `created_at`, para que nunca vuelva a correrse un día.
- Archivo modificado: `js/desglose-anticipos.js` (+ actualización de datos en Supabase).

#### 2026-07-06 — Desglose de Anticipos: fechas/horas en zona horaria de Chile
- En el informe y las tarjetas, cuando un registro no tenía `fecha` propia se derivaba el día desde `created_at` en **UTC** (`.slice(0,10)`), corriéndose un día en registros de la noche. La hora se mostraba con la hora del dispositivo.
- Fix: helpers `_dsgFechaISO` / `_dsgFechaVis` / `_dsgHoraChile` que usan la `fecha` elegida tal cual y, en el fallback, convierten `created_at` a **America/Santiago**. Se aplicó en informe (orden y filas), tarjetas, filtro por fecha, reimpresión de boucher y modal de edición. Se corrigió `_dsgCalcPeriodoInicio` para no depender de `toISOString()`/UTC.
- Nota: los datos guardados estaban correctos (la `fecha` la elige el usuario); esto corrige la visualización/derivación por zona horaria.
- Archivo modificado: `js/desglose-anticipos.js`.

#### 2026-07-05 — Cierre por inactividad confiable en segundo plano (15 min)
- Antes el contador de inactividad restaba 1s por `setInterval`; en móvil, al dejar la app en segundo plano o fuera de la pestaña, el timer se congela y no descontaba el tiempo, así que la sesión no se cerraba tras 15 min fuera.
- Fix: el tiempo restante ahora se calcula con la **hora real** (`Date.now() - última actividad`), y se agregó verificación en `visibilitychange`/`focus`: al volver a la app, si ya pasaron 15 min desde la última actividad, cierra sesión de inmediato; si no, reanuda el contador con el tiempo real restante.
- Archivo modificado: `js/auth.js`. (Mismo patrón que ya usaba propi.solicitada; diario.propi también se corrigió.)

#### 2026-07-05 — Nueva sección "PIN Diario": gestionar los PIN de diario.propi
- Nueva pestaña **🔑 PIN Diario** para crear, cambiar, ver (recuperar) y quitar el **PIN de 4 dígitos** con que cada socio entra a la app **diario.propi**.
- Los PIN se guardan en Supabase (tabla nueva `diario_pins`, base de socios) y se comparten con diario.propi. Filtro por área (Mesas, Máquinas, Técnicos, Cambistas).
- La sección está **protegida por la clave de recuperación** (misma clave maestra del sistema). Cada cambio queda en Auditoría ("PIN Diario Actualizado/Eliminado").
- Contexto: diario.propi cambió su login a **área → socio → PIN** (se eliminó la clave fija `1234`); estos PIN se administran desde aquí.
- Archivos: nuevo `js/diario-pins.js`; modificados `index.html` (nav, tab, script) y `js/app-init.js`.

#### 2026-07-05 — Auditoría: columna "Referencia" con datos útiles + más contexto
- Antes la columna **Referencia** mostraba "—" en muchos eventos porque solo se armaba con folio o con una fecha dentro del detalle. Ahora `_audRef` deriva una referencia legible según el tipo de evento:
  - Acceso / Cierre de Sesión → método de ingreso + área (ej: "PIN personal · S.J").
  - Cambios de configuración/credenciales → parámetro afectado (PIN global, Clave recup., etc.).
  - Anticipos, recaudaciones, divisores, saldos, cierres → prefijo + fecha (ej: "ANT 24/06").
  - Certificados → socio afectado; folios de recibos/canjes tal cual.
- Además, los eventos genéricos ahora muestran una línea de **contexto** (🔑 método de ingreso · 📍 área) para que se entienda mejor qué se está viendo. La mejora aplica también al informe impreso de auditoría.
- Archivo modificado: `js/auditoria.js`.

#### 2026-07-05 — Renombrar "Escalamientos" → "Próximos a subir de puntaje"
- En Gestión de Socios se renombró el término técnico "Escalamiento(s)" por uno más claro: el cuadro del panel ahora dice **"Próximos a subir"** y el panel **"Socios próximos a subir de puntaje"**.
- Se actualizaron también textos de ayuda y el título de la guía. Los nombres internos de funciones/IDs (`verificarEscalamientos`, `panelEscalamientos`, etc.) se mantienen para no romper la lógica. La guía conserva el tag de búsqueda "escalamiento" para que siga siendo encontrable.
- Archivos modificados: `index.html`, `js/socios.js`, `js/help.js`.

#### 2026-07-05 — Informe de Desglose de Anticipos a dos columnas (menos hojas)
- El informe de anticipos ahora imprime en **dos columnas por hoja** (43 filas por columna → 86 por hoja), con numeración secuencial, reduciendo a la mitad las hojas a imprimir.
- Se quitó la columna vacía y el espacio horizontal desperdiciado; fuentes y celdas más compactas. Paginación en bloques de 86 con `page-break-after`.
- Archivo modificado: `js/desglose-anticipos.js` (función `dsg_informe`).

#### 2026-07-02 — Desglose de Anticipos: editar (con PIN personal), reimprimir e informe
- **Editar**: cada tarjeta de desglose tiene un botón ✏️ que abre un modal para corregir la fecha y el detalle de billetes (recalcula el total automáticamente). Para guardar se exige el **PIN personal** del responsable en sesión (validado contra `credencialesCache[ini|area]`). La clave de recuperación, la clave/PIN global y el PIN de ingreso **no** permiten editar. Si el responsable no tiene PIN personal configurado, no puede editar. Cada edición queda en auditoría (`Editar Desglose Anticipo`, con quién editó).
- **Reimprimir**: botón 🖨 en cada tarjeta que reimprime el boucher del anticipo (reutiliza `generarBoucherAnticipo`).
- **Informe**: botón 📄 en el encabezado que genera un informe imprimible de los anticipos filtrados (N°, socio, fecha, responsable, monto) con total general, al estilo del Detalle de Anticipos.
- Nuevo handler Supabase `actualizarRetiroAnticipo` (actualiza `retiros_anticipos` por `firma`).
- Archivos modificados: `js/desglose-anticipos.js`, `js/supabase-config.js`, `index.html`.

#### 2026-07-02 — Nueva sección: Dineros Sobrantes (ingresos y retiros)
- Se agregó la sección **💵 Dineros Sobrantes**, con la misma estructura que Materiales pero con tipos **Ingreso** y **Retiro**.
- Incluye: resumen anual (ingresos/retiros/balance), desglose mes a mes (períodos 15→14), navegación por año y por período, lista de movimientos y modal para agregar registros.
- Persistencia 100% en Supabase (tabla nueva `dineros_sobrantes` en la base de socios, con RLS activado y política permisiva para la clave anónima). Acciones: `registrarDinero`, `borrarDinero`, `getAllDineros`.
- Archivos: nuevo `js/dineros.js`; modificados `index.html` (nav, tab, modal, script), `js/app-init.js` (switchTab), `js/supabase-config.js` (handlers).

#### 2026-07-02 — Certificados: previsualización antes de imprimir
- El certificado ya no se envía directo a la impresora. Ahora se abre una ventana de **vista previa** que muestra el documento tal como quedará (formato A4).
- La ventana tiene una barra superior (que no se imprime) con botones **🖨 Imprimir** y **✖ Cerrar**, para revisar el documento antes de imprimirlo.
- Aplica tanto al generar un certificado nuevo (tras confirmar nombre+PIN) como al ver uno del historial ("🖨 Ver").
- Archivos modificados: `js/certificados.js`.

#### 2026-06-28 — Recaudaciones: suma de billetes verificados al Arqueo persiste correctamente
- Al verificar una recaudación en Montos Recaudados, los billetes se suman al conteo de Arqueo con rastro positivo "+N" por denominación (ej: 10 billetes de 10.000 → `+10`). El comportamiento de la suma ya existía.
- Fix de persistencia: la función guardaba directamente a GAS y a localStorage **sin** activar el flag de cambios pendientes. Como el Arqueo ahora lee desde Supabase, al reabrir/recargar `aq_recuperarDeNube` podía sobrescribir y perder las sumas (mismo problema que se corrigió para anticipos).
- Solución: se centralizó la lógica en `aq_aplicarBilletesRecaudacion` (espejo de `aq_aplicarBilletesAnticipo`, sumando con "+") que usa `aq_saveState()` → persiste en localStorage, marca dirty y sincroniza con Supabase de forma robusta. `_rec_volcarBilletesAArqueo` ahora solo delega en ella.
- Archivos modificados: `js/arqueo.js`, `js/recaudacion.js`.

#### 2026-06-28 — Certificados: períodos ordenados de la fecha más reciente primero
- La lista de períodos generados y el certificado impreso ahora muestran las fechas de la más reciente a la más antigua.
- Se invierte `_certPeriodosGen` tras generarlo (afecta lista, selección por año/últimos N e impresión) y se ordena defensivamente en `cert_imprimir` para que también aplique a certificados antiguos ya guardados al reimprimirlos.
- Archivos modificados: `js/certificados.js`.

#### 2026-06-27 — Anticipos: descuento de billetes en Arqueo persiste ante recargas
- Al confirmar el desglose de billetes de un anticipo, los billetes ya se descuentan del conteo de Arqueo de Caja (cada denominación con su rastro negativo, ej: `10.000` → `-10`). Esto ya funcionaba en el flujo normal.
- Fix de carrera: el guardado a la nube del arqueo es diferido (3.5s) y el flag `_aqDirtyFlag` era solo de sesión. Si el encargado recargaba la página o abría Arqueo antes de que ese guardado se completara, `aq_recuperarDeNube` traía datos viejos de la nube y se perdía el descuento.
- Solución: el flag de cambios pendientes ahora se persiste en localStorage (`AQ_SK_DIRTY`). `aq_recuperarDeNube` lo respeta y, en lugar de descartar los cambios locales, los empuja a la nube. Se limpia al guardar y al archivar/resetear.
- Archivos modificados: `js/arqueo.js`, `js/constants.js`.

#### 2026-06-27 — "Total Punto Actual" en la tarjeta de detalle del socio
- Se agregó un mini-stat verde "Total Punto Actual" en el detalle del socio (Anticipos y Ausencias), junto a Saldo Mes Ant., Alcance Teórico y Total Pedido.
- Planta: muestra el valor total del punto del período. Part-Time: suma solo los días trabajados por ese socio.
- Archivos modificados: `index.html`, `js/anticipos.js`, `js/socios.js`.

#### 2026-06-19 — "Acerca de": énfasis en el propósito del sistema para operadores del fondo
- Nuevo bloque destacado "Para qué sirve este sistema" que explica claramente la misión: control de socios, anticipos, ausencias, recaudaciones diarias y arqueo de billetes, todo guardado en Supabase para que el siguiente encargado encuentre el historial intacto sin empezar desde cero con planillas Excel.
- Archivos modificados: `index.html`.

#### 2026-06-19 — Carpetas archivadas sincronizadas con Supabase
- Las carpetas que se archivan ahora se guardan en Supabase (`periodos_archivados`) además de localStorage.
- El archivero detecta carpetas que solo están en el navegador (localStorage) y muestra un aviso con botón "Subir a Supabase" para sincronizarlas.
- Cada carpeta muestra indicador ☁️ (en Supabase) o 💾 (solo local).
- Los snapshots de carpeta incluyen desglose de billetes de recaudaciones (`billetes` JSONB) y desglose de billetes de retiros de anticipos (`retiros_anticipos`), permitiendo recuperar ese detalle desde carpetas archivadas.
- Archivos modificados: `js/carpetas.js`, `js/supabase-config.js`.

#### 2026-06-19 — Corrección: editar saldo anterior no guardaba los cambios
- El botón de editar saldo anterior en Anticipos y Ausencias fallaba silenciosamente: el upsert a Supabase no era esperado (await faltante) y la respuesta llegaba antes que la escritura, mostrando el valor antiguo.
- Fix: se añadió `await` al upsert de `saldos_socio`, se devuelve respuesta inmediatamente desde Supabase (sin esperar a GAS), y GAS se sincroniza en segundo plano.
- También se aplicó política RLS en Supabase para permitir escritura anónima en `saldos_socio` y `periodos_archivados`.
- Archivos modificados: `js/supabase-config.js`.

#### 2026-06-18 — Auditoría completa en Supabase con mucho más detalle
- Todos los movimientos del sistema ahora se registran en Supabase (`auditoria` table) con datos estructurados en `datos_extra` (JSONB).
- Nuevas acciones auditadas que antes no existían: Acceso, Cierre de Sesión, Registrar Recaudación, Actualizar Recaudación, Eliminar Recaudación, Verificar Recaudación, Actualizar Divisor, Retiro Anticipo, Cierre Arqueo, Cambiar PIN Global, Cambiar PIN Personal, Cambiar Clave Recuperación, Actualizar Configuración, Eliminar Credencial.
- Para canje e impresión de recibo: se guarda el snapshot completo en Supabase además del registro en Google Sheets (que se mantiene para historial).
- `getAuditoria` ahora devuelve registros combinados: Supabase (todos, desde hoy) + Google Sheets (solo antes del 2026-06-18 como historial).
- Canjes y recibos en Supabase guardan el snapshot completo en `datos_extra`, permitiendo reimpresión desde registros de Supabase.
- Archivos modificados: `js/supabase-config.js`, `js/auth.js`, `js/canje.js`, `js/reports.js`, `js/auditoria.js`.

#### 2026-06-18 — Traducción completa al español de la interfaz
- Reemplazados todos los términos en inglés visibles al usuario en `help.js`, `index.html` y `carpetas.js`.
- dashboard → panel, badge → indicador, login → ingreso/acceso, modal → ventana, sidebar → menú lateral, drawer → panel de menú, FABs → botones flotantes, serverless → servicio en la nube, offline → sin conexión, Backups → Respaldos, backup → copia de seguridad.

#### 2026-06-18 — Auditoría: referencia legible en lugar de UUID
- La columna "ID Afectado" ahora muestra una referencia descriptiva derivada del tipo de acción y la fecha del detalle (ej: `ANT 17/06`, `MAT 15/06`).
- Los canjes y recibos siguen mostrando su folio completo (ya era legible).
- El UUID completo queda disponible como tooltip al pasar el cursor.
- Columna renombrada a "Referencia" en tabla y en informe de impresión.
- Archivos modificados: `js/auditoria.js`, `index.html`.

#### 2026-06-18 — Configuración del sistema sincronizada con Supabase
- PIN global, clave de recuperación y lista de responsables ahora se guardan en Supabase y se cargan al iniciar la sesión en cualquier dispositivo.
- PINs personales de responsables redirigidos de Google Apps Script a Supabase (`responsable_creds`).
- Nuevas tablas en Supabase (`teemahksasdougehrcly`): `config_sistema` (clave/valor) y `responsable_creds` (ini/area/pin).
- Nuevos interceptores en `supabase-config.js`: `getConfig`, `setConfig`, `getCredenciales`, `setCredencial`, `deleteCredencial`.
- Nueva función `cfg_cargarDesdeSupabase()` en `config.js` que sincroniza al iniciar.
- Archivos modificados: `js/supabase-config.js`, `js/config.js`, `js/app-init.js`.

#### 2026-06-18 — Archivo de recaudaciones con detalle completo
- El visor de carpetas archivadas ahora muestra por cada tipo: estado arqueado (✅ En caja / ⚠️ Pendiente), quién registró la entrada (`registrado_por_nombre`), hora de verificación (`arqueado_at`) y tabla de billetes con denominación × cantidad → subtotal.
- Todos estos campos ya estaban en el snapshot guardado; solo se actualizó la visualización.
- Archivos modificados: `js/carpetas.js`.

#### 2026-06-18 — Corrección bug período 15→14 (día 15 asignado incorrectamente)
- El día 15 se asignaba al período anterior en lugar del actual por usar `d > 15` en lugar de `d >= 15`.
- Fix aplicado en tres archivos: `js/materiales.js`, `js/arqueo.js`, `js/anticipos.js`.

#### 2026-06-18 — Total remanentes entre socios en banner de Anticipos
- Nuevo dato en el banner morado: total de remanentes de todos los socios con el período (formato 15→14) y el período anterior como dato secundario.
- Datos leídos desde `saldos_socio` y `saldos_cierre_mes` en Supabase.
- Al reiniciar anticipos se guarda un snapshot en `saldos_cierre_mes` para el historial.
- Archivos modificados: `js/anticipos.js`, `js/supabase-config.js`, `index.html`.

#### 2026-06-18 — Detalle de recaudación en modal (botón 🔍)
- El desglose de billetes, estado verificado, registrado por y hora de verificación se movieron a un modal accesible con el botón 🔍 en cada tipo de recaudación.
- Antes aparecían inline en la tarjeta del día, ahora solo se muestran al solicitar el detalle.
- Archivos modificados: `js/recaudacion.js`, `index.html`.

#### 2026-06-18 — Arqueo de caja: anticipos desde Supabase + mejoras de visualización
- El arqueo ahora lee los anticipos directamente desde Supabase (misma fuente que la sección Anticipos y Ausencias) en lugar de Google Sheets.
- En la columna de movimientos solo aparece la cantidad (`-1`) sin nombre ni paréntesis.
- La tabla de desglose esperado muestra fecha y estado ✓ arqueado / ⚠️ falta agregar por tipo, actualizado en tiempo real.
- Eliminado el botón "Realizar Arqueo" que ya no funcionaba.
- Archivos modificados: `js/arqueo.js`, `js/supabase-config.js`, `index.html`.

#### 2026-06-16 — Verificación de recaudaciones en caja (arqueo individual)
- Cada recaudación registrada (por tipo y fecha) muestra un botón "⚠️ Verificar" hasta que sea confirmada físicamente en caja.
- Al presionar "Verificar", se abre un modal con contador de billetes por denominación (igual que el arqueo de caja, pero individual por recaudación).
- El total contado se compara en tiempo real con el monto registrado; si no cuadra, se pide confirmación antes de guardar.
- Al confirmar, la recaudación queda marcada como "✅ Verificado" y se guarda el desglose de billetes en Supabase (`billetes` JSONB).
- Cambios en base de datos: columnas `arqueado` (bool), `billetes` (JSONB), `arqueado_at` (timestamp) en tabla `recaudaciones` del proyecto `lpulmjzboogixbdxxayo`.
- Archivos modificados: `index.html` (modal), `recaudacion.js` (badge + funciones), `supabase-config.js` (handler action=arqueado).

---

## Seguridad implementada

- PIN por responsable sincronizado con Google Sheets
- Clave de recuperación maestra para emergencias
- Cierre automático de sesión por inactividad
- Captura de geolocalización en cada operación crítica
- Device ID único por navegador (canvas fingerprinting)
- Auditoría de todas las acciones con snapshot antes/después
- Sanitización de HTML en notas para prevenir XSS
- Folio único (GUID) en canjes y auditoría para trazabilidad

---

## Historial de Cambios

#### 2026-08-01 — Versión visible (esquina inferior derecha) (SW v40)
- Etiqueta fija "v40" (= versión del SW) en la esquina inferior derecha para verificar de un vistazo si el dispositivo tomó la última versión.

#### 2026-08-01 — Presencia garantizada: respaldo por tabla `rec_presencia` (SW v39)
- Además del canal en vivo, la presencia se escribe/lee en la tabla `rec_presencia` (latido 20s, lectura cada 5s) → el nombre aparece siempre. `supabase-config.js?v=47`, SW `fondo-admin-v39`.

#### 2026-08-01 — Presencia: refuerzos anti-pérdida (SW v38)
- Listeners `join`/`leave` además de `sync`, repintado de respaldo cada 4s, render al confirmar suscripción. `supabase-config.js?v=46`, SW `fondo-admin-v38`.

#### 2026-08-01 — Fix presencia: track solo con el canal suscrito (SW v37)
- Mismo fix que en propi/diario: la marca de presencia se perdía si se enviaba antes de que el canal `rec-presencia` confirmara la suscripción. Ahora se (re)marca al llegar `SUBSCRIBED` y en cada reconexión. `supabase-config.js?v=45`, SW `fondo-admin-v37`.

#### 2026-08-01 — Presencia en recaudación en tiempo real entre apps (SW v36)
- **Qué se hizo:** socios-comicion ahora muestra en tiempo real **🟢 [Nombre] está en recaudaciones · [tipo] (app)** cuando un socio abre el módulo de recaudación en propi.solicitada o diario.propi, y un toast **📊 [Nombre] agregó a recaudaciones** cuando alguien agrega un dato (incluye cuando la propia comisión registra una recaudación, que se avisa a las otras apps).
- **Cómo:** módulo de **Supabase Realtime Presence** en el canal compartido `rec-presencia` (proyecto REC). `recPresIniciar()` al arrancar (receptor); `recPresAgrego` al registrar recaudación (acción `add`).
- Archivos: `js/supabase-config.js` (módulo + aviso al agregar), `js/app-init.js` (iniciar). `supabase-config.js?v=44`, `app-init.js?v=37`, SW `fondo-admin-v36`.

#### 2026-08-01 — Fix: banner de actualización pegado → actualización silenciosa (SW v35)
- **Síntoma:** el banner "Nueva versión disponible" quedaba "actualizando la página" y no desaparecía tras la primera actualización (ciclo `controllerchange`→reload + worker "waiting" reapareciendo).
- **Fix:** se elimina el banner y su lógica; actualización **silenciosa**: el SW nuevo hace `skipWaiting()` en install y toma el control solo (`clients.claim`); la versión nueva se aplica al reabrir la app. Sin banner, nada se queda pegado. (Mismo arreglo que en propi.solicitada.)
- Archivos: `index.html` (registro SW minimal), `sw.js` (`skipWaiting()` en install). SW `fondo-admin-v35`.

#### 2026-08-01 — Fix: la fecha del egreso no aparecía en la tarjeta "Egresos pendientes" (SW v34)
- **Causa:** el formateo de fecha usaba `toLocaleString` con `timeZone: 'America/Santiago'`, que en algunos dispositivos lanza error → la fecha quedaba **en blanco**. Además se mostraba en una esquina diminuta.
- **Fix:** formateo **robusto** (parseo tolerante + respaldo manual si Intl/timeZone falla) y ahora la fecha se muestra **clara y con etiqueta** (📅 con día-mes-año y hora) en cada solicitud de egreso. Mismo arreglo aplicado al `_hora` de la campana 🔔.
- Archivos: `js/egresos.js`, `js/mensajes-admin.js`. `egresos.js?v=37`, `mensajes-admin.js?v=47`, SW `fondo-admin-v34`.

#### 2026-07-26 — Fix: un socio recién agregado no aparecía en la lista (SW v33)
- **Síntoma:** al agregar un socio, se guardaba pero no se veía en la lista al instante.
- **Causa:** `addSocio` escribe en Google Sheets (GAS). La lista, en cambio, se lee de **Supabase primero**, y el socio recién llega a Supabase con el "seed" en segundo plano — que corre **después** de servir la lista. Resultado: la primera lectura tras agregar no incluía al socio nuevo (aparecía recién al recargar).
- **Fix:** tras `addSocio`, el socio se **escribe de inmediato en Supabase** (upsert por `id`, usando el ID que devuelve el GAS), que es la misma fuente que lee la lista → aparece al toque sin esperar el seed. De paso, ahora el **RUT y correo** ingresados en el alta también se guardan (antes solo se guardaban al editar).
- Archivos: `js/app-init.js`. `app-init.js?v=36`, SW `fondo-admin-v33`.

#### 2026-07-24 — Seguridad Fase 1a: gestión de PIN de diario.propi sin exponer valores
- La sección "PIN Diario" ya **no muestra ni lee los PIN** de los socios.
- Se eliminó el botón "👁 Ver PIN" (los valores nunca vuelven al navegador).
- Crear/cambiar/quitar PIN pasa por la Edge Function `pin-auth`
  (`diarioAdminList` → solo indica si el socio tiene PIN; `diarioAdminSet`/`diarioAdminDelete`).
- La tabla `diario_pins` quedó cerrada al rol anon (RLS sin políticas permisivas).
- SW `fondo-admin-v32`; `diario-pins.js` → `?v=33`.
