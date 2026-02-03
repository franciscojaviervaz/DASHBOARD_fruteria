/**
 * Página de registro de salidas de productos
 * Permite registrar el retiro de productos del inventario
 * y actualiza automáticamente el stock
 * Versión con diseño moderno actualizado
 */
import { useEffect, useState } from 'react'
import {
  Button, Card, Form, InputNumber, Select, message, Table, Typography, Space, Row, Col, Tag
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { MinusOutlined, ExportOutlined, HistoryOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

import type { Producto } from '../types/Producto'
import type { Salida } from '../types/salida'
import { obtenerProductos } from '../services/productosService'
import { crearSalida } from '../services/salidasService'

const { Title, Text } = Typography

export default function Salidas() {
  // Estados del componente
  const [productos, setProductos] = useState<Producto[]>([])
  const [salidas, setSalidas] = useState<Salida[]>([])
  const [cargando, setCargando] = useState(false)
  const [formulario] = Form.useForm()

  /**
   * Carga la lista de productos desde la API
   */
  const cargarProductos = async () => {
    try {
      const datos = await obtenerProductos()
      setProductos(datos)
    } catch {
      message.error('No se pudieron cargar los productos')
    }
  }

  /**
   * Carga el historial de salidas desde la API
   * Ordena por fecha descendente y luego por ID descendente (más recientes primero)
   */
  const cargarSalidas = async () => {
    setCargando(true)
    try {
      const respuesta = await fetch('http://localhost:3001/salidas')
      const datos: Salida[] = await respuesta.json()
      // Ordenar por fecha descendente (más reciente primero), y si son iguales, por ID descendente
      const datosOrdenados = datos.sort((a, b) => {
        // Usar dayjs para normalizar fechas con y sin hora
        const fechaA = dayjs(a.fecha).valueOf()
        const fechaB = dayjs(b.fecha).valueOf()
        
        // Si las fechas son diferentes, ordenar por fecha (más reciente primero)
        if (fechaB !== fechaA) {
          return fechaB - fechaA
        }
        
        // Si las fechas son iguales, ordenar por ID (más alto primero)
        return (b.id ?? 0) - (a.id ?? 0)
      })
      setSalidas(datosOrdenados)
    } catch {
      message.error('No se pudieron cargar las salidas')
    } finally {
      setCargando(false)
    }
  }

  /**
   * Carga productos y salidas al montar el componente
   */
  useEffect(() => {
    cargarProductos()
    cargarSalidas()
  }, [])

  /**
   * Maneja el envío del formulario de salida
   * Valida que haya stock suficiente antes de registrar
   */
  const alEnviar = async (valores: { idProducto: number; cantidad: number }) => {
    const producto = productos.find(p => p.id === valores.idProducto)
    if (!producto) return message.error('Producto no encontrado')
    if (valores.cantidad > producto.stock) return message.error('Cantidad mayor al stock disponible')

    try {
      await crearSalida(valores.idProducto, valores.cantidad)
      message.success('Salida registrada y stock actualizado')
      formulario.resetFields()
      await cargarProductos()
      await cargarSalidas()
    } catch {
      message.error('Error al registrar la salida')
    }
  }



  // Estadísticas rápidas
  const totalSalidas = salidas.length
  const totalUnidades = salidas.reduce((sum, s) => sum + s.cantidad, 0)
  const salidasHoy = salidas.filter(s => dayjs(s.fecha).isSame(dayjs(), 'day')).length

  // Definición de columnas para la tabla
  const columnas: ColumnsType<Salida> = [
    {
      title: 'Producto',
      dataIndex: 'idProducto',
      render: (id: number) => {
        const producto = productos.find(p => p.id === id)
        return <Text strong>{producto?.nombre || 'Desconocido'}</Text>
      }
    },
    {
      title: 'Cantidad',
      dataIndex: 'cantidad',
      align: 'center',
      render: (cantidad: number) => <Tag color="red" style={{ fontSize: 14 }}>-{cantidad}</Tag>
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      render: (fecha: string) => {
        const esHoy = dayjs(fecha).isSame(dayjs(), 'day')
        return (
          <Space direction="vertical" size={0}>
            <Text>{dayjs(fecha).format('DD/MM/YYYY')}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {dayjs(fecha).format('HH:mm')} {esHoy && <Tag color="blue">Hoy</Tag>}
            </Text>
          </Space>
        )
      }
    }
  ]

  return (
    <div style={{ padding: 8 }}>
      {/* HEADER */}
      <header style={{
        marginBottom: 24, padding: 24,
        background: 'linear-gradient(135deg, #023974 0%, #2e55d6 100%)',
        borderRadius: 16, boxShadow: '0 8px 24px rgba(255,77,79,0.25)'
      }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <div>
            <Title level={1} style={{ margin: 0, color: '#fff', fontSize: 32 }}>
              <ExportOutlined style={{ marginRight: 12 }} /> Salidas de Productos
            </Title>
            <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.9)' }}>
              Registra el retiro de productos del inventario
            </Text>
          </div>
        </Space>
      </header>

      {/* ESTADÍSTICAS */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card style={{ background: 'white', border: '3px solid #52c41a', borderRadius: 12 }}>
            <Text style={{ color: '#52c41a', fontSize: 13 }}>Total de Salidas</Text>
            <Title level={2} style={{ margin: 0, color: '#52c41a' }}>{totalSalidas}</Title>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ background: 'white', border: '3px solid #1677ff', borderRadius: 12 }}>
            <Text style={{ color: '#1677ff', fontSize: 13 }}>Unidades Retiradas</Text>
            <Title level={2} style={{ margin: 0, color: '#1677ff' }}>{totalUnidades}</Title>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ background: 'white', border: '3px solid #faad14', borderRadius: 12 }}>
            <Text style={{ color: '#faad14', fontSize: 13 }}>Salidas Hoy</Text>
            <Title level={2} style={{ margin: 0, color: '#faad14' }}>{salidasHoy}</Title>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* FORMULARIO DE REGISTRO */}
        <Col xs={24} lg={10}>
          <Card
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', height: '100%' }}
            title={
              <Space>
                <MinusOutlined style={{ color: '#52c41a' }} />
                <Text strong>Registrar Nueva Salida</Text>
              </Space>
            }
          >
            <Form
              form={formulario}
              layout="vertical"
              onFinish={alEnviar}
              style={{ marginTop: 16 }}
            >
              <Form.Item
                label="Producto"
                name="idProducto"
                rules={[{ required: true, message: 'Selecciona un producto' }]}
              >
                <Select
                  placeholder="Selecciona un producto"
                  size="large"
                  showSearch
                  optionFilterProp="children"
                  loading={productos.length === 0}
                >
                  {productos.map(producto => (
                    <Select.Option key={producto.id} value={producto.id}>
                      {producto.nombre}
                      <Tag
                        color={producto.stock > 50 ? 'green' : producto.stock > 20 ? 'orange' : 'red'}
                        style={{ marginLeft: 8 }}
                      >
                        Stock: {producto.stock}
                      </Tag>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                label="Cantidad a retirar"
                name="cantidad"
                rules={[
                  { required: true, message: 'Ingresa la cantidad' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const idProducto = getFieldValue('idProducto')
                      const producto = productos.find(p => p.id === idProducto)
                      if (!value || !producto || value <= producto.stock) {
                        return Promise.resolve()
                      }
                      return Promise.reject(
                        new Error(`Stock disponible: ${producto.stock}`)
                      )
                    }
                  })
                ]}
              >
                <InputNumber
                  min={1}
                  style={{ width: '100%' }}
                  size="large"
                  placeholder="Ej: 50"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                icon={<MinusOutlined />}
                style={{ width: '100%', fontWeight: 600 }}
              >
                Registrar Salida
              </Button>
            </Form>
          </Card>
        </Col>

        {/* TABLA DE HISTORIAL */}
        <Col xs={24} lg={14}>
          <Card
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            title={
              <Space>
                <HistoryOutlined style={{ color: '#1677ff' }} />
                <Text strong>Historial de Salidas</Text>
              </Space>
            }
          >
            <Table
              columns={columnas}
              dataSource={salidas}
              rowKey="id"
              loading={cargando}
              pagination={{
                pageSize: 8,
                showTotal: total => `Total: ${total} salidas`
              }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}