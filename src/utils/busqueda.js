function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function buscarProductos(productos, consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean)

  if (palabras.length === 0) return productos

  return productos.filter((producto) => {
    const texto = normalizar(
      [
        producto.nombre,
        producto.marca,
        producto.modelo,
        producto.codigo,
        producto.categoria,
      ].join(' '),
    )

    return palabras.every((palabra) => texto.includes(palabra))
  })
}