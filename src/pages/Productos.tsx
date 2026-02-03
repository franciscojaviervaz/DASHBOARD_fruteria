/**
 * Página de gestión de productos
 * Permite crear, editar, listar y eliminar productos del inventario
 * Versión simplificada con diseño moderno
 */
import { useEffect, useState } from 'react'
import {
    Button, Table, Modal, Form, Input, InputNumber, DatePicker,
    message, Select, Space, Card, Typography, Tag, Row, Col
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { PlusOutlined, EditOutlined, DeleteOutlined, ShoppingOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

import type { Producto } from '../types/Producto'
import { obtenerProductos, crearProducto, eliminarProducto } from '../services/productosService'

const { Title, Text } = Typography

const Productos = () => {
    const [productos, setProductos] = useState<Producto[]>([])
    const [cargando, setCargando] = useState(false)
    const [modalAbierto, setModalAbierto] = useState(false)
    const [productoEditando, setProductoEditando] = useState<Producto | null>(null)
    const [categorias, setCategorias] = useState<string[]>([])
    const [modalCategoriaAbierto, setModalCategoriaAbierto] = useState(false)
    const [nuevaCategoria, setNuevaCategoria] = useState('')
    const [formulario] = Form.useForm()

    // Cargar categorías desde localStorage
    const cargarCategorias = () => {
        const categoriasGuardadas = localStorage.getItem('categorias')
        if (categoriasGuardadas) {
            setCategorias(JSON.parse(categoriasGuardadas))
        }
    }

    // Guardar categorías en localStorage
    const guardarCategoriasEnStorage = (cats: string[]) => {
        localStorage.setItem('categorias', JSON.stringify(cats))
    }

    // Cargar productos
    const cargarProductos = async () => {
        setCargando(true)
        try {
            const datos = await obtenerProductos()
            // Invertir el orden para mostrar los más nuevos primero
            setProductos(datos.reverse())
            
            // Extraer categorías de productos existentes
            const categoriasDeProductos = Array.from(new Set(datos.map(p => p.categoria).filter(Boolean)))
            
            // Combinar con categorías guardadas (sin duplicados)
            const categoriasGuardadas = localStorage.getItem('categorias')
            const categoriasExistentes = categoriasGuardadas ? JSON.parse(categoriasGuardadas) : []
            const todasCategorias = Array.from(new Set([...categoriasExistentes, ...categoriasDeProductos]))
            
            setCategorias(todasCategorias)
            guardarCategoriasEnStorage(todasCategorias)
        } catch {
            message.error('Error al cargar productos')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarCategorias()
        cargarProductos()
    }, [])

    // Abrir modal para nuevo producto
    const abrirModal = () => {
        setProductoEditando(null)
        formulario.resetFields()
        setModalAbierto(true)
    }

    // Guardar producto (crear o editar)
    const guardarProducto = async () => {
        try {
            const valores = await formulario.validateFields()
            const productoFinal = {
                ...valores,
                fechaCaducidad: valores.fechaCaducidad.format('YYYY-MM-DD')
            }

            if (productoEditando) {
                await fetch(`http://localhost:3001/productos/${productoEditando.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...productoEditando, ...productoFinal })
                })
                message.success('Producto actualizado')
            } else {
                await crearProducto(productoFinal)
                message.success('Producto creado')
            }

            setModalAbierto(false)
            cargarProductos()
        } catch {
            message.error('Por favor completa todos los campos requeridos')
        }
    }

    // Eliminar producto con confirmación
    const eliminarProductoSeleccionado = (id: number, nombre: string) => {
        Modal.confirm({
            title: '¿Eliminar producto?',
            content: `¿Estás seguro de eliminar "${nombre}"?`,
            okText: 'Eliminar',
            okType: 'danger',
            cancelText: 'Cancelar',
            onOk: async () => {
                await eliminarProducto(id)
                message.success('Producto eliminado')
                cargarProductos()
            }
        })
    }

    // Editar producto existente
    const editarProducto = (producto: Producto) => {
        setProductoEditando(producto)
        formulario.setFieldsValue({ ...producto, fechaCaducidad: dayjs(producto.fechaCaducidad) })
        setModalAbierto(true)
    }

    // Guardar nueva categoría
    const guardarCategoria = () => {
        if (!nuevaCategoria.trim()) {
            message.error('Ingresa el nombre de la categoría')
            return
        }
        if (categorias.includes(nuevaCategoria.trim())) {
            message.warning('Esta categoría ya existe')
            return
        }
        
        const nuevasCategorias = [...categorias, nuevaCategoria.trim()]
        setCategorias(nuevasCategorias)
        guardarCategoriasEnStorage(nuevasCategorias)
        formulario.setFieldsValue({ categoria: nuevaCategoria.trim() })
        message.success('Categoría agregada')
        setNuevaCategoria('')
        setModalCategoriaAbierto(false)
    }

    // Estadísticas rápidas
    const totalStock = productos.reduce((sum, p) => sum + p.stock, 0)
    const valorInventario = productos.reduce((sum, p) => sum + (p.precio * p.stock), 0)

    // Columnas de la tabla
    const columnas: ColumnsType<Producto> = [
        { title: 'Producto', dataIndex: 'nombre', render: (n: string) => <Text strong>{n}</Text> },
        { title: 'Categoría', dataIndex: 'categoria', render: (c: string) => <Tag color="blue">{c}</Tag> },
        { title: 'Stock', dataIndex: 'stock', align: 'center', render: (s: number) => <Tag color={s>50?'green':s>20?'orange':'red'}>{s}</Tag> },
        { title: 'Precio', dataIndex: 'precio', render: (p: number) => <Text>${p.toFixed(2)}</Text> },
        { title: 'Caducidad', dataIndex: 'fechaCaducidad', render: (f: string) => {
            const dias = dayjs(f).diff(dayjs(), 'day')
            const color = dias<0?'red':dias<=7?'orange':'green'
            const texto = dias<0?'Caducado':dias===0?'Hoy':dias<=7?`${dias}d`:dayjs(f).format('DD/MM/YYYY')
            return <Tag color={color}>{texto}</Tag>
        }},
        { title: 'Acciones', align: 'center', render: (_, r) => (
            <Space size="small">
                <Button type="primary" icon={<EditOutlined />} onClick={()=>editarProducto(r)}>Editar</Button>
                <Button danger icon={<DeleteOutlined />} onClick={()=>eliminarProductoSeleccionado(r.id, r.nombre)}>Eliminar</Button>
            </Space>
        )}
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
                            <ShoppingOutlined style={{ marginRight: 12 }} /> Gestión de Productos
                        </Title>
                        <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.9)' }}>Administra el catálogo de tu inventario</Text>
                    </div>
                    <Button type="primary" size="large" icon={<PlusOutlined />} onClick={abrirModal}
                        style={{ background:'#fff', color:'#1677ff', border:'none', fontWeight:600 }}>Nuevo Producto</Button>
                </Space>
            </header>

            {/* ESTADÍSTICAS */}
            <Row gutter={[16,16]} style={{ marginBottom:24 }}>
                <Col xs={24} sm={8}>
                    <Card style={{ background:'white', border:'3px solid #1677ff', borderRadius:12 }}>
                        <Text style={{ color:'#1677ff', fontSize:13 }}>Total de Productos</Text>
                        <Title level={2} style={{ margin:0, color:'#1677ff' }}>{productos.length}</Title>
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background:'white', border:'3px solid #53c41a83', borderRadius:12 }}>
                        <Text style={{ color:'#52c41a', fontSize:13 }}>Stock Total</Text>
                        <Title level={2} style={{ margin:0, color:'#52c41a' }}>{totalStock}</Title>
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background:'white', border:'3px solid #faad14', borderRadius:12 }}>
                        <Text style={{ color:'#faad14', fontSize:13 }}>Valor del Inventario</Text>
                        <Title level={2} style={{ margin:0, color:'#faad14' }}>${valorInventario.toFixed(2)}</Title>
                    </Card>
                </Col>
            </Row>

            {/* TABLA */}
            <Card style={{ borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
                <Title level={4} style={{ marginBottom:16 }}>Catálogo de Productos</Title>
                <Table columns={columnas} dataSource={productos} rowKey="id" loading={cargando} 
                    pagination={{ pageSize:10, showTotal: total => `Total: ${total} productos` }} />
            </Card>

            {/* MODAL PRODUCTO */}
            <Modal title={productoEditando ? 'Editar Producto':'Nuevo Producto'} open={modalAbierto} 
                onOk={guardarProducto} onCancel={()=>setModalAbierto(false)} 
                okText={productoEditando?'Actualizar':'Crear'}>
                <Form form={formulario} layout="vertical" style={{ marginTop:24 }}>
                    <Form.Item 
                        label="Nombre del Producto" 
                        name="nombre" 
                        rules={[{ 
                            required: true, 
                            message: 'Por favor ingresa el nombre del producto' 
                        }]}
                    >
                        <Input placeholder="Ej: Manzana Gala" />
                    </Form.Item>
                    <Form.Item 
                        label="Categoría" 
                        name="categoria" 
                        rules={[{ 
                            required: true, 
                            message: 'Por favor selecciona una categoría' 
                        }]}
                    >
                        <Select 
                            placeholder="Selecciona una categoría"
                            dropdownRender={(menu) => (
                                <>
                                    {menu}
                                    <div style={{ padding: '8px', borderTop: '1px solid #d9d9d9' }}>
                                        <Button 
                                            type="link" 
                                            icon={<PlusOutlined />} 
                                            onClick={() => setModalCategoriaAbierto(true)}
                                            style={{ width: '100%' }}
                                        >
                                            Agregar nueva categoría
                                        </Button>
                                    </div>
                                </>
                            )}
                        >
                            {categorias.map(cat=><Select.Option key={cat} value={cat}>{cat}</Select.Option>)}
                        </Select>
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item 
                                label="Cantidad en Stock" 
                                name="stock" 
                                rules={[{ 
                                    required: true, 
                                    message: 'Ingresa la cantidad' 
                                }]}
                            >
                                <InputNumber min={0} style={{ width:'100%' }} placeholder="0" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item 
                                label="Precio Unitario" 
                                name="precio" 
                                rules={[{ 
                                    required: true, 
                                    message: 'Ingresa el precio' 
                                }]}
                            >
                                <InputNumber min={0} precision={2} style={{ width:'100%' }} prefix="$" placeholder="0.00" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item 
                        label="Fecha de Caducidad" 
                        name="fechaCaducidad" 
                        rules={[{ 
                            required: true, 
                            message: 'Selecciona la fecha de caducidad' 
                        }]}
                    >
                        <DatePicker 
                            style={{ width:'100%' }} 
                            format="DD/MM/YYYY"
                            placeholder="Selecciona una fecha" 
                        />
                    </Form.Item>
                </Form>
            </Modal>

            {/* MODAL CATEGORÍA */}
            <Modal 
                title="Agregar Nueva Categoría" 
                open={modalCategoriaAbierto} 
                onOk={guardarCategoria} 
                onCancel={()=>setModalCategoriaAbierto(false)}
                okText="Agregar"
                cancelText="Cancelar"
            >
                <Input 
                    placeholder="Ej: Frutas, Verduras, Lácteos..." 
                    value={nuevaCategoria} 
                    onChange={(e)=>setNuevaCategoria(e.target.value)} 
                    onPressEnter={guardarCategoria} 
                    style={{ marginTop:16 }} 
                />
            </Modal>
        </div>
    )
}

export default Productos