/**
 * Página de control de caducidad de productos
 * Muestra el estado de caducidad de todos los productos
 * con etiquetas de color según su estado (vigente, por caducar, caducado)
 * Versión con diseño moderno actualizado
 */
import { useEffect, useState } from 'react'
import { Table, Tag, Card, Typography, Space, Row, Col } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ClockCircleOutlined, WarningOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

import type { Producto } from '../types/Producto'
import { obtenerProductos } from '../services/productosService'

const { Title, Text } = Typography

const Caducidad = () => {
    // Estado para almacenar los productos
    const [productos, setProductos] = useState<Producto[]>([])
    const [cargando, setCargando] = useState(false)

    /**
     * Carga la lista de productos al montar el componente
     */
    useEffect(() => {
        setCargando(true)
        obtenerProductos()
            .then(setProductos)
            .finally(() => setCargando(false))
    }, [])

    /**
     * Determina el estado de caducidad de un producto
     * y retorna un Tag con el color y texto correspondiente
     * Muestra horas cuando quedan menos de 24 horas
     * 
     * @param fecha - Fecha de caducidad en formato YYYY-MM-DD
     * @returns Componente Tag con el estado de caducidad
     */
    const obtenerEstadoCaducidad = (fecha: string) => {
        const ahora = dayjs()
        const fechaCaducidad = dayjs(fecha)
        const diasRestantes = fechaCaducidad.diff(ahora, 'day')
        const horasRestantes = fechaCaducidad.diff(ahora, 'hour')

        // Producto caducado (fecha pasada)
        if (diasRestantes < 0) {
            return <Tag color="red" icon={<CloseCircleOutlined />} style={{ fontSize: 13 }}>Caducado</Tag>
        }
        
        // Menos de 24 horas, mostrar en horas
        if (diasRestantes === 0) {
            return (
                <Tag color="red" icon={<WarningOutlined />} style={{ fontSize: 13 }}>
                    {horasRestantes > 0 ? `${horasRestantes}h restantes` : 'Caduca hoy'}
                </Tag>
            )
        }
        
        // Producto por caducar (≤ 7 días)
        if (diasRestantes <= 7) {
            return (
                <Tag color="gold" icon={<WarningOutlined />} style={{ fontSize: 13 }}>
                    {diasRestantes}d restantes
                </Tag>
            )
        }
        
        // Producto vigente (> 7 días)
        return (
            <Tag color="green" icon={<CheckCircleOutlined />} style={{ fontSize: 13 }}>
                {diasRestantes}d restantes
            </Tag>
        )
    }

    // Estadísticas de caducidad
    const ahora = dayjs()
    const caducados = productos.filter(p => dayjs(p.fechaCaducidad).diff(ahora, 'day') < 0).length
    const porCaducar = productos.filter(p => {
        const dias = dayjs(p.fechaCaducidad).diff(ahora, 'day')
        return dias >= 0 && dias <= 7
    }).length
    const vigentes = productos.filter(p => dayjs(p.fechaCaducidad).diff(ahora, 'day') > 7).length

    // Definición de columnas de la tabla
    const columnas: ColumnsType<Producto> = [
        {
            title: 'Producto',
            dataIndex: 'nombre',
            render: (nombre: string) => <Text strong>{nombre}</Text>
        },
        {
            title: 'Categoría',
            dataIndex: 'categoria',
            render: (categoria: string) => <Tag color="blue">{categoria}</Tag>
        },
        {
            title: 'Stock',
            dataIndex: 'stock',
            align: 'center',
            render: (stock: number) => (
                <Tag color={stock > 50 ? 'green' : stock > 20 ? 'orange' : 'red'}>
                    {stock}
                </Tag>
            )
        },
        {
            title: 'Fecha de Caducidad',
            dataIndex: 'fechaCaducidad',
            render: (fecha: string) => {
                const esHoy = dayjs(fecha).isSame(dayjs(), 'day')
                return (
                    <Space direction="vertical" size={0}>
                        <Text>{dayjs(fecha).format('DD/MM/YYYY')}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            {esHoy && <Tag color="blue">Hoy</Tag>}
                        </Text>
                    </Space>
                )
            }
        },
        {
            title: 'Estado',
            align: 'center',
            render: (_, registro) => obtenerEstadoCaducidad(registro.fechaCaducidad)
        }
    ]

    return (
        <div style={{ padding: 8 }}>
            {/* HEADER */}
            <header style={{
                marginBottom: 24, padding: 24,
                background: 'linear-gradient(135deg, #023974 0%, #2e55d6 100%)',
                borderRadius: 16, boxShadow: '0 8px 24px rgba(22,119,255,0.25)'
            }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <div>
                        <Title level={1} style={{ margin: 0, color: '#fff', fontSize: 32 }}>
                            <ClockCircleOutlined style={{ marginRight: 12 }} /> Control de Caducidad
                        </Title>
                        <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.9)' }}>
                            Monitorea el estado de caducidad de tus productos
                        </Text>
                    </div>
                </Space>
            </header>

            {/* ESTADÍSTICAS */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={8}>
                    <Card style={{ background: 'white', border: '3px solid #52c41a', borderRadius: 12 }}>
                        <Space>
                            <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                            <div>
                                <Text style={{ color: '#52c41a', fontSize: 13, display: 'block' }}>
                                    Productos Vigentes
                                </Text>
                                <Title level={2} style={{ margin: 0, color: '#52c41a' }}>
                                    {vigentes}
                                </Title>
                            </div>
                        </Space>
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: 'white', border: '3px solid #faad14', borderRadius: 12 }}>
                        <Space>
                            <WarningOutlined style={{ fontSize: 24, color: '#faad14' }} />
                            <div>
                                <Text style={{ color: '#faad14', fontSize: 13, display: 'block' }}>
                                    Por Caducar (≤7 días)
                                </Text>
                                <Title level={2} style={{ margin: 0, color: '#faad14' }}>
                                    {porCaducar}
                                </Title>
                            </div>
                        </Space>
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: 'white', border: '3px solid #ff4d4f', borderRadius: 12 }}>
                        <Space>
                            <CloseCircleOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
                            <div>
                                <Text style={{ color: '#ff4d4f', fontSize: 13, display: 'block' }}>
                                    Productos Caducados
                                </Text>
                                <Title level={2} style={{ margin: 0, color: '#ff4d4f' }}>
                                    {caducados}
                                </Title>
                            </div>
                        </Space>
                    </Card>
                </Col>
            </Row>

            {/* TABLA */}
            <Card style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <Title level={4} style={{ marginBottom: 16 }}>
                    Estado de Caducidad de Productos
                </Title>
                <Table
                    columns={columnas}
                    dataSource={productos}
                    rowKey="id"
                    loading={cargando}
                    pagination={{
                        pageSize: 10,
                        showTotal: total => `Total: ${total} productos`
                    }}
                />
            </Card>
        </div>
    )
}

export default Caducidad