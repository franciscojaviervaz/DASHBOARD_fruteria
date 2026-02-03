/**
 * Página principal del Dashboard
 * Muestra estadísticas generales, productos por caducar y movimientos recientes
 * UX mejorado: diseño moderno, gradientes, iconos y mejor jerarquía visual
 * Actualizado con gráfica de pastel para salud del inventario (3 categorías)
 */

import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, message, Typography, Badge, Space, Empty } from 'antd'
import {
  WarningOutlined,
  BoxPlotOutlined,
  RiseOutlined,
  FallOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  PieChartOutlined
} from '@ant-design/icons'
import { Pie } from '@ant-design/plots'
import dayjs from 'dayjs'

import type { Producto } from '../types/Producto'
import type { Salida } from '../types/salida'
import { obtenerProductos } from '../services/productosService'

import frutastico_logo from '../assets/images/frutastico_logo.png'

const { Title, Text } = Typography

// Interfaz local para entradas
interface Entrada {
  id: number
  idProducto: number
  cantidad: number
  fecha: string
}

export default function Dashboard() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [entradas, setEntradas] = useState<Entrada[]>([])
  const [salidas, setSalidas] = useState<Salida[]>([])

  // ==================== CARGA DE DATOS ====================
  useEffect(() => {
    obtenerProductos()
      .then(setProductos)
      .catch(() => message.error('Error al cargar los productos'))

    fetch('http://localhost:3001/entradas')
      .then(res => res.json())
      .then(setEntradas)
      .catch(() => message.warning('No se pudieron cargar las entradas'))

    fetch('http://localhost:3001/salidas')
      .then(res => res.json())
      .then(setSalidas)
      .catch(() => message.warning('No se pudieron cargar las salidas'))
  }, [])

  // ==================== CÁLCULOS ====================
  const stockTotal = productos.reduce((suma, p) => suma + p.stock, 0)

  const productosCaducados = productos.filter(p =>
    dayjs(p.fechaCaducidad).diff(dayjs(), 'day') < 0
  )

  const productosPorCaducar = productos.filter(p => {
    const dias = dayjs(p.fechaCaducidad).diff(dayjs(), 'day')
    return dias >= 0 && dias <= 7
  })

  const productosSinProblemas = productos.filter(p =>
    dayjs(p.fechaCaducidad).diff(dayjs(), 'day') > 7
  )


  const productosActivos = productos.length - productosCaducados.length

  const totalEntradas = entradas.reduce((suma, e) => suma + e.cantidad, 0)
  const totalSalidas = salidas.reduce((suma, s) => suma + s.cantidad, 0)

  const entradasRecientes = [...entradas]
    .sort((a, b) => (a.fecha > b.fecha ? -1 : 1))
    .slice(0, 5)

  const salidasRecientes = [...salidas]
    .sort((a, b) => (a.fecha > b.fecha ? -1 : 1))
    .slice(0, 5)

  // Calcular porcentaje de salud del inventario
  const porcentajeSalud = productos.length > 0
    ? Math.round((productosActivos / productos.length) * 100)
    : 100

  // ==================== DATOS PARA GRÁFICA DE PASTEL (3 CATEGORÍAS) ====================
  const datosPastel = [
    { type: 'Inventario estable', value: productosSinProblemas.length }, // VERDE
    { type: 'Por caducar (≤7d)', value: productosPorCaducar.length }, // AMARILLO
    { type: 'Caducados', value: productosCaducados.length }, // ROJO
  ]


  const configPastel = {
    data: datosPastel,
    angleField: 'value',
    colorField: 'type',

    scale: {
      color: {
        range: [
          '#7bffedff', // verde pastel
          '#ffe58f',   // amarillo pastel
          '#fa4b77ff', // rojo pastel (coral)
        ],
      },
    },

    radius: 0.8,        // reduce el tamaño para que los labels no se salgan
    innerRadius: 0.3,   // pequeño hueco central, mejora la visualización tipo donut

    label: {
      type: 'spider',
      formatter: (datum: { type: string; value: number }) => {
        const total = datosPastel.reduce((sum, item) => sum + item.value, 0)
        const porcentaje = ((datum.value / total) * 100).toFixed(1)
        return `${datum.type}: ${datum.value} (${porcentaje}%)`
      },
      style: {
        fontSize: 14,
        fontWeight: 'bold',
      },
    },

    legend: {
      position: 'bottom',
    },

    interactions: [
      { type: 'element-active' } // resalta el sector al pasar el cursor
    ],
  }




  // ==================== COLUMNAS ====================
  const columnasCaducidad = [
    {
      title: 'Producto',
      dataIndex: 'nombre',
      key: 'nombre',
      render: (nombre: string) => (
        <Text strong style={{ fontSize: '14px' }}>{nombre}</Text>
      )
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      align: 'center' as const,
      render: (stock: number) => (
        <Badge
          count={stock}
          showZero
          style={{
            backgroundColor: stock > 10 ? '#52c41a' : stock > 5 ? '#faad14' : '#f5222d'
          }}
        />
      )
    },
    {
      title: 'Caducidad',
      dataIndex: 'fechaCaducidad',
      key: 'fechaCaducidad',
      render: (fecha: string) => {
        const ahora = dayjs()
        const caducidad = dayjs(fecha)
        const dias = caducidad.diff(ahora, 'day')
        const horas = caducidad.diff(ahora, 'hour')

        let color: string
        let texto: string
        let icon: React.ReactNode

        if (dias < 0) {
          color = 'error'
          texto = 'Caducado'
          icon = <WarningOutlined />
        } else if (dias === 0) {
          color = 'error'
          texto = horas > 0 ? `${horas}h restantes` : 'Caduca hoy'
          icon = <ClockCircleOutlined />
        } else if (dias <= 7) {
          color = 'warning'
          texto = `${dias} días`
          icon = <ClockCircleOutlined />
        } else {
          color = 'success'
          texto = `${dias} días`
          icon = <CheckCircleOutlined />
        }

        return (
          <Tag color={color} icon={icon} style={{ fontSize: '13px', padding: '4px 10px' }}>
            {texto}
          </Tag>
        )
      }
    },
    {
      title: 'Fecha',
      dataIndex: 'fechaCaducidad',
      key: 'fecha',
      render: (fecha: string) => (
        <Text type="secondary" style={{ fontSize: '13px' }}>
          {dayjs(fecha).format('DD/MM/YYYY')}
        </Text>
      )
    }
  ]

  const columnasMovimientos = [
    {
      title: 'Producto',
      dataIndex: 'idProducto',
      key: 'producto',
      render: (id: number) => {
        const producto = productos.find(p => p.id === id)
        return (
          <Text strong style={{ fontSize: '13px' }}>
            {producto?.nombre || 'Desconocido'}
          </Text>
        )
      }
    },
    {
      title: 'Cantidad',
      dataIndex: 'cantidad',
      key: 'cantidad',
      align: 'center' as const,
      render: (cantidad: number) => (
        <Badge
          count={cantidad}
          showZero
          style={{ backgroundColor: '#1677ff' }}
        />
      )
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      render: (fecha: string) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: '13px' }}>
            {dayjs(fecha).format('DD/MM/YYYY')}
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {dayjs(fecha).format('HH:mm')}
          </Text>
        </Space>
      )
    }
  ]

  // ==================== ESTILOS ====================
  const borderedCardStyle = (borderColor: string) => ({
    background: '#ffffff',
    border: `4px solid ${borderColor}`,
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  })

  const iconStyle = {
    fontSize: '32px',
    opacity: 0.9
  }

  // ==================== RENDER ====================
  return (
    <div style={{ padding: '8px' }}>
      {/* ==================== HEADER ==================== */}
      <header
        style={{
          marginBottom: 32,
          padding: '16px',
          background: 'linear-gradient(135deg, #023974 0%, #2e55d6 100%)',
          borderRadius: '16px',
          boxShadow: '0 8px 24px rgba(255, 255, 255, 0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
          {/* Logo a la izquierda */}
          <img
            src={frutastico_logo}
            alt="Logo"
            style={{ width: 200, height: 100, objectFit: 'contain' }}
          />

          {/* Texto del dashboard */}
          <div style={{ textAlign: 'left' }}>
            <Title level={1} style={{ margin: 0, color: '#fff', fontSize: '36px' }}>
              Dashboard de Inventario
            </Title>
            <Text style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)' }}>
              Monitorea el estado de tu inventario en tiempo real
            </Text>
          </div>
        </div>
      </header>



      {/* ==================== ESTADÍSTICAS PRINCIPALES ==================== */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card
            tabIndex={0}
            hoverable
            style={borderedCardStyle('#1677ff')}
            bodyStyle={{ padding: '24px' }}
          >
            <Statistic
              title={<Text style={{ color: '#595959', fontSize: '14px', fontWeight: 500 }}>Stock Total</Text>}
              value={stockTotal}
              valueStyle={{ color: '#1677ff', fontWeight: 'bold', fontSize: '32px' }}
              suffix={<Text style={{ color: '#1677ff', fontSize: '14px', fontWeight: 500 }}>unidades</Text>}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            tabIndex={0}
            hoverable
            style={borderedCardStyle('#52c41a')}
            bodyStyle={{ padding: '24px' }}
          >
            <Statistic
              title={<Text style={{ color: '#595959', fontSize: '14px', fontWeight: 500 }}>Productos Sin Caducar</Text>}
              value={productosActivos}
              prefix={<CheckCircleOutlined style={{ ...iconStyle, color: '#52c41a' }} aria-hidden />}
              valueStyle={{ color: '#52c41a', fontWeight: 'bold', fontSize: '32px' }}
              suffix={<Text style={{ color: '#52c41a', fontSize: '14px', fontWeight: 500 }}>de {productos.length}</Text>}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            tabIndex={0}
            hoverable
            style={borderedCardStyle('#faad14')}
            bodyStyle={{ padding: '24px' }}
          >
            <Statistic
              title={<Text style={{ color: '#595959', fontSize: '14px', fontWeight: 500 }}>Por Caducar (≤7d)</Text>}
              value={productosPorCaducar.length}
              prefix={<ClockCircleOutlined style={{ ...iconStyle, color: '#faad14' }} aria-hidden />}
              valueStyle={{ color: '#faad14', fontWeight: 'bold', fontSize: '32px' }}
              suffix={<Text style={{ color: '#faad14', fontSize: '14px', fontWeight: 500 }}>productos</Text>}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            tabIndex={0}
            hoverable
            style={borderedCardStyle(productosCaducados.length > 0 ? '#f5222d' : '#52c41a')}
            bodyStyle={{ padding: '24px' }}
          >
            <Statistic
              title={<Text style={{ color: '#595959', fontSize: '14px', fontWeight: 500 }}>Caducados</Text>}
              value={productosCaducados.length}
              prefix={<WarningOutlined style={{ ...iconStyle, color: productosCaducados.length > 0 ? '#f5222d' : '#52c41a' }} aria-hidden />}
              valueStyle={{ color: productosCaducados.length > 0 ? '#f5222d' : '#52c41a', fontWeight: 'bold', fontSize: '32px' }}
              suffix={<Text style={{ color: productosCaducados.length > 0 ? '#f5222d' : '#52c41a', fontSize: '14px', fontWeight: 500 }}>productos</Text>}
            />
          </Card>
        </Col>
      </Row>

      {/* ==================== SALUD DEL INVENTARIO Y PRODUCTOS POR CADUCAR (MISMO NIVEL) ==================== */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* SALUD DEL INVENTARIO - IZQUIERDA */}
        <Col xs={24} lg={12}>
          <Card
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              height: '100%'
            }}
            bodyStyle={{ padding: '24px' }}
          >
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Space align="center">
                <PieChartOutlined style={{ fontSize: '24px', color: porcentajeSalud >= 90 ? '#52c41a' : porcentajeSalud >= 70 ? '#faad14' : '#f5222d' }} />
                <Title level={4} style={{ margin: 0 }}>Salud del Inventario</Title>
              </Space>

              {/* Gráfica de Pastel */}
              <div style={{ height: 400, width: '100%', maxWidth: 400, margin: '0 auto' }}>
                <Pie {...configPastel} />
              </div>


              <div style={{
                padding: '16px',
                background: '#fafafa',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <Space direction="vertical" size={4}>
                  <Text strong style={{ fontSize: '16px', color: porcentajeSalud >= 90 ? '#52c41a' : porcentajeSalud >= 70 ? '#faad14' : '#f5222d' }}>
                    Salud del Inventario: {porcentajeSalud}%
                  </Text>
                  <Text type="secondary" style={{ fontSize: '13px' }}>
                    <Text strong style={{ color: '#63b7fc' }}>Inventario estable: {productosSinProblemas.length}</Text>
                    {' • '}
                    <Text strong style={{ color: '#faad14' }}>Por caducar: {productosPorCaducar.length}</Text>
                    {' • '}
                    <Text strong style={{ color: '#f5222d' }}>Caducados: {productosCaducados.length}</Text>
                    {' de un total de '}
                    <Text strong>{productos.length} productos</Text>
                  </Text>
                </Space>
              </div>
            </Space>
          </Card>
        </Col>

        {/* PRODUCTOS POR CADUCAR - DERECHA */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <WarningOutlined style={{ color: '#faad14', fontSize: '18px' }} />
                <Text strong style={{ fontSize: '16px' }}>Productos por Caducar o Caducados</Text>
              </Space>
            }
            extra={
              <Tag color={productosCaducados.length + productosPorCaducar.length > 0 ? 'warning' : 'success'}>
                {productosCaducados.length + productosPorCaducar.length} productos
              </Tag>
            }
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              height: '100%'
            }}
          >
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Productos vencidos o que caducan en los próximos 7 días
            </Text>

            <div tabIndex={0}>
              <Table
                aria-label="Tabla de productos próximos a caducar"
                columns={columnasCaducidad}
                dataSource={[...productosCaducados, ...productosPorCaducar]}
                rowKey="id"
                pagination={false}
                scroll={{ y: 400 }}
                locale={{
                  emptyText: (
                    <Empty
                      description="¡Excelente! No hay productos en riesgo de caducidad"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  )
                }}
                size="middle"
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* ==================== TOTALES DE MOVIMIENTOS (AZUL Y VERDE) ==================== */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Card
            style={{
              background: 'linear-gradient(135deg, #f0f5ff 0%, #d6e4ff 100%)',
              border: '3px solid #1677ff',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(22, 119, 255, 0.15)'
            }}
            bodyStyle={{ padding: '24px' }}
          >
            <Statistic
              title={<Text style={{ color: '#1677ff', fontSize: '14px', fontWeight: 600 }}>Total Entradas</Text>}
              value={totalEntradas}
              prefix={<RiseOutlined style={{ fontSize: '28px', color: '#1677ff' }} />}
              valueStyle={{ color: '#1677ff', fontSize: '32px', fontWeight: 'bold' }}
              suffix={<Text style={{ color: '#1677ff', fontSize: '14px', fontWeight: 500 }}>unidades</Text>}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            style={{
              background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
              border: '3px solid #52c41a',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(82, 196, 26, 0.15)'
            }}
            bodyStyle={{ padding: '24px' }}
          >
            <Statistic
              title={<Text style={{ color: '#52c41a', fontSize: '14px', fontWeight: 600 }}>Total Salidas</Text>}
              value={totalSalidas}
              prefix={<FallOutlined style={{ fontSize: '28px', color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a', fontSize: '32px', fontWeight: 'bold' }}
              suffix={<Text style={{ color: '#52c41a', fontSize: '14px', fontWeight: 500 }}>unidades</Text>}
            />
          </Card>
        </Col>
      </Row>

      {/* ==================== MOVIMIENTOS (AZUL Y VERDE) ==================== */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <RiseOutlined style={{ color: '#1677ff', fontSize: '18px' }} />
                <Text strong style={{ fontSize: '16px', color: '#1677ff' }}>Entradas Recientes</Text>
              </Space>
            }
            extra={<Tag color="blue">Últimos {entradasRecientes.length} registros</Tag>}
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              height: '100%'
            }}
          >
            <div tabIndex={0}>
              <Table
                aria-label="Tabla de entradas recientes"
                columns={columnasMovimientos}
                dataSource={entradasRecientes}
                rowKey="id"
                pagination={false}
                scroll={{ y: 240 }}
                locale={{
                  emptyText: (
                    <Empty
                      description="No hay entradas recientes"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  )
                }}
                size="middle"
              />
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <FallOutlined style={{ color: '#52c41a', fontSize: '18px' }} />
                <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>Salidas Recientes</Text>
              </Space>
            }
            extra={<Tag color="success">Últimos {salidasRecientes.length} registros</Tag>}
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              height: '100%'
            }}
          >
            <div tabIndex={0}>
              <Table
                aria-label="Tabla de salidas recientes"
                columns={columnasMovimientos}
                dataSource={salidasRecientes}
                rowKey="id"
                pagination={false}
                scroll={{ y: 240 }}
                locale={{
                  emptyText: (
                    <Empty
                      description="No hay salidas recientes"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  )
                }}
                size="middle"
              />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}