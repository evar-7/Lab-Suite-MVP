// ==UserScript==
// @name         MediLab ERP - Suite de Automatización
// @namespace    https://evar-7.github.io/medilab_erp/
// @version      1.2.1
// @description  Suite unificada para MediLab ERP: Panel central de botones, Borrado por lotes, Comparador de paquetes, Módulo de registros de llamadas y Modo Oscuro con motor Dark Reader.
// @author       evar-7
// @match        *://*/*
// @match        https://evar-7.github.io/medilab_erp/*
// @match        http://localhost:*/*
// @match        http://127.0.0.1:*/*
// @downloadURL  https://raw.githubusercontent.com/evar-7/Lab-Suite-MVP/main/userscripts/medilab-suite.user.js
// @updateURL    https://raw.githubusercontent.com/evar-7/Lab-Suite-MVP/main/userscripts/medilab-suite.user.js
// @require      https://cdn.jsdelivr.net/npm/darkreader@4/darkreader.min.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const pageWindow = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;

    // Evitar doble ejecución si la suite ya fue cargada (Tampermonkey + cargador demo)
    if (window.__MEDILAB_SUITE_LOADED__ || pageWindow.__MEDILAB_SUITE_LOADED__) return;
    window.__MEDILAB_SUITE_LOADED__ = true;
    pageWindow.__MEDILAB_SUITE_LOADED__ = true;

    const STORAGE_PREFIX = 'medilab_suite_';

    function fetchEnPagina(url, options) {
        const fnFetch = (pageWindow && typeof pageWindow.fetch === 'function')
            ? pageWindow.fetch.bind(pageWindow)
            : window.fetch.bind(window);
        return fnFetch(url, options);
    }

    // =========================================================================
    // UTILIDADES COMPARTIDAS (compatibles con Tampermonkey y modo demo web)
    // =========================================================================
    const Storage = {
        get(key, fallback = null) {
            if (typeof GM_getValue === 'function') {
                return GM_getValue(key, fallback);
            }
            try {
                const raw = localStorage.getItem(STORAGE_PREFIX + key);
                return raw === null ? fallback : JSON.parse(raw);
            } catch (_) {
                return fallback;
            }
        },
        set(key, value) {
            if (typeof GM_setValue === 'function') {
                GM_setValue(key, value);
                return;
            }
            try {
                localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
            } catch (_) {}
        }
    };

    function registerMenuCommand(label, callback) {
        if (typeof GM_registerMenuCommand === 'function') {
            GM_registerMenuCommand(label, callback);
        }
    }

    function onReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn, { once: true });
        } else {
            fn();
        }
    }

    function escaparHtml(texto) {
        if (texto === null || texto === undefined) return '';
        const div = document.createElement('div');
        div.textContent = String(texto);
        return div.innerHTML;
    }

    function limpiarTexto(texto) {
        if (!texto) return '';
        return String(texto)
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function esVistaOrden() {
        return window.location.pathname.includes('/orders/') ||
            document.querySelectorAll('tr.order-item-row').length > 0 ||
            Boolean(document.getElementById('modalInfoCliente'));
    }

    function esVistaCliente() {
        return document.body.classList.contains('client-page') ||
            /\/pages\/cliente\.html/i.test(window.location.pathname) ||
            /\/clients\/\d+(?:\/follow_ups)?(?:\/|$)/i.test(window.location.pathname);
    }

    function puedeMostrarLlamadas() {
        return esVistaOrden() || esVistaCliente();
    }

    // =========================================================================
    // CATÁLOGO FICTICIO DE DEMO (MediLab ERP)
    // =========================================================================
    const CATALOGO_DEMO_MEDILAB = [
        {
            nombre: 'Chequeo MediLab Integral Plus',
            examenes: [
                'Perfil de Lípidos (@)',
                '25-OH vitamina D total, suero',
                'Hemograma completo (@)',
                'Examen general de orina, EGO',
                'Glucosa en ayunas, suero (@)',
                'Creatinina, suero (@)',
                'Nitrógeno ureico, suero (@)',
                'TSH, suero (@)',
                'ALT, Alanina aminotransferasa, suero (@)',
                'AST, Aspartato aminotransferasa, suero (@)',
                'Bilirrubina total y fraccionada, suero',
                'Ácido úrico, suero (@)',
                'GGT, Gammaglutamil transferasa, suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Preventivo Base',
            examenes: [
                'Perfil de Lípidos (@)',
                'Examen general de orina, EGO',
                'Hemograma completo (@)',
                'Nitrógeno ureico, suero (@)',
                'Creatinina, suero (@)',
                'Glucosa en ayunas, suero (@)'
            ]
        },
        {
            nombre: 'Perfil MediLab Hepático Básico',
            examenes: [
                'ALT, Alanina aminotransferasa, suero (@)',
                'AST, Aspartato aminotransferasa, suero (@)',
                'Bilirrubina total y fraccionada, suero',
                'Fosfatasa alcalina, ALKP, suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Tiroides Completo',
            examenes: [
                'TSH, suero (@)',
                'T4 libre (FT4), suero',
                'T3 libre (FT3), suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Metabólico Avanzado',
            examenes: [
                'Glucosa en ayunas, suero (@)',
                'Creatinina, suero (@)',
                'Nitrógeno ureico, suero (@)',
                'Electrolitos, suero',
                'ALT, Alanina aminotransferasa, suero (@)',
                'AST, Aspartato aminotransferasa, suero (@)',
                'Bilirrubina total y fraccionada, suero',
                'Fosfatasa alcalina, ALKP, suero',
                'Calcio, suero'
            ]
        },
        {
            nombre: 'Perfil MediLab Renal Básico',
            examenes: [
                'Creatinina, suero (@)',
                'Nitrógeno ureico, suero (@)',
                'Examen general de orina, EGO',
                'Microalbuminuria, orina al azar'
            ]
        },
        {
            nombre: 'Control MediLab Bienestar & Energía',
            examenes: [
                '25-OH vitamina D total, suero',
                'Hemograma completo (@)',
                'TSH, suero (@)',
                'T4 libre (FT4), suero',
                'Glucosa en ayunas, suero (@)',
                'Vitamina B12 activa, suero',
                'Ferritina, suero'
            ]
        }
    ];

    // =========================================================================
    // MÓDULO 1: BORRADO POR LOTES PARA GRID
    // =========================================================================
    let tablaCorrectaGlobal = null;

    function buscarTablaPruebas() {
        const tarjetas = document.querySelectorAll('.card');
        for (const card of tarjetas) {
            const header = card.querySelector('.card-header');
            if (header && header.textContent.includes('Pruebas')) {
                const t = card.querySelector('table');
                if (t && t.querySelector('tbody tr.order-item-row')) {
                    return t;
                }
            }
        }

        const tablas = document.querySelectorAll('table');
        for (const t of tablas) {
            if (t.querySelector('tbody tr.order-item-row') && t.querySelector('a[data-method="delete"]')) {
                return t;
            }
        }

        return null;
    }

    function aplicarCheckboxesBorrado() {
        const tablaCorrecta = buscarTablaPruebas();
        if (!tablaCorrecta) return;
        if (tablaCorrecta.classList.contains('script-borrado-aplicado')) return;

        const filas = tablaCorrecta.querySelectorAll('tbody tr');
        const hayFilasValidas = Array.from(filas).some((tr) => {
            const botonFila = tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]');
            return !tr.classList.contains('bg-danger') && botonFila;
        });

        if (!hayFilasValidas) return;

        let filasValidasEncontradas = 0;

        filas.forEach((tr) => {
            if (tr.querySelector('.chk-fila-borrar') || tr.querySelector('.td-relleno-borrar')) return;

            const botonFila = tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]');
            const nuevoTd = document.createElement('td');
            nuevoTd.style.textAlign = 'center';
            nuevoTd.style.verticalAlign = 'middle';

            if (tr.classList.contains('bg-danger') || !botonFila) {
                nuevoTd.className = 'td-relleno-borrar';
                nuevoTd.innerHTML = '';
            } else {
                filasValidasEncontradas++;
                nuevoTd.className = 'td-chk-container';
                nuevoTd.innerHTML = '<input type="checkbox" class="chk-fila-borrar" style="cursor:pointer;" aria-label="Seleccionar fila para borrar">';

                const chkFila = nuevoTd.querySelector('.chk-fila-borrar');
                chkFila.addEventListener('change', () => {
                    const todosLosChks = tablaCorrecta.querySelectorAll('.chk-fila-borrar');
                    const chksMarcados = tablaCorrecta.querySelectorAll('.chk-fila-borrar:checked');
                    const masterChk = document.getElementById('chk-master-borrar');
                    if (masterChk) {
                        masterChk.checked = todosLosChks.length > 0 && todosLosChks.length === chksMarcados.length;
                    }
                });
            }

            tr.insertBefore(nuevoTd, tr.firstChild);
        });

        if (filasValidasEncontradas === 0) return;

        tablaCorrecta.classList.add('script-borrado-aplicado');
        tablaCorrectaGlobal = tablaCorrecta;

        const filaCabecera = tablaCorrecta.querySelector('thead tr');
        if (filaCabecera && !filaCabecera.querySelector('#chk-master-borrar')) {
            const nuevoTh = document.createElement('th');
            nuevoTh.style.width = '40px';
            nuevoTh.style.textAlign = 'center';
            nuevoTh.innerHTML = '<input type="checkbox" id="chk-master-borrar" style="cursor:pointer;" title="Seleccionar todo" aria-label="Seleccionar todas las filas">';
            filaCabecera.insertBefore(nuevoTh, filaCabecera.firstChild);

            document.getElementById('chk-master-borrar').addEventListener('change', (e) => {
                const chks = tablaCorrecta.querySelectorAll('.chk-fila-borrar');
                chks.forEach((c) => {
                    c.checked = e.target.checked;
                });
            });
        }
    }

    function inicializarModuloBorrado() {
        window.addEventListener('tm-borrar-masivo', async () => {
            if (!tablaCorrectaGlobal) {
                aplicarCheckboxesBorrado();
            }
            if (!tablaCorrectaGlobal) {
                alert('No se detectó ninguna tabla válida con elementos para eliminar.');
                return;
            }

            const btnMasivo = document.getElementById('btn-borrar-masivo-grid');
            const checkboxesSeleccionados = tablaCorrectaGlobal.querySelectorAll('.chk-fila-borrar:checked');
            const elementosABorrar = [];

            checkboxesSeleccionados.forEach((chk) => {
                const tr = chk.closest('tr');
                const btn = tr ? tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]') : null;
                if (btn && btn.getAttribute('href') && btn.getAttribute('href') !== '#') {
                    elementosABorrar.push({ tr, url: btn.getAttribute('href') });
                }
            });

            if (elementosABorrar.length === 0) {
                alert('Selecciona al menos una línea válida para borrar.');
                return;
            }

            if (!confirm(`¿Eliminar ${elementosABorrar.length} elemento(s) seleccionado(s)?`)) {
                return;
            }

            const htmlOriginalBtn = btnMasivo ? btnMasivo.innerHTML : '';
            if (btnMasivo) {
                btnMasivo.disabled = true;
                btnMasivo.style.opacity = '0.6';
            }

            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ||
                document.querySelector('input[name="authenticity_token"]')?.value;

            const total = elementosABorrar.length;
            let borradosExitosos = 0;
            let errores = 0;
            const tamanoLote = 3;

            for (let i = 0; i < total; i += tamanoLote) {
                const loteActual = elementosABorrar.slice(i, i + tamanoLote);

                if (btnMasivo) {
                    btnMasivo.innerHTML = `<i class="fa fa-spinner fa-spin" style="margin-right: 6px;"></i> <span>(${Math.min(i + tamanoLote, total)}/${total})</span>`;
                }

                const promesasLote = loteActual.map(async (item) => {
                    try {
                        const data = new FormData();
                        data.append('_method', 'delete');
                        if (csrfToken) data.append('authenticity_token', csrfToken);

                        const respuesta = await fetchEnPagina(item.url, {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'X-CSRF-Token': csrfToken || '',
                                'X-Requested-With': 'XMLHttpRequest',
                                'Accept': 'application/json, text/javascript, */*'
                            },
                            body: data
                        });

                        if (respuesta.ok) {
                            item.tr.remove();
                            borradosExitosos++;
                        } else {
                            console.error(`Error al borrar ${item.url}: Estado ${respuesta.status}`);
                            errores++;
                        }
                    } catch (e) {
                        console.error('Error de red al eliminar:', e);
                        errores++;
                    }
                });

                await Promise.all(promesasLote);

                if (i + tamanoLote < total) {
                    await new Promise((resolve) => setTimeout(resolve, 150));
                }
            }

            const lineasBadge = document.querySelector('.card-header .badge-purple');
            if (lineasBadge) {
                const restantes = document.querySelectorAll('tbody tr.order-item-row').length;
                lineasBadge.textContent = `${restantes} LÍNEAS`;
            }

            if (btnMasivo) {
                btnMasivo.disabled = false;
                btnMasivo.style.opacity = '1';
                btnMasivo.innerHTML = htmlOriginalBtn;
            }

            const masterChk = document.getElementById('chk-master-borrar');
            if (masterChk) masterChk.checked = false;

            if (errores > 0) {
                alert(`Proceso finalizado. Se borraron ${borradosExitosos} elementos, pero hubo problemas con ${errores}.`);
            }

            if (borradosExitosos > 0 || errores > 0) {
                window.location.reload();
            }
        });

        aplicarCheckboxesBorrado();

        const intervalo = setInterval(() => {
            const tabla = buscarTablaPruebas();
            if (tabla && !tabla.classList.contains('script-borrado-aplicado')) {
                aplicarCheckboxesBorrado();
                clearInterval(intervalo);
            } else if (!esVistaOrden()) {
                clearInterval(intervalo);
            }
        }, 800);
    }

    // =========================================================================
    // MÓDULO 2: COMPARADOR DE PAQUETES PARA GRID
    // =========================================================================
    function obtenerCatalogoActual() {
        const bdPersonalizada = Storage.get('bd_permanente', null);
        if (bdPersonalizada) {
            try {
                const parsed = typeof bdPersonalizada === 'string' ? JSON.parse(bdPersonalizada) : bdPersonalizada;
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return { catalogo: parsed, esDemo: false };
                }
            } catch (_) {}
        }
        return { catalogo: CATALOGO_DEMO_MEDILAB, esDemo: true };
    }

    function extraerExamenesOrden(catalogoPaquetes) {
        const filasOrdenOrigen = document.querySelectorAll('tr.order-item-row');
        const examenesExtraidos = [];
        const catalogoNombres = catalogoPaquetes.map((p) => limpiarTexto(p.nombre));

        filasOrdenOrigen.forEach((fila) => {
            const offset = fila.querySelector('.chk-fila-borrar') ? 1 : 0;
            const badgeCodigo = fila.querySelector('.code-badge');
            const enlaceNombre = fila.querySelector('.item-link');

            const codigo = badgeCodigo
                ? badgeCodigo.textContent.trim()
                : (fila.cells[0 + offset]?.innerText.trim() || '');
            const nombreExamen = enlaceNombre
                ? enlaceNombre.textContent.trim()
                : (fila.cells[1 + offset]?.innerText.trim() || '');

            if (!nombreExamen) return;

            const nombreLimpio = limpiarTexto(nombreExamen);
            if (catalogoNombres.includes(nombreLimpio)) return;

            examenesExtraidos.push({ codigo, nombre: nombreExamen });
        });

        return examenesExtraidos;
    }


    function ejecutarMatching(examenesOrigen, catalogoPaquetes, esDemo) {
        const ranking = [];
        const palabrasIgnoradas = ['de', 'la', 'el', 'en', 'del', 'los', 'las', 'suero', 'ifa'];

        catalogoPaquetes.forEach((paquete) => {
            let coincidencias = 0;
            const listaCoincidentes = [];

            let textoPaqueteLimpio = limpiarTexto(paquete.textoCompleto || '');
            if (!textoPaqueteLimpio && Array.isArray(paquete.examenes)) {
                textoPaqueteLimpio = limpiarTexto(paquete.examenes.join(' '));
            }
            if (!textoPaqueteLimpio) {
                textoPaqueteLimpio = limpiarTexto(`${paquete.nombre || ''} ${paquete.descripcion || ''}`);
            }

            const tokensPaquete = new Set(textoPaqueteLimpio.split(' '));

            examenesOrigen.forEach((orig) => {
                const nombreExamenLimpio = limpiarTexto(orig.nombre);

                if (textoPaqueteLimpio.includes(nombreExamenLimpio)) {
                    coincidencias++;
                    listaCoincidentes.push(orig.nombre);
                    return;
                }

                let palabrasClave = nombreExamenLimpio
                    .split(' ')
                    .filter((p) => p.length >= 2 && !palabrasIgnoradas.includes(p));
                if (palabrasClave.length === 0) {
                    palabrasClave = [nombreExamenLimpio];
                }

                const esCoincidente = palabrasClave.every((palabra) => tokensPaquete.has(palabra));
                if (esCoincidente) {
                    coincidencias++;
                    listaCoincidentes.push(orig.nombre);
                }
            });

            if (coincidencias > 0) {
                const totalRealPaquete = Array.isArray(paquete.examenes) ? paquete.examenes.length : coincidencias;
                const totalLineasPaquete = Math.max(totalRealPaquete, coincidencias);
                const pruebasAdicionales = Math.max(totalLineasPaquete - coincidencias, 0);
                const esSubconjuntoExacto = totalRealPaquete > 0 && coincidencias === totalRealPaquete;

                ranking.push({
                    nombre: paquete.nombre,
                    url: paquete.url || '',
                    coincidencias,
                    listaCoincidentes,
                    pruebasAdicionales,
                    totalPaquete: totalRealPaquete,
                    esSubconjuntoExacto
                });
            }
        });

        ranking.sort((a, b) => {
            if (b.coincidencias !== a.coincidencias) return b.coincidencias - a.coincidencias;
            return a.pruebasAdicionales - b.pruebasAdicionales;
        });

        mostrarPanelResultados(ranking, examenesOrigen.length, catalogoPaquetes.length, esDemo);
    }

    function mostrarPanelResultados(ranking, totalOrigen, totalBD, esDemo) {
        const viejo = document.getElementById('panel-resultado');
        if (viejo) viejo.remove();

        const panel = document.createElement('div');
        panel.id = 'panel-resultado';
        panel.style.cssText = 'position:fixed; top:16px; right:16px; z-index:2147483646; padding:18px; background:#fff; border:2px solid #28a745; border-radius:12px; box-shadow:0 10px 28px rgba(15,35,52,0.22); font-family:sans-serif; width:440px; max-width:calc(100vw - 32px); max-height:84vh; overflow-y:auto; color:#1e293b;';

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;">
                <div>
                    <h3 style="margin:0; color:#15803d; font-size:16px;">🏆 Resultado del Comparador</h3>
                    <small style="color:#64748b; font-size:11.5px;">${esDemo ? 'Catálogo demo MediLab' : 'Catálogo personalizado'} (${totalBD} paquetes)</small>
                </div>
                <button type="button" id="cerrar-panel-comparador" style="background:#dc3545; color:#fff; border:none; padding:5px 10px; border-radius:6px; cursor:pointer; font-weight:bold;">✕</button>
            </div>
        `;

        if (ranking.length === 0 || ranking[0].coincidencias === 0) {
            html += '<p style="font-size:13.5px;">No se encontraron paquetes con coincidencias directas para esta orden.</p>';
        } else {
            const subconjuntosExactos = ranking.filter((p) => p.esSubconjuntoExacto);
            if (subconjuntosExactos.length > 0) {
                html += `
                    <div style="background:#fffbeb; padding:10px 12px; border-radius:8px; margin-bottom:12px; border:1px solid #fde68a;">
                        <h4 style="margin:0 0 6px 0; color:#92400e; font-size:13px;">📦 Paquetes con coincidencia exacta (Subconjuntos):</h4>
                        <ul style="margin:0; padding-left:18px; font-size:12.5px; color:#78350f;">
                `;
                subconjuntosExactos.forEach((sub) => {
                    const etiqueta = sub.url
                        ? `<a href="${escaparHtml(sub.url)}" target="_blank" rel="noopener noreferrer" style="color:#92400e; font-weight:bold; text-decoration:underline;">${escaparHtml(sub.nombre)}</a>`
                        : `<b>${escaparHtml(sub.nombre)}</b>`;
                    html += `<li style="margin-bottom:4px;">${etiqueta} <b>(${sub.coincidencias}/${sub.totalPaquete})</b></li>`;
                });
                html += '</ul></div>';
            }

            const mejor = ranking[0];
            const itemsHtml = mejor.listaCoincidentes
                .map((ex) => `<li style="font-size:12px; color:#166534; margin-bottom:2px;">✔ ${escaparHtml(ex)}</li>`)
                .join('');

            html += `
                <div style="background:#f0fdf4; padding:12px; border-radius:8px; margin-bottom:14px; border:1px solid #bbf7d0;">
                    <h4 style="margin:0 0 6px 0; color:#166534; font-size:14.5px;">⭐ ${escaparHtml(mejor.nombre)}</h4>
                    <p style="margin:4px 0; font-size:13.5px;">
                        <b>Compatibilidad:</b> <span style="color:#15803d; font-weight:bold;">${mejor.coincidencias} de ${totalOrigen} exámenes</span>
                        ${mejor.pruebasAdicionales > 0 ? `<br><small style="color:#475569;">➕ Incluye <b>${mejor.pruebasAdicionales} prueba(s) adicional(es)</b></small>` : ''}
                    </p>
                    <ul style="margin:6px 0 8px 0; padding-left:16px;">${itemsHtml}</ul>
                    ${mejor.url ? `<a href="${escaparHtml(mejor.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#16a34a; color:#fff; padding:6px 12px; text-decoration:none; border-radius:5px; font-weight:bold; font-size:12.5px;">Ver paquete ↗</a>` : ''}
                </div>
            `;

            if (ranking.length > 1) {
                html += '<h4 style="margin:10px 0 6px 0; font-size:13.5px; color:#475569;">📋 Otras alternativas en el catálogo:</h4><ul style="padding-left:18px; margin:0; font-size:12.5px;">';
                for (let i = 1; i < Math.min(ranking.length, 6); i++) {
                    const p = ranking[i];
                    if (p.coincidencias > 0) {
                        const titulo = p.url
                            ? `<a href="${escaparHtml(p.url)}" target="_blank" rel="noopener noreferrer" style="color:#0284c7; text-decoration:none; font-weight:600;">${escaparHtml(p.nombre)}</a>`
                            : `<span style="color:#0f172a; font-weight:600;">${escaparHtml(p.nombre)}</span>`;
                        html += `<li style="margin-bottom:6px;">${titulo} <b>(${p.coincidencias}/${totalOrigen} coinc.${p.pruebasAdicionales > 0 ? ` | +${p.pruebasAdicionales} extra` : ''})</b></li>`;
                    }
                }
                html += '</ul>';
            }
        }

        html += `
            <div style="margin-top:14px; padding-top:10px; border-top:1px solid #e2e8f0;">
            </div>
        `;

        panel.innerHTML = html;
        document.body.appendChild(panel);

        document.getElementById('cerrar-panel-comparador').addEventListener('click', () => panel.remove());
    }

    function ejecutarComparacionOrden() {
        const filasOrden = document.querySelectorAll('tr.order-item-row');
        if (filasOrden.length === 0) {
            alert('⚠️ No se detectaron filas de la orden en esta vista.');
            return;
        }

        const { catalogo, esDemo } = obtenerCatalogoActual();
        const examenes = extraerExamenesOrden(catalogo);
        if (examenes.length === 0) {
            alert('No se pudieron extraer las filas de la orden (o solo contenía paquetes).');
            return;
        }

        Storage.set('orden_actual_examenes', JSON.stringify(examenes));
        ejecutarMatching(examenes, catalogo, esDemo);
    }

    function inicializarModuloComparador() {
        window.addEventListener('tm-comparar', ejecutarComparacionOrden);
    }

    // =========================================================================
    // MÓDULO 3: REGISTROS DE LLAMADAS GRID (vía fetch)
    // =========================================================================
    function ejecutarScriptEnPagina(codigoJs) {
        try {
            if (pageWindow && typeof pageWindow.eval === 'function') {
                pageWindow.eval(codigoJs);
                return;
            }
        } catch (err) {
            console.warn('[MediLab Suite] Fallback a etiqueta <script>:', err);
        }

        const scriptEl = document.createElement('script');
        scriptEl.textContent = codigoJs;
        (document.head || document.documentElement).appendChild(scriptEl);
        scriptEl.remove();
    }

    function obtenerCsrfToken() {
        const meta = document.querySelector('meta[name="csrf-token"]');
        return meta ? meta.getAttribute('content') : '';
    }

    function crearEstructuraBaseLlamadas() {
        if (!document.getElementById('dialog')) {
            const dialogContainer = document.createElement('div');
            dialogContainer.id = 'dialog';
            document.body.appendChild(dialogContainer);
        }

        if (document.getElementById('modalRegistrosLlamadas')) return;

        if (!document.getElementById('css-modal-llamadas-grid')) {
            const estiloCSS = document.createElement('style');
            estiloCSS.id = 'css-modal-llamadas-grid';
            estiloCSS.innerHTML = `
                #modalRegistrosLlamadas .table td.columna-acciones {
                    text-align: center;
                    white-space: nowrap;
                }
                #modalRegistrosLlamadas .table th {
                    background-color: #f8f9fa;
                    position: sticky;
                    top: 0;
                    z-index: 1;
                }
            `;
            document.head.appendChild(estiloCSS);
        }

        const modalHTML = `
            <div class="modal fade" id="modalRegistrosLlamadas" tabindex="-1" role="dialog" aria-labelledby="modalLabel" aria-hidden="true">
              <div class="modal-dialog modal-lg" role="document">
                <div class="modal-content">
                  <div class="modal-header bg-info text-white" style="background-color: #17a2b8 !important; color: white;">
                    <h5 class="modal-title" id="modalLabel"><span class="fa fa-phone"></span> Registros de Llamadas del Cliente</h5>
                    <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" id="cerrarModalX" style="background:none; border:none; font-size: 1.5rem;">
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                  <div class="modal-body">
                    <div id="contenido-tabla-llamadas" class="table-responsive" style="max-height: 65vh; overflow-y: auto;">
                        <p class="text-center text-muted">Cargando registros del cliente...</p>
                    </div>
                  </div>
                  <div class="modal-footer">
                    <button type="button" class="btn btn-secondary btn-sm" id="cerrarModalBtn" data-dismiss="modal">Cerrar</button>
                  </div>
                </div>
              </div>
            </div>
        `;
        const divContainer = document.createElement('div');
        divContainer.innerHTML = modalHTML;
        document.body.appendChild(divContainer);

        const modalEl = document.getElementById('modalRegistrosLlamadas');
        document.getElementById('cerrarModalX')?.addEventListener('click', cerrarModalLlamadas);
        document.getElementById('cerrarModalBtn')?.addEventListener('click', cerrarModalLlamadas);
        modalEl?.addEventListener('click', (e) => {
            if (e.target === modalEl) cerrarModalLlamadas();
        });
    }

    function mostrarModalLlamadasUI() {
        const $ = pageWindow.jQuery;
        if ($ && $('#modalRegistrosLlamadas').modal) {
            $('#modalRegistrosLlamadas').modal('show');
        } else {
            const modalEl = document.getElementById('modalRegistrosLlamadas');
            if (modalEl) {
                modalEl.style.display = 'block';
                modalEl.classList.add('show', 'in');
                document.body.classList.add('modal-open');
            }
        }
    }

    function cerrarModalLlamadas() {
        const $ = pageWindow.jQuery;
        if ($ && $('#modalRegistrosLlamadas').modal) {
            $('#modalRegistrosLlamadas').modal('hide');
        } else {
            const modalEl = document.getElementById('modalRegistrosLlamadas');
            if (modalEl) {
                modalEl.style.display = 'none';
                modalEl.classList.remove('show', 'in');
                document.body.classList.remove('modal-open');
            }
        }
    }

    function obtenerClientIdDesdeVista() {
        // 1. Directo de la ruta /clients/123 (o /clients/123/follow_ups)
        const matchClienteUrl = window.location.pathname.match(/\/clients\/(\d+)(?:\/follow_ups)?\/?$/);
        if (matchClienteUrl) return matchClienteUrl[1];

        // 2. Enlaces a clientes en el DOM
        const linksClientes = document.querySelectorAll('a[href*="/clients/"]');
        for (const link of linksClientes) {
            const href = link.getAttribute('href') || '';
            const match = href.match(/\/clients\/(\d+)/);
            if (match) return match[1];
        }

        // 3. Fallback en el HTML
        const matchTexto = document.body.innerHTML.match(/\/clients\/(\d+)/);
        if (matchTexto) return matchTexto[1];

        return null;
    }

    async function cargarDatosLlamadasOrden() {
        const contenedorTabla = document.getElementById('contenido-tabla-llamadas');
        if (!contenedorTabla) return;

        const clientId = obtenerClientIdDesdeVista();
        if (!clientId) {
            contenedorTabla.innerHTML = '<div class="alert alert-danger text-center">No se pudo identificar el ID del cliente en esta vista.</div>';
            return;
        }

        const datosGuardados = localStorage.getItem(`call_records_client_${clientId}`);
        if (datosGuardados) {
            try {
                renderizarTablaLlamadas(JSON.parse(datosGuardados), clientId);
                return;
            } catch (_) {
                localStorage.removeItem(`call_records_client_${clientId}`);
            }
        }

        contenedorTabla.innerHTML = '<p class="text-center text-muted"><i class="fa fa-spinner fa-spin"></i> Consultando registros de llamadas...</p>';

        try {
            const baseUrl = window.location.origin;
            const response = await fetchEnPagina(`${baseUrl}/clients/${clientId}/tab?v=call_records`, {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'text/html, application/xhtml+xml, */*'
                }
            });

            if (!response.ok) {
                contenedorTabla.innerHTML = `<div class="alert alert-danger text-center">Error al conectar con el servidor (Código: ${response.status}).</div>`;
                return;
            }

            const html = await response.text();
            const parser = new DOMParser();
            const docTemporal = parser.parseFromString(html, 'text/html');
            const tabla = docTemporal.querySelector('table');

            if (!tabla) {
                contenedorTabla.innerHTML = '<div class="alert alert-warning text-center">No se encontraron registros de llamadas para el cliente.</div>';
                return;
            }

            const filas = tabla.querySelectorAll('tr');
            const registros = [];

            filas.forEach((fila) => {
                if (fila.querySelector('th')) return;
                const celdas = fila.querySelectorAll('td');
                if (celdas.length < 4) return;

                const fecha = limpiarTextoLlamada(celdas[0]?.textContent);
                if (fecha === '' || fecha.toLowerCase() === 'fecha') return;

                let linkDetalle = '';
                let linkEditar = '';

                if (celdas[4]) {
                    const enlaceVer = celdas[4].querySelector('a[href*="/call_records/"]:not([href*="/edit"])');
                    const enlaceEditar = celdas[4].querySelector('a[href*="/edit"]');

                    if (enlaceVer) linkDetalle = enlaceVer.getAttribute('href').replace(/\\|["']/g, '').trim();
                    if (enlaceEditar) linkEditar = enlaceEditar.getAttribute('href').replace(/\\|["']/g, '').trim();
                }

                registros.push({
                    fecha,
                    motivo: limpiarTextoLlamada(celdas[1]?.textContent),
                    usuario: limpiarTextoLlamada(celdas[2]?.textContent),
                    comentarios: limpiarTextoLlamada(celdas[3]?.textContent),
                    linkDetalle,
                    linkEditar
                });
            });

            if (registros.length > 0) {
                localStorage.setItem(`call_records_client_${clientId}`, JSON.stringify(registros));
                renderizarTablaLlamadas(registros, clientId);
            } else {
                contenedorTabla.innerHTML = '<div class="alert alert-info text-center">El cliente no tiene llamadas registradas.</div>';
            }
        } catch (err) {
            console.error('[MediLab Suite] Error de red al consultar llamadas:', err);
            contenedorTabla.innerHTML = '<div class="alert alert-danger text-center">Error de red al intentar obtener los registros.</div>';
        }
    }

    function limpiarTextoLlamada(texto) {
        if (texto === null || texto === undefined) return '';
        // 1. Desescapar primero secuencias de respuestas Rails .js.erb (<\/span>, \", \n)
        const desescapado = String(texto)
            .replace(/\\\//g, '/')
            .replace(/\\"/g, '"')
            .replace(/\\'/g, "'")
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '')
            .replace(/\\t/g, ' ')
            .replace(/<br\s*\/?>/gi, '\n');

        // 2. Parsear HTML para eliminar etiquetas y decodificar entidades
        const tmp = document.createElement('div');
        tmp.innerHTML = desescapado;
        let textoPlano = tmp.textContent || tmp.innerText || '';

        // 3. Segunda pasada por si había etiquetas doblemente escapadas (&lt;span&gt;...&lt;/span&gt;)
        if (/<\/?[a-z][a-z0-9]*\b[^>]*>/i.test(textoPlano)) {
            tmp.innerHTML = textoPlano.replace(/<br\s*\/?>/gi, '\n');
            textoPlano = (tmp.textContent || tmp.innerText || '')
                .replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, '');
        }

        return textoPlano.replace(/\n{3,}/g, '\n\n').trim();
    }

    function renderizarTablaLlamadas(registros, clientId) {
        const contenedorTabla = document.getElementById('contenido-tabla-llamadas');
        if (!contenedorTabla) return;

        contenedorTabla.innerHTML = `
            <table class="table table-bordered table-striped table-sm">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Motivo de Llamada</th>
                        <th>Usuario</th>
                        <th>Comentarios</th>
                        <th style="text-align: center; width: 110px;">Acciones</th>
                    </tr>
                </thead>
                <tbody id="cuerpo-tabla-llamadas"></tbody>
            </table>
        `;

        const tbody = document.getElementById('cuerpo-tabla-llamadas');

        registros.forEach((reg) => {
            const fechaSegura = escaparHtml(limpiarTextoLlamada(reg.fecha));
            const motivoSeguro = escaparHtml(limpiarTextoLlamada(reg.motivo));
            const usuarioSeguro = escaparHtml(limpiarTextoLlamada(reg.usuario));
            const comentariosSeguros = escaparHtml(limpiarTextoLlamada(reg.comentarios)).replace(/\n/g, '<br>');

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${fechaSegura}</td>
                <td>${motivoSeguro}</td>
                <td>${usuarioSeguro}</td>
                <td>${comentariosSeguros}</td>
                <td class="columna-acciones" style="text-align: center;"></td>
            `;

            const tdAcciones = tr.querySelector('.columna-acciones');

            if (reg.linkDetalle) {
                const btnVer = document.createElement('button');
                btnVer.type = 'button';
                btnVer.className = 'btn btn-primary btn-sm mr-1';
                btnVer.style.marginRight = '4px';
                btnVer.title = 'Ver detalle completo';
                btnVer.innerHTML = '<i class="fa fa-eye"></i>';
                btnVer.addEventListener('click', (e) => {
                    e.preventDefault();
                    cargarYMostrarModalDetalle(reg.linkDetalle, clientId);
                });
                tdAcciones.appendChild(btnVer);
            }

            if (reg.linkEditar) {
                const btnEditar = document.createElement('button');
                btnEditar.type = 'button';
                btnEditar.className = 'btn btn-secondary btn-sm';
                btnEditar.title = 'Editar registro';
                btnEditar.innerHTML = '<i class="fa fa-edit"></i>';
                btnEditar.addEventListener('click', (e) => {
                    e.preventDefault();
                    cargarYMostrarModalDetalle(reg.linkEditar, clientId);
                });
                tdAcciones.appendChild(btnEditar);
            }

            tbody.appendChild(tr);
        });
    }

    async function cargarYMostrarModalDetalle(urlDetalle, clientId) {
        const baseUrl = window.location.origin;
        const rutaLimpia = urlDetalle.replace(/["']/g, '').trim();
        const urlCompleta = rutaLimpia.startsWith('http') ? rutaLimpia : `${baseUrl}${rutaLimpia}`;

        try {
            const response = await fetchEnPagina(urlCompleta, {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'text/javascript, application/javascript, application/ecmascript, application/x-ecmascript, */*; q=0.01'
                }
            });

            if (!response.ok) {
                alert('Error al obtener la información (Código: ' + response.status + ')');
                return;
            }

            const jsCode = await response.text();
            ejecutarScriptEnPagina(jsCode);

            setTimeout(() => {
                const dialogEl = document.getElementById('dialog');
                if (dialogEl) {
                    dialogEl.style.zIndex = '2147483647';
                    const modalContent = dialogEl.querySelector('.modal');
                    if (modalContent) {
                        modalContent.style.zIndex = '2147483647';
                    }
                }

                const backdrops = document.querySelectorAll('.modal-backdrop');
                if (backdrops.length > 1) {
                    backdrops[backdrops.length - 1].style.zIndex = '2147483646';
                }

                configurarInterceptorFormularioModal(clientId);
            }, 50);
        } catch (err) {
            console.error('[MediLab Suite] Error al procesar modal de detalle:', err);
            alert('Hubo un error al procesar la acción.');
        }
    }

    async function abrirModalAgregarLlamada() {
        const clientId = obtenerClientIdDesdeVista();
        if (!clientId) {
            alert('No se pudo identificar el ID del cliente en esta vista para asociar la llamada.');
            return;
        }

        try {
            const baseUrl = window.location.origin;
            const response = await fetchEnPagina(`${baseUrl}/clients/${clientId}/call_records/new`, {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'text/javascript, application/javascript, application/ecmascript, application/x-ecmascript, */*; q=0.01'
                }
            });

            if (!response.ok) {
                alert(`Error al cargar el formulario de llamadas (Código: ${response.status})`);
                return;
            }

            const jsCode = await response.text();
            ejecutarScriptEnPagina(jsCode);
            configurarInterceptorFormularioModal(clientId);
        } catch (err) {
            console.error('[MediLab Suite] Error al cargar formulario de llamadas:', err);
            alert('Hubo un error al procesar el formulario de llamadas.');
        }
    }

    function configurarInterceptorFormularioModal(clientId) {
        setTimeout(() => {
            const dialogEl = document.getElementById('dialog');
            if (!dialogEl) return;

            const formulario = dialogEl.querySelector('form');
            if (!formulario || formulario.dataset.tmIntercepted === 'true') return;
            formulario.dataset.tmIntercepted = 'true';
            // Evitar que rails-ujs / jquery-ujs dispare un XHR duplicado sobre form[data-remote]
            formulario.removeAttribute('data-remote');

            formulario.addEventListener('submit', async function (e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();

                const baseUrl = window.location.origin;
                const formData = new FormData(formulario);
                const actionAttr = formulario.getAttribute('action') || `/clients/${clientId}/call_records`;
                const urlAccion = actionAttr.startsWith('http') ? actionAttr : `${baseUrl}${actionAttr}`;

                // En Rails (Rack::MethodOverride), formularios multipart con _method=patch/put/delete
                // deben enviarse por POST manteniendo _method dentro del FormData.
                const metodoAttr = (formulario.getAttribute('method') || 'post').toUpperCase();
                const metodoHttp = (metodoAttr === 'GET') ? 'GET' : 'POST';

                const btnSubmit = formulario.querySelector('button[type="submit"], input[type="submit"]');
                if (btnSubmit) btnSubmit.disabled = true;

                try {
                    const csrfToken = obtenerCsrfToken();
                    if (csrfToken && !formData.has('authenticity_token')) {
                        formData.append('authenticity_token', csrfToken);
                    }
                    const headers = {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'text/javascript, application/javascript, application/ecmascript, application/x-ecmascript, */*; q=0.01'
                    };
                    if (csrfToken) {
                        headers['X-CSRF-Token'] = csrfToken;
                    }

                    const response = await fetchEnPagina(urlAccion, {
                        method: metodoHttp,
                        credentials: 'same-origin',
                        headers,
                        body: formData
                    });

                    if ((response.status >= 200 && response.status < 300) || response.status === 422 || response.status === 500) {
                        const $ = pageWindow.jQuery;
                        if ($ && $('#dialog .modal').modal) {
                            $('#dialog .modal').modal('hide');
                        } else {
                            const modalEl = document.querySelector('#dialog .modal');
                            if (modalEl) {
                                modalEl.style.display = 'none';
                                modalEl.classList.remove('show', 'in');
                                document.body.classList.remove('modal-open');
                            }
                        }

                        document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
                        localStorage.removeItem(`call_records_client_${clientId}`);
                        dialogEl.innerHTML = '';

                        window.location.reload();
                    } else {
                        alert('Hubo un error al guardar los cambios (Código: ' + response.status + ')');
                        if (btnSubmit) btnSubmit.disabled = false;
                    }
                } catch (err) {
                    console.error('[MediLab Suite] Error de red al guardar llamada:', err);
                    alert('Error de red al intentar guardar los cambios.');
                    if (btnSubmit) btnSubmit.disabled = false;
                }
            }, { capture: true });
        }, 100);
    }

    function inicializarModuloLlamadas() {
        crearEstructuraBaseLlamadas();

        window.addEventListener('tm-ver-llamadas', () => {
            crearEstructuraBaseLlamadas();
            mostrarModalLlamadasUI();
            cargarDatosLlamadasOrden();
        });

        window.addEventListener('tm-agregar-llamada', () => {
            crearEstructuraBaseLlamadas();
            abrirModalAgregarLlamada();
        });
    }

    // =========================================================================
    // MÓDULO 4: MODO OSCURO CON MOTOR DARK READER
    // =========================================================================
    const DARK_READER_CDN = 'https://cdn.jsdelivr.net/npm/darkreader@4/darkreader.min.js';
    const DARK_READER_THEME = {
        brightness: 100,
        contrast: 95,
        sepia: 0
    };
    const DARK_READER_FIXES = {
        ignoreInlineStyle: ['#btn-toggle-oscuro-personalizado'],
        ignoreCSSUrl: ['font-awesome', 'cdnjs.cloudflare.com'],
        css: `
            #btn-toggle-oscuro-personalizado {
                background-color: #100f2c !important;
                border-color: #ffffff !important;
            }
            #btn-toggle-oscuro-personalizado .icono-sol {
                color: #f39c12 !important;
            }
            #btn-toggle-oscuro-personalizado .icono-luna {
                color: #f1c40f !important;
            }
        `
    };

    let promesaDarkReader = null;
    let darkReaderConfigurado = false;

    function obtenerInstanciaDarkReader() {
        if (typeof DarkReader !== 'undefined' && DarkReader && typeof DarkReader.enable === 'function') {
            return DarkReader;
        }
        if (window.DarkReader && typeof window.DarkReader.enable === 'function') {
            return window.DarkReader;
        }
        return null;
    }

    function cargarDarkReader() {
        const existente = obtenerInstanciaDarkReader();
        if (existente) return Promise.resolve(existente);
        if (promesaDarkReader) return promesaDarkReader;

        promesaDarkReader = new Promise((resolve, reject) => {
            const scriptExistente = document.getElementById('medilab-darkreader-engine');
            if (scriptExistente) {
                scriptExistente.addEventListener('load', () => {
                    const dr = obtenerInstanciaDarkReader();
                    if (dr) resolve(dr);
                    else reject(new Error('DarkReader no se inicializó correctamente.'));
                }, { once: true });
                scriptExistente.addEventListener('error', () => reject(new Error('No se pudo cargar DarkReader desde CDN.')), { once: true });
                return;
            }

            const script = document.createElement('script');
            script.id = 'medilab-darkreader-engine';
            script.src = DARK_READER_CDN;
            script.async = true;
            script.onload = () => {
                const dr = obtenerInstanciaDarkReader();
                if (dr) resolve(dr);
                else reject(new Error('DarkReader no expuso su API global.'));
            };
            script.onerror = () => {
                promesaDarkReader = null;
                reject(new Error('Error de red al cargar DarkReader desde CDN.'));
            };
            document.head.appendChild(script);
        });

        return promesaDarkReader;
    }

    async function aplicarModoOscuro(activar) {
        try {
            const dr = await cargarDarkReader();
            if (!darkReaderConfigurado && typeof dr.setFetchMethod === 'function' && window.location.protocol !== 'file:') {
                dr.setFetchMethod(window.fetch);
                darkReaderConfigurado = true;
            }

            if (activar) {
                dr.enable(DARK_READER_THEME, DARK_READER_FIXES);
                document.documentElement.classList.add('modo-oscuro-activo');
            } else {
                dr.disable();
                document.documentElement.classList.remove('modo-oscuro-activo');
            }

            Storage.set('modo_oscuro_activo', Boolean(activar));
        } catch (err) {
            console.error('[MediLab Suite] Error al aplicar Modo Oscuro (Dark Reader):', err);
            alert('⚠️ No se pudo inicializar el motor Dark Reader. Verifica tu conexión a internet.');
        }
    }

    function inicializarModuloModoOscuro() {
        window.addEventListener('tm-modo-oscuro', () => {
            const estaActivo = document.documentElement.classList.contains('modo-oscuro-activo');
            aplicarModoOscuro(!estaActivo);
        });

        if (Boolean(Storage.get('modo_oscuro_activo', false))) {
            aplicarModoOscuro(true);
        }
    }

    // =========================================================================
    // MÓDULO 5: PANEL CENTRAL DE BOTONES
    // =========================================================================
    const botonesConfig = [
        {
            id: 'btn-borrar-masivo-grid',
            nombre: 'Borrar seleccionados',
            htmlContent: '<i class="fa fa-trash"></i> <span>Borrar seleccionados</span>',
            evento: 'tm-borrar-masivo',
            debeMostrar: () => {
                const filas = document.querySelectorAll('tr.order-item-row');
                if (filas.length === 0) return false;
                return Array.from(filas).some((tr) => {
                    const botonFila = tr.querySelector('a.btn-danger.btn-sm[data-method="delete"]');
                    return !tr.classList.contains('bg-danger') && botonFila;
                });
            }
        },
        {
            id: 'btn-comparar-grid',
            nombre: 'Comparar orden',
            htmlContent: '<i class="fas fa-clipboard-list"></i> <span>Comparar orden</span>',
            evento: 'tm-comparar',
            debeMostrar: () => document.querySelectorAll('tr.order-item-row').length > 0
        },
        {
            id: 'btn-ver-llamadas-grid',
            nombre: 'Ver Llamadas',
            htmlContent: '<i class="fa fa-phone"></i> <span>Ver Llamadas</span>',
            evento: 'tm-ver-llamadas',
            debeMostrar: () => puedeMostrarLlamadas()
        },
        {
            id: 'btn-agregar-llamada-grid',
            nombre: 'Agregar Llamada',
            htmlContent: '<i class="fa fa-plus"></i> <span>Agregar Llamada</span>',
            evento: 'tm-agregar-llamada',
            debeMostrar: () => puedeMostrarLlamadas()
        },
        {
            id: 'btn-toggle-oscuro-personalizado',
            nombre: 'Modo Oscuro / Claro',
            htmlContent: '<i class="fas fa-sun icono-sol"></i><i class="fas fa-moon icono-luna"></i>',
            evento: 'tm-modo-oscuro',
            debeMostrar: () => true
        }
    ];

    function actualizarVisibilidadBotones() {
        botonesConfig.forEach((item) => {
            const btn = document.getElementById(item.id);
            if (!btn) return;
            const activadoPorUsuario = Storage.get(`visibilidad_${item.id}`, true);
            const cumpleCondicion = item.debeMostrar();
            if (cumpleCondicion && activadoPorUsuario) {
                btn.style.setProperty('display', 'inline-flex', 'important');
            } else {
                btn.style.setProperty('display', 'none', 'important');
            }
        });
    }

    function inicializarPanelCentral() {
        if (document.getElementById('tm-panel-grid-contenedor')) return;

        const estiloCSS = document.createElement('style');
        estiloCSS.id = 'css-tm-panel-grid';
        estiloCSS.textContent = `
            #btn-borrar-masivo-grid { background-color: #dc3545 !important; color: #ffffff !important; }
            #btn-comparar-grid { background-color: #007bff !important; color: #ffffff !important; }
            #btn-ver-llamadas-grid { background-color: #17a2b8 !important; color: #ffffff !important; }
            #btn-agregar-llamada-grid { background-color: #28a745 !important; color: #ffffff !important; }
            #btn-toggle-oscuro-personalizado {
                width: 44px !important;
                height: 44px !important;
                min-width: 44px !important;
                padding: 0 !important;
                border-radius: 50% !important;
                background-color: #100f2c !important;
                color: #ffffff !important;
                border: 2px solid #ffffff !important;
                font-size: 20px !important;
                overflow: hidden !important;
                position: relative !important;
            }
            #btn-toggle-oscuro-personalizado i {
                position: absolute !important;
                top: 50% !important;
                left: 50% !important;
                transition: transform 0.35s ease, opacity 0.35s ease !important;
            }
            #btn-toggle-oscuro-personalizado .icono-sol {
                opacity: 0 !important;
                transform: translate(-50%, -50%) scale(0) rotate(-90deg) !important;
                color: #f39c12 !important;
            }
            #btn-toggle-oscuro-personalizado .icono-luna {
                opacity: 1 !important;
                transform: translate(-50%, -50%) scale(1) rotate(0deg) !important;
                color: #f1c40f !important;
            }
            html.modo-oscuro-activo #btn-toggle-oscuro-personalizado .icono-sol {
                opacity: 1 !important;
                transform: translate(-50%, -50%) scale(1) rotate(0deg) !important;
            }
            html.modo-oscuro-activo #btn-toggle-oscuro-personalizado .icono-luna {
                opacity: 0 !important;
                transform: translate(-50%, -50%) scale(0) rotate(90deg) !important;
            }

            #tm-panel-grid-contenedor button {
                align-items: center;
                justify-content: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);
                transition: transform 0.15s ease, filter 0.15s ease;
            }
            #tm-panel-grid-contenedor button:hover {
                transform: translateY(-1px);
                filter: brightness(1.06);
            }

            #tm-menu-config {
                display: none;
                position: absolute;
                bottom: 62px;
                right: 0;
                background: #ffffff;
                color: #1e293b;
                border: 1px solid #cbd5e1;
                padding: 12px;
                border-radius: 10px;
                box-shadow: 0 10px 24px rgba(15, 23, 42, 0.22);
                width: 235px;
                font-family: sans-serif;
                font-size: 12.5px;
                z-index: 2147483647;
                text-align: left;
            }
            #tm-menu-config label {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 7px;
                cursor: pointer;
            }

            #tm-panel-grid-contenedor.modo-compacto button:not(#btn-tm-configuracion) {
                box-sizing: border-box !important;
                width: 44px !important;
                height: 44px !important;
                min-width: 44px !important;
                padding: 0 !important;
            }
            #tm-panel-grid-contenedor.modo-compacto button:not(#btn-tm-configuracion) span {
                display: none !important;
            }
        `;
        document.head.appendChild(estiloCSS);

        const panel = document.createElement('div');
        panel.id = 'tm-panel-grid-contenedor';

        if (Storage.get('modo_compacto_activo', false)) {
            panel.classList.add('modo-compacto');
        }

        Object.assign(panel.style, {
            position: 'fixed',
            bottom: '10px',
            right: '20px',
            zIndex: '2147483644',
            padding: '10px',
            borderRadius: '15px',
            display: 'grid',
            gridAutoFlow: 'column',
            gridAutoColumns: 'max-content',
            gap: '8px',
            alignItems: 'center'
        });

        botonesConfig.forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = item.id;
            btn.innerHTML = item.htmlContent;
            btn.title = item.nombre;

            Object.assign(btn.style, {
                padding: '10px 12px',
                cursor: 'pointer',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                fontSize: '13px',
                display: 'none'
            });

            btn.addEventListener('click', () => {
                window.dispatchEvent(new CustomEvent(item.evento));
            });

            panel.appendChild(btn);
        });

        const btnConfig = document.createElement('button');
        btnConfig.type = 'button';
        btnConfig.id = 'btn-tm-configuracion';
        btnConfig.innerHTML = '<i class="fas fa-cog"></i>';
        btnConfig.title = 'Configuración del panel';
        Object.assign(btnConfig.style, {
            boxSizing: 'border-box',
            width: '44px',
            height: '44px',
            minWidth: '44px',
            padding: '0',
            cursor: 'pointer',
            border: 'none',
            borderRadius: '50%',
            backgroundColor: '#6c757d',
            color: '#ffffff',
            fontWeight: 'bold',
            fontSize: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
        });

        const menuConfig = document.createElement('div');
        menuConfig.id = 'tm-menu-config';
        menuConfig.innerHTML = '<b style="display:block; margin-bottom:8px; border-bottom:1px solid #e2e8f0; padding-bottom:5px;">Configuración del Panel</b>';

        const tituloVisibilidad = document.createElement('div');
        tituloVisibilidad.style.cssText = 'font-weight:bold; margin-bottom:5px; font-size:11px; opacity:0.75;';
        tituloVisibilidad.textContent = 'MOSTRAR / OCULTAR BOTONES';
        menuConfig.appendChild(tituloVisibilidad);

        botonesConfig.forEach((item) => {
            const estadoActual = Storage.get(`visibilidad_${item.id}`, true);
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = estadoActual;

            checkbox.addEventListener('change', (e) => {
                Storage.set(`visibilidad_${item.id}`, e.target.checked);
                actualizarVisibilidadBotones();
            });

            label.appendChild(checkbox);
            label.appendChild(document.createTextNode(item.nombre));
            menuConfig.appendChild(label);
        });

        const separador = document.createElement('hr');
        separador.style.cssText = 'border:0; border-top:1px solid #e2e8f0; margin:8px 0;';
        menuConfig.appendChild(separador);

        const labelCompacto = document.createElement('label');
        const checkboxCompacto = document.createElement('input');
        checkboxCompacto.type = 'checkbox';
        checkboxCompacto.checked = Boolean(Storage.get('modo_compacto_activo', false));

        checkboxCompacto.addEventListener('change', (e) => {
            Storage.set('modo_compacto_activo', e.target.checked);
            panel.classList.toggle('modo-compacto', e.target.checked);
        });

        labelCompacto.appendChild(checkboxCompacto);
        labelCompacto.appendChild(document.createTextNode('Modo compacto (solo íconos)'));
        menuConfig.appendChild(labelCompacto);

        btnConfig.addEventListener('click', (e) => {
            e.stopPropagation();
            menuConfig.style.display = menuConfig.style.display === 'block' ? 'none' : 'block';
        });

        document.addEventListener('click', () => {
            menuConfig.style.display = 'none';
        });

        menuConfig.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        panel.appendChild(btnConfig);
        panel.appendChild(menuConfig);
        document.body.appendChild(panel);
        actualizarVisibilidadBotones();

        const observer = new MutationObserver(() => {
            actualizarVisibilidadBotones();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    // =========================================================================
    // ARRANQUE DE LA SUITE
    // =========================================================================
    onReady(() => {
        inicializarPanelCentral();
        inicializarModuloBorrado();
        inicializarModuloComparador();
        inicializarModuloLlamadas();
        inicializarModuloModoOscuro();
        window.dispatchEvent(new CustomEvent('medilab-suite-ready'));
        if (pageWindow !== window) {
            pageWindow.dispatchEvent(new CustomEvent('medilab-suite-ready'));
        }
    });
})();
