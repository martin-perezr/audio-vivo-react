export function validarProducto(datos, productos = [], idActual = null) {
  const errores = {}

  if (String(datos.codigo).trim() === '') errores.codigo = 'Ingresa el código.'
  if (String(datos.nombre).trim() === '') errores.nombre = 'Ingresa el nombre.'
  if (String(datos.marca).trim() === '') errores.marca = 'Ingresa la marca.'
  if (String(datos.descripcion ?? '').trim() === '') {
    errores.descripcion = 'Ingresa la descripción.'
  }
  if (!datos.categoriaId) errores.categoriaId = 'Elige una categoría.'

  if (!(Number(datos.precio) > 0)) {
    errores.precio = 'El precio debe ser mayor que 0.'
  }

  const stock = Number(datos.stock)
  if (datos.stock === '' || !Number.isInteger(stock) || stock < 0) {
    errores.stock = 'El stock debe ser un número entero mayor o igual a 0.'
  }

  if (
    datos.precioAnterior !== '' &&
    datos.precioAnterior != null &&
    !(Number(datos.precioAnterior) > Number(datos.precio))
  ) {
    errores.precioAnterior =
      'El precio anterior debe ser mayor que el precio actual.'
  }

  const codigo = String(datos.codigo).trim()
  if (
    !errores.codigo &&
    productos.some((p) => p.codigo === codigo && p.id !== idActual)
  ) {
    errores.codigo = 'Ese código ya existe.'
  }

  return errores
}

export function productoParaApi(datos) {
  const texto = (valor) => String(valor ?? '').trim()

  return {
    codigo: texto(datos.codigo),
    categoriaId: Number(datos.categoriaId),
    nombre: texto(datos.nombre),
    marca: texto(datos.marca),
    modelo: texto(datos.modelo) || null,
    precio: Number(datos.precio),
    stock: Number(datos.stock),
    descripcion: texto(datos.descripcion),
    imagen: texto(datos.imagen) || '/img/logo.png',
    precioAnterior:
      datos.precioAnterior === '' || datos.precioAnterior == null
        ? null
        : Number(datos.precioAnterior),
  }
}