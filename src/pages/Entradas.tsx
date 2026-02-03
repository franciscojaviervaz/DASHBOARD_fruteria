/**
 * Página de registro de entradas de productos
 * Permite registrar el ingreso de productos al inventario
 * y actualiza automáticamente el stock
 * Versión con diseño moderno actualizado
 */
import { useEffect, useState } from 'react'
import {
    Button, Card, Form, InputNumber, Select, message, Table, Typography, Space, Row, Col, Tag
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { PlusOutlined, InboxOutlined, HistoryOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

import type { Producto } from '../types/Producto'
import type { Entrada } from '../types/entrada'
import { obtenerProductos } from '../services/productosService'
import { crearEntrada } from '../services/entradasService'

const { Title, Text } = Typography

export default function Entradas() {
    // Estados del componente
    const [productos, setProductos] = useState<Producto[]>([])
    const [entradas, setEntradas] = useState<Entrada[]>([])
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
     * Carga el historial de entradas desde la API
     * Ordena por fecha descendente y luego por ID descendente (más recientes primero)
     */
    const cargarEntradas = async () => {
        setCargando(true)
        try {
            const respuesta = await fetch('http://localhost:3001/entradas')
            const datos: Entrada[] = await respuesta.json()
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
            setEntradas(datosOrdenados)
        } catch {
            message.error('No se pudieron cargar las entradas')
        } finally {
            setCargando(false)
        }
    }

    /**
     * Carga productos y entradas al montar el componente
     */
    useEffect(() => {
        cargarProductos()
        cargarEntradas()
    }, [])

    /**
     * Maneja el envío del formulario de entrada
     * Registra la entrada y actualiza el stock del producto
     */
    const alEnviar = async (valores: { idProducto: number; cantidad: number }) => {
        try {
            await crearEntrada(valores.idProducto, valores.cantidad)
            message.success('Entrada registrada y stock actualizado')
            formulario.resetFields()
            await cargarProductos()
            await cargarEntradas()
        } catch {
            message.error('Error al registrar la entrada')
        }
    }

    // Estadísticas rápidas
    const totalEntradas = entradas.length
    const totalUnidades = entradas.reduce((sum, e) => sum + e.cantidad, 0)
    const entradasHoy = entradas.filter(e => dayjs(e.fecha).isSame(dayjs(), 'day')).length

    // Definición de columnas para la tabla
    const columnas: ColumnsType<Entrada> = [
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
            render: (cantidad: number) => <Tag color="green" style={{ fontSize: 14 }}>+{cantidad}</Tag>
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
                borderRadius: 16, boxShadow: '0 8px 24px rgba(82,196,26,0.25)'
            }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <div>
                        <Title level={1} style={{ margin: 0, color: '#fff', fontSize: 32 }}>
                            <InboxOutlined style={{ marginRight: 12 }} /> Entradas de Productos
                        </Title>
                        <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.9)' }}>
                            Registra el ingreso de productos al inventario
                        </Text>
                    </div>
                </Space>
            </header>

            {/* ESTADÍSTICAS */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={8}>
                    <Card style={{ background: 'white', border: '3px solid #52c41a', borderRadius: 12 }}>
                        <Text style={{ color: '#52c41a', fontSize: 13 }}>Total de Entradas</Text>
                        <Title level={2} style={{ margin: 0, color: '#52c41a' }}>{totalEntradas}</Title>
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: 'white', border: '3px solid #1677ff', borderRadius: 12 }}>
                        <Text style={{ color: '#1677ff', fontSize: 13 }}>Unidades Ingresadas</Text>
                        <Title level={2} style={{ margin: 0, color: '#1677ff' }}>{totalUnidades}</Title>
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: 'white', border: '3px solid #faad14', borderRadius: 12 }}>
                        <Text style={{ color: '#faad14', fontSize: 13 }}>Entradas Hoy</Text>
                        <Title level={2} style={{ margin: 0, color: '#faad14' }}>{entradasHoy}</Title>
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
                                <PlusOutlined style={{ color: '#52c41a' }} />
                                <Text strong>Registrar Nueva Entrada</Text>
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
                                >
                                    {productos.map(producto => (
                                        <Select.Option key={producto.id} value={producto.id}>
                                            {producto.nombre} 
                                            <Tag color="blue" style={{ marginLeft: 8 }}>
                                                Stock: {producto.stock}
                                            </Tag>
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            <Form.Item
                                label="Cantidad a ingresar"
                                name="cantidad"
                                rules={[{ required: true, message: 'Ingresa la cantidad' }]}
                            >
                                <InputNumber 
                                    min={1} 
                                    style={{ width: '100%' }} 
                                    size="large"
                                    placeholder="Ej: 100"
                                />
                            </Form.Item>

                            <Button 
                                type="primary" 
                                htmlType="submit" 
                                size="large"
                                icon={<PlusOutlined />}
                                style={{ width: '100%', fontWeight: 600 }}
                            >
                                Registrar Entrada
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
                                <Text strong>Historial de Entradas</Text>
                            </Space>
                        }
                    >
                        <Table
                            columns={columnas}
                            dataSource={entradas}
                            rowKey="id"
                            loading={cargando}
                            pagination={{ 
                                pageSize: 8,
                                showTotal: total => `Total: ${total} entradas`
                            }}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    )
}