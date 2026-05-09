# CEM-Calendario

Sistema de gestión de calendario y salas de conferencia con transmisión en tiempo real mediante WebRTC y Socket.io.

## Descripción

CEM-Calendario es una aplicación full-stack que permite:

- **Gestión de salas** – Crear, editar y eliminar salas de conferencia.
- **Calendario de eventos** – Programar eventos con detección de conflictos de horario.
- **Pantalla de visualización** – Vista tipo kiosko para mostrar el horario del día en cada sala.
- **Transmisión en vivo** – Compartir pantalla a espectadores remotos usando WebRTC, validado con un código de 6 dígitos.
- **Notificaciones en tiempo real** – Actualización automática del calendario mediante WebSocket.

---

## Stack Tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Frontend | Angular | 17.0.0 |
| UI Components | Angular Material | 17.3.3 |
| Calendario | FullCalendar | 6.1.x |
| Backend | Node.js + Express | 4.19.2 |
| Base de datos | MongoDB (Mongoose) | 8.2.4 |
| WebSocket | Socket.io | 4.7.5 |
| Streaming | PeerJS / WebRTC | 1.5.2 |
| Transpilación | Babel | 7.24.x |

---

## Requisitos Previos

- **Node.js** >= 18.x
- **npm** >= 9.x
- **MongoDB** >= 6.x (corriendo y accesible)
- **Angular CLI** >= 17.x (`npm install -g @angular/cli`)

---

## Variables de Entorno

### Servidor

Crear un archivo `.env` en `server/` o configurar las siguientes variables:

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `PORT` | Puerto del servidor Express | `3000` |
| `MONGODB_HOST` | IP/host de MongoDB | `192.168.1.252` |
| `MONGODB_DB` | Nombre de la base de datos | `cem-db_calendario` |

### Cliente

Editar los archivos en `cliente/src/environments/`:

| Archivo | Variable | Descripción |
|---------|----------|-------------|
| `environment.ts` | `url` | URL base de la API (ej: `http://localhost:3000/v1/api`) |
| `environment.ts` | `socketUrl` | URL del servidor Socket.io (ej: `http://localhost:3000`) |
| `environment.development.ts` | Igual | Versión para desarrollo |

---

## Instalación

```bash
# Clonar el repositorio
git clone <url-del-repositorio>
cd CEM-Calendario
```

### Servidor

```bash
cd server
npm install
```

### Cliente

```bash
cd cliente
npm install
```

---

## Ejecución

### Servidor (Desarrollo)

```bash
cd server
npm run dev
```

El servidor se inicia en `http://localhost:3000`.

### Servidor (Producción)

```bash
cd server
npm run build
npm start
```

### Cliente (Desarrollo)

```bash
cd cliente
ng serve
```

La aplicación se inicia en `http://localhost:4200`.

---

## Estructura del Proyecto

```
CEM-Calendario/
├── server/                     # Backend Node.js/Express
│   └── src/
│       ├── index.js            # Punto de entrada
│       ├── keys.js             # Configuración (env vars)
│       ├── db/
│       │   └── db.js           # Conexión a MongoDB
│       ├── models/             # Esquemas Mongoose
│       │   ├── calendario.model.js
│       │   ├── sala.model.js
│       │   └── trasmitir.model.js
│       ├── controllers/        # Lógica de negocio
│       │   ├── event-calendario.controllers.js
│       │   ├── sala.controllers.js
│       │   └── trasmitir.controllers.js
│       ├── routes/             # Definición de endpoints
│       │   ├── eventCalendario.routes.js
│       │   ├── sala.routes.js
│       │   └── trasmitir.routes.js
│       └── services/           # Socket.io y WebSocket
│           ├── socke.io.js
│           └── webSocke.service.js
│
├── cliente/                    # Frontend Angular 17
│   └── src/
│       ├── app/
│       │   ├── components/     # Componentes de funcionalidad
│       │   │   ├── calendario-salas/   # Vista calendario por sala
│       │   │   ├── screen-calendario/  # Pantalla de visualización
│       │   │   ├── salas/              # CRUD de salas (admin)
│       │   │   ├── lista-salas/        # Listado público de salas
│       │   │   ├── trasmitir/          # Interfaz de transmisión
│       │   │   └── configuraciones/    # Configuraciones
│       │   ├── services/       # Servicios HTTP y Socket.io
│       │   ├── layout/         # Layout del panel admin
│       │   └── core/           # Guards, interceptors
│       └── environments/       # Configuración por ambiente
│
└── readme.md
```

---

## API Endpoints

**Base URL:** `/v1/api`

### Eventos (Calendario)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/post-evento` | Crear evento |
| `GET` | `/get-eventos/:sala_id` | Obtener eventos de una sala |
| `GET` | `/screen/get-eventos/:sala_id/:fecha` | Eventos para pantalla de visualización |
| `GET` | `/get-evento/:_id` | Obtener evento por ID |
| `PUT` | `/put-evento` | Actualizar evento |
| `DELETE` | `/delete-evento/:_id` | Eliminar evento (soft delete) |
| `POST` | `/post-validar-disponibilidad` | Validar disponibilidad de horario |

### Salas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/post-sala` | Crear sala |
| `GET` | `/get-salas` | Obtener todas las salas |
| `GET` | `/get-sala/:_id` | Obtener sala por ID |
| `PUT` | `/put-sala` | Actualizar sala |
| `DELETE` | `/delete-sala/:_id` | Eliminar sala (soft delete) |

### Transmisión

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/post-trasmitir` | Validar código e iniciar transmisión |

---

## Rutas del Cliente

| Ruta | Componente | Descripción |
|------|-----------|-------------|
| `/` | ListaSalasComponent | Inicio – listado de salas disponibles |
| `/calendario-salas/:salaId` | CalendarioSalasComponent | Calendario de una sala (crear/editar eventos) |
| `/screen/calendario/:salaId` | ScreenCalendarioComponent | Pantalla de visualización con streaming |
| `/trasmitir` | TrasmitirComponent | Interfaz para transmitir (ingreso de código) |
| `/admin` | LayoutComponent | Panel de administración |
| `/admin/salas` | SalasComponent | Gestión de salas (CRUD) |

---

## WebSocket (Socket.io)

### Eventos del Servidor → Cliente

| Evento | Descripción |
|--------|-------------|
| `new-event` | Nuevo evento creado en la sala suscrita |
| `screenData` | Datos de transmisión de pantalla (MSE) |
| `subcribed-room` | Confirmación de suscripción a sala |
| `userDisconnected` | Usuario desconectado |

### Eventos del Cliente → Servidor

| Evento | Descripción |
|--------|-------------|
| `subscribe-room` | Suscribirse a una sala `{roomId}` |
| `unsubscribe-room` | Desuscribirse de una sala `{roomId}` |
| `remoteStream` | Enviar datos de transmisión de pantalla |
| `receptor-ready` | Receptor listo para recibir stream |

---

## Modelos de Base de Datos

### Evento (event-calendario)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `titulo` | String | Título del evento |
| `fecha` | String | Fecha del evento |
| `hora_inicial` | String | Hora de inicio (formato 12h AM/PM) |
| `hora_final` | String | Hora de fin (formato 12h AM/PM) |
| `nombre_persona` | String | Nombre del presentador |
| `descripcion` | String | Descripción del evento |
| `imgUser` | String | URL de imagen del usuario |
| `codigoPresentar` | Number | Código de 6 dígitos para transmisión |
| `sala_id` | ObjectId | Referencia a la sala |
| `estado` | Number | 0=activo, 2=eliminado |

### Sala (salas)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `nombre` | String | Nombre de la sala |
| `ubicacion` | String | Ubicación/edificio |
| `estado` | Number | 0=activo, 2=eliminado |

### Transmisión (trasmitir)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `sala_id` | ObjectId | Referencia a la sala |
| `evento` | String | Estado de transmisión |
| `estado` | Number | 0=activo, 2=eliminado |

---

## Flujo de Transmisión

1. Al crear un evento, se genera un **código aleatorio de 6 dígitos**.
2. El presentador accede a `/trasmitir` e ingresa el código.
3. El sistema valida el código contra la base de datos.
4. Se inicia la captura de pantalla con `getDisplayMedia()`.
5. El video se codifica con `MediaRecorder` y se envía por Socket.io.
6. Los espectadores en `/screen/calendario/:salaId` reciben el stream y lo reproducen con **Media Source Extensions (MSE)**.

---

## Scripts Disponibles

### Servidor (`server/`)

| Script | Comando | Descripción |
|--------|---------|-------------|
| `dev` | `npm run dev` | Inicia en modo desarrollo con nodemon + babel-node |
| `build` | `npm run build` | Transpila el código con Babel a `dist/` |
| `start` | `npm start` | Inicia la versión compilada desde `dist/` |

### Cliente (`cliente/`)

| Script | Comando | Descripción |
|--------|---------|-------------|
| `start` | `ng serve` | Servidor de desarrollo en puerto 4200 |
| `build` | `ng build` | Compilar para producción |
| `test` | `ng test` | Ejecutar tests unitarios |

---

## Notas para Desarrolladores

- El proyecto usa **soft delete** (campo `estado`: 0=activo, 2=eliminado) en lugar de eliminar registros de la base de datos.
- Las fechas y horas se manejan con **Moment.js** y la zona horaria `America/Bogota`.
- El servidor usa **Babel** para soportar ES Modules (`import/export`).
- La conexión WebSocket soporta reconexión automática con recuperación de estado (2 min de tolerancia).
- Los ambientes de producción/desarrollo se configuran en `cliente/src/environments/`.
