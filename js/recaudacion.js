// ============================================================
// RECAUDACIÓN: CARGA, PROCESADO Y FILTROS
// ============================================================

// ── DÍAS SIN RECAUDAR (mismo criterio que propi.solicitada) ──────────────
// Detecta los días SIN recaudación entre el más antiguo con datos y AYER,
// para que la comisión vea de inmediato qué falta por ingresar.
function _recDiasFaltantes(fechasConDatos) {
    const set = new Set(fechasConDatos);
    const keys = [...set].sort();
    // Sin datos cargados no se avisa nada: si no, al abrir la app y antes de
    // que llegue la consulta saldría el período entero como faltante.
    if (!keys.length) return [];

    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const ayer = new Date(hoy); ayer.setDate(ayer.getDate() - 1);

    // Ventana de 45 días hacia atrás, NO solo el período actual: un día sin
    // recaudación de un período ya cerrado igual hay que saberlo para poder
    // ingresarlo. Nunca antes del primer día que llegó en la consulta, porque
    // esos días pueden tener recaudación sin haber sido cargados.
    let cur = new Date(keys[0] + 'T00:00:00');
    const tope = new Date(ayer); tope.setDate(tope.getDate() - 45);
    if (cur < tope) cur = tope;
    if (cur > ayer) return [];

    const faltan = [];
    for (let d = new Date(cur); d <= ayer; d.setDate(d.getDate() + 1)) {
        const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        if (!set.has(k)) faltan.push(k);
    }
    return faltan;
}

// Recaudaciones cargadas como MONTO ESTIMADO (no exacto): hay que corregirlas
// al monto que entregue la actualización del punto. Se listan arriba del
// historial, cada una con su botón para abrir el editor.
function _recPintarEstimados(datos) {
    const el = document.getElementById('recEstimadosAviso');
    if (!el) return;
    const est = (datos || []).filter(r => r.estimado === true)
        .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    if (!est.length) { el.style.display = 'none'; el.innerHTML = ''; return; }
    const fila = r => {
        const f = String(r.fecha).substring(0, 10), p = f.split('-');
        const tipo = r.tipo === 'Mesas' ? 'SalaDeJuegos' : r.tipo;
        return '<div style="display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap;">'
            + '<span style="font-weight:800;">' + p[2] + '/' + p[1] + '</span>'
            + '<span>' + tipo + '</span>'
            + '<span style="font-weight:800;">≈ ' + formatearMoneda(r.monto) + '</span>'
            + (r.arqueado ? '<span style="font-size:0.85em;color:#92400e;">🔒 ya en caja</span>'
               : '<button onclick="rec_abrirEditar(\'' + f + '\',\'' + tipo + '\',' + Number(r.monto) + ',\'' + r.originalIndex + '\')" '
                 + 'style="margin-left:auto;background:#fff;border:1px solid #d97706;color:#b45309;border-radius:6px;padding:3px 10px;font-weight:800;cursor:pointer;font-size:0.85em;">✏️ Corregir</button>')
            + '</div>';
    };
    el.style.display = 'block';
    el.innerHTML = '<div style="background:#fffbeb;border:1.5px solid #f59e0b;border-radius:12px;padding:12px 14px;margin-bottom:14px;color:#78350f;font-size:0.88em;line-height:1.45;">'
        + '<b>≈ ' + (est.length === 1 ? 'Hay 1 recaudación con monto estimado' : 'Hay ' + est.length + ' recaudaciones con monto estimado') + ' (no exacto)</b><br>'
        + '<span style="font-size:0.92em;">Hay que corregirlas al monto que entreguen con la actualización del punto: abre ✏️, pon el monto exacto y desmarca «estimado».</span>'
        + est.map(fila).join('') + '</div>';
}

function _recPintarFaltantes(fechasConDatos) {
    // Se pinta en DOS lugares: arriba de la sección (para verlo sin bajar) y
    // junto al historial por fecha, que es donde se corrige.
    const destinos = ['recFaltantesCard', 'recFaltantesAvisoTop', 'recFaltantesAviso']
        .map(id => document.getElementById(id)).filter(Boolean);
    if (!destinos.length) return;
    const faltan = _recDiasFaltantes(fechasConDatos);
    if (!faltan.length) { destinos.forEach(e => { e.style.display = 'none'; e.innerHTML = ''; }); return; }
    const chips = faltan.map(k => {
        const d = new Date(k + 'T12:00:00');
        let txt = k;
        try {
            txt = d.toLocaleDateString('es-CL', { weekday: 'short', day: '2-digit', month: '2-digit' }).replace(/\./g, '');
            txt = txt.charAt(0).toUpperCase() + txt.slice(1);
        } catch (e) {}
        return '<span style="display:inline-block;background:#fde68a;color:#7c2d12;font-size:0.72em;font-weight:800;'
            + 'padding:3px 10px;border-radius:20px;margin:4px 4px 0 0;white-space:nowrap;">' + txt + '</span>';
    }).join('');
    const n = faltan.length;
    // Con un solo día se nombra el día en el título.
    let _dia1 = faltan[0];
    try {
        const d1 = new Date(faltan[0] + 'T12:00:00');
        _dia1 = d1.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
        _dia1 = _dia1.charAt(0).toUpperCase() + _dia1.slice(1);
    } catch (e) {}
    const titulo = n === 1
        ? 'Falta agregar la recaudación del ' + _dia1
        : 'Faltan agregar ' + n + ' días de recaudación';
    const css = 'background:#fef3c7;border:1.5px solid #f59e0b;border-radius:12px;'
        + 'padding:12px 14px;margin-bottom:16px;box-shadow:0 1px 6px rgba(120,80,0,0.14);display:block;';
    const html = '<div style="display:flex;align-items:center;gap:8px;">'
        + '<span style="font-size:1.15em;">⚠️</span>'
        + '<span style="font-weight:800;font-size:0.95em;color:#7c2d12;">'
        +   titulo
        + '</span></div>'
        + '<div style="margin-top:4px;">' + chips + '</div>'
        + '<p style="font-size:0.75em;color:#92400e;margin:8px 0 0;line-height:1.45;">'
        +   (n === 1 ? 'Ese día no tiene ninguna recaudación ingresada. Si la tienes, cárgala en diario.propi.'
                        : 'Esos días no tienen ninguna recaudación ingresada. Si las tienes, cárgalas en diario.propi.') + '</p>';
    destinos.forEach(e => { e.style.cssText = css; e.innerHTML = html; });
}

async function cargarRecaudaciones(silent = false) {
    if(!URL_RECAUDACIONES || URL_RECAUDACIONES.includes("PEGA_AQUI")) return;

    const cached = leerCache(CACHE_KEY_REC);
    if (cached) {
        procesarDatosRecaudacion(cached, silent);
        // Siempre actualizar desde Supabase en background aunque haya caché
        fetch(`${URL_RECAUDACIONES}?action=get&t=${new Date().getTime()}`)
            .then(r => r.json())
            .then(result => {
                if(result.status === 'success') {
                    guardarCache(CACHE_KEY_REC, result.data || []);
                    procesarDatosRecaudacion(result.data || [], false);
                }
            }).catch(() => {});
        return;
    }

    try {
        const response = await fetch(`${URL_RECAUDACIONES}?action=get&t=${new Date().getTime()}`);
        const result = await response.json();
        if(result.status !== 'success') throw new Error(result.message || "Error al cargar");
        guardarCache(CACHE_KEY_REC, result.data || []);
        procesarDatosRecaudacion(result.data || [], false);
    } catch (error) { console.error(error); if(!silent) showToast("Error al obtener datos", "error"); }
}

let _recUltimaFirma = '';
let _recRedibujoPendiente = false;

// ¿Hay alguien escribiendo dentro de la lista de días (p. ej. el divisor)?
function _recEditandoEnLista() {
    const c = document.getElementById('contenedorFechas');
    const a = document.activeElement;
    return !!(c && a && c.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName));
}

// Redibuja cuando se suelta el campo. Se espera un instante para que primero
// corra el onchange del campo (el que guarda el divisor).
function _recRedibujarAlSalir() {
    if (_recRedibujoPendiente) return;
    const c = document.getElementById('contenedorFechas');
    if (!c) return;
    _recRedibujoPendiente = true;
    const alSalir = () => {
        setTimeout(() => {
            if (_recEditandoEnLista()) return;          // pasó a otro campo: sigue esperando
            c.removeEventListener('focusout', alSalir);
            _recRedibujoPendiente = false;
            _recUltimaFirma = '';
            procesarDatosRecaudacion(recDatosRaw, false);
        }, 300);
    };
    c.addEventListener('focusout', alSalir);
}

function procesarDatosRecaudacion(datos, silent) {
    recDatosRaw = datos;
    // Primera vez: dar por "vistas" las recaudaciones ya existentes, así la campana
    // solo avisa de las que entren de aquí en adelante (no atocha con el histórico).
    if (localStorage.getItem('_rec_bell_seen') === null && typeof _recBellMarcarVisto === 'function') _recBellMarcarVisto();
    const grupos = {};
    let granTotal = 0;

    globalValorPuntoTotal = 0;
    globalMapaPuntosDia = {};

    datos.forEach(item => {
        let fecha = item.fecha; if (!fecha) return;
        if(fecha.includes('T')) fecha = fecha.split('T')[0];

        if (!grupos[fecha]) grupos[fecha] = { fecha: fecha, divisor: null, totalDia: 0, tipos: {} };

        const monto = parseFloat(item.monto) || 0;
        grupos[fecha].totalDia += monto;
        granTotal += monto;

        let tipo = item.tipo || 'Sin Tipo';
        if (tipo === 'Mesas') tipo = 'SalaDeJuegos';

        if (!grupos[fecha].tipos[tipo]) grupos[fecha].tipos[tipo] = 0;
        grupos[fecha].tipos[tipo] += monto;

        if (item.divisor) {
            let strDivisor = String(item.divisor).replace(',', '.');
            let valDivisor = parseFloat(strDivisor);
            if (valDivisor > 0) { grupos[fecha].divisor = grupos[fecha].divisor === null ? valDivisor : Math.max(grupos[fecha].divisor, valDivisor); }
        }
    });

    globalRecGrupos = grupos;
    if (typeof msgAdminBell_render === 'function') msgAdminBell_render();
    const fechasOrdenadas = Object.keys(grupos).sort((a,b) => new Date(b) - new Date(a));

    let sumaPuntosGlobal = 0;
    fechasOrdenadas.forEach(fecha => {
        const dia = grupos[fecha];
        if (dia.divisor === null) { globalMapaPuntosDia[fecha] = null; return; }
        const divisor = parseFloat(dia.divisor);
        const puntoNoche = dia.totalDia / divisor;
        globalMapaPuntosDia[fecha] = puntoNoche;
        sumaPuntosGlobal += puntoNoche;
    });
    globalValorPuntoTotal = sumaPuntosGlobal;
    // El arqueo muestra el total de puntos del período a partir de este mismo
    // mapa. Antes se calculaba una sola vez al abrir el arqueo y se quedaba
    // pegado: entraba una recaudación nueva y el número no se movía.
    if (typeof aq_pintarPuntosPeriodo === 'function') { try { aq_pintarPuntosPeriodo(); } catch(e){} }
    // El aviso de montos estimados no toca la lista: se actualiza siempre.
    try { _recPintarEstimados(datos); } catch(e) {}

    if(silent) return;

    // NO REDIBUJAR MIENTRAS SE ESCRIBE.
    //
    // Cada 5 segundos se recargan las recaudaciones, y esa recarga reconstruía
    // todas las tarjetas de días: el campo del divisor se borraba en medio de
    // lo que se estaba escribiendo y perdía el foco. Si hay un campo de la
    // lista en uso, el redibujo espera a que se suelte. Y si los datos son los
    // mismos de la última vez, no se redibuja nada.
    if (_recEditandoEnLista()) { _recRedibujarAlSalir(); return; }
    const _firma = JSON.stringify(datos);
    const _cont = document.getElementById('contenedorFechas');
    if (_firma === _recUltimaFirma && _cont && _cont.children.length) return;
    _recUltimaFirma = _firma;

    (document.getElementById('recGranTotal')||{}).innerText = formatearMoneda(granTotal);

    const ultimaFechaReal = fechasOrdenadas[0];
    if (ultimaFechaReal) {
        const p = ultimaFechaReal.split('-');
        _recFiltroCalFecha = new Date(parseInt(p[0]), parseInt(p[1])-1, 1);
    }

    if (ultimaFechaReal && grupos[ultimaFechaReal]) {
        const ultDia = grupos[ultimaFechaReal];
        const partes = ultimaFechaReal.split('-');

        (document.getElementById('recTotalUltimoDia')||{}).innerText = formatearMoneda(ultDia.totalDia);
        (document.getElementById('recFechaUltimoDia')||{}).innerText = `${partes[2]}/${partes[1]}/${partes[0]}`;
        (document.getElementById('recDivisorActual')||{}).innerText = ultDia.divisor !== null ? ultDia.divisor : 'Sin divisor';
    }

    _recPintarFaltantes(Object.keys(grupos));
    _recPintarFaltantes.ultimo = Object.keys(grupos);
    const container = document.getElementById('contenedorFechas'); container.innerHTML = '';
    if (fechasOrdenadas.length === 0) { container.innerHTML = '<div style="text-align:center; color:#7f8c8d; padding:20px;">No hay registros.</div>'; } else {
        fechasOrdenadas.forEach(fecha => {
            const dia = grupos[fecha];
            const partes = fecha.split('-');
            const fechaVisual = `${partes[2]}/${partes[1]}/${partes[0]}`;
            const DIAS_SEMANA = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
            const fechaObj = new Date(parseInt(partes[0]), parseInt(partes[1]) - 1, parseInt(partes[2]));
            const nombreDia = DIAS_SEMANA[fechaObj.getDay()];
            const divisor = (dia.divisor !== null && dia.divisor !== undefined) ? parseFloat(dia.divisor) : null;
            const puntoNoche = divisor ? dia.totalDia / divisor : null;
            let tiposHtml = '';

            const ordenCategorias = ['TotalGeneral', 'SalaDeJuegos', 'EfectivoMDA', 'TarjetaMDA', 'Boveda'];
            const categoriasPresentes = Object.keys(dia.tipos).sort((a,b) => {
                return (ordenCategorias.indexOf(a) === -1 ? 99 : ordenCategorias.indexOf(a)) - (ordenCategorias.indexOf(b) === -1 ? 99 : ordenCategorias.indexOf(b));
            });

            categoriasPresentes.forEach(nombreTipo => {
                const valorTipo = dia.tipos[nombreTipo];
                const reg = recDatosRaw.find(r => {
                    let f = r.fecha; if(f && f.includes('T')) f = f.split('T')[0];
                    let tBuscado = nombreTipo; if(tBuscado==='SalaDeJuegos') tBuscado='Mesas';
                    return f === fecha && (r.tipo === tBuscado || r.tipo === nombreTipo);
                });
                const idx = reg !== undefined ? reg.originalIndex : 'null';
                const regPor = reg?.registrado_por_nombre || null;
                const esArqueado = reg?.arqueado === true;
                const arqueadoAt = reg?.arqueado_at || null;
                const arqueadoPor = reg?.arqueado_por || null;
                const billetesObj = reg?.billetes || {};
                const detDataStr = JSON.stringify({
                    tipo: nombreTipo, fecha, monto: valorTipo,
                    regPor, esArqueado, arqueadoAt, arqueadoPor, billetes: billetesObj
                }).replace(/"/g, '&quot;');
                const arqueadoBadge = esArqueado
                    ? `<span title="Ingresado a caja" style="background:#15803d;color:#fff;border-radius:5px;padding:2px 8px;font-size:0.78em;font-weight:700;cursor:default;">✅ En caja</span>`
                    : `<button onclick="rec_abrirVerificar('${idx}','${fecha}','${nombreTipo}',${valorTipo})" title="Verificar en caja" style="background:none;border:1px solid #f59e0b;color:#b45309;border-radius:5px;padding:2px 7px;cursor:pointer;font-size:0.78em;font-weight:700;">⚠️ Verificar</button>`;
                const editBtns = esArqueado
                    ? `<span title="Bloqueado — ya ingresado a caja" style="color:#94a3b8;font-size:0.78em;padding:2px 6px;cursor:not-allowed;">🔒</span>`
                    : `<button onclick="rec_abrirEditar('${fecha}','${nombreTipo}',${valorTipo},'${idx}')" style="background:none;border:1px solid var(--secondary);color:var(--secondary);border-radius:5px;padding:2px 7px;cursor:pointer;font-size:0.78em;">✏️</button>`
                    + `<button onclick="rec_borrarFila('${idx}','${nombreTipo}','${fecha}')" style="background:none;border:1px solid var(--danger);color:var(--danger);border-radius:5px;padding:2px 7px;cursor:pointer;font-size:0.78em;">🗑️</button>`;
                const detBtn = `<button onclick="event.stopPropagation();rec_abrirDetalle(${detDataStr})" title="Ver detalle" style="background:none;border:1px solid #cbd5e1;color:#64748b;border-radius:5px;padding:2px 7px;cursor:pointer;font-size:0.78em;">🔍</button>`;
                tiposHtml += `<div class="type-item" data-tipo="${nombreTipo}">`
                    + `<span class="type-name">${nombreTipo}${reg && reg.estimado ? ` <span title="Monto no exacto: corregir con la actualización del punto" style="display:inline-block;background:#fbbf24;color:#451a03;border-radius:999px;padding:1px 7px;font-size:0.7em;font-weight:800;">≈ ESTIMADO</span>` : ''}${regPor ? `<br><small style="font-size:0.68em;color:#7f8c8d;font-weight:500">👤 ${regPor}</small>` : ''}</span>`
                    + `<span class="type-value">${reg && reg.estimado ? '≈ ' : ''}${formatearMoneda(valorTipo)}</span>`
                    + `<div style="display:flex;gap:3px;margin-left:auto;flex-wrap:wrap;justify-content:flex-end;">`
                    + arqueadoBadge
                    + editBtns
                    + detBtn
                    + `</div></div>`;
            });

            const card = document.createElement('div');
            card.className = 'date-card';
            card.setAttribute('data-search', `${fechaVisual} ${dia.totalDia} ${Object.keys(dia.tipos).join(' ')} ${nombreDia}`);
            card.setAttribute('data-tipos', Object.keys(dia.tipos).join(','));
            card.setAttribute('data-divisor', dia.divisor !== null ? 'si' : 'no');
            card.setAttribute('data-fecha', fecha);
            card.innerHTML = `
                <div class="date-header">
                    <div>
                        <div class="date-title"><span style="font-size:0.7em;font-weight:700;color:white;background:var(--secondary);padding:2px 8px;border-radius:10px;margin-right:6px;">${nombreDia}</span>📅 ${fechaVisual}</div>
                        <div style="margin-top:4px;"><span class="date-point-badge">${puntoNoche !== null ? 'Punto Noche: ' + formatearMoneda(puntoNoche) : 'Sin divisor'}</span></div>
                    </div>
                    <div class="date-total"><small style="display:block;font-size:0.6em;color:#7f8c8d;font-weight:normal;">RECAUDADO</small>${formatearMoneda(dia.totalDia)}</div>
                </div>
                <div class="type-grid">${tiposHtml}</div>
                <div style="background:#f8fafc;border-top:1px solid #eee;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:0.78em;font-weight:700;color:#7f8c8d;">Divisor:</span>
                        <input type="number" step="0.01" min="0.01" value="${dia.divisor ?? ''}" placeholder="—"
                            style="width:72px;padding:5px 6px;border:2px solid var(--secondary);border-radius:7px;font-weight:800;text-align:center;font-size:0.9em;"
                            onchange="rec_actualizarDivisor('${fecha}', this.value)">
                        <span style="font-size:0.78em;color:var(--success);font-weight:700;">${puntoNoche !== null ? formatearMoneda(puntoNoche) + ' / pto' : '—'}</span>
                    </div>
                    ${rec_htmlDivisorPT(fecha, dia.divisor)}
                    <div style="display:flex;gap:6px;">
                        <button onclick="rec_abrirAgregar('${fecha}')" style="background:var(--success);color:white;border:none;border-radius:7px;padding:6px 11px;font-size:0.8em;font-weight:700;cursor:pointer;">➕ Agregar</button>
                        <button onclick="rec_copiarReporte('${fecha}')" style="background:#607d8b;color:white;border:none;border-radius:7px;padding:6px 11px;font-size:0.8em;font-weight:700;cursor:pointer;">📋 Copiar</button>
                    </div>
                </div>`;
            container.appendChild(card);
        });
    }
    rec_aplicarVista();   // el contenedor se repuebla en cada render
    const elTP = document.getElementById('recTotalPuntos'); if(elTP) elTP.innerText = formatearMoneda(sumaPuntosGlobal);
    recalcularTotalPT();
    recalcularRemanentes();
    recalcularAnticipos();
    // Re-aplicar filtros activos después de cada render (incluye recarga silenciosa)
    const hayFiltros = recFiltroFechas.length > 0 || recFiltroTipo || recFiltroSinDiv || recFiltroConDiv;
    if (hayFiltros) { filtrarRecaudacion(); if (document.getElementById('rec-filtro-panel')?.style.display === 'block') recFiltroCalRenderMes(); }
    // Actualizar valor/pto en tarjetas de Anticipos y Ausencias si ya están visibles
    if (typeof renderizarListaBusqueda === 'function' && document.getElementById('listaResultados')?.children.length > 0) {
        renderizarListaBusqueda();
    }
}

// Total Puntos PT: suma de (recaudación / divisor) para cada día único marcado como PT batch.
// Se toman todos los días registrados en globalDiasPT (unión de todos los socios PT),
// sin duplicar días aunque varios socios coincidan en la misma fecha.
function recalcularTotalPT() {
    const el = document.getElementById('recTotalPuntosPT');
    if (!el) return;
    if (!globalMapaPuntosDia || !globalDiasPT || !cacheSocios) { el.innerText = '$0'; return; }
    const diasUnicos = new Set();
    cacheSocios.filter(s => s.contrato === 'Part-Time').forEach(s => {
        (globalDiasPT[s.id] || []).forEach(d => diasUnicos.add(d));
    });
    let total = 0;
    for (const dia of diasUnicos) {
        const vp = globalMapaPuntosDia[dia];
        if (vp) total += vp;
    }
    el.innerText = formatearMoneda(total);
}

async function recalcularAnticipos() {
    const el = document.getElementById('recTotalAnticipos');
    if (!el) return;
    try {
        const allData = await fetchAllDataCached();
        const total = aq_filtrarAnticiposPeriodo(allData.anticipos || {});
        el.textContent = formatearMoneda(total);
    } catch(e) { if (el) el.textContent = 'N/D'; }
}

const _MESES_REC = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

async function recalcularRemanentes() {
    const el = document.getElementById('recTotalRemanentes');
    const elInfo = document.getElementById('recRemanentesInfo');
    if (el) {
        try {
            const res = await callApiSocios('getTotalRemanentes');
            const total = res.total !== undefined ? Number(res.total) : null;
            if (total === null) { el.textContent = 'N/D'; }
            else {
                el.textContent = formatearMoneda(total);
                el.style.color = total < 0 ? '#dc2626' : '#7c3aed';
                if (elInfo && res.ultimaFecha) {
                    // El remanente GUARDADO es el del período que se cerró = el MES PASADO.
                    // (Antes se mostraba el período actual, por eso salía "15 jul – 14 ago".)
                    const d = new Date(res.ultimaFecha);
                    let mes = (d.getDate() >= 15) ? d.getMonth() : d.getMonth() - 1;
                    let anio = d.getFullYear();
                    if (mes < 0) { mes = 11; anio--; }
                    // período anterior (mes pasado)
                    let pMes = mes - 1, pAnio = anio;
                    if (pMes < 0) { pMes = 11; pAnio--; }
                    elInfo.textContent = _MESES_REC[pMes] + ' ' + pAnio;
                } else if (elInfo) { elInfo.textContent = 'Mes anterior'; }
            }
        } catch (e) { if (el) el.textContent = 'N/D'; }
    }
    // Remanente EN VIVO del mes actual (se va formando con las recaudaciones de este período)
    _recRemanenteVivo();
}

async function _recRemanenteVivo() {
    const elV = document.getElementById('recRemanenteVivo');
    const elVInfo = document.getElementById('recRemanenteVivoInfo');
    if (!elV) return;
    try {
        if (typeof calcularRemanenteVivo !== 'function') { elV.textContent = 'N/D'; return; }
        const { total, inicio } = await calcularRemanenteVivo();
        elV.textContent = formatearMoneda(total);
        elV.style.color = total < 0 ? '#dc2626' : '#16a34a';
        if (elVInfo && inicio) {
            const d = new Date(String(inicio).substring(0, 10) + 'T12:00:00');
            if (!isNaN(d.getTime())) elVInfo.textContent = _MESES_REC[d.getMonth()] + ' ' + d.getFullYear() + ' · en vivo';
        }
    } catch (e) { elV.textContent = 'N/D'; }
}

function rec_postRec(data) {
    return fetch(URL_RECAUDACIONES, {
        method: 'POST',
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
    }).then(r => r.json());
}

function rec_abrirEditar(fecha, tipo, monto, idx) {
    document.getElementById('recModalTitulo').textContent = 'Editar Registro';
    document.getElementById('recBtnGuardar').dataset.modo = 'editar';
    document.getElementById('recEditIdx').value = (idx !== null && idx !== undefined) ? idx : '';
    document.getElementById('recEditFechaHidden').value = fecha;
    document.getElementById('recEditFechaInput').value = fecha;
    const sel = document.getElementById('recEditTipo');
    let found = false;
    for (let i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === tipo) { sel.selectedIndex = i; found = true; break; }
    }
    if (!found) {
        const opt = document.createElement('option');
        opt.value = tipo; opt.textContent = tipo;
        sel.appendChild(opt); sel.value = tipo;
    }
    document.getElementById('recEditMonto').value = new Intl.NumberFormat('es-CL').format(monto);
    const _reg = (recDatosRaw || []).find(r => String(r.originalIndex) === String(idx));
    const _est = document.getElementById('recEditEstimado'); if (_est) _est.checked = !!(_reg && _reg.estimado);
    document.getElementById('modalRecEditar').style.display = 'block';
}

function rec_abrirAgregar(fechaPredefinida) {
    const hoy = new Date().toISOString().split('T')[0];
    const fecha = fechaPredefinida || hoy;

    // Tipos ya verificados para esa fecha → bloquear en el select
    const tiposVerificados = new Set(
        recDatosRaw
            .filter(r => {
                let f = r.fecha; if (f && f.includes('T')) f = f.split('T')[0];
                return f === fecha && r.arqueado === true;
            })
            .map(r => r.tipo === 'Mesas' ? 'SalaDeJuegos' : r.tipo)
    );

    const sel = document.getElementById('recEditTipo');
    Array.from(sel.options).forEach(opt => {
        const bloqueado = tiposVerificados.has(opt.value);
        opt.disabled = bloqueado;
        opt.textContent = bloqueado ? `${opt.value} 🔒 En caja` : opt.value.replace(' 🔒 En caja', '');
    });
    // Seleccionar primer tipo disponible
    sel.selectedIndex = Array.from(sel.options).findIndex(o => !o.disabled);

    document.getElementById('recModalTitulo').textContent = 'Nuevo Registro';
    document.getElementById('recBtnGuardar').dataset.modo = 'agregar';
    document.getElementById('recEditIdx').value = '';
    document.getElementById('recEditFechaHidden').value = fecha;
    document.getElementById('recEditFechaInput').value = fecha;
    document.getElementById('recEditMonto').value = '';
    { const _e = document.getElementById('recEditEstimado'); if (_e) _e.checked = false; }
    document.getElementById('modalRecEditar').style.display = 'block';
    setTimeout(() => document.getElementById('recEditMonto').focus(), 150);
}

async function rec_guardarCambio() {
    const modo  = document.getElementById('recBtnGuardar').dataset.modo;
    const idx   = document.getElementById('recEditIdx').value;
    let tipo  = document.getElementById('recEditTipo').value;
    const fecha = document.getElementById('recEditFechaInput').value;
    const raw   = document.getElementById('recEditMonto').value.replace(/\./g, '').replace(/,/g, '');
    const monto = parseInt(raw);
    const estimado = !!(document.getElementById('recEditEstimado') || {}).checked;
    if (!fecha || !monto || !tipo) return showToast('Completa todos los campos', 'error');

    // Bloqueo de seguridad: no guardar si el tipo ya está verificado para esa fecha
    if (modo === 'agregar') {
        const tipoNorm = tipo === 'Mesas' ? 'SalaDeJuegos' : tipo;
        const yaEnCaja = recDatosRaw.some(r => {
            let f = r.fecha; if (f && f.includes('T')) f = f.split('T')[0];
            const t = r.tipo === 'Mesas' ? 'SalaDeJuegos' : r.tipo;
            return f === fecha && t === tipoNorm && r.arqueado === true;
        });
        if (yaEnCaja) return showToast(`${tipoNorm} ya fue ingresado a caja 🔒`, 'error');
    }

    document.getElementById('modalRecEditar').style.display = 'none';
    toggleLoader(true, modo === 'editar' ? 'Actualizando...' : 'Guardando...');
    try {
        // Se mira la respuesta: antes decía «agregado» aunque la base lo
        // rechazara (por ejemplo, al mezclar áreas con un Total General).
        if (modo === 'editar' && idx !== '') {
            const r = await rec_postRec({ action: 'update', sheetIndex: idx, tipo, fecha, monto, estimado });
            if (r && r.status === 'error') { showToast(r.message || 'No se pudo actualizar', 'error'); document.getElementById('modalRecEditar').style.display = 'block'; return; }
            if (r && r.aviso === 'SIN_COLUMNA_ESTIMADO') showToast('Actualizado, pero SIN la marca de estimado: falta activar esa opción en la base', 'error');
            else showToast('Registro actualizado', 'success');
        } else {
            const r = await rec_postRec({ action: 'add', tipo, fecha, monto, estimado });
            if (r && r.status === 'error') { showToast(r.message || 'No se pudo guardar', 'error'); document.getElementById('modalRecEditar').style.display = 'block'; return; }
            if (r && r.aviso === 'SIN_COLUMNA_ESTIMADO') showToast('Guardado, pero SIN la marca de estimado: falta activar esa opción en la base', 'error');
            else showToast('Registro agregado', 'success');
        }
        try { localStorage.removeItem(CACHE_KEY_REC); } catch(e) {}
        cargarRecaudaciones();
    } catch(e) {
        showToast('Error al guardar', 'error');
    } finally { toggleLoader(false); }
}

async function rec_borrarFila(idx, tipo, fecha) {
    if (idx === null || idx === undefined || String(idx) === 'null') {
        return showToast('No se puede identificar el registro', 'error');
    }
    const fechaVis = String(fecha).split('-').reverse().join('/');
    if (!confirm('Borrar "' + tipo + '" del ' + fechaVis + '?')) return;
    toggleLoader(true, 'Borrando...');
    try {
        await rec_postRec({ action: 'delete', index: idx });
        showToast('Registro eliminado', 'success');
        try { localStorage.removeItem(CACHE_KEY_REC); } catch(e) {}
        cargarRecaudaciones();
    } catch(e) {
        showToast('Error al borrar', 'error');
    } finally { toggleLoader(false); }
}

// ══════════════════════════════════════════════════════════════════════
// DIVISOR CON LOS PART-TIME DEL DÍA
//
// El divisor de una noche es: puntos de PLANTA + puntos de los socios
// PART-TIME que trabajaron esa noche (los días que se les marcan con el
// botón «Batch PT» o desde su calendario). Ej.: 17/12 → 800 + Diego (4) +
// Camila (8) = 812.
//
// En diario.propi se suele poner solo el de planta, así que acá se muestra
// cuánto suman los PT de ese día y, si faltan, un botón para sumarlos. Y al
// guardar un batch, los divisores que estaban en «planta + PT de antes» se
// actualizan solos (ver rec_ajustarDivisoresPT).
// ══════════════════════════════════════════════════════════════════════
function rec_ptDelDia(fecha) {
    if (!globalDiasPT || !cacheSocios) return { pts: 0, socios: [] };
    const socios = cacheSocios.filter(s => s.contrato === 'Part-Time' && s.puntosActivos !== false
        && (globalDiasPT[s.id] || []).some(d => String(d).substring(0, 10) === fecha));
    return { pts: socios.reduce((a, s) => a + (Number(s.puntos) || 0), 0), socios };
}
// Puntos de planta: el mismo número del panel de Gestión de Socios.
function rec_ptsPlanta() {
    return (cacheSocios || []).filter(s => s.visible !== false && s.puntosActivos !== false && s.contrato === 'Planta')
        .reduce((a, s) => a + (Number(s.puntos) || 0), 0);
}
// Línea de ayuda bajo el divisor de una tarjeta de día (solo si hubo PT).
function rec_htmlDivisorPT(fecha, divisor) {
    const pt = rec_ptDelDia(fecha);
    if (!pt.pts) return '';
    const planta = rec_ptsPlanta();
    const sug = planta + pt.pts;
    const quienes = pt.socios.map(s => `${s.nombre} (${Number(s.puntos) || 0})`).join(', ');
    const div = divisor !== null && divisor !== undefined ? Number(divisor) : null;
    const btn = (txt) => `<button onclick="rec_actualizarDivisor('${fecha}', ${sug})" style="margin-left:6px;background:#7c3aed;color:#fff;border:none;border-radius:6px;padding:3px 9px;font-size:0.95em;font-weight:800;cursor:pointer;">${txt}</button>`;
    let estado, color;
    if (div === sug)         { color = '#15803d'; estado = `✓ El divisor incluye a los part-time del día`; }
    else if (div === planta) { color = '#7c3aed'; estado = `Faltan los puntos part-time del día (+${pt.pts})` + btn(`➕ Sumar PT → ${sug}`); }
    else if (div === null)   { color = '#b45309'; estado = `Sin divisor · corresponde ${sug}` + btn(`Usar ${sug}`); }
    else                     { color = '#b45309'; estado = `El divisor (${div}) no coincide con el calculado (${sug})` + btn(`Usar ${sug}`); }
    return `<div style="width:100%;font-size:0.76em;line-height:1.45;color:#475569;">
        <span style="color:#7c3aed;font-weight:800;">👥 Part-time este día:</span> ${quienes}
        · <b>${planta}</b> planta + <b>${pt.pts}</b> PT = <b>${sug}</b><br>
        <span style="color:${color};font-weight:700;">${estado}</span></div>`;
}
// Al guardar un batch: los divisores de esos días que estaban en «planta +
// los PT que había antes» se actualizan solos con los PT nuevos. Si el
// divisor tenía otro valor (puesto a mano), no se toca: queda el botón.
async function rec_ajustarDivisoresPT(fechas, ptAntes) {
    if (typeof globalRecGrupos === 'undefined' || !globalRecGrupos) return [];
    const planta = rec_ptsPlanta();
    const cambiados = [];
    for (const fecha of fechas) {
        const g = globalRecGrupos[fecha];
        if (!g || g.divisor === null || g.divisor === undefined) continue;
        const antes = ptAntes[fecha] || 0, ahora = rec_ptDelDia(fecha).pts;
        if (ahora === antes || Number(g.divisor) !== planta + antes) continue;
        try {
            const r = await rec_postRec({ action: 'updateDivisor', fecha, divisor: planta + ahora });
            if (!r || r.status !== 'error') { cambiados.push({ fecha, de: Number(g.divisor), a: planta + ahora }); g.divisor = planta + ahora; }
        } catch (e) {}
    }
    if (cambiados.length) {
        try { localStorage.removeItem(CACHE_KEY_REC); } catch (e) {}
        if (typeof cargarRecaudaciones === 'function') cargarRecaudaciones(true);
    }
    return cambiados;
}

async function rec_actualizarDivisor(fecha, valor) {
    const val = parseFloat(String(valor).replace(',', '.'));
    if (!val || val <= 0) return showToast('Divisor invalido', 'error');
    toggleLoader(true, 'Guardando divisor...');
    try {
        await rec_postRec({ action: 'updateDivisor', fecha, divisor: val });
        showToast('Divisor actualizado', 'success');
        try { localStorage.removeItem(CACHE_KEY_REC); } catch(e) {}
        cargarRecaudaciones(true);
    } catch(e) {
        showToast('Error al guardar divisor', 'error');
    } finally { toggleLoader(false); }
}

function rec_copiarReporte(fecha) {
    const registros = recDatosRaw.filter(r => {
        let f = r.fecha;
        if (f && f.includes('T')) f = f.split('T')[0];
        return f === fecha;
    });
    if (!registros.length) return showToast('Sin datos para copiar', 'error');
    const total = registros.reduce((s, r) => s + (parseFloat(r.monto) || 0), 0);
    const divReg = registros.find(r => parseFloat(r.divisor) > 0);
    const divisorDia = divReg ? parseFloat(divReg.divisor) : null;
    const puntoNoche = divisorDia ? total / divisorDia : null;
    const partes = fecha.split('-');
    const fechaVis = partes[2] + '/' + partes[1] + '/' + partes[0];
    let txt = 'REPORTE: ' + fechaVis + '\n' + '-'.repeat(28) + '\n';
    registros.forEach(r => {
        let t = r.tipo || 'Sin Tipo';
        if(t === 'Mesas') t = 'SalaDeJuegos';
        txt += '- ' + t + ': ' + formatearMoneda(r.monto) + '\n';
    });
    txt += '-'.repeat(28) + '\n';
    txt += 'TOTAL: ' + formatearMoneda(total) + '\n';
    txt += 'DIVISOR: ' + (divisorDia ?? 'Sin divisor') + '\n';
    txt += 'PUNTO NOCHE: ' + (puntoNoche !== null ? formatearMoneda(puntoNoche) : '—');
    navigator.clipboard.writeText(txt)
        .then(() => showToast('Reporte copiado al portapapeles', 'success'))
        .catch(() => showToast('No se pudo copiar (sin permisos)', 'error'));
}

function rec_actualizarStatsPorFechas(fechas) {
    const dias = fechas.length > 0 ? fechas : Object.keys(globalRecGrupos);
    let totalPuntos = 0, granTotal = 0;
    const diasConDiv = dias.filter(d => globalRecGrupos[d] && globalRecGrupos[d].divisor !== null);
    diasConDiv.forEach(d => {
        totalPuntos += globalMapaPuntosDia[d] || 0;
        granTotal   += globalRecGrupos[d].totalDia;
    });
    // También sumar días sin divisor al granTotal
    dias.filter(d => globalRecGrupos[d] && globalRecGrupos[d].divisor === null)
        .forEach(d => { granTotal += globalRecGrupos[d].totalDia; });

    const ultimoDia = dias.filter(d => globalRecGrupos[d]).sort((a,b) => new Date(b)-new Date(a))[0];

    const elTP = document.getElementById('recTotalPuntos');
    const elGT = document.getElementById('recGranTotal');
    const elUD = document.getElementById('recTotalUltimoDia');
    const elFU = document.getElementById('recFechaUltimoDia');
    const elDV = document.getElementById('recDivisorActual');

    if (elTP) elTP.innerText = formatearMoneda(totalPuntos);
    if (elGT) elGT.innerText = formatearMoneda(granTotal);
    if (ultimoDia && globalRecGrupos[ultimoDia]) {
        const p = ultimoDia.split('-');
        if (elUD) elUD.innerText = formatearMoneda(globalRecGrupos[ultimoDia].totalDia);
        if (elFU) elFU.innerText = `${p[2]}/${p[1]}/${p[0]}`;
        if (elDV) elDV.innerText = globalRecGrupos[ultimoDia].divisor !== null ? globalRecGrupos[ultimoDia].divisor : 'Sin divisor';
    }

    // Total Puntos PT: días PT que estén en la selección
    const elPT = document.getElementById('recTotalPuntosPT');
    if (elPT && globalDiasPT && cacheSocios) {
        const diasUnicosPT = new Set();
        cacheSocios.filter(s => s.contrato === 'Part-Time').forEach(s => {
            (globalDiasPT[s.id] || []).forEach(d => { if (dias.includes(d)) diasUnicosPT.add(d); });
        });
        let totalPT = 0;
        diasUnicosPT.forEach(d => { if (globalMapaPuntosDia[d]) totalPT += globalMapaPuntosDia[d]; });
        elPT.innerText = formatearMoneda(totalPT);
    }
}

function filtrarRecaudacion() {
    const cards = document.querySelectorAll('.date-card');
    let visibles = 0;
    cards.forEach(card => {
        let ok = true;
        if (recFiltroFechas.length > 0 && !recFiltroFechas.includes(card.getAttribute('data-fecha'))) ok = false;
        if (ok && recFiltroSinDiv && card.getAttribute('data-divisor')!=='no') ok=false;
        if (ok && recFiltroConDiv && card.getAttribute('data-divisor')!=='si') ok=false;
        if (ok && recFiltroTipo) {
            const filas = card.querySelectorAll('.type-item');
            let hay=false;
            filas.forEach(f=>{
                const tf=(f.getAttribute('data-tipo')||'').toLowerCase();
                const fl=recFiltroTipo.toLowerCase();
                const match=tf===fl||(fl==='saladeJuegos'.toLowerCase()&&tf==='mesas')||(fl==='mesas'&&tf==='saladeJuegos'.toLowerCase());
                f.style.display=match?'':'none';
                if(match) hay=true;
            });
            if(!hay) ok=false;
        } else { card.querySelectorAll('.type-item').forEach(f=>f.style.display=''); }
        card.style.display=ok?'block':'none';
        if(ok) visibles++;
    });
    const info=document.getElementById('rec-filtro-info');
    const total=cards.length;
    const hayFiltro = recFiltroFechas.length > 0 || recFiltroTipo || recFiltroSinDiv || recFiltroConDiv;
    if(info) info.textContent = hayFiltro ? 'Mostrando '+visibles+' de '+total+' días' : '';
    rec_actualizarFiltroToggle();
    // Recalcular tarjetas según días visibles
    const fechasVisibles = recFiltroFechas.length > 0 ? recFiltroFechas : [];
    rec_actualizarStatsPorFechas(fechasVisibles);
}

function rec_setTipo(tipo,btn) { recFiltroTipo=tipo; document.querySelectorAll('.rec-filtro-chip[data-tipo]').forEach(b=>b.classList.remove('activo')); btn.classList.add('activo'); filtrarRecaudacion(); }
function rec_toggleSinDivisor(btn) { recFiltroSinDiv=!recFiltroSinDiv; recFiltroConDiv=false; btn.classList.toggle('activo-warn',recFiltroSinDiv); const c2=document.getElementById('chipConDivisor'); if(c2){c2.classList.remove('activo-ok','activo');} filtrarRecaudacion(); }
function rec_toggleConDivisor(btn) { recFiltroConDiv=!recFiltroConDiv; recFiltroSinDiv=false; btn.classList.toggle('activo-ok',recFiltroConDiv); const c2=document.getElementById('chipSinDivisor'); if(c2){c2.classList.remove('activo-warn','activo');} filtrarRecaudacion(); }
function rec_limpiarFiltros() {
    recFiltroTipo=''; recFiltroSinDiv=false; recFiltroConDiv=false; recFiltroFechas=[];
    document.querySelectorAll('.rec-filtro-chip[data-tipo]').forEach(b=>b.classList.remove('activo'));
    const p=document.querySelector('.rec-filtro-chip[data-tipo=""]'); if(p) p.classList.add('activo');
    const s=document.getElementById('chipSinDivisor'); const cv=document.getElementById('chipConDivisor');
    if(s){s.classList.remove('activo-warn','activo');} if(cv){cv.classList.remove('activo-ok','activo');}
    document.querySelectorAll('.date-card').forEach(card=>{card.style.display='block'; card.querySelectorAll('.type-item').forEach(f=>f.style.display='');});
    const info=document.getElementById('rec-filtro-info'); if(info) info.textContent='';
    recFiltroCalRenderMes();
    rec_actualizarFiltroToggle();
}

function rec_toggleFiltroPanel() {
    const panel = document.getElementById('rec-filtro-panel');
    const chevron = document.getElementById('rec-filtro-chevron');
    const toggle = document.getElementById('rec-filtro-toggle');
    const open = panel.style.display === 'block';
    panel.style.display = open ? 'none' : 'block';
    chevron.style.transform = open ? '' : 'rotate(180deg)';
    toggle.classList.toggle('panel-abierto', !open);
    if (!open) recFiltroCalRenderMes();
}

function recFiltroCalCambiar(delta) {
    _recFiltroCalFecha = new Date(_recFiltroCalFecha.getFullYear(), _recFiltroCalFecha.getMonth() + delta, 1);
    recFiltroCalRenderMes();
}

function recFiltroCalRenderMes() {
    const anio = _recFiltroCalFecha.getFullYear();
    const mes  = _recFiltroCalFecha.getMonth();
    const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const elLabel = document.getElementById('recFiltroCalMesAnio');
    if (!elLabel) return;
    elLabel.textContent = MESES[mes] + ' ' + anio;

    const fechasDisponibles = new Set();
    document.querySelectorAll('.date-card[data-fecha]').forEach(c => fechasDisponibles.add(c.getAttribute('data-fecha')));

    const grid = document.getElementById('recFiltroCalGrid');
    grid.innerHTML = '';

    const primerDia  = new Date(anio, mes, 1).getDay();
    const offsetLunes = primerDia === 0 ? 6 : primerDia - 1;
    const diasEnMes  = new Date(anio, mes + 1, 0).getDate();

    for (let i = 0; i < offsetLunes; i++) {
        const empty = document.createElement('div');
        empty.className = 'rfcal-day';
        grid.appendChild(empty);
    }

    for (let d = 1; d <= diasEnMes; d++) {
        const fechaISO = anio + '-' + String(mes+1).padStart(2,'0') + '-' + String(d).padStart(2,'0');
        const tieneData = fechasDisponibles.has(fechaISO);
        const selec = recFiltroFechas.includes(fechaISO);

        const cell = document.createElement('div');
        cell.className = 'rfcal-day ' + (tieneData ? (selec ? 'rfcal-sel' : 'rfcal-has') : 'rfcal-empty');
        cell.textContent = d;

        if (tieneData) {
            cell.onclick = () => {
                const idx = recFiltroFechas.indexOf(fechaISO);
                if (idx >= 0) recFiltroFechas.splice(idx, 1);
                else recFiltroFechas.push(fechaISO);
                filtrarRecaudacion();
                recFiltroCalRenderMes();
            };
        }
        grid.appendChild(cell);
    }
}

function rec_actualizarFiltroToggle() {
    const badge  = document.getElementById('rec-filtro-badge');
    const toggle = document.getElementById('rec-filtro-toggle');
    const count  = (recFiltroFechas.length>0?1:0) + (recFiltroTipo?1:0) + (recFiltroSinDiv?1:0) + (recFiltroConDiv?1:0);
    if (badge)  { badge.style.display = count > 0 ? 'inline-flex' : 'none'; badge.textContent = recFiltroFechas.length > 0 ? recFiltroFechas.length + (recFiltroFechas.length===1?' día':' días') + (count>1?' +':''): count + (count===1?' filtro':' filtros'); }
    if (toggle) { toggle.classList.toggle('filtro-activo', count > 0); }
}

function rec_irAlInicio() { irAlInicio(); }
function rec_initScrollFab() {}

// ============================================================
// VERIFICACIÓN DE RECAUDACIONES EN CAJA (ARQUEO INDIVIDUAL)
// ============================================================

const REC_DENOMS = [20000, 10000, 5000, 2000, 1000, 500, 100, 50, 10];
// Fichas de Sala de Juegos. NO son efectivo y NO entran al arqueo: la noche
// cuenta fichas en diario.propi, pero a la bóveda llega plata. Acá se muestran
// solo como referencia de lo que se declaró.
const REC_FICHAS = [1000000, 500000, 200000, 100000, 50000, 20000, 10000, 5000, 1000, 500];
let _recVerIdx   = null;
let _recVerMonto = 0;
let _recVerTipo  = '';
let _recVerDeclarado = null;   // lo que vino de diario.propi, para comparar al confirmar

// El aviso que va arriba de la grilla cuando la noche dejó el conteo cargado.
//
// En Sala de Juegos las fichas se muestran como REFERENCIA y no prellenan nada:
// lo que llega a la bóveda es efectivo, así que la grilla sigue siendo de
// billetes y el encargado cuenta la plata igual que siempre.
function _recVerAvisoDeclarado(reg, decBil, decFic) {
    if (!decBil && !decFic) return '';
    const quien = (reg && reg.declarado_por) ? reg.declarado_por : 'el Diario';

    if (decFic) {
        const filas = REC_FICHAS.filter(v => decFic[v]).map(v =>
            `<div style="display:flex;justify-content:space-between;font-size:0.78em;padding:1px 0;">
                <span>${formatearMoneda(v)} × ${decFic[v]}</span>
                <span style="font-weight:700;">${formatearMoneda(v * decFic[v])}</span>
            </div>`).join('');
        const total = REC_FICHAS.reduce((s, v) => s + v * (decFic[v] || 0), 0);
        return `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:9px 11px;margin-bottom:10px;">
            <div style="font-size:0.8em;font-weight:800;color:#b45309;margin-bottom:5px;">🎰 Fichas declaradas por ${_htmlEscRec(quien)}</div>
            ${filas}
            <div style="display:flex;justify-content:space-between;border-top:1px solid #fde68a;margin-top:5px;padding-top:4px;font-size:0.82em;font-weight:800;color:#b45309;">
                <span>Total declarado</span><span>${formatearMoneda(total)}</span></div>
            <div style="font-size:0.72em;color:#92400e;margin-top:5px;line-height:1.35;">Son fichas, no efectivo. Cuenta abajo la plata que llegó a la bóveda.</div>
        </div>`;
    }

    return `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:9px 11px;margin-bottom:10px;">
        <div style="font-size:0.8em;font-weight:800;color:#0369a1;">🧮 Conteo cargado por ${_htmlEscRec(quien)}</div>
        <div style="font-size:0.74em;color:#075985;margin-top:3px;line-height:1.35;">Las cantidades ya vienen puestas. Revísalas contra lo que tienes en la mano y confirma; si algo no calza, corrígelo y queda registrado.</div>
    </div>`;
}

function _htmlEscRec(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function rec_abrirVerificar(idx, fecha, tipo, monto) {
    if (!idx || idx === 'null') return showToast('No se puede identificar el registro', 'error');
    _recVerIdx   = idx;
    _recVerMonto = monto;
    _recVerTipo  = tipo;

    const partes = fecha.split('-');
    const fechaVis = `${partes[2]}/${partes[1]}/${partes[0]}`;
    const tipoLabel = tipo === 'SalaDeJuegos' ? 'Sala de Juegos' : tipo;

    document.getElementById('recVerTitulo').textContent = `Verificar: ${tipoLabel}`;
    document.getElementById('recVerInfo').innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="color:#64748b;">📅 ${fechaVis} &nbsp;·&nbsp; <strong>${tipoLabel}</strong></span>
            <span style="font-size:1.1em;font-weight:900;color:#1e293b;">${formatearMoneda(monto)}</span>
        </div>`;

    // ¿La noche dejó cargado el conteo en diario.propi?
    const _reg = (typeof recDatosRaw !== 'undefined' ? recDatosRaw : []).find(r => r.originalIndex === idx);
    const _decBil = (_reg && _reg.billetes_declarados) || null;
    const _decFic = (_reg && _reg.fichas_declaradas) || null;
    _recVerDeclarado = _decBil;

    let html = '';
    REC_DENOMS.forEach(v => {
        // Las cantidades declaradas llegan puestas: el encargado revisa y confirma.
        const _pre = _decBil && _decBil[v] ? _decBil[v] : '';
        html += `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #f1f5f9;">
            <span style="flex:1;font-size:0.85em;font-weight:600;color:#374151;">${formatearMoneda(v)}</span>
            <button onclick="recVer_adj(${v},-1)" style="background:#ef4444;color:white;border:none;border-radius:4px;width:26px;height:26px;font-size:1em;cursor:pointer;line-height:1;">−</button>
            <input type="number" id="rv-${v}" value="${_pre}" placeholder="0" min="0"
                style="width:50px;text-align:center;border:1px solid ${_pre ? '#0ea5e9' : '#cbd5e1'};border-radius:6px;padding:3px 4px;font-size:0.9em;font-weight:700;"
                oninput="recVer_updateTotal()" onkeydown="recVer_enterNext(event,${v})">
            <button onclick="recVer_adj(${v},1)" style="background:#10b981;color:white;border:none;border-radius:4px;width:26px;height:26px;font-size:1em;cursor:pointer;line-height:1;">+</button>
            <span id="rv-sub-${v}" style="flex:0 0 85px;text-align:right;font-size:0.8em;color:#64748b;">$0</span>
        </div>`;
    });
    document.getElementById('recVerDenoms').innerHTML = _recVerAvisoDeclarado(_reg, _decBil, _decFic) + html;
    recVer_updateTotal();
    document.getElementById('modalRecVerificar').style.display = 'block';
    setTimeout(() => { const f = document.getElementById(`rv-${REC_DENOMS[0]}`); if (f) { f.focus(); f.select(); } }, 100);
}

function recVer_adj(v, sign) {
    const inp = document.getElementById(`rv-${v}`);
    inp.value = Math.max(0, (parseInt(inp.value) || 0) + sign) || '';
    recVer_updateTotal();
}

function recVer_enterNext(event, currentDenom) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const idx = REC_DENOMS.indexOf(currentDenom);
    const next = REC_DENOMS[idx + 1];
    if (next !== undefined) {
        const inp = document.getElementById(`rv-${next}`);
        if (inp) { inp.focus(); inp.select(); }
    } else {
        document.getElementById('recVerBtnConfirmar').focus();
    }
}

function recVer_updateTotal() {
    let total = 0;
    REC_DENOMS.forEach(v => {
        const q   = parseInt(document.getElementById(`rv-${v}`).value) || 0;
        const sub = q * v;
        document.getElementById(`rv-sub-${v}`).textContent = formatearMoneda(sub);
        total += sub;
    });
    const dif = total - _recVerMonto;
    const totEl = document.getElementById('recVerTotal');
    totEl.textContent = formatearMoneda(total);
    totEl.style.color = dif === 0 ? '#10b981' : (dif > 0 ? '#f59e0b' : '#ef4444');
    const difEl = document.getElementById('recVerDif');
    difEl.textContent = dif === 0 ? '✅ Cuadra perfecto' : (dif > 0 ? `⚠️ Sobran ${formatearMoneda(dif)}` : `🚨 Faltan ${formatearMoneda(Math.abs(dif))}`);
    difEl.style.color = dif === 0 ? '#10b981' : (dif > 0 ? '#d97706' : '#ef4444');
}

async function rec_confirmarVerificacion() {
    if (!_recVerIdx) return;
    const total = REC_DENOMS.reduce((s, v) => s + (parseInt(document.getElementById(`rv-${v}`).value) || 0) * v, 0);
    const dif   = total - _recVerMonto;
    if (dif !== 0) {
        const msg = dif > 0
            ? `El conteo tiene ${formatearMoneda(dif)} DE MÁS.`
            : `El conteo tiene ${formatearMoneda(Math.abs(dif))} DE MENOS.`;
        if (!confirm(`⚠️ ${msg}\n\nContado: ${formatearMoneda(total)}\nEsperado: ${formatearMoneda(_recVerMonto)}\n\n¿Confirmar de todas formas?`)) return;
    }
    const billetes = {};
    REC_DENOMS.forEach(v => { const q = parseInt(document.getElementById(`rv-${v}`).value) || 0; if (q > 0) billetes[v] = q; });

    // Si la noche había dejado el conteo cargado y el encargado lo corrigió,
    // queda constancia de las dos cifras. Corregir SE PUEDE —el monto del
    // Diario no siempre es exacto—, pero no debe pasar en silencio: la
    // diferencia entre lo declarado y lo encontrado es el dato que sirve
    // cuando después hay que revisar algo.
    let _correccion = null;
    if (_recVerDeclarado) {
        const dif = {};
        new Set([...Object.keys(_recVerDeclarado), ...Object.keys(billetes)]).forEach(d => {
            const antes = Number(_recVerDeclarado[d] || 0), ahora = Number(billetes[d] || 0);
            if (antes !== ahora) dif[d] = { declarado: antes, verificado: ahora };
        });
        if (Object.keys(dif).length) {
            const totalDec = Object.entries(_recVerDeclarado).reduce((s, [d, n]) => s + Number(d) * Number(n), 0);
            const lineas = Object.entries(dif).map(([d, x]) =>
                '  ' + formatearMoneda(Number(d)) + ': declarado ' + x.declarado + ' → contado ' + x.verificado).join('\n');
            if (!confirm('✏️ Tu conteo no calza con lo que cargó el Diario.\n\n' + lineas
                + '\n\nDeclarado: ' + formatearMoneda(totalDec)
                + '\nContado:   ' + formatearMoneda(total)
                + '\n\nSe guarda TU conteo y queda registrada la diferencia.\n¿Continuar?')) return;
            _correccion = { porDenominacion: dif, totalDeclarado: totalDec, totalVerificado: total };
        }
    }

    document.getElementById('modalRecVerificar').style.display = 'none';
    toggleLoader(true, 'Verificando...');
    // Responsable que realiza la verificación (queda guardado en arqueado_por)
    const _ses = typeof getSesionResponsableObj === 'function' ? getSesionResponsableObj() : {};
    const _responsable = _ses.ini ? (_ses.ini + (_ses.area ? ' (' + _ses.area + ')' : '')) : '';
    try {
        const result = await rec_postRec({ action: 'arqueado', id: _recVerIdx, billetes, responsable: _responsable });
        if (!result || result.status !== 'success') throw new Error(result?.message || 'Error en base de datos');
        _rec_volcarBilletesAArqueo(_recVerTipo, billetes);
        if (_correccion && typeof window.sbAuditLog === 'function') {
            window.sbAuditLog('Corrección de verificación', {
                usuario: _responsable,
                detalle: 'El conteo verificado no calzó con lo declarado en el Diario: '
                       + formatearMoneda(_correccion.totalDeclarado) + ' declarado → '
                       + formatearMoneda(_correccion.totalVerificado) + ' contado',
                datos: { id: _recVerIdx, tipo: _recVerTipo, ..._correccion }
            });
        }
        showToast(_correccion
            ? 'Verificada con tu conteo. La diferencia quedó registrada.'
            : 'Recaudación verificada en caja ✅', _correccion ? 'warning' : 'success');
        try { localStorage.removeItem(CACHE_KEY_REC); } catch(e) {}
        cargarRecaudaciones();
    } catch(e) {
        showToast('Error al verificar: ' + e.message, 'error');
    } finally { toggleLoader(false); }
}

function _rec_volcarBilletesAArqueo(tipo, billetes) {
    // Suma los billetes verificados al conteo de arqueo (rastro "+N" por denominación).
    // Delega en aq_aplicarBilletesRecaudacion (arqueo.js), que persiste en localStorage,
    // marca el flag de cambios pendientes y sincroniza con Supabase de forma robusta,
    // evitando que aq_recuperarDeNube sobrescriba las sumas al reabrir/recargar.
    if (typeof aq_aplicarBilletesRecaudacion === 'function') {
        aq_aplicarBilletesRecaudacion(billetes);
    }
}

function rec_abrirDetalle(d) {
    const modal = document.getElementById('modalRecDetalle');
    const f = d.fecha ? d.fecha.split('-') : [];
    const fechaVis = f.length === 3 ? `${f[2]}/${f[1]}/${f[0]}` : (d.fecha || '-');
    const TIPOS_LABEL = { TotalGeneral: '📋 Total General (todas las áreas)', SalaDeJuegos: '🎰 Sala de Juegos', EfectivoMDA: '💵 Efectivo MDA', TarjetaMDA: '💳 Tarjeta MDA', Boveda: '🏦 Bóveda' };
    const tipoLabel = TIPOS_LABEL[d.tipo] || d.tipo;
    const estadoHtml = d.esArqueado
        ? `<span style="background:#dcfce7;color:#15803d;border-radius:20px;padding:3px 12px;font-size:0.85em;font-weight:700;border:1px solid #bbf7d0;">✅ Ingresado a caja</span>`
        : `<span style="background:#fef3c7;color:#b45309;border-radius:20px;padding:3px 12px;font-size:0.85em;font-weight:700;border:1px solid #fde68a;">⚠️ Pendiente de verificación</span>`;
    const horaArqueado = d.arqueadoAt
        ? new Date(d.arqueadoAt).toLocaleString('es-CL', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })
        : null;
    const billetes = d.billetes || {};
    const fillasBilletes = Object.entries(billetes)
        .filter(([, v]) => Number(v) > 0)
        .sort(([a], [b]) => Number(b) - Number(a));
    let billetesHtml = '';
    if (fillasBilletes.length > 0) {
        let totalContado = 0;
        let rows = '';
        fillasBilletes.forEach(([den, cant]) => {
            const sub = Number(den) * Number(cant);
            totalContado += sub;
            rows += `<tr>
                <td style="padding:8px 10px;">${formatearMoneda(Number(den))}</td>
                <td style="padding:8px 10px;text-align:center;">${cant}</td>
                <td style="padding:8px 10px;text-align:right;font-weight:700;">${formatearMoneda(sub)}</td>
            </tr>`;
        });
        billetesHtml = `
            <div style="margin-top:16px;">
                <div style="font-size:0.75em;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px;">🪙 Desglose de billetes</div>
                <table style="width:100%;border-collapse:collapse;font-size:0.88em;">
                    <thead><tr style="background:#f1f5f9;border-bottom:2px solid #e2e8f0;">
                        <th style="padding:7px 10px;text-align:left;color:#64748b;font-weight:700;">Denominación</th>
                        <th style="padding:7px 10px;text-align:center;color:#64748b;font-weight:700;">Cantidad</th>
                        <th style="padding:7px 10px;text-align:right;color:#64748b;font-weight:700;">Subtotal</th>
                    </tr></thead>
                    <tbody>${rows}</tbody>
                    <tfoot><tr style="background:#1e293b;border-radius:0 0 8px 8px;">
                        <td colspan="2" style="padding:9px 10px;color:rgba(255,255,255,0.7);font-weight:700;font-size:0.85em;">TOTAL CONTADO</td>
                        <td style="padding:9px 10px;text-align:right;color:#10b981;font-weight:900;font-size:1.05em;">${formatearMoneda(totalContado)}</td>
                    </tr></tfoot>
                </table>
            </div>`;
    }
    document.getElementById('recDetalleCuerpo').innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:8px;">
            <div>
                <div style="font-size:1.1em;font-weight:900;color:#1e293b;">${tipoLabel}</div>
                <div style="font-size:0.82em;color:#64748b;margin-top:2px;">📅 ${fechaVis}</div>
            </div>
            <div style="font-size:1.35em;font-weight:900;color:#1d4ed8;">${formatearMoneda(d.monto)}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border-radius:8px;padding:8px 12px;">
                <span style="font-size:0.82em;color:#64748b;font-weight:600;">Estado</span>
                ${estadoHtml}
            </div>
            ${d.regPor ? `<div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border-radius:8px;padding:8px 12px;">
                <span style="font-size:0.82em;color:#64748b;font-weight:600;">Registrado por</span>
                <span style="font-size:0.88em;font-weight:700;">👤 ${d.regPor}</span>
            </div>` : ''}
            ${horaArqueado ? `<div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border-radius:8px;padding:8px 12px;">
                <span style="font-size:0.82em;color:#64748b;font-weight:600;">Verificado el</span>
                <span style="font-size:0.88em;font-weight:700;">🕐 ${horaArqueado}</span>
            </div>` : ''}
            ${d.esArqueado && d.arqueadoPor ? `<div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border-radius:8px;padding:8px 12px;">
                <span style="font-size:0.82em;color:#64748b;font-weight:600;">Verificado por</span>
                <span style="font-size:0.88em;font-weight:700;">✅ ${d.arqueadoPor}</span>
            </div>` : ''}
        </div>
        ${billetesHtml}`;
    modal.style.display = 'flex';
}

// ══════════════════════════════════════════════════════════════════════
// VISTA MOSAICO — las fechas una al lado de la otra
// En un computador la lista de una sola columna deja media pantalla vacía y
// obliga a bajar mucho. Con el mosaico caben dos fechas por fila (tres desde
// 1700 px). Es opcional y se recuerda entre sesiones; en pantallas chicas el
// botón ni aparece, porque ahí una columna es lo correcto.
// ══════════════════════════════════════════════════════════════════════
const REC_VISTA_KEY = 'fondo_rec_mosaico';

function rec_vistaMosaico() {
    // Encendido por defecto: en pantalla ancha el mosaico es lo esperado.
    // Solo queda apagado si se apagó a mano (queda guardado el '0').
    try { return localStorage.getItem(REC_VISTA_KEY) !== '0'; } catch (e) { return true; }
}

function rec_aplicarVista() {
    const cont = document.getElementById('contenedorFechas');
    const btn = document.getElementById('recVistaBtn');
    const on = rec_vistaMosaico();
    if (cont) cont.classList.toggle('mosaico', on);
    if (btn) {
        btn.classList.toggle('activo', on);
        btn.textContent = on ? '▦ Dos columnas' : '☰ Una columna';
        btn.title = on ? 'Volver a una sola columna' : 'Ver las fechas en dos columnas';
    }
}

function rec_toggleVista() {
    try { localStorage.setItem(REC_VISTA_KEY, rec_vistaMosaico() ? '0' : '1'); } catch (e) {}
    rec_aplicarVista();
}
