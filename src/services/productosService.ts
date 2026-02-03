/**
 * Servicio para gestionar operaciones CRUD de productos
 * Maneja la comunicación con la API REST de productos
 */
import type { Producto } from '../types/Producto'

// URL base de la API para productos
const URL_API = 'http://localhost:3001/productos'

/**
 * Obtiene la lista completa de productos desde la API
 * @returns Promise con array de productos
 * @throws Error si la petición falla
 */
export const obtenerProductos = async (): Promise<Producto[]> => {
  const respuesta = await fetch(URL_API)
  if (!respuesta.ok) {
    throw new Error('Error al obtener productos')
  }
  return respuesta.json()
}

/**
 * Crea un nuevo producto en la base de datos
 * @param producto - Datos del producto sin el ID (se asigna automáticamente)
 * @returns Promise con el producto creado
 */
export const crearProducto = async (
  producto: Omit<Producto, 'id'>
): Promise<Producto> => {
  const respuesta = await fetch(URL_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(producto)
  })
  return respuesta.json()
}

/**
 * Elimina un producto de la base de datos
 * @param id - ID del producto a eliminar
 */
export const eliminarProducto = async (id: number): Promise<void> => {
  await fetch(`${URL_API}/${id}`, {
    method: 'DELETE'
  })
}