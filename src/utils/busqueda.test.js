import { describe, expect, it } from 'vitest'
import { buscarProductos } from './busqueda'

const productos = [
  {
    id: 1,
    codigo: 'GA001',
    nombre: 'Guitarra Acústica Folk',
    marca: 'Yamaha',
    modelo: 'F310',
    categoria: 'Guitarras Acústicas',
  },
  {
    id: 2,
    codigo: 'BT001',
    nombre: 'Batería Acústica',
    marca: 'Pearl',
    modelo: 'Roadshow',
    categoria: 'Baterías',
  },
  {
    id: 3,
    codigo: 'AM001',
    nombre: 'Amplificador',
    marca: 'Fender',
    modelo: 'Frontman',
    categoria: 'Amplificadores',
  },
]

describe('buscarProductos', () => {
  it('sin texto devuelve todos', () => {
    expect(buscarProductos(productos, '  ')).toHaveLength(3)
  })

  it('ignora mayúsculas y tildes', () => {
    expect(buscarProductos(productos, 'ACUSTICA').map((p) => p.id)).toEqual([
      1, 2,
    ])
  })

  it('busca por marca, código o modelo y exige todas las palabras', () => {
    expect(buscarProductos(productos, 'fender').map((p) => p.id)).toEqual([3])
    expect(buscarProductos(productos, 'ga001').map((p) => p.id)).toEqual([1])
    expect(buscarProductos(productos, 'acustica pearl').map((p) => p.id)).toEqual([
      2,
    ])
  })
})