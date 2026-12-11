import { describe, it, expect } from 'vitest'
import { productoParaApi, validarProducto } from './validacionesProducto'

const valido = {
  codigo: 'GA099', categoriaId: '1', nombre: 'Guitarra de prueba', marca: 'Yamaha', modelo: 'X1',
  precio: '99990', stock: '5', descripcion: 'Solo para la prueba.', imagen: '', precioAnterior: '',
}

describe('validarProducto', () => {
  it('no devuelve errores con un producto válido', () => {
    expect(validarProducto(valido)).toEqual({})
  })

  it('rechaza un precio en 0 y un código repetido', () => {
    const productos = [{ id: 1, codigo: 'GA099' }]

    const errores = validarProducto({ ...valido, precio: '0' }, productos)

    expect(errores.precio).toBe('El precio debe ser mayor que 0.')
    expect(errores.codigo).toBe('Ese código ya existe.')
  })

  it('exige categoría y un precio anterior mayor al precio', () => {
    const errores = validarProducto({ ...valido, categoriaId: '', precioAnterior: '90000' })

    expect(errores.categoriaId).toBe('Elige una categoría.')
    expect(errores.precioAnterior).toBe('El precio anterior debe ser mayor que el precio actual.')
  })
})

describe('productoParaApi', () => {
  it('convierte el formulario al cuerpo que espera el backend', () => {
    expect(productoParaApi({ ...valido, codigo: ' GA099 ', precioAnterior: '120000' })).toEqual({
      codigo: 'GA099', categoriaId: 1, nombre: 'Guitarra de prueba', marca: 'Yamaha', modelo: 'X1',
      precio: 99990, stock: 5, descripcion: 'Solo para la prueba.', imagen: '/img/logo.png', precioAnterior: 120000,
    })
  })

  it('deja el precio anterior en null si viene vacío', () => {
    expect(productoParaApi(valido).precioAnterior).toBeNull()
  })
})