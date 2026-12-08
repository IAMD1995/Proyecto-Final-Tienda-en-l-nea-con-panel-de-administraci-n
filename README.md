# TecnoTienda — Tienda en línea con panel de administración

Proyecto final de la materia **Programación Web — Full Stack** (docente: Luis Soto).

Aplicación web completa: backend en Node.js con arquitectura MVC (Express, MongoDB, JWT) y frontend en HTML, CSS y JavaScript puro.

## Integrantes y división del trabajo

<|end|> # | Área | Integrante (nombre y matrícula) | Responsabilidad principal |
|---|------|----------------------------------|---------------------------|
| 1 | Autenticación y usuarios | __________ / _________ | Modelo `Usuario`, registro, login, JWT, roles, middlewares y pantallas de acceso. |
| 2 | Productos y catálogo | __________ / _________ | Modelo `Producto`, CRUD con foto, búsqueda y filtro; pantallas de catálogo y detalle. |
| 3 | Carrito y pedidos | __________ / _________ | Modelo `Pedido`, creación de pedidos, stock e historial; pantallas de carrito y mis pedidos. |
| 4 | Panel de administración y documentación | __________ / _________ | Vistas del admin, estado de pedidos, script de siembra (`seed`), README e informe. |

> Completa la tabla con los nombres y matrículas del grupo antes de entregar.

## Requisitos

- Node.js 18 o superior (probado con v26)
- Una instancia de MongoDB (local o MongoDB Atlas)
- npm (se instala con Node.js)

## Estructura del proyecto

```
proyecto-final/
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── app.js
│   ├── seed.js
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   └── uploads/          ← fotos de los productos
└── frontend/
    ├── index.html
    ├── producto.html
    ├── carrito.html
    ├── login.html
    ├── registro.html
    ├── pedidos.html
    ├── admin.html
    ├── css/estilos.css
    └── js/
```

## Instalación y ejecución

### 1. Backend

```bash
cd backend
npm install
```

### 2. Variables de entorno

Copia el archivo de ejemplo y edítalo con tus datos:

```bash
cp .env.example .env   # en Windows: copy .env.example .env
```

Variables necesarias:

```
MONGODB_URI=mongodb://127.0.0.1:27017/tienda
PORT=3000
JWT_SECRET=una_clave_secreta_larga
```

### 3. Sembrar la base de datos

```bash
npm run seed
```

El script borra los datos anteriores y crea 6 productos con foto, un administrador y un cliente de prueba.

### 4. Ejecutar el servidor

```bash
npm run dev
```

### 5. Abrir la aplicación

Abre en el navegador:

```
http://localhost:3000
```

El backend sirve el frontend y la carpeta `uploads/`, por lo que no se necesita un servidor aparte.

## Credenciales de prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Administrador | `admin@tienda.com` | `admin123` |
| Cliente | `cliente@tienda.com` | `cliente123` |

## Endpoints de la API

Base: `http://localhost:3000`

### Autenticación (públicas)

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/auth/registro` | Registrar un cliente |
| POST | `/auth/login` | Iniciar sesión y recibir el token |

### Productos

| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/productos` | Público (acepta `?buscar=` y `?categoria=`) |
| GET | `/productos/:id` | Público |
| POST | `/productos` | Admin (multipart con foto) |
| PUT | `/productos/:id` | Admin (multipart con foto opcional) |
| DELETE | `/productos/:id` | Admin |

### Pedidos

| Método | Ruta | Acceso |
|--------|------|--------|
| POST | `/pedidos` | Cliente |
| GET | `/pedidos/mis-pedidos` | Cliente |
| GET | `/pedidos` | Admin |
| PUT | `/pedidos/:id/estado` | Admin |

## Notas de implementación

- Las contraseñas se guardan encriptadas con `bcryptjs` y nunca se devuelven en las respuestas.
- El total del pedido se recalcula en el servidor con los precios de la base de datos.
- Al crear un pedido se descuenta el stock; si no hay stock suficiente se responde `400`.
- Las rutas de administración se protegen con el middleware JWT y de rol (`401` sin token, `403` si el rol no corresponde).
- El token se guarda en `localStorage` y se envía en el encabezado `Authorization: Bearer <token>`.
- El carrito se persiste en `localStorage` para que se conserve al recargar.

## Scripts del backend

```json
"start": "node app.js",
"dev": "nodemon app.js",
"seed": "node seed.js"
```

## Verificación rápida

1. Ejecuta `npm run seed` y confirma el mensaje `Datos de prueba creados`.
2. Ejecuta `npm run dev` y abre `http://localhost:3000`.
3. Inicia sesión con el cliente, agrega productos al carrito y realiza un pedido.
4. Inicia sesión con el administrador, crea un producto con foto y cambia el estado de un pedido.
