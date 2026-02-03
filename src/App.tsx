/**
 * Componente principal de la aplicación
 * Configura el enrutamiento y la estructura de navegación
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LayoutPrincipal } from './components/LayoutPrincipal'
import Productos from './pages/Productos'
import Caducidad from './pages/Caducidad'
import Entradas from './pages/Entradas'
import Salidas from './pages/Salidas'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <BrowserRouter>
      <LayoutPrincipal>
        {/* Definición de rutas de la aplicación */}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/entradas" element={<Entradas />} />
          <Route path="/salidas" element={<Salidas />} />
          <Route path="/caducidad" element={<Caducidad />} />
        </Routes>
      </LayoutPrincipal>
    </BrowserRouter>
  )
}

export default App