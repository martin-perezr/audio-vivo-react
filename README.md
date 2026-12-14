# Sonido Vivo · audio-vivo-team
> [!NOTE]
> La documentación, el video grupal y el backend se encuentran al final del README.

Tienda online de instrumentos y equipos musicales de **Sonido Vivo** (Viña del Mar, Región de Valparaíso), hecha en React para **DSY1104 Desarrollo Fullstack II** (Duoc UC, 2026). Caso: Forma B.

Es una aplicación de una sola página, ordenada con Atomic Design y con Bootstrap para el diseño responsivo. Se conecta con una API REST en Spring Boot, desplegada en AWS EC2 con MySQL en RDS:

- **En la API (MySQL):** cuentas y roles, catálogo, categorías, stock, pedidos y reportes.
- **En el navegador (`localStorage`):** el carrito y los mensajes del formulario Contáctanos.
- **La sesión:** se guarda con su token en `sessionStorage` y dura 60 minutos.

## Integrantes

- Santiago Matheo (san.matheoa@duocuc.cl)
- Vicente Aninao (vi.aninao@duocuc.cl)
- Martín Pérez (mart.perezr@duocuc.cl)

## Qué hace

**Tienda (visitante)**

- Inicio con un video promocional y accesos a las categorías.
- Catálogo con búsqueda por nombre, marca o código, filtro por categoría y detalle de cada producto.
- Ofertas, con el porcentaje de descuento y el precio anterior.
- Carrito: agregar, cambiar cantidades, quitar y vaciar. No permite superar el stock y se mantiene al recargar la página.
- Nosotros, blog con dos entradas, formulario Contáctanos y mapa de la tienda con enlace para llegar.
- Registro e inicio de sesión con validaciones propias.

**Cliente**

- Compra con despacho a domicilio o retiro en tienda. La API valida el stock, calcula el total y descuenta las unidades.
- Mis pedidos, con el estado de cada uno y el código de seguimiento de los despachos.
- Comprobante de cada pedido, que se puede imprimir.
- Perfil, para cambiar el nombre y el correo.

**Vendedor**

- Lista de todos los pedidos con filtro por estado.
- Cambio de estado de un pedido, con código de seguimiento obligatorio para despachar.
- Actualización del stock.

**Administrador**

- Lo mismo que el vendedor, más un resumen con productos activos, stock crítico, unidades y ventas de los últimos 30 días.
- Productos y categorías: crear, editar, desactivar y activar.
- Usuarios: crear, editar, cambiar el rol, desactivar y activar.
- Stock crítico (3 unidades o menos), historial de pedidos por cliente y reportes de ventas por período.

## Tecnologías

| Uso | Herramienta |
| --- | --- |
| Aplicación | React 19 + Vite 8 |
| Navegación | React Router 7 |
| Diseño responsivo | Bootstrap 5 y React Bootstrap |
| Pruebas unitarias | Vitest 5, Testing Library (react, jest-dom y user-event) y jsdom |
| Cobertura | @vitest/coverage-v8 |
| Revisión de código | oxlint |
| Comunicación con la API | Axios |

## Cómo instalar y ejecutar

Se necesitan Node.js y npm, y el [backend](https://github.com/krinfyw/backend-fullstack-moviles) en ejecución.

1. Crear el archivo `.env.local` en la raíz del proyecto con la dirección de la EC2 de la API:

   ```
   VITE_API_URL=http://<IP-PUBLICA-EC2>:8080
   ```

2. Instalar y ejecutar:

   ```bash
   npm install
   npm run dev -- --host 0.0.0.0
   ```

Vite muestra la dirección para abrir la tienda (puerto 5173). El backend debe aceptar ese origen en `app.cors.origen`.

## Cómo probar

| Comando | Qué hace |
| --- | --- |
| `npm test` | Modo vigilante: vuelve a correr las pruebas cada vez que se guarda un archivo (`q` para salir). |
| `npm run test:run` | Corre todas las pruebas una vez. |
| `npm run test:cov` | Corre las pruebas y genera el reporte de cobertura. |

Cada archivo de prueba está junto al archivo que prueba y tiene el mismo nombre más `.test` (por ejemplo, `Carrito.jsx` y `Carrito.test.jsx`). La configuración está en el bloque `test` de `vite.config.js` y en `src/setupTests.js`.

Cuando hay una prueba en rojo, Vitest no imprime el reporte de cobertura. Para verlo igual:

```bash
npm run test:cov -- --coverage.reportOnFailure
```

## Usuarios de prueba

Las cuentas están en la base de datos del backend. Para probar, crea una cuenta en `/registro` (queda con rol Cliente).

Para tener un administrador, cambia el rol de esa cuenta en MySQL:

```sql
UPDATE usuario_aplicacion ua
JOIN usuario u ON u.id = ua.usuario_id
SET ua.rol = 'ADMIN'
WHERE u.correo = 'correo-de-la-cuenta' AND ua.aplicacion = 'SONIDO_VIVO';
```

Luego hay que volver a iniciar sesión para que el token traiga el nuevo rol. Desde ahí, ese administrador puede crear vendedores y otros administradores en `/admin/usuarios`.

## Rutas

| Ruta | Página | Acceso |
| --- | --- | --- |
| `/` | Inicio | Público |
| `/catalogo` y `/categoria/:slug` | Catálogo, completo o filtrado por categoría | Público |
| `/producto/:id` | Detalle de un producto | Público |
| `/ofertas` | Productos rebajados | Público |
| `/nosotros` | Información de la tienda y mapa | Público |
| `/blog` y `/blog/:slug` | Blog y detalle de una entrada | Público |
| `/contacto` | Contáctanos y mapa | Público |
| `/carrito` | Carrito | Público |
| `/login` y `/registro` | Iniciar sesión y crear cuenta | Público |
| `/checkout` | Confirmar la compra | Con sesión (solo el cliente puede comprar) |
| `/compra-exitosa` y `/compra-fallida` | Resultado de la compra | Con sesión |
| `/mis-pedidos` y `/mis-pedidos/:id` | Pedidos del cliente y comprobante | Con sesión |
| `/perfil` | Datos personales | Con sesión |
| `/gestion/pedidos` y `/gestion/pedidos/:id` | Lista de pedidos y cambio de estado | Vendedor y administrador |
| `/gestion/stock` | Actualizar stock | Vendedor y administrador |
| `/admin` | Resumen del panel | Administrador |
| `/admin/productos` | Administrar productos | Administrador |
| `/admin/categorias` | Administrar categorías | Administrador |
| `/admin/usuarios` | Administrar usuarios y roles | Administrador |
| `/admin/criticos` | Stock crítico | Administrador |
| `/admin/historial` | Historial de pedidos por cliente | Administrador |
| `/admin/reportes` | Reportes de ventas por período | Administrador |
| `/admin/pedidos/:id` | Redirige al pedido en `/gestion/pedidos/:id` | Administrador |
| cualquier otra | Página no encontrada | Público |

## Estructura del proyecto

Los componentes siguen Atomic Design. Los datos y sus operaciones van fuera de `components`, en `services` (llamadas a la API), `context` (estado compartido), `hooks` (lógica reutilizable) y `utils` (reglas de negocio).

```
src/
├── components/
│   ├── atoms/        Boton, CampoTexto, ContadorCantidad, EtiquetaStock, Precio, Selector
│   ├── molecules/    CampoFormulario, EstadoPedido, FiltroCategoria, ItemCarrito, Login,
│   │                 TarjetaCategoria, TarjetaProducto, TarjetaResumen
│   ├── organisms/    CarruselCategorias, CatalogoProductos, ComprobantePedido, Footer,
│   │                 FormularioCheckout, FormularioContacto, FormularioProducto,
│   │                 FormularioRegistro, MapaTienda, Navbar, ResumenCompra, TablaHistorial,
│   │                 TablaProductos
│   └── templates/    PlantillaPublica, PlantillaAdmin
├── pages/            Inicio, Catalogo, Ofertas, DetalleProducto, Carrito, Checkout,
│   │                 ResultadoCompra, MisPedidos, ComprobanteCliente, Perfil, InicioSesion,
│   │                 Registro, Contacto, Nosotros, Blog, EntradaBlog, NoEncontrada
│   ├── gestion/      GestionPedidos, GestionPedido, GestionStock
│   └── admin/        AdminDashboard, AdminProductos, AdminCategorias, AdminUsuarios,
│                     AdminCriticos, AdminHistorial, AdminReportes, AdminComprobante
├── routes/           RutaProtegida (acceso por sesión y rol)
├── context/          CarritoContext
├── services/         authApi (Axios), usuarioService, categoriaService, productoService,
│                     gestionService, reporteService, contactoService
├── hooks/            useCategorias, useDatosAdmin, useTituloPagina
├── utils/            Validaciones, busqueda, carrito, checkout, estadosPedido, fecha,
│                     formatoPrecio, historial, mapa, ofertas, stock, validacionesProducto
├── data/             blog.json, puntosRetiro.js y los JSON del catálogo inicial, que la
│                     aplicación ya no usa porque lee el catálogo desde la API
└── setupTests.js     carga jest-dom antes de las pruebas
```

## Cómo trabajamos en Git

Cada integrante trabaja en su propia rama y la une a `main` con un Pull Request. Antes de abrir un PR se corren `npm run test:run` y `npm run build`.

## Documentación y video grupal

- **Documentación del proyecto:** [carpeta de Google Drive](https://drive.google.com/drive/folders/1nXbz9vEnYQ1kxtGfwXyKLpYgmI8Nlo1s?usp=sharing)
- **Video de presentación EFT:** [Video grupal](https://drive.google.com/file/d/1uPqYz0mn2_UpmmmrFm8xrRWF9bikPV7t/view?usp=sharing)

## Repositorio del backend

https://github.com/krinfyw/backend-fullstack-moviles
