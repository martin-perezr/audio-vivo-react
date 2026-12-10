# Sonido Vivo · audio-vivo-team

Tienda online de instrumentos y equipos musicales de **Sonido Vivo** (Viña del Mar, Región de Valparaíso), hecha en React para **DSY1104 Desarrollo Fullstack II** (Duoc UC, 2026). Caso: Forma B.

Es el sitio del Parcial 1 pasado a React, ordenado con Atomic Design y con Bootstrap para el diseño responsivo. En el Parcial 3 se conectó con una API REST en Spring Boot, desplegada en AWS EC2 con MySQL en RDS:

- **Desde la API (MySQL):** registro, JWT, usuarios, catálogo y categorías, administración de productos, stock, compras, historial, comprobantes y seguimiento de despachos.
- **En el navegador (`localStorage`):** carrito y mensajes de contacto. Los datos de productos y pedidos de las pantallas actuales se consultan y guardan en la API. Los servicios y contextos locales antiguos se conservan como código legado y para sus pruebas, fuera del flujo principal.
- La sesión (con el token) se guarda en `sessionStorage` y dura 60 minutos.

## Integrantes

- Santiago Matheo (san.matheoa@duocuc.cl)
- Vicente Aninao (vi.aninao@duocuc.cl)
- Martín Pérez (mart.perezr@duocuc.cl)

## Qué hace

**Tienda (parte pública)**

- Inicio con un video promocional y accesos a las 10 categorías.
- Catálogo de 51 productos con filtro por categoría y detalle de cada producto.
- Carrito: agregar, cambiar cantidades, quitar y vaciar. Un producto sin stock no se puede agregar y nunca se agregan más unidades que el stock. El carrito se mantiene al recargar la página.
- Checkout con despacho a domicilio o retiro en tienda, y pantallas de compra exitosa y de compra fallida. Al confirmar, el stock baja.
- Mis pedidos, con el estado de cada pedido (en preparación, despachado o entregado).
- Registro e inicio de sesión con validaciones propias (sin `alert()`) y la sesión en el menú.
- Formulario Contáctanos validado.

**Panel de administración**

- Resumen con productos, stock crítico y unidades en bodega.
- Productos desde MySQL: crear, editar, desactivar con confirmación y reactivar. El formulario utiliza las categorías de la API.
- Productos con stock crítico (3 unidades o menos).
- Historial de pedidos reales por cliente y comprobante imprimible.
- Administración de categorías y usuarios por API.

**Panel de gestión (ADMIN y VENDEDOR)**

- Pedidos reales con filtros por estado y comprobante imprimible.
- Avances de preparación a despacho y entrega; retiro pasa directamente a entregado.
- Código de seguimiento obligatorio al despachar, y consulta de las fechas de despacho y entrega.
- Consulta y actualización de stock, incluidos indicadores de stock crítico.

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

Luego hay que volver a iniciar sesión para que el token traiga el nuevo rol

Los cambios del catálogo, productos y pedidos deben hacerse en la API/MySQL; modificar `src/data` o borrar `localStorage` no actualiza esos datos. El carrito permanece local y puede contener cantidades anteriores: al comprar, el servidor vuelve a validar disponibilidad y stock.

## Rutas

| Ruta | Página |
| --- | --- |
| `/` | Inicio |
| `/catalogo` y `/categoria/:slug` | Catálogo, completo o filtrado por categoría |
| `/producto/:id` | Detalle de un producto |
| `/carrito` | Carrito |
| `/checkout` | Confirmar la compra |
| `/compra-exitosa` y `/compra-fallida` | Resultado de la compra |
| `/mis-pedidos` | Pedidos del cliente con sesión y seguimiento |
| `/mis-pedidos/:id` | Comprobante propio del cliente |
| `/login` y `/registro` | Iniciar sesión y crear cuenta |
| `/contacto` | Contáctanos |
| `/admin` | Resumen del panel |
| `/admin/productos` | CRUD de productos |
| `/admin/criticos` | Stock crítico |
| `/admin/historial` | Historial de pedidos por cliente |
| `/admin/pedidos/:id` | Comprobante de un pedido |
| `/admin/usuarios` | Administrar usuarios (listar, crear, editar, desactivar y reactivar) |
| `/admin/categorias` | Administrar categorías |
| `/gestion/pedidos` | Pedidos y filtros por estado (ADMIN/VENDEDOR) |
| `/gestion/pedidos/:id` | Detalle, comprobante y cambio de estado (ADMIN/VENDEDOR) |
| `/gestion/stock` | Consulta y actualización de stock (ADMIN/VENDEDOR) |
| cualquier otra | Página no encontrada |

## Estructura del proyecto

Los componentes siguen Atomic Design. Los datos y sus operaciones van fuera de `components`, en `services` (llamadas a la API y datos locales), `context` (estado compartido) y `utils` (reglas de negocio).

```
src/
├── components/
│   ├── atoms/        Boton, CampoTexto, ContadorCantidad, EtiquetaStock, Precio, Selector
│   ├── molecules/    CampoFormulario, EstadoPedido, FiltroCategoria, ItemCarrito, Login,
│   │                 TarjetaCategoria, TarjetaProducto, TarjetaResumen
│   ├── organisms/    CarruselCategorias, CatalogoProductos, ComprobantePedido, Footer,
│   │                 FormularioCheckout, FormularioContacto, FormularioProducto,
│   │                 FormularioRegistro, Navbar, ResumenCompra, TablaHistorial, TablaProductos
│   └── templates/    PlantillaPublica, PlantillaAdmin
├── pages/            Inicio, Catalogo, DetalleProducto, Carrito, Checkout, ResultadoCompra,
│   │                 MisPedidos, InicioSesion, Registro, Contacto, NoEncontrada
│   └── admin/        AdminDashboard, AdminProductos, AdminCriticos, AdminHistorial, AdminComprobante, AdminUsuarios
├── context/          CarritoContext; ProductosContext legado, fuera del flujo principal
├── services/         authApi (Axios), usuarioService, categoriaService, adminProductoService,
│                     gestionService, contactoService; productoService y pedidoService legados
├── hooks/            useTituloPagina, useCategorias, useProductosAdmin
├── utils/            Validaciones, carrito, checkout, formatoPrecio, historial, stock,
│                     validacionesProducto
├── data/             productos.json (51), categorias.json (10), usuarios.json
└── setupTests.js     carga jest-dom antes de las pruebas
```

## Cómo trabajamos en Git

Cada integrante trabaja en su propia rama y la une a `main` con un Pull Request. Antes de integrar se ejecutan `npm run lint`, `npm run test:run` y `npm run build`. El workflow de frontend comprueba estos pasos en los Pull Requests. Estas pruebas no sustituyen la aceptación contra EC2/RDS.

## Material complementario

Carpeta de Drive con los documentos de la Evaluación Parcial 2 (ERS versión 2 e informe de pruebas y cobertura):
https://drive.google.com/drive/folders/1_-dlkS4pMDy27in66swgM5de4C8gpkc1?usp=drive_link

## Repositorio del backend

https://github.com/krinfyw/backend-fullstack-moviles

## Comprobación de la integración administrativa

1. Con ADMIN, crear y editar un producto usando una categoría de la API; recargar y verificar los cambios en el catálogo.
2. Desactivar el producto, comprobar que desaparece del catálogo y reactivarlo desde el panel.
3. Comprar con un CLIENTE; comprobar el stock real en Resumen, Stock crítico y Gestión de stock, usando Actualizar si la pantalla ya estaba abierta.
4. En Historial, seleccionar cada cliente y abrir su comprobante; los pedidos locales antiguos no deben aparecer.
5. Con VENDEDOR, gestionar pedidos y stock y confirmar que no puede abrir usuarios, categorías ni el CRUD administrativo de productos.
6. Verificar despacho con seguimiento, retiro sin despacho y rechazo de transiciones inválidas.

La base de datos necesita las migraciones del backend, incluida V5 para seguimiento. Las URLs públicas, la rotación de credenciales y las evidencias del EFT se verifican con el responsable del despliegue; no se infieren del código.
