## Diagrama de Flujo - Arquitectura Corregida

### ANTES (Conflicto):

```
cliente.html
├── Tabla HTML estática
├── Funciones: agregarLlamada(), editarLlamada()
└── Modales nativos (HTML/CSS)

                    ❌ CONFLICTO
                       
medilab-suite.user.js
├── crearModalesLlamadas() → Crea nuevos modales
├── window.addEventListener('tm-ver-llamadas')
├── leerLlamadasSandbox() → localStorage
└── Intenta reemplazar tabla HTML
```

**Resultado:** 
- Dos UIs compitiendo
- Datos no sincronizados
- Funciones sin conexión
- Eventos nunca se disparan

---

### DESPUÉS (Integrado):

```
┌─ CLIENTE.HTML ──────────────────────────────────────┐
│                                                      │
│  <meta data-client-id="174546">                      │
│  <body data-client-id="174546">                      │
│                                                      │
│  ┌─ Tab Llamadas ─────────────────────────────────┐ │
│  │                                                 │ │
│  │  [+ Agregar Llamada] ← ID: btn-agregar-llamada │ │
│  │                                                 │ │
│  │  <tbody id="llamadas-tbody">                    │ │
│  │    <tr class="llamada-row" data-id="1">        │ │
│  │      <td class="llamada-fecha">...             │ │
│  │      <td class="llamada-comentarios">...       │ │
│  │      <td>                                      │ │
│  │        [Ver] [Editar] [Eliminar]               │ │
│  │  <tr class="llamada-row" data-id="2">        │ │
│  │    ...                                         │ │
│  │  </tbody>                                       │ │
│  └─────────────────────────────────────────────────┘ │
│                                                      │
│  <div id="modalAgregarLlamada">                      │
│    <input id="agregarLlamadaMotivo">                │
│    <textarea id="agregarLlamadaComentarios">        │
│    <button onclick="guardarLlamada()">              │
│  </div>                                             │
│                                                      │
│  <div id="modalEditarLlamada">                       │
│    <input type="hidden" id="editarLlamadaId">       │
│    <input id="editarLlamadaMotivo">                │
│    <textarea id="editarLlamadaComentarios">         │
│    <button onclick="guardarEdicionLlamada()">       │
│  </div>                                             │
└──────────────────────────────────────────────────────┘
            ⬇️ Inyecta por Tampermonkey/Demo-loader
┌─ MEDILAB-SUITE.USER.JS ──────────────────────────────┐
│                                                      │
│  onReady(() => {                                    │
│    inicializarModuloLlamadas()  ← Detecta contexto │
│  })                                                 │
│                                                      │
│  function inicializarModuloLlamadas() {             │
│    if (esClientePage()) {                           │
│      ✅ Modo: CLIENT-PAGE                           │
│      cargarLlamadasEnClientePage()                  │
│      interceptarAccionesClientePage()               │
│    } else {                                         │
│      ✅ Modo: INDEX-PAGE                            │
│      crearModalesLlamadas()                         │
│      addEventListener('tm-ver-llamadas', ...)      │
│    }                                                │
│  }                                                  │
│                                                      │
│  // CLIENTE-PAGE MODE:                              │
│  window.agregarLlamada = function() {               │
│    const fecha = formatearFechaActualLlamada()     │
│    document.getElementById('agregarLlamadaFecha')   │
│      .value = fecha                                 │
│    abrirModal('modalAgregarLlamada')                │
│  }                                                  │
│                                                      │
│  window.guardarLlamada = function() {               │
│    const llamadas = leerLlamadasSandbox()           │
│    // Agregar nuevo registro                        │
│    guardarLlamadasSandbox([...])                    │
│    sincronizarTablaLlamadas([...])  ← Actualiza UI │
│  }                                                  │
│                                                      │
│  window.editarLlamada = function(id) {              │
│    const llamada = buscar(id)                       │
│    document.getElementById('editarLlamadaId')       │
│      .value = id                                    │
│    document.getElementById('editarLlamadaMotivo')   │
│      .value = llamada.motivo                        │
│    abrirModal('modalEditarLlamada')                 │
│  }                                                  │
│                                                      │
│  window.guardarEdicionLlamada = function() {        │
│    const id = document.getElementById('...')        │
│    let llamadas = leerLlamadasSandbox()             │
│    // Actualizar registro                           │
│    guardarLlamadasSandbox([...])                    │
│    sincronizarTablaLlamadas([...])                  │
│  }                                                  │
│                                                      │
│  function sincronizarTablaLlamadas(llamadas) {      │
│    const tbody = document.getElementById(           │
│      'llamadas-tbody'                               │
│    )                                                │
│    tbody.innerHTML = ''                             │
│    llamadas.forEach(llamada => {                    │
│      const fila = document.createElement('tr')      │
│      fila.setAttribute('data-llamada-id', id)       │
│      fila.innerHTML = `                             │
│        <td>${llamada.fecha}</td>                    │
│        <td>${llamada.motivo}</td>                   │
│        <td>${llamada.usuario}</td>                  │
│        <td>${llamada.comentarios}</td>              │
│        <td>                                         │
│          <a onclick="verLlamada(${id})">Ver</a>    │
│          <a onclick="editarLlamada(${id})">Editar</a>
│          <a onclick="eliminarLlamada(${id})">...   │
│      `                                              │
│      tbody.appendChild(fila)                        │
│    })                                               │
│  }                                                  │
└──────────────────────────────────────────────────────┘
            ⬇️ Lee/Escribe
┌─ LOCALSTORAGE ───────────────────────────────────────┐
│                                                      │
│  KEY: "medilab_cliente_llamadas_174546"             │
│  VALUE: [                                           │
│    {                                                │
│      id: 3,                                         │
│      fecha: "2026-12-18 02:45 PM",                  │
│      motivo: "Seguimiento venta",                   │
│      usuario: "USER",                               │
│      comentarios: "Cliente confirmó disponibilidad" │
│    },                                               │
│    {                                                │
│      id: 2,                                         │
│      fecha: "2026-10-19 05:45 PM",                  │
│      ...                                            │
│    },                                               │
│    {                                                │
│      id: 1,                                         │
│      ...                                            │
│    }                                                │
│  ]                                                  │
└──────────────────────────────────────────────────────┘
```

---

## Flujo de Eventos - Agregar Llamada

```
Usuario hace click en [+ Agregar Llamada]
                    ⬇️
            btn-agregar-llamada
                    ⬇️
            onclick="agregarLlamada()"
                    ⬇️
    window.agregarLlamada (interceptado por suite)
                    ⬇️
    1. formatearFechaActualLlamada() → "2026-12-18 02:45 PM"
    2. Llenar input: agregarLlamadaFecha.value = fecha
    3. abrirModal('modalAgregarLlamada')
                    ⬇️
            Modal abierto (HTML nativo)
                    ⬇️
    Usuario completa:
    - Motivo: "Seguimiento venta" → agregarLlamadaMotivo
    - Comentarios: "..." → agregarLlamadaComentarios
                    ⬇️
    Usuario click en [Guardar]
                    ⬇️
            onclick="guardarLlamada()"
                    ⬇️
    window.guardarLlamada (interceptado por suite)
                    ⬇️
    1. Leer valores de inputs
    2. Validar no vacíos
    3. Generar nuevoId = max(ids) + 1
    4. Crear objeto: {id, fecha, motivo, usuario, comentarios}
    5. leerLlamadasSandbox() → array actual
    6. .unshift(nuevoRegistro) → agregar al inicio
    7. guardarLlamadasSandbox([...]) → guardar en localStorage
                    ⬇️
            localStorage actualizado
                    ⬇️
    8. sincronizarTablaLlamadas([...])
                    ⬇️
    Limpiar tbody.innerHTML = ''
    Iterar sobre cada llamada
    Crear <tr>, <td>, botones
    tbody.appendChild(fila)
                    ⬇️
            Tabla actualizada en vivo (SIN recargar)
                    ⬇️
    9. cerrarModal('modalAgregarLlamada')
   10. Limpiar formulario
                    ⬇️
            Modal cierra, usuario ve tabla actualizada
```

---

## Flujo de Eventos - Editar Llamada

```
Usuario click en [Editar] en fila id=2
                    ⬇️
            onclick="editarLlamada(2)"
                    ⬇️
    window.editarLlamada(2) (interceptado por suite)
                    ⬇️
    1. leerLlamadasSandbox() → array
    2. Buscar: llamada = array.find(l => l.id === 2)
    3. Validar encontrada (si no, mostrar alert)
    4. Llenar inputs:
       - editarLlamadaFecha.value = "2026-10-19 05:45 PM"
       - editarLlamadaMotivo.value = "Confirmación de cita"
       - editarLlamadaComentarios.value = "Paciente confirmó..."
       - editarLlamadaId.value = "2" (IMPORTANTE: ID oculto)
    5. abrirModal('modalEditarLlamada')
                    ⬇️
            Modal abierto con datos precargados
                    ⬇️
    Usuario modifica campos y click en [Guardar Cambios]
                    ⬇️
            onclick="guardarEdicionLlamada()"
                    ⬇️
    window.guardarEdicionLlamada (interceptado por suite)
                    ⬇️
    1. id = document.getElementById('editarLlamadaId').value → "2"
    2. motivo = document.getElementById('editarLlamadaMotivo').value
    3. comentarios = textarea
    4. Validar no vacíos
    5. leerLlamadasSandbox() → array
    6. Buscar index: array.findIndex(l => l.id === 2)
    7. Actualizar: array[index].motivo = nuevo
                    array[index].comentarios = nuevo
    8. guardarLlamadasSandbox(array) → localStorage
                    ⬇️
            localStorage actualizado
                    ⬇️
    9. sincronizarTablaLlamadas(array)
                    ⬇️
            Fila id=2 se actualiza con nuevos valores
                    ⬇️
   10. cerrarModal('modalEditarLlamada')
                    ⬇️
            Usuario ve cambios reflejados en tabla
```

---

## Flujo de Eventos - Eliminar Llamada

```
Usuario click en [Eliminar] en fila id=2
                    ⬇️
            onclick="eliminarLlamada(2)"
                    ⬇️
    window.eliminarLlamada(2) (interceptado por suite)
                    ⬇️
    1. confirm('¿Está seguro que desea eliminar?')
       - Si NO → salir
       - Si SÍ → continuar
                    ⬇️
    2. leerLlamadasSandbox() → array
    3. Filtrar: array = array.filter(l => l.id !== 2)
    4. guardarLlamadasSandbox(array)
                    ⬇️
            localStorage actualizado (sin fila 2)
                    ⬇️
    5. sincronizarTablaLlamadas(array)
                    ⬇️
            Fila id=2 desaparece de tabla (SIN recargar)
                    ⬇️
            Operación completada
```

---

## Modos de Operación

### CLIENTE-PAGE MODE (esClientePage() === true)

Detecta por:
- `document.body.classList.contains('client-page')`
- Existencia de `document.getElementById('tab-llamadas')`
- URL contiene `/cliente.html`

Comportamiento:
- ✅ Detecta tabla HTML existente
- ✅ Intercepta funciones globales
- ✅ Sincroniza con localStorage
- ✅ Usa modales HTML nativos
- ✅ Actualiza tabla en vivo
- ✅ Lee/escribe en `medilab_cliente_llamadas_174546`

### INDEX-PAGE MODE (esClientePage() === false)

Detecta por:
- Estar en `/index.html`
- NO tener clase `client-page`

Comportamiento:
- ✅ Crea modales propios de la suite
- ✅ Escucha eventos `tm-ver-llamadas`, `tm-agregar-llamada`
- ✅ Renderiza con `crearModalesLlamadas()`
- ✅ Independiente del HTML
- ✅ Lee/escribe en localStorage
- ✅ Usa estilos `.suite-modal-*`

---

## Abstracción Storage

```javascript
// Compatible con múltiples entornos
const Storage = {
    get(key, fallback = null) {
        // Intenta Tampermonkey primero
        if (typeof GM_getValue === 'function') {
            return GM_getValue(key, fallback);
        }
        // Fallback a localStorage (modo demo web)
        try {
            const raw = localStorage.getItem(STORAGE_PREFIX + key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (_) {
            return fallback;
        }
    },
    set(key, value) {
        // Intenta Tampermonkey primero
        if (typeof GM_setValue === 'function') {
            GM_setValue(key, value);
            return;
        }
        // Fallback a localStorage
        try {
            localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
        } catch (_) {}
    }
};

// Uso:
const llamadas = Storage.get('cliente_llamadas_174546', [])
Storage.set('cliente_llamadas_174546', [...])
```

Esto permite que el mismo código funcione en:
- ✅ Tampermonkey (producción)
- ✅ Demo-loader.js (GitHub Pages)
- ✅ Navegador normal (localStorage)
