import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  ShoppingOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'
import { Link, useLocation } from 'react-router-dom' // 1. Importar useLocation

import frutitas from '../assets/images/frutitas.png'

const { Sider, Content } = Layout

interface PropiedadesLayout {
  children: React.ReactNode
}

export const LayoutPrincipal = ({ children }: PropiedadesLayout) => {
  // 2. Obtener la ubicación actual
  const location = useLocation();

  // 3. Determinar la key activa basada en la ruta
  // Si la ruta es "/" usamos "dashboard", de lo contrario quitamos el "/" inicial
  const selectedKey = location.pathname === '/' 
    ? 'dashboard' 
    : location.pathname.substring(1);

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      <Sider
        collapsible
        width={250}
        style={{
          backgroundColor: '#274fd1', 
          backgroundImage: 'linear-gradient(135deg, #00162e 0%, #274fd1 100%)',
          height: '100vh',
          position: 'sticky',
          top: 0,
          left: 0,
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <style>
          {/* ... Tus estilos se mantienen igual ... */}
        </style>

        <div style={{ padding: '24px 16px', textAlign: 'center' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: '15%', width: 50, height: 50, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={frutitas} alt="Logo" style={{ width: 50, height: 50, objectFit: 'contain' }} />
          </div>
        </div>

        <Menu
          mode="inline"
          theme="dark"
          // 4. Cambiar defaultSelectedKeys por selectedKeys
          selectedKeys={[selectedKey]} 
          style={{ 
            flex: 1,
            borderRight: 0,
            backgroundColor: 'transparent' 
          }}
          items={[
            { key: 'dashboard', icon: <DashboardOutlined />, label: <Link to="/">Dashboard</Link> },
            { key: 'productos', icon: <ShoppingOutlined />, label: <Link to="/productos">Productos</Link> },
            { key: 'entradas', icon: <ArrowDownOutlined />, label: <Link to="/entradas">Entradas</Link> },
            { key: 'salidas', icon: <ArrowUpOutlined />, label: <Link to="/salidas">Salidas</Link> },
            { key: 'caducidad', icon: <ClockCircleOutlined />, label: <Link to="/caducidad">Caducidad</Link> },
          ]}
        />
      </Sider>

      <Layout style={{ backgroundColor: '#f0f2f5' }}>
        <Content style={{ margin: '24px 16px', minHeight: 280 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}