# Comparativa: Antes vs Después

## Cliente.html - Cambios Específicos

### ANTES (Original)
```html
<!DOCTYPE html>
<html lang="es" class="h-100">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <meta name="csrf-token" content="mock-token-medilab-12345">
    <title>MediLab ERP - Detalles del Cliente</title>
    <link rel="icon" type="image/x-icon" href="../images/2.ico">
    <link rel="stylesheet" href="../stylesheet.css">
    <link rel="stylesheet" href="../styles.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    <script src="llamadas-manager.js"></script>
    
</head>
<body class="d-flex flex-column h-100 client-page">
```

### DESPUÉS (Corregido)
```html
<!DOCTYPE html>
<html lang="es" class="h-100">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <meta name="csrf-token" content="mock-token-medilab-12345">
    <title>MediLab ERP - Detalles del Cliente</title>
    <link rel="icon" type="image/x-icon" href="../images/2.ico">
    <link rel="stylesheet" href="../stylesheet.css">
    <link rel="stylesheet" href="../styles.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    <script src="llamadas-manager.js"></script>
    <!-- Data attributes para userscript: identificar cliente y almacenamiento -->
    <meta name="data-client-id" content="174546">
    <meta name="data-storage-key" content="medilab_cliente_llamadas_174546">
</head>
<body class="d-flex flex-column h-100 client-page" data-client-id="174546">
```

**Cambios:**
- ✅ Agregué `<meta name="data-client-id">` 
- ✅ Agregué `<meta name="data-storage-key">`
- ✅ Agregué `data-client-id="174546"` a `<body>`

---

### ANTES: Tab de Llamadas
```html
<!-- Tab: Registros de Llamadas -->
<div id="tab-llamadas" class="tab-content active">
    <div class="tab-toolbar">
        <span class="table-title">Historial de Llamadas</span>
        <button type="button" class="btn btn-primary btn-sm" onclick="agregarLlamada()">
            <i class="fas fa-plus"></i> Agregar Llamada
        </button>
    </div>
    <div class="table-wrapper">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Fecha</th>
                    <th>Motivo</th>
                    <th>Usuario</th>
                    <th>Comentarios</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                <tr data-llamada-id="1">
                    <td>2026-10-19 02:30 PM</td>
                    <td><span class="badge badge-info">Seguimiento venta</span></td>
                    <td><span class="user-cell-badge">USER</span></td>
                    <td>Se confirmó el presupuesto de la orden #1788543...</td>
                    <td>
                        <div class="action-buttons">
                            <a href="#" class="btn btn-primary btn-sm" onclick="verLlamada(1); return false;">
                                <i class="fas fa-eye"></i> Ver
                            </a>
                            <!-- ... más botones ... -->
```

### DESPUÉS: Tab de Llamadas
```html
<!-- Tab: Registros de Llamadas -->
<div id="tab-llamadas" class="tab-content active" data-module="llamadas-grid">
    <div class="tab-toolbar">
        <span class="table-title">Historial de Llamadas</span>
        <button type="button" class="btn btn-primary btn-sm" id="btn-agregar-llamada" onclick="agregarLlamada()">
            <i class="fas fa-plus"></i> Agregar Llamada
        </button>
    </div>
    <div class="table-wrapper" id="contenido-tabla-llamadas">
        <table class="data-table" id="tabla-llamadas">
            <thead>
                <tr>
                    <th>Fecha</th>
                    <th>Motivo</th>
                    <th>Usuario</th>
                    <th>Comentarios</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody id="llamadas-tbody">
                <tr class="llamada-row" data-llamada-id="1">
                    <td class="llamada-fecha">2026-10-19 02:30 PM</td>
                    <td><span class="badge badge-info">Seguimiento venta</span></td>
                    <td><span class="user-cell-badge">USER</span></td>
                    <td class="llamada-comentarios">Se confirmó el presupuesto de la orden #1788543...</td>
                    <td>
                        <div class="action-buttons">
                            <a href="#" class="btn btn-primary btn-sm" onclick="verLlamada(1); return false;">
                                <i class="fas fa-eye"></i> Ver
                            </a>
                            <!-- ... más botones ... -->
```

**Cambios:**
- ✅ `<div id="tab-llamadas" class="tab-content active">` → `data-module="llamadas-grid"`
- ✅ `<button onclick="agregarLlamada()">` → `id="btn-agregar-llamada" onclick="agregarLlamada()"`
- ✅ `<div class="table-wrapper">` → `id="contenido-tabla-llamadas"`
- ✅ `<table class="data-table">` → `id="tabla-llamadas"`
- ✅ `<tbody>` → `id="llamadas-tbody"`
- ✅ `<tr data-llamada-id="1">` → `class="llamada-row" data-llamada-id="1"`
- ✅ `<td>Fecha</td>` → `class="llamada-fecha">`
- ✅ `<td>Comentarios</td>` → `class="llamada-comentarios">`

---

### ANTES: Modal Editar
```html
<!-- Modal: Editar Llamada -->
<div id="modalEditarLlamada" class="modal-overlay">
    <div class="modal-dialog">
        <div class="modal-header">
            <h5><i class="fas fa-edit"></i> Editar Llamada</h5>
            <button type="button" class="modal-close" onclick="cerrarModal('modalEditarLlamada')">×</button>
        </div>
        <div class="modal-body">
            <form id="formEditarLlamada" onsubmit="event.preventDefault(); guardarEdicionLlamada();">
                <div class="form-group">
                    <label class="form-label">Fecha de Llamada</label>
                    <input type="text" class="form-control" id="editarLlamadaFecha" disabled>
                </div>
```

### DESPUÉS: Modal Editar
```html
<!-- Modal: Editar Llamada -->
<div id="modalEditarLlamada" class="modal-overlay">
    <div class="modal-dialog">
        <div class="modal-header">
            <h5><i class="fas fa-edit"></i> Editar Llamada</h5>
            <button type="button" class="modal-close" onclick="cerrarModal('modalEditarLlamada')">×</button>
        </div>
        <div class="modal-body">
            <form id="formEditarLlamada" onsubmit="event.preventDefault(); guardarEdicionLlamada();">
                <input type="hidden" id="editarLlamadaId">
                <div class="form-group">
                    <label class="form-label">Fecha de Llamada</label>
                    <input type="text" class="form-control" id="editarLlamadaFecha" disabled>
                </div>
```

**Cambios:**
- ✅ Agregué `<input type="hidden" id="editarLlamadaId">` justo después del `<form>`

---

## Medilab-suite.user.js - Cambios en Módulo de Llamadas

### ANTES: Lógica Simple (No Adaptable)

```javascript
function leerLlamadasSandbox() {
    try {
        const raw = localStorage.getItem(CALLS_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (_) {}
    return LLAMADAS_INICIALES_DEMO.map((item) => ({ ...item }));
}

function guardarLlamadasSandbox(lista) {
    localStorage.setItem(CALLS_STORAGE_KEY, JSON.stringify(lista));
    // Si estamos en pages/cliente.html, sincronizar en vivo con llamadas-manager.js
    if (window.llamadasManager && typeof window.actualizarTablaLlamadas === 'function') {
        window.llamadasManager.llamadas = lista;
        window.actualizarTablaLlamadas();
    }
}

function inicializarModuloLlamadas() {
    crearModalesLlamadas();

    window.addEventListener('tm-ver-llamadas', () => {
        crearModalesLlamadas();
        renderizarTablaLlamadasSuite();
        abrirModalSuite('suiteModalLlamadas');
    });

    window.addEventListener('tm-agregar-llamada', () => {
        abrirModalFormLlamada(null);
    });
}
```

**Problemas:**
- ❌ Siempre crea modales (incluso en cliente.html)
- ❌ Busca `window.llamadasManager` que no existe
- ❌ No sincroniza tabla HTML
- ❌ Solo escucha eventos que nunca se disparan

---

### DESPUÉS: Lógica Adaptable (Dual Mode)

```javascript
// 1. DETECCIÓN DE CONTEXTO
function detectarClienteId() {
    const clientMeta = document.querySelector('meta[name="data-client-id"]');
    if (clientMeta) return clientMeta.getAttribute('content');
    
    const bodyAttr = document.body.getAttribute('data-client-id');
    if (bodyAttr) return bodyAttr;
    
    return '174546';
}

function esClientePage() {
    return document.body.classList.contains('client-page') || 
           Boolean(document.getElementById('tab-llamadas')) ||
           /cliente\.html/i.test(window.location.pathname);
}

// 2. SINCRONIZACIÓN CON TABLA HTML
function sincronizarTablaLlamadas(llamadas) {
    const tbody = document.getElementById('llamadas-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    llamadas.forEach(llamada => {
        const fila = document.createElement('tr');
        fila.className = 'llamada-row';
        fila.setAttribute('data-llamada-id', llamada.id);
        fila.innerHTML = `
            <td class="llamada-fecha">${escaparHtml(llamada.fecha)}</td>
            <td><span class="badge badge-info">${escaparHtml(llamada.motivo)}</span></td>
            <td><span class="user-cell-badge">${escaparHtml(llamada.usuario)}</span></td>
            <td class="llamada-comentarios">${escaparHtml(llamada.comentarios)}</td>
            <td>
                <div class="action-buttons">
                    <a href="#" class="btn btn-primary btn-sm" onclick="verLlamada(${llamada.id}); return false;">
                        <i class="fas fa-eye"></i> Ver
                    </a>
                    <a href="#" class="btn btn-secondary btn-sm" onclick="editarLlamada(${llamada.id}); return false;">
                        <i class="fas fa-edit"></i> Editar
                    </a>
                    <a href="#" class="btn btn-danger btn-sm" onclick="eliminarLlamada(${llamada.id}); return false;">
                        <i class="fas fa-trash"></i> Eliminar
                    </a>
                </div>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

// 3. INICIALIZACIÓN DUAL
function inicializarModuloLlamadas() {
    const isClientePage = esClientePage();
    
    if (isClientePage) {
        // 🔵 CLIENTE-PAGE
        cargarLlamadasEnClientePage();
        interceptarAccionesClientePage();
    } else {
        // 🟣 INDEX-PAGE
        crearModalesLlamadas();
        window.addEventListener('tm-ver-llamadas', () => {
            crearModalesLlamadas();
            renderizarTablaLlamadasSuite();
            abrirModalSuite('suiteModalLlamadas');
        });
        window.addEventListener('tm-agregar-llamada', () => {
            abrirModalFormLlamada(null);
        });
    }
}

// 4. CARGA INICIAL EN CLIENTE-PAGE
function cargarLlamadasEnClientePage() {
    const llamadas = leerLlamadasSandbox();
    sincronizarTablaLlamadas(llamadas);
}

// 5. INTERCEPTACIÓN DE ACCIONES
function interceptarAccionesClientePage() {
    window.agregarLlamada = function() {
        const fecha = formatearFechaActualLlamada();
        document.getElementById('agregarLlamadaFecha').value = fecha;
        const modal = document.getElementById('modalAgregarLlamada');
        if (modal && typeof window.abrirModal === 'function') {
            window.abrirModal('modalAgregarLlamada');
        }
    };

    window.guardarLlamada = function() {
        const motivo = document.getElementById('agregarLlamadaMotivo').value;
        const comentarios = document.getElementById('agregarLlamadaComentarios').value;
        
        if (!motivo || !comentarios) {
            alert('Por favor completa todos los campos');
            return;
        }

        const llamadas = leerLlamadasSandbox();
        const nuevoId = Math.max(...llamadas.map(l => l.id), 0) + 1;
        const fecha = formatearFechaActualLlamada();
        
        llamadas.unshift({
            id: nuevoId,
            fecha: fecha,
            motivo: motivo,
            usuario: 'USER',
            comentarios: comentarios
        });

        guardarLlamadasSandbox(llamadas);
        sincronizarTablaLlamadas(llamadas);
        
        if (typeof window.cerrarModal === 'function') {
            window.cerrarModal('modalAgregarLlamada');
        }
        
        document.getElementById('modalAgregarLlamada').querySelectorAll('input, textarea, select').forEach(el => el.value = '');
    };

    window.editarLlamada = function(id) {
        const llamadas = leerLlamadasSandbox();
        const llamada = llamadas.find(l => l.id === parseInt(id));
        if (!llamada) {
            alert('Llamada no encontrada');
            return;
        }

        document.getElementById('editarLlamadaFecha').value = llamada.fecha;
        document.getElementById('editarLlamadaMotivo').value = llamada.motivo;
        document.getElementById('editarLlamadaComentarios').value = llamada.comentarios;
        document.getElementById('editarLlamadaId').value = id;
        
        if (typeof window.abrirModal === 'function') {
            window.abrirModal('modalEditarLlamada');
        }
    };

    window.guardarEdicionLlamada = function() {
        const id = parseInt(document.getElementById('editarLlamadaId').value);
        const motivo = document.getElementById('editarLlamadaMotivo').value;
        const comentarios = document.getElementById('editarLlamadaComentarios').value;
        
        if (!motivo || !comentarios) {
            alert('Por favor completa todos los campos');
            return;
        }

        let llamadas = leerLlamadasSandbox();
        const index = llamadas.findIndex(l => l.id === id);
        if (index === -1) {
            alert('Llamada no encontrada');
            return;
        }

        llamadas[index].motivo = motivo;
        llamadas[index].comentarios = comentarios;

        guardarLlamadasSandbox(llamadas);
        sincronizarTablaLlamadas(llamadas);
        
        if (typeof window.cerrarModal === 'function') {
            window.cerrarModal('modalEditarLlamada');
        }
    };

    window.eliminarLlamada = function(id) {
        if (!confirm('¿Está seguro que desea eliminar este registro de llamada?')) return;
        
        let llamadas = leerLlamadasSandbox();
        llamadas = llamadas.filter(l => l.id !== parseInt(id));
        guardarLlamadasSandbox(llamadas);
        sincronizarTablaLlamadas(llamadas);
    };

    window.verLlamada = function(id) {
        const llamadas = leerLlamadasSandbox();
        const llamada = llamadas.find(l => l.id === parseInt(id));
        if (!llamada) {
            alert('Llamada no encontrada');
            return;
        }
        alert(`Fecha: ${llamada.fecha}\nMotivo: ${llamada.motivo}\nUsuario: ${llamada.usuario}\n\nComentarios:\n${llamada.comentarios}`);
    };
}
```

**Mejoras:**
- ✅ Detecta contexto automáticamente
- ✅ Dos modos de operación (cliente vs index)
- ✅ Sincroniza tabla HTML dinámicamente
- ✅ Intercepta 5 funciones globales
- ✅ Genera IDs automáticamente
- ✅ Formato de fecha con AM/PM
- ✅ Escapa HTML para prevenir inyecciones
- ✅ Validaciones en cada paso
- ✅ Limpiacódigo después de guardar

---

## Resumen de Cambios

| Archivo | Cambios | Líneas | Impacto |
|---------|---------|--------|---------|
| **cliente.html** | +3 meta tags, +6 IDs, +3 clases | 22KB | 🟢 BAJO - Solo HTML |
| **medilab-suite.user.js** | +220 líneas, 5 nuevas funciones, 1 lógica nueva | 70KB | 🟡 MEDIO - Módulo de llamadas |
| **Otros módulos** | Ninguno | - | 🟢 NO CAMBIAN |

---

## Testing Rápido

```javascript
// En consola de cliente.html:

// Ver datos guardados:
JSON.parse(localStorage.getItem('medilab_cliente_llamadas_174546'))

// Limpiar localStorage:
localStorage.removeItem('medilab_cliente_llamadas_174546')

// Ver si está en cliente-page:
document.body.classList.contains('client-page')

// Ver si existe tabla:
document.getElementById('llamadas-tbody')

// Triggear agregar:
agregarLlamada()
```
