/**
 * Interfaz que define la estructura de un producto
 * Utilizada en toda la aplicación para mantener consistencia de datos
 */
export interface Producto {
  id: number                    // Identificador único del producto
  nombre: string                // Nombre descriptivo del producto
  categoria: string             // Categoría a la que pertenece (ej: frutas, verduras)
  stock: number                 // Cantidad disponible en inventario
  precio: number                // Precio unitario del producto
  fechaCaducidad: string        // Fecha de vencimiento en formato YYYY-MM-DD
}