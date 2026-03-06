# TCG Engineering Hub — Frontend

> Vue 3 SPA que consume el TCG Engineering Hub API para gestionar proyectos del TCG Engineering Framework.

---

## Requisitos del sistema

| Herramienta | Versión mínima |
|---|---|
| Node.js | 20+ |
| npm | 9+ |

---

## Instalación paso a paso

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/tcg-engineering-hub-frontend.git
cd tcg-engineering-hub-frontend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Verificar conexión al backend

Abre `src/api/axios.js` y verifica que la URL apunta a tu backend:

```javascript
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/v1',
  ...
})
```

### 4. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173`

---

## Importante — el backend debe estar corriendo

Antes de usar el frontend, asegúrate de que el backend Laravel esté activo:

```bash
# En la carpeta del backend
php artisan serve
```

---

## Páginas de la aplicación

| Ruta | Página | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Público |
| `/projects` | Lista de proyectos | Todos los roles |
| `/projects/:id` | Detalle del proyecto | Todos los roles |
| `/projects/:id/artifacts/:id` | Editor de artifact | admin, pm |
| `/projects/:id/modules/:id` | Editor de módulo | admin, pm, engineer |

---

## Estructura de archivos explicada

```
src/
├── api/
│   └── axios.js          — Cliente HTTP con interceptors de auth y manejo de 401
├── stores/
│   └── auth.js           — Estado global de autenticación con Pinia
├── router/
│   └── index.js          — Rutas con guards de navegación por rol
├── views/
│   ├── LoginView.vue          — Formulario de login con usuarios demo
│   ├── ProjectsView.vue       — Lista de proyectos con modal de creación
│   ├── ProjectDetailView.vue  — Detalle con tabs: Artifacts, Modules, Audit
│   ├── ArtifactDetailView.vue — Editor de artifact con gates y owner
│   └── ModuleDetailView.vue   — Editor de módulo con 10 campos TCG
├── components/
│   └── AppNavbar.vue     — Navbar con nombre de usuario, rol y logout
└── App.vue               — Componente raíz con estilos globales
```

---

## Funcionalidades por vista

### LoginView
- Formulario de email y password
- Chips de usuarios demo para autocompletar
- Redirección automática si ya está autenticado

### ProjectsView
- Lista todos los proyectos con status, cliente y cantidad de artifacts
- Botón **+ New Project** visible solo para admin y pm
- Modal de creación con validación
- Click en proyecto navega al detalle

### ProjectDetailView
- **Tab Artifacts**: lista los 7 artifacts con status, owner y blocking reason visible
- **Tab Modules**: lista módulos con botón de creación
- **Tab Audit Timeline**: historial cronológico de cambios
- Selector de status del proyecto con Gate 4 aplicado

### ArtifactDetailView
- Selector de status con Gates 1, 2, 3 aplicados
- Selector de owner (usuarios del sistema)
- Hint visual de campos JSON esperados por tipo
- Textarea de content_json con validación al guardar

### ModuleDetailView
- 10 campos del framework TCG
- Aviso amarillo si faltan campos para validar
- Botón **Validate Module** desactivado si no cumple reglas
- Validación enforced también en el servidor

---

## Manejo de permisos en UI

El store de auth expone la función `can(roles)`:

```javascript
// Solo admin y pm pueden crear proyectos
auth.can(['admin', 'pm'])

// Solo engineer, pm y admin pueden editar módulos  
auth.can(['admin', 'pm', 'engineer'])
```

Los botones de acción se ocultan automáticamente si el usuario no tiene el rol requerido.