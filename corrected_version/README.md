# Versión Corregida: MediLab Suite con Estructura Integrada

## 📋 Descripción

Esta carpeta contiene versiones corregidas de los archivos para resolver el conflicto de estructuras entre:
- El userscript `medilab-suite.user.js` (que intentaba crear su propia UI)
- La página `cliente.html` (que ya tenía su propia tabla de llamadas)

## 🔧 Cambios Realizados

### 1. `cliente.html` (corrected_version)

**Cambios para mejor integración con userscript:**

#### Meta tags de identificación:
```html
<meta name="data-client-id" content="174546">
<meta name="data-storage-key" content="medilab_cliente_llamadas_174546">
<body data-client-id="174546">
```

#### Atributos de datos en tabla:
```html
<div id="tab-llamadas" class="tab-content active" data-module="llamadas-grid">
<div class="table-wrapper" id="contenido-tabla-llamadas">
<table class="data-table" id="tabla-llamadas">
<tbody id="llamadas-tbody">
<tr class="llamada-row" data-llamada-id="1">
<td class="llamada-fecha">...</td>
<td class="llamada-comentarios">...</td>
```

#### Botones e inputs:
```html
<button type="button" id="btn-agregar-llamada" onclick="agregarLlamada()">
<input type="hidden" id="editarLlamadaId">
```

**Beneficio:** Permite que el userscript detecte la estructura y pueda sincronizar datos sin conflictos.

---

### 2. `medilab-suite.user.js` (corrected_version)

**Nueva estrategia: Detección y Adaptación**

#### Detecta el contexto:
```javascript
function esClientePage() {
    return document.body.classList.contains('client-page') || 
           Boolean(document.getElementById('tab-llamadas')) ||
           /cliente\.html/i.test(window.location.pathname);
}
```

#### Dos modos de operación:

**🔵 Modo Cliente Page** (cuando estás en `/pages/cliente.html`):
- NO crea modales propios
- Intercepta funciones globales: `agregarLlamada()`, `editarLlamada()`, `verLlamada()`, `eliminarLlamada()`
- Sincroniza la tabla HTML con localStorage automáticamente
- Lee/escribe en `medilab_cliente_llamadas_174546`

**🟣 Modo Index Page** (cuando estás en `/index.html`):
- Crea los modales custom de la suite (`crearModalesLlamadas()`)
- Escucha eventos `tm-ver-llamadas` y `tm-agregar-llamada`
- Mantiene su propia UI independiente

#### Funciones Clave:

```javascript
// Detecta automáticamente si está en cliente.html
inicializarModuloLlamadas()

// Sincroniza tabla HTML con localStorage
sincronizarTablaLlamadas(llamadas)

// Intercepta acciones del HTML
interceptarAccionesClientePage()

// Lee/escribe datos con abstracción Storage compatible
leerLlamadasSandbox()
guardarLlamadasSandbox()
```

---

## 🚀 Cómo Funciona

### Flujo de Datos - Cliente Page

1. **Usuario carga `/pages/cliente.html`**
   - `medilab-suite.user.js` se inyecta (vía demo-loader.js o Tampermonkey)
   - Detecta que es `client-page`

2. **Usuario hace clic en "Agregar Llamada"**
   - Llama a `agregarLlamada()` del HTML
   - Interceptor de suite abre el modal nativo
   - Usuario completa el formulario

3. **Usuario hace clic en "Guardar"**
   - Interceptor captura los datos
   - Genera ID automático
   - Guarda en localStorage con clave `medilab_cliente_llamadas_174546`
   - Llama a `sincronizarTablaLlamadas()` que actualiza el tbody

4. **Tabla se actualiza en vivo**
   - Nuevas filas aparecen sin recargar la página
   - Los botones Ver/Editar/Eliminar funcionan correctamente

### Flujo de Datos - Index Page

1. **Usuario en `/index.html` carga suite**
   - Detecta que NO es `client-page`
   - Crea modales propios: `crearModalesLlamadas()`
   - Escucha eventos personalizados

2. **Usuario dispara evento `tm-ver-llamadas`**
   - Suite abre modal con tabla sincronizada
   - Lee de localStorage automáticamente

---

## 📦 Comparación con Estructura de Producción

El script de producción (`Módulo Registros de llamadas GRID.user.js`) funciona así:

```javascript
// Producción: Captura datos vía HTTP
GM_xmlhttpRequest({
    method: 'GET',
    url: `${baseUrl}/clients/${clientId}/tab?v=call_records`,
    onload: (response) => {
        // Parse HTML response
        const tabla = parser.parseFromString(response.responseText, 'text/html');
        // Renderiza en su propio modal
    }
});
```

**La versión corregida adapta esto al entorno sandbox:**

```javascript
// Sandbox: Lee datos locales
function leerLlamadasSandbox() {
    const raw = localStorage.getItem(CALLS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    return LLAMADAS_INICIALES_DEMO;
}

// Captura acciones HTML
function interceptarAccionesClientePage() {
    window.agregarLlamada = function() { /* ... */ };
    window.editarLlamada = function(id) { /* ... */ };
    // etc
}
```

**Beneficio:** Mantiene la lógica del script de producción pero la adapta a dos fuentes de datos:
1. **HTTP** (producción: f.labinlab.com)
2. **localStorage** (sandbox: evar-7.github.io)

---

## 🔄 Resolviendo los 3 Módulos Dañados

### ❌ Registros de Llamadas
**Problema:** Intentaba reemplazar la tabla HTML con modales propios
**Solución:** Ahora detecta la tabla HTML y la sincroniza con localStorage

### ❌ Comparador de Paquetes
**Problema:** Busca `tr.order-item-row` que solo existe en `/index.html`
**Status:** Funciona bien en `/index.html`, fuera de alcance en `/cliente.html`

### ❌ Panel Central de Botones
**Status:** ✅ Ya funciona bien (es autosuficiente)

---

## 🧪 Pruebas

### En `/pages/cliente.html`:

1. ✅ Tabla inicial carga con 2 registros
2. ✅ Click en "Agregar Llamada" → abre modal
3. ✅ Completar forma → datos se guardan en localStorage
4. ✅ Tabla se actualiza sin recargar
5. ✅ Click en "Editar" → modal se llena con datos
6. ✅ Click en "Eliminar" → pide confirmación y elimina
7. ✅ Recargar página → datos persisten en localStorage

### En `/index.html`:

1. ✅ Botones de panel central funcionan normalmente
2. ✅ Comparador de paquetes funciona con estructuras reales
3. ✅ Modo oscuro funciona
4. ✅ Registros de llamadas abre modal con suite (si se dispara evento)

---

## 📝 Notas Importantes

### Almacenamiento

- **Cliente.html:** Usa `medilab_cliente_llamadas_174546` hardcoded
- **Index.html:** También usa la misma clave para sincronización
- **Fallback:** Si localStorage no existe, carga LLAMADAS_INICIALES_DEMO

### Compatibilidad

✅ Funciona con:
- Tampermonkey (GM_getValue/GM_setValue)
- localStorage (modo demo web)
- Demo-loader.js de GitHub Pages

❌ No funciona con:
- Navegadores sin localStorage
- Tampermonkey sin @grant GM_getValue

### Integración con Producción

Para migrar a f.labinlab.com:

1. Cambiar meta tags de `cliente.html` para usar URL real
2. Reemplazar `interceptarAccionesClientePage()` con peticiones HTTP
3. Usar `GM_xmlhttpRequest` en lugar de localStorage (ya está en script de producción)
4. Ajustar selectores a estructura real del servidor

---

## 📂 Archivos en Esta Carpeta

- `cliente.html` - Versión corregida de `/pages/cliente.html` con atributos data
- `medilab-suite.user.js` - Versión corregida con detección dual y sincronización
- `README.md` - Este archivo

**NO MODIFICAR LOS ORIGINALES** - Esta carpeta es una copia de trabajo para validar la estructura.

---

## 🔗 Referencias

- Repositorio original: `evar-7/Lab-Suite-MVP`
- Sandbox: `https://evar-7.github.io/medilab_erp/`
- Producción: `https://f.labinlab.com/` (no disponible en demo)
