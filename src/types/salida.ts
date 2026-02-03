/**
 * Interfaz que define la estructura de una salida de inventario
 * Registra cuando se retiran productos del stock
 */
export interface Salida {
  id: number                    // Identificador único de la salida
  idProducto: number            // ID del producto que sale
  cantidad: number              // Cantidad de unidades que salen
  fecha: string                 // Fecha del registro en formato YYYY-MM-DD
}