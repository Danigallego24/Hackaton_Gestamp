"use client"

import { useState, useEffect } from "react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from "recharts"
import { TrendingUp, Activity, Layers, Loader2, AlertTriangle, Target } from "lucide-react"

// Configuración de la API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"

interface AuditoriaItem {
  PAIS_DETECTADO: string
  UNIT_CLEAN: string
  PROVEEDOR_CLEAN: string
  EVIDENCIA_DEL_CATALOGO: string
  Total_Pedidos_Incorrectos: string
  Total_Dinero_Fugado: string
}

interface EstrategiaItem {
  ESTRATEGIA: string
  PAIS_DETECTADO: string
  PROVEEDOR_CLEAN: string
  Pedidos_Totales: string | number
  Gasto_Total: string | number
  Num_Plantas: string | number
  Num_Regiones: string | number
  Detalle_Regiones: string
  Top_Articulos: string
}

interface VariacionItem {
  PAIS_DETECTADO: string
  PROVEEDOR_CLEAN: string
  Cluster_ID_IA: string
  Nombre_Estandarizado: string
  REGION_DETECTADA: string
  Sobrecoste_Promedio_Pedido: string | number
  Num_Pedidos: string | number
}

// NUEVAS INTERFACES para los datos de precios
interface VariacionPrecioMaterial {
  name: string
  min: number
  max: number
  avg: number
  variacion: number
  num_precios: number
}

interface DesviacionPrecio {
  name: string
  mean: number
  stdDev: number
  cv: number
  num_compras: number
  gap_ahorro: number
}

// Función para convertir string europeo a número
const parseEuropeanNumber = (value: string | number): number => {
  if (typeof value === 'number') return value
  if (!value) return 0
  return parseFloat(value.toString().replace(',', '.')) || 0
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass p-3 rounded-lg border border-white/10">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-sm text-blue-400">
          {payload[0].value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EUR
        </p>
      </div>
    )
  }
  return null
}

export function AnalyticsDashboard() {
  // Estados para datos
  const [rawData, setRawData] = useState<AuditoriaItem[]>([])
  const [estrategiaData, setEstrategiaData] = useState<EstrategiaItem[]>([])
  const [variacionData, setVariacionData] = useState<VariacionItem[]>([])
  // NUEVOS ESTADOS para datos de precios
  const [variacionPreciosData, setVariacionPreciosData] = useState<VariacionPrecioMaterial[]>([])
  const [desviacionPrecioData, setDesviacionPrecioData] = useState<DesviacionPrecio[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Estados para los filtros (mantener los existentes)
  const [filtroGrafica1, setFiltroGrafica1] = useState<string>("Todos")
  const [filtroGrafica2, setFiltroGrafica2] = useState<string>("Todos")
  const [selectedPais, setSelectedPais] = useState<string>("Todos")
  const [filtroGrafica4, setFiltroGrafica4] = useState<string>("Todos")
  // NUEVOS FILTROS para gráficas de precios
  const [filtroGrafica9, setFiltroGrafica9] = useState<string>("Todos")
  const [filtroGrafica10, setFiltroGrafica10] = useState<string>("Todos")
  const [loadingPrecios, setLoadingPrecios] = useState(false)

  // Fetch data principal
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      try {
        const [auditoriaRes, estrategiaRes, variacionRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/auditoria`),
          fetch(`${API_BASE_URL}/api/estrategia`),
          fetch(`${API_BASE_URL}/api/variacion`)
        ])
        
        if (!auditoriaRes.ok || !estrategiaRes.ok || !variacionRes.ok) {
          throw new Error('Failed to fetch data from one or more endpoints')
        }
        
        const [auditoriaItems, estrategiaItems, variacionItems] = await Promise.all([
          auditoriaRes.json(),
          estrategiaRes.json(),
          variacionRes.json()
        ])
        
        setRawData(auditoriaItems)
        setEstrategiaData(estrategiaItems)
        setVariacionData(variacionItems)
        
      } catch (err) {
        console.error('Error fetching data:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // NUEVO: Fetch datos de precios cuando cambien los filtros
useEffect(() => {
  const fetchDatosPrecios = async () => {
    setLoadingPrecios(true)
    try {
      // Cambiar las URLs para incluir la ruta correcta
      const [variacionRes, desviacionRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/variacion/analytics/variacion-precios-material?limit=10`),
        fetch(`${API_BASE_URL}/api/variacion/analytics/desviacion-precio?limit=15`)
      ])
      
      if (!variacionRes.ok || !desviacionRes.ok) {
        throw new Error('Error fetching price analytics data')
      }
      
      const [variacionPrecios, desviacionPrecio] = await Promise.all([
        variacionRes.json(),
        desviacionRes.json()
      ])
      
      setVariacionPreciosData(variacionPrecios)
      setDesviacionPrecioData(desviacionPrecio)
      
    } catch (err) {
      console.error('Error fetching price data:', err)
      // No mostramos error aquí para no interrumpir la UI principal
    } finally {
      setLoadingPrecios(false)
    }
  }

  fetchDatosPrecios()
}, [filtroGrafica9, filtroGrafica10])
  // Obtener lista de países únicos para los filtros
  const paisesUnicos = (() => {
    const paises = Array.from(new Set([
      ...rawData.map(item => item.PAIS_DETECTADO),
      ...variacionData.map(item => item.PAIS_DETECTADO)
    ].filter(Boolean)))
    return ["Todos", ...paises].sort()
  })()

  // Componente reutilizable para filtro de país
  const FiltroPais = ({ value, onChange, label = "Filtrar por país:" }: { 
    value: string; 
    onChange: (value: string) => void;
    label?: string;
  }) => (
    <div className="flex items-center gap-2">
      <label className="text-sm text-muted-foreground whitespace-nowrap">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="glass border border-white/10 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
      >
        {paisesUnicos.map(pais => (
          <option key={pais} value={pais} className="bg-gray-800">
            {pais}
          </option>
        ))}
      </select>
    </div>
  )
  // Calcular estadísticas resumidas
  const summaryStats = {
    total_fugado: rawData.reduce((sum, item) => sum + parseEuropeanNumber(item.Total_Dinero_Fugado), 0),
    total_pedidos: rawData.reduce((sum, item) => sum + parseEuropeanNumber(item.Total_Pedidos_Incorrectos), 0),
    proveedores_unicos: new Set(rawData.map(item => item.PROVEEDOR_CLEAN).filter(Boolean)).size,
    materiales_unicos: new Set(variacionData.map(item => item.Nombre_Estandarizado).filter(Boolean)).size
  }

  // NUEVA FUNCIÓN COMBINADA para análisis de compras vs catálogo
const analisisComprasVsCatalogo = (() => {
  if (rawData.length === 0) return { porRegion: [], porProveedor: [] }

  const regionMap = new Map<string, { 
    fueraConCatalogo: number, 
    fueraSinCatalogo: number, 
    enCatalogo: number,
    total: number 
  }>()

  const proveedorMap = new Map<string, { 
    fueraConCatalogo: number, 
    fueraSinCatalogo: number, 
    enCatalogo: number,
    total: number 
  }>()

  rawData.forEach(item => {
    if (filtroGrafica1 !== "Todos" && item.PAIS_DETECTADO !== filtroGrafica1) {
      return
    }

    const region = item.PAIS_DETECTADO || 'Unknown'
    const proveedor = item.PROVEEDOR_CLEAN || 'Unknown'
    const dinero = parseEuropeanNumber(item.Total_Dinero_Fugado)
    const evidencia = (item.EVIDENCIA_DEL_CATALOGO || '').toLowerCase()

    // Determinar el tipo de compra
    const tieneCatalogo = evidencia.includes('catalogo') || evidencia.includes('existe')
    const esFueraCatalogo = evidencia.includes('fuera') || evidencia.includes('no') || evidencia.includes('sin')

    // Inicializar región
    if (!regionMap.has(region)) {
      regionMap.set(region, { fueraConCatalogo: 0, fueraSinCatalogo: 0, enCatalogo: 0, total: 0 })
    }
    
    // Inicializar proveedor
    if (!proveedorMap.has(proveedor)) {
      proveedorMap.set(proveedor, { fueraConCatalogo: 0, fueraSinCatalogo: 0, enCatalogo: 0, total: 0 })
    }

    const regionData = regionMap.get(region)!
    const proveedorData = proveedorMap.get(proveedor)!

    if (esFueraCatalogo && tieneCatalogo) {
      // Compra fuera de catálogo EXISTIENDO catálogo
      regionData.fueraConCatalogo += dinero
      proveedorData.fueraConCatalogo += dinero
    } else if (esFueraCatalogo && !tieneCatalogo) {
      // Compra fuera de catálogo SIN catálogo existente
      regionData.fueraSinCatalogo += dinero
      proveedorData.fueraSinCatalogo += dinero
    } else if (!esFueraCatalogo && tieneCatalogo) {
      // Compra dentro del catálogo
      regionData.enCatalogo += dinero
      proveedorData.enCatalogo += dinero
    }

    regionData.total += dinero
    proveedorData.total += dinero
  })

  // Datos por región
  const porRegion = Array.from(regionMap.entries())
    .map(([name, data]) => ({
      name,
      fueraConCatalogo: data.fueraConCatalogo,
      fueraSinCatalogo: data.fueraSinCatalogo,
      enCatalogo: data.enCatalogo,
      total: data.total,
      // Métricas adicionales
      porcentajeFueraConCatalogo: data.total > 0 ? (data.fueraConCatalogo / data.total) * 100 : 0,
      ahorroPotencial: data.fueraConCatalogo // Dinero que se podría ahorrar
    }))
    .filter(item => item.total > 0)
    .sort((a, b) => b.fueraConCatalogo - a.fueraConCatalogo)
    .slice(0, 8)

  // Datos por proveedor (top 10)
  const porProveedor = Array.from(proveedorMap.entries())
    .map(([name, data]) => ({
      name: name.length > 20 ? name.substring(0, 20) + '...' : name,
      fueraConCatalogo: data.fueraConCatalogo,
      fueraSinCatalogo: data.fueraSinCatalogo,
      enCatalogo: data.enCatalogo,
      total: data.total,
      porcentajeFueraConCatalogo: data.total > 0 ? (data.fueraConCatalogo / data.total) * 100 : 0
    }))
    .filter(item => item.total > 0 && (item.fueraConCatalogo > 0 || item.fueraSinCatalogo > 0))
    .sort((a, b) => b.fueraConCatalogo - a.fueraConCatalogo)
    .slice(0, 10)

  return { porRegion, porProveedor }
})()

// Reemplazar las funciones antiguas
const { porRegion: comprasAnalisisRegion, porProveedor: comprasAnalisisProveedor } = analisisComprasVsCatalogo

  // SECCIÓN 1: Materiales Fuera de Catálogo

  // Gráfica 1A: Materiales Comprados Fuera de Catálogo por Zona
  const comprasFueraCatalogoZona = (() => {
    if (rawData.length === 0) return []

    const regionMap = new Map<string, { pedidos: number, dinero: number }>()

    rawData.forEach(item => {
      if (filtroGrafica1 !== "Todos" && item.PAIS_DETECTADO !== filtroGrafica1) {
        return
      }

      const evidencia = item.EVIDENCIA_DEL_CATALOGO || ''
      if (evidencia.toLowerCase().includes('fuera') || evidencia.toLowerCase().includes('no') || evidencia.toLowerCase().includes('sin')) {
        const region = item.PAIS_DETECTADO || 'Unknown'
        const pedidos = parseEuropeanNumber(item.Total_Pedidos_Incorrectos)
        const dinero = parseEuropeanNumber(item.Total_Dinero_Fugado)
        
        const current = regionMap.get(region) || { pedidos: 0, dinero: 0 }
        regionMap.set(region, {
          pedidos: current.pedidos + pedidos,
          dinero: current.dinero + dinero
        })
      }
    })

    return Array.from(regionMap.entries())
      .map(([name, data]) => ({
        name,
        pedidos: data.pedidos,
        dinero: data.dinero
      }))
      .filter(item => item.pedidos > 0)
      .sort((a, b) => b.dinero - a.dinero)
      .slice(0, 10)
  })()

  // Gráfica 1B: Proveedores con Compras Fuera de Catálogo vs En Catálogo
  const proveedoresComplianceData = (() => {
    const proveedorMap = new Map()
    
    rawData.forEach(item => {
      if (filtroGrafica2 !== "Todos" && item.PAIS_DETECTADO !== filtroGrafica2) {
        return
      }

      const proveedor = item.PROVEEDOR_CLEAN || 'Unknown'
      const enCatalogo = item.EVIDENCIA_DEL_CATALOGO?.toLowerCase().includes('catalogo') || false
      const dinero = parseEuropeanNumber(item.Total_Dinero_Fugado)
      
      if (!proveedorMap.has(proveedor)) {
        proveedorMap.set(proveedor, { fueraCatalogo: 0, enCatalogo: 0 })
      }
      
      const current = proveedorMap.get(proveedor)
      if (enCatalogo) {
        current.enCatalogo += dinero
      } else {
        current.fueraCatalogo += dinero
      }
    })

    return Array.from(proveedorMap.entries())
      .map(([name, data]) => ({
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        fueraCatalogo: data.fueraCatalogo,
        enCatalogo: data.enCatalogo,
        total: data.fueraCatalogo + data.enCatalogo
      }))
      .filter(item => item.fueraCatalogo > 0)
      .sort((a, b) => b.fueraCatalogo - a.fueraCatalogo)
      .slice(0, 10)
  })()

  // Gráfica 3: Materiales con Múltiples Proveedores (PIE CHART - VERSIÓN ANTERIOR)
  const materialesMultiplesProveedores = (() => {
    if (variacionData.length === 0) return []

    const materialMap = new Map<string, { 
      proveedores: Set<string>, 
      gasto: number, 
      pedidos: number,
      paises: Set<string>
    }>()

    variacionData.forEach(item => {
      // Aplicar filtro por país
      if (selectedPais !== "Todos" && item.PAIS_DETECTADO !== selectedPais) {
        return
      }
      
      const material = item.Nombre_Estandarizado || 'Unknown'
      const proveedor = item.PROVEEDOR_CLEAN || 'Unknown'
      const pais = item.PAIS_DETECTADO || 'Unknown'
      const sobrecoste = parseEuropeanNumber(item.Sobrecoste_Promedio_Pedido)
      const pedidos = parseEuropeanNumber(item.Num_Pedidos)
      const gasto = sobrecoste * pedidos

      if (!materialMap.has(material)) {
        materialMap.set(material, { 
          proveedores: new Set(), 
          gasto: 0, 
          pedidos: 0,
          paises: new Set()
        })
      }
      
      const current = materialMap.get(material)!
      current.proveedores.add(proveedor)
      current.gasto += gasto
      current.pedidos += pedidos
      current.paises.add(pais)
    })

    const result = Array.from(materialMap.entries())
      .map(([name, data]) => ({
        name: name.length > 25 ? name.substring(0, 25) + '...' : name,
        num_proveedores: data.proveedores.size,
        gasto: data.gasto,
        pedidos: data.pedidos,
        num_paises: data.paises.size,
        paises: Array.from(data.paises)
      }))
      .filter(item => item.num_proveedores > 1)
      .sort((a, b) => b.num_proveedores - a.num_proveedores)
      .slice(0, 10)

    return result
  })()

  // Gráfica 4: Top Materiales Sin Catálogo (VERSIÓN ANTERIOR)
  const materialesSinCatalogo = (() => {
    const materialMap = new Map()
    
    rawData.forEach(item => {
      if (filtroGrafica4 !== "Todos" && item.PAIS_DETECTADO !== filtroGrafica4) {
        return
      }

      const material = item.UNIT_CLEAN || 'Unknown'
      const pedidos = parseEuropeanNumber(item.Total_Pedidos_Incorrectos)
      const dinero = parseEuropeanNumber(item.Total_Dinero_Fugado)
      
      if (!materialMap.has(material)) {
        materialMap.set(material, { frecuencia: 0, gasto: 0 })
      }
      
      const current = materialMap.get(material)
      current.frecuencia += pedidos
      current.gasto += dinero
    })

    return Array.from(materialMap.entries())
      .map(([name, data]) => ({
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        frecuencia: data.frecuencia,
        gasto: data.gasto
      }))
      .filter(item => item.frecuencia > 0)
      .sort((a, b) => b.frecuencia - a.frecuencia)
      .slice(0, 10)
  })()


// Gráfica 5: Variación de Precios por Material - CON INFORMACIÓN DE PAÍS
// Gráfica 5: Variación de Precios por Material - CON INFORMACIÓN DE PAÍS
const variacionPreciosMaterial = (() => {
  const materialMap = new Map()
  
  variacionData.forEach(item => {
    if (filtroGrafica9 !== "Todos" && item.PAIS_DETECTADO !== filtroGrafica9) {
      return
    }

    const material = item.Nombre_Estandarizado || 'Unknown'
    const pais = item.PAIS_DETECTADO || 'Unknown'
    const precio = parseEuropeanNumber(item.Sobrecoste_Promedio_Pedido)
    
    if (!materialMap.has(material)) {
      materialMap.set(material, { 
        precios: [] as number[],
        count: 0,
        paises: new Set<string>(),
        detalles: [] as Array<{pais: string, precio: number}>
      })
    }
    
    const current = materialMap.get(material)
    current.precios.push(precio)
    current.count += 1
    current.paises.add(pais)
    current.detalles.push({ pais, precio })
  })

  return Array.from(materialMap.entries())
    .map(([name, data]) => {
      const precios = data.precios
      const min = Math.min(...precios)
      const max = Math.max(...precios)
      const avg = precios.reduce((a: number, b: number) => a + b, 0) / precios.length
      const variacion = max - min
      
      // Encontrar el país más común para este material
      const paisCount = new Map<string, number>()
      data.detalles.forEach((d: {pais: string, precio: number}) => {
        paisCount.set(d.pais, (paisCount.get(d.pais) || 0) + 1)
      })
      const paisPrincipal = Array.from(paisCount.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Múltiples'
      
      return {
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        variacion,
        min,
        max,
        avg,
        num_precios: data.count,
        pais: data.paises.size === 1 ? Array.from(data.paises)[0] : paisPrincipal,
        num_paises: data.paises.size
      }
    })
    .filter(item => item.num_precios >= 2)
    .sort((a, b) => b.variacion - a.variacion)
    .slice(0, 10)
})()



// Gráfica 6: Desviación de Precio Estándar (MODIFICADA para usar filtroGrafica10)
const desviacionPrecioEstandar = (() => {
  const materialMap = new Map()
  
  variacionData.forEach(item => {
    if (filtroGrafica10 !== "Todos" && item.PAIS_DETECTADO !== filtroGrafica10) {
      return
    }

    const material = item.Nombre_Estandarizado || 'Unknown'
    const precio = parseEuropeanNumber(item.Sobrecoste_Promedio_Pedido)
    
    if (!materialMap.has(material)) {
      materialMap.set(material, { 
        precios: [] as number[],
        numCompras: 0
      })
    }
    
    const current = materialMap.get(material)
    current.precios.push(precio)
    current.numCompras += parseEuropeanNumber(item.Num_Pedidos)
  })

  return Array.from(materialMap.entries())
    .map(([name, data]) => {
      const mean = data.precios.reduce((a: number, b: number) => a + b, 0) / data.precios.length
      const stdDev = Math.sqrt(data.precios.reduce((sq: number, n: number) => sq + Math.pow(n - mean, 2), 0) / data.precios.length)
      const cv = (stdDev / mean) * 100
      
      return {
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        cv: isNaN(cv) ? 0 : cv,
        mean,
        stdDev,
        num_compras: data.numCompras
      }
    })
    .filter(item => item.cv > 0 && item.num_compras >= 3)
    .sort((a, b) => b.cv - a.cv)
    .slice(0, 15)
})()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-muted-foreground">Loading analytics...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="glass-card rounded-xl p-6 text-center">
        <p className="text-red-400">Error loading data: {error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  if (rawData.length === 0) {
    return (
      <div className="glass-card rounded-xl p-6 text-center">
        <p className="text-muted-foreground">No data available</p>
      </div>
    )
  }


  

  return (
    <>
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-card rounded-xl p-4">
          <p className="text-sm text-muted-foreground">Total Fugado</p>
          <p className="text-2xl font-bold text-white">
            €{summaryStats.total_fugado.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-sm text-muted-foreground">Pedidos Incorrectos</p>
          <p className="text-2xl font-bold text-white">
            {summaryStats.total_pedidos.toLocaleString('es-ES')}
          </p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-sm text-muted-foreground">Proveedores Únicos</p>
          <p className="text-2xl font-bold text-white">
            {summaryStats.proveedores_unicos}
          </p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-sm text-muted-foreground">Materiales Únicos</p>
          <p className="text-2xl font-bold text-white">
            {summaryStats.materiales_unicos}
          </p>
        </div>
      </div>

{/* SECCIÓN 1: ANÁLISIS DE COMPRAS VS CATÁLOGO */}
<div className="mb-8">
  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
    <AlertTriangle className="w-6 h-6 text-red-500" />
    Análisis de Compras vs Catálogo
  </h2>
  
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Gráfica Combinada 1: Compras por Región - Análisis Detallado */}
    <div className="glass-card rounded-xl p-6 flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-500" />
            Compras por Región - Detalle Catálogo
          </h3>
          <p className="text-sm text-muted-foreground">
            Comparativa: Fuera con catálogo vs Fuera sin catálogo vs En catálogo
          </p>
        </div>
        <FiltroPais 
          value={filtroGrafica1} 
          onChange={setFiltroGrafica1}
          label="Filtrar:"
        />
      </div>

      {comprasAnalisisRegion.length === 0 ? (
        <div className="h-[350px] w-full flex items-center justify-center">
          <p className="text-muted-foreground text-sm">
            {filtroGrafica1 !== "Todos" ? `No hay datos para ${filtroGrafica1}` : 'No hay datos disponibles'}
          </p>
        </div>
      ) : (
        <div className="h-[350px] w-full min-w-0 relative z-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comprasAnalisisRegion} margin={{ bottom: 70, left: 10, right: 10 }}>
              <defs>
                <linearGradient id="colorFueraCon" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.4} />
                </linearGradient>
                <linearGradient id="colorFueraSin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.4} />
                </linearGradient>
                <linearGradient id="colorEnCatalogo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.4} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="glass p-4 rounded-lg border border-white/10 min-w-[280px]">
                        <p className="text-sm font-semibold text-white mb-2 border-b border-white/10 pb-2">
                          {data.name}
                        </p>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-red-400">🔴 Fuera con Catálogo:</span>
                            <span className="text-xs text-white font-medium">
                              €{data.fueraConCatalogo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-orange-400">🟠 Fuera sin Catálogo:</span>
                            <span className="text-xs text-white font-medium">
                              €{data.fueraSinCatalogo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-green-400">🟢 En Catálogo:</span>
                            <span className="text-xs text-white font-medium">
                              €{data.enCatalogo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="pt-2 border-t border-white/10">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-blue-400">Total:</span>
                              <span className="text-xs text-white font-bold">
                                €{data.total.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-xs text-yellow-400">% Fuera con Catálogo:</span>
                              <span className="text-xs text-white font-bold">
                                {data.porcentajeFueraConCatalogo.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '10px', 
                  fontSize: '11px',
                  color: '#94a3b8'
                }}
                formatter={(value) => {
                  const labels = {
                    'fueraConCatalogo': '🔴 Fuera con Catálogo',
                    'fueraSinCatalogo': '🟠 Fuera sin Catálogo', 
                    'enCatalogo': '🟢 En Catálogo'
                  }
                  return <span style={{ color: '#94a3b8', fontSize: '11px' }}>{labels[value as keyof typeof labels]}</span>
                }}
              />
              <Bar dataKey="fueraConCatalogo" fill="url(#colorFueraCon)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="fueraSinCatalogo" fill="url(#colorFueraSin)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="enCatalogo" fill="url(#colorEnCatalogo)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>

    {/* Gráfica Combinada 2: Proveedores - Análisis Detallado */}
    <div className="glass-card rounded-xl p-6 flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-500" />
            Proveedores - Comportamiento vs Catálogo
          </h3>
          <p className="text-sm text-muted-foreground">
            Análisis detallado por proveedor
          </p>
        </div>
        <FiltroPais 
          value={filtroGrafica1} 
          onChange={setFiltroGrafica1}
          label="Filtrar:"
        />
      </div>

      {comprasAnalisisProveedor.length === 0 ? (
        <div className="h-[350px] w-full flex items-center justify-center">
          <p className="text-muted-foreground text-sm">
            {filtroGrafica1 !== "Todos" ? `No hay datos para ${filtroGrafica1}` : 'No hay datos disponibles'}
          </p>
        </div>
      ) : (
        <div className="h-[350px] w-full min-w-0 relative z-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comprasAnalisisProveedor} margin={{ bottom: 80, left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                angle={-45}
                textAnchor="end"
                height={70}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="glass p-4 rounded-lg border border-white/10 min-w-[280px]">
                        <p className="text-sm font-semibold text-white mb-2 border-b border-white/10 pb-2">
                          {data.name}
                        </p>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-red-400">🔴 Fuera con Catálogo:</span>
                            <span className="text-xs text-white font-medium">
                              €{data.fueraConCatalogo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-orange-400">🟠 Fuera sin Catálogo:</span>
                            <span className="text-xs text-white font-medium">
                              €{data.fueraSinCatalogo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-green-400">🟢 En Catálogo:</span>
                            <span className="text-xs text-white font-medium">
                              €{data.enCatalogo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="pt-2 border-t border-white/10">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-blue-400">Total:</span>
                              <span className="text-xs text-white font-bold">
                                €{data.total.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-xs text-yellow-400">% Problemático:</span>
                              <span className="text-xs text-white font-bold">
                                {data.porcentajeFueraConCatalogo.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="fueraConCatalogo" stackId="a" fill="#ef4444" />
              <Bar dataKey="fueraSinCatalogo" stackId="a" fill="#f97316" />
              <Bar dataKey="enCatalogo" stackId="a" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  </div>

  {/* Resumen de Métricas */}
  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
    <div className="glass-card rounded-xl p-4 text-center">
      <p className="text-sm text-red-400 mb-1">🔴 Compras Fuera con Catálogo</p>
      <p className="text-lg font-bold text-white">
        €{comprasAnalisisRegion.reduce((sum, item) => sum + item.fueraConCatalogo, 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
      </p>
      <p className="text-xs text-muted-foreground mt-1">Ahorro potencial inmediato</p>
    </div>

    <div className="glass-card rounded-xl p-4 text-center">
      <p className="text-sm text-green-400 mb-1">🟢 Compras en Catálogo</p>
      <p className="text-lg font-bold text-white">
        €{comprasAnalisisRegion.reduce((sum, item) => sum + item.enCatalogo, 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
      </p>
      <p className="text-xs text-muted-foreground mt-1">Compras optimizadas</p>
    </div>
  </div>
</div>

      {/* SECCIÓN 2: CATÁLOGOS POTENCIALES */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-blue-500" />
          CATÁLOGOS POTENCIALES
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfica 3: Materiales con Múltiples Proveedores (PIE CHART - VERSIÓN ANTERIOR) */}
          <div className="glass-card rounded-xl p-6 flex flex-col">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-500" />
                  Materiales con Múltiples Proveedores
                </h3>
                <p className="text-sm text-muted-foreground">Distribución por número de proveedores</p>
              </div>
              <FiltroPais 
                value={selectedPais} 
                onChange={setSelectedPais}
                label="Filtrar:"
              />
            </div>

            {materialesMultiplesProveedores.length === 0 ? (
              <div className="h-[400px] w-full flex items-center justify-center">
                <p className="text-muted-foreground text-sm">
                  {selectedPais !== "Todos" ? `No hay datos para ${selectedPais}` : 'No hay datos disponibles'}
                </p>
              </div>
            ) : (
              <div className="h-[400px] w-full min-w-0 relative z-0 flex flex-col">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={materialesMultiplesProveedores}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => {
                        if (percent === undefined) return name;
                        return `${name}: ${(percent * 100).toFixed(0)}%`;
                      }}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="num_proveedores"
                      nameKey="name"
                    >
                      {materialesMultiplesProveedores.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={[
                            '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', 
                            '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
                            '#f43f5e', '#ef4444'
                          ][index % 10]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="glass p-3 rounded-lg border border-white/10 min-w-[200px]">
                              <p className="text-sm font-medium text-white mb-2">{data.name}</p>
                              <div className="space-y-1">
                                <p className="text-sm text-cyan-400">
                                  Proveedores: <span className="text-white">{data.num_proveedores}</span>
                                </p>
                                <p className="text-sm text-purple-400">
                                  Gasto Total: <span className="text-white">€{data.gasto.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-sm text-blue-400">
                                  Pedidos: <span className="text-white">{data.pedidos.toLocaleString('es-ES')}</span>
                                </p>
                                <p className="text-sm text-green-400">
                                  Gasto por Proveedor: <span className="text-white">€{(data.gasto / data.num_proveedores).toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                {data.num_paises > 1 && (
                                  <p className="text-sm text-yellow-400">
                                    Países: <span className="text-white">{data.num_paises}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend 
                      wrapperStyle={{
                        paddingTop: '20px',
                        fontSize: '12px',
                        color: '#94a3b8'
                      }}
                      formatter={(value, entry: any) => (
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          {entry.payload.name}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="text-center">
                    <p className="text-muted-foreground">Total Materiales</p>
                    <p className="text-white font-semibold">{materialesMultiplesProveedores.length}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-muted-foreground">Proveedores Promedio</p>
                    <p className="text-white font-semibold">
                      {(materialesMultiplesProveedores.reduce((sum, item) => sum + item.num_proveedores, 0) / materialesMultiplesProveedores.length).toFixed(1)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-muted-foreground">Gasto Total</p>
                    <p className="text-white font-semibold">
                      €{materialesMultiplesProveedores.reduce((sum, item) => sum + item.gasto, 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Gráfica 4: Top Materiales Sin Catálogo (VERSIÓN ANTERIOR) */}
          <div className="glass-card rounded-xl p-6 flex flex-col">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-pink-500" />
                  Materiales Recurrentes Sin Catálogo
                </h3>
                <p className="text-sm text-muted-foreground">Priorizar creación de catálogos</p>
              </div>
              <FiltroPais 
                value={filtroGrafica4} 
                onChange={setFiltroGrafica4}
                label="Filtrar:"
              />
            </div>

            {materialesSinCatalogo.length === 0 ? (
              <div className="h-[300px] w-full flex items-center justify-center">
                <p className="text-muted-foreground text-sm">
                  {filtroGrafica4 !== "Todos" ? `No hay datos para ${filtroGrafica4}` : 'No hay datos disponibles'}
                </p>
              </div>
            ) : (
              <div className="h-[300px] w-full min-w-0 relative z-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={materialesSinCatalogo} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
                    <XAxis type="number" hide />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="#94a3b8"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      width={150}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,0.05)" }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="glass p-3 rounded-lg border border-white/10">
                              <p className="text-sm font-medium text-white">{payload[0].payload.name}</p>
                              <p className="text-sm text-pink-400">
                                Frecuencia: {payload[0].value.toLocaleString('es-ES')} pedidos
                              </p>
                              <p className="text-sm text-purple-400">
                                Gasto: €{payload[0].payload.gasto.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar dataKey="frecuencia" radius={[0, 4, 4, 0]} barSize={25} fill="#ec4899" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>



      {/* SECCIÓN 3: ANÁLISIS DE PRECIOS */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-6 h-6 text-yellow-500" />
          ANÁLISIS DE PRECIOS
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfica 5: Variación de Precios por Material - CONECTADA AL BACKEND */}
          <div className="glass-card rounded-xl p-6 flex flex-col">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-500" />
                  Variación de Precios por Material
                </h3>
                <p className="text-sm text-muted-foreground">Diferencia entre precio máximo y mínimo</p>
              </div>
              <div className="flex items-center gap-2">
                {loadingPrecios && (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                )}
                <FiltroPais 
                  value={filtroGrafica9} 
                  onChange={setFiltroGrafica9}
                  label="Filtrar:"
                />
              </div>
            </div>

            {loadingPrecios ? (
              <div className="h-[350px] w-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                <span className="ml-2 text-muted-foreground">Cargando datos de precios...</span>
              </div>
            ) : variacionPreciosData.length === 0 ? (
              <div className="h-[350px] w-full flex items-center justify-center">
                <p className="text-muted-foreground text-sm">
                  No hay datos disponibles de variación de precios
                </p>
              </div>
            ) : (
              <div className="h-[350px] w-full min-w-0 relative z-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={variacionPreciosData} 
                    margin={{ bottom: 70, left: 10, right: 10 }}
                  >
                    <defs>
                      <linearGradient id="colorVariacion" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={70}
                      interval={0}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `€${value.toFixed(0)}`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="glass p-4 rounded-lg border border-white/10 min-w-[220px]">
                              <p className="text-sm font-semibold text-white mb-2 border-b border-white/10 pb-2">{data.name}</p>
                              <div className="space-y-1.5">
                                <p className="text-sm text-indigo-400 font-medium">
                                  Variación: <span className="text-white">€{data.variacion.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-xs text-red-400">
                                  Precio Máx: <span className="text-white">€{data.max.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-xs text-blue-400">
                                  Precio Prom: <span className="text-white">€{data.avg.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-xs text-green-400">
                                  Precio Mín: <span className="text-white">€{data.min.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-xs text-gray-400 pt-1 border-t border-white/10">
                                  Compras analizadas: <span className="text-white">{data.num_precios}</span>
                                </p>
                              </div>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar 
                      dataKey="variacion" 
                      radius={[6, 6, 0, 0]} 
                      fill="url(#colorVariacion)" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Gráfica 6: Desviación de Precio Estándar - CONECTADA AL BACKEND */}
          <div className="glass-card rounded-xl p-6 flex flex-col">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-yellow-500" />
                  Inconsistencia de Precios (CV%)
                </h3>
                <p className="text-sm text-muted-foreground">Mayor coeficiente = mayor inconsistencia</p>
              </div>
              <div className="flex items-center gap-2">
                {loadingPrecios && (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                )}
                <FiltroPais 
                  value={filtroGrafica10} 
                  onChange={setFiltroGrafica10}
                  label="Filtrar:"
                />
              </div>
            </div>

            {loadingPrecios ? (
              <div className="h-[350px] w-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                <span className="ml-2 text-muted-foreground">Cargando datos de precios...</span>
              </div>
            ) : desviacionPrecioData.length === 0 ? (
              <div className="h-[350px] w-full flex items-center justify-center">
                <p className="text-muted-foreground text-sm">
                  No hay datos disponibles de desviación de precios
                </p>
              </div>
            ) : (
              <div className="h-[350px] w-full min-w-0 relative z-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={desviacionPrecioData} 
                    margin={{ bottom: 70, left: 10, right: 10 }}
                  >
                    <defs>
                      <linearGradient id="colorCV" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#eab308" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#eab308" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={70}
                      interval={0}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value.toFixed(0)}%`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="glass p-4 rounded-lg border border-white/10 min-w-[240px]">
                              <p className="text-sm font-semibold text-white mb-2 border-b border-white/10 pb-2">{data.name}</p>
                              <div className="space-y-1.5">
                                <p className="text-sm text-yellow-400 font-medium">
                                  Coef. Variación: <span className="text-white">{data.cv.toFixed(2)}%</span>
                                </p>
                                <p className="text-xs text-blue-400">
                                  Precio Medio: <span className="text-white">€{data.mean.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-xs text-purple-400">
                                  Desviación Std: <span className="text-white">€{data.stdDev.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                                </p>
                                <p className="text-xs text-gray-400 pt-1 border-t border-white/10">
                                  Total compras: <span className="text-white">{data.num_compras.toLocaleString('es-ES')}</span>
                                </p>
                              </div>
                              <div className="mt-2 pt-2 border-t border-white/10">
                                <p className="text-xs text-muted-foreground italic">
                                  {data.cv > 50 ? '⚠️ Muy alta variación' : data.cv > 30 ? '⚡ Alta variación' : '✓ Variación moderada'}
                                </p>
                              </div>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar 
                      dataKey="cv" 
                      radius={[6, 6, 0, 0]} 
                      fill="url(#colorCV)" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
  }
