/**
 * Interfaz que define la estructura de una entrada de inventario
 * Registra cuando se agregan productos al stock
 */
export interface Entrada {
  id: number                    // Identificador único de la entrada
  idProducto: number            // ID del producto que ingresa
  cantidad: number              // Cantidad de unidades que ingresan
  fecha: string                 // Fecha del registro en formato YYYY-MM-DD
}