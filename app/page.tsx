"use client"
import { useState, useEffect } from "react"
import { HeroGlobe } from "@/components/hero-globe"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { ProcurementModule } from "@/components/procurement-module"
import { LoginForm } from "@/components/login-form"
import { useAppStore } from "@/lib/store"
// Importamos los tipos de datos reales de la BD para usarlos en el historial
import type { SolicitudProcesada } from "@/lib/utils" 
import { User, Bell, LogOut, ClipboardList, CheckCircle, XCircle, History, X, Clock, Sun, Moon, Upload } from "lucide-react"

// Definimos la interfaz del historial usando los campos de SolicitudProcesada,
// y añadimos los metadatos de historial.
interface HistoryItem extends SolicitudProcesada {
  requester: string; // Asumimos que viene del ítem pendiente
  status: 'approved' | 'rejected';
  date: string; // Hora de la decisión
}

// NOTA: Asumimos que la lista 'pendingApprovals' en el store ahora contiene SolicitudProcesada
// o un tipo que extiende SolicitudProcesada con el campo 'requester'.

export default function Page() {
  const { userRole, isAuthenticated, logout, pendingApprovals } = useAppStore()

  // Estado para controlar los pendientes visualmente
  const [visiblePending, setVisiblePending] = useState(pendingApprovals)
  
  // Estado para el Historial
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [showHistoryModal, setShowHistoryModal] = useState(false)

  // LÓGICA TEMA CLARO/OSCURO
  const [isDarkMode, setIsDarkMode] = useState(true)

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true)
      document.documentElement.classList.add('dark')
    } else {
      setIsDarkMode(false)
      document.documentElement.classList.remove('dark')
    }
  }, [])

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark')
      localStorage.theme = 'light'
      setIsDarkMode(false)
    } else {
      document.documentElement.classList.add('dark')
      localStorage.theme = 'dark'
      setIsDarkMode(true)
    }
  }

  useEffect(() => {
    setVisiblePending(pendingApprovals)
  }, [pendingApprovals])

  // Función para manejar la subida de archivos Excel
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validar que sea un archivo Excel
      if (file.type.includes('spreadsheet') || 
          file.name.endsWith('.xlsx') || 
          file.name.endsWith('.xls')) {
        
        // Aquí puedes procesar el archivo Excel
        console.log('Archivo Excel subido:', file.name)
        
        // Ejemplo de procesamiento:
        // - Leer el archivo con una librería como xlsx
        // - Enviar a tu API
        // - Actualizar el estado de la aplicación
        
        alert(`Archivo ${file.name} subido correctamente`)
      } else {
        alert('Por favor, sube un archivo Excel válido (.xlsx o .xls)')
      }
    }
    // Resetear el input para permitir subir el mismo archivo otra vez
    event.target.value = ''
  }

  // Función de proceso modificada para usar los campos de SolicitudProcesada
  const handleProcess = (id: string, status: 'approved' | 'rejected') => {
    // Usamos 'find' en el estado local de pendientes
    const item = visiblePending.find(i => i.id === id) as (SolicitudProcesada & { requester?: string }) // Asumimos que 'requester' puede venir del item

    if (!item) return

    // Construimos el HistoryItem asegurando que todos los campos de SolicitudProcesada estén presentes
    const historyItem: HistoryItem = {
      ...item,
      // Usamos el campo 'proveedor.nombre' como un buen identificador para el historial
      requester: item.proveedor.nombre || "Requester View", 
      status: status,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setHistory(prev => [historyItem, ...prev])
    setVisiblePending(prev => prev.filter(i => i.id !== id))
  }

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return (
    <main className="min-h-screen pb-20 transition-colors duration-500
      bg-slate-100 text-slate-900
      dark:bg-[#050505] dark:text-foreground"
    >
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-4 transition-all duration-300 border-b backdrop-blur-xl 
        bg-white/70 border-slate-200/50 shadow-sm
        dark:bg-black/40 dark:border-white/10 dark:shadow-none"
      >
        <div className="w-full flex items-center justify-between">
          
          {/* Logo + Texto */}
          <div className="flex items-center gap-3">
            <img
              src="./gestamp_logo.png"
              alt="Gestamp Logo"
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="font-bold text-xl tracking-tighter font-[family-name:var(--font-outfit)] transition-colors duration-300 
              text-slate-900 dark:text-white"
            >
              Gestamp <span className="font-normal text-blue-600 dark:text-blue-400">TailSpend</span>
            </span>
          </div>

          {/* Barra Derecha */}
          <div className="flex items-center gap-6">
            
            {/* Rol Tag */}
            <div className="hidden md:flex items-center gap-4 text-sm border-r pr-6 transition-colors duration-300
              border-slate-300/50 text-slate-600
              dark:border-white/10 dark:text-muted-foreground"
            >
              <span className="px-3 py-1 rounded-full border transition-colors duration-300
                bg-slate-200/50 border-slate-300/50 text-slate-700
                dark:bg-white/5 dark:border-white/10 dark:text-white"
              >
                {userRole === "admin" ? "Admin View" : "Requester View"}
              </span>
            </div>

            <div className="flex items-center gap-4">
              
              {/* Botón Toggle Tema */}
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-full transition-all duration-300 group
                  hover:bg-slate-200/50 text-slate-600 hover:text-slate-900
                  dark:hover:bg-white/10 dark:text-muted-foreground dark:hover:text-white"
                title={isDarkMode ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
              >
                {isDarkMode ? (
                  <Sun className="w-5 h-5 transition-transform duration-500 rotate-0 group-hover:rotate-90" />
                ) : (
                  <Moon className="w-5 h-5 transition-transform duration-500 rotate-0 group-hover:-rotate-12 text-slate-700" />
                )}
              </button>

              {/* Botón Subir Excel */}
              <div className="relative">
                <input
                  type="file"
                  id="excel-upload"
                  accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <button
                  className="p-2 rounded-full transition-colors
                    hover:bg-slate-200/50 text-slate-600
                    dark:hover:bg-white/5 dark:text-muted-foreground"
                  title="Subir archivo Excel"
                >
                  <Upload className="w-5 h-5" />
                </button>
              </div>

              {/* Notificaciones */}
              <button className="relative p-2 rounded-full transition-colors
                hover:bg-slate-200/50 text-slate-600
                dark:hover:bg-white/5 dark:text-muted-foreground"
              >
                <Bell className="w-5 h-5" />
                {visiblePending.length > 0 && userRole === "admin" && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </button>

              {/* Perfil Usuario */}
              <div className="flex items-center gap-3 pl-2">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium transition-colors duration-300 text-slate-900 dark:text-white">
                    Daniel Gallego
                  </p>
                  <p className="text-xs capitalize transition-colors duration-300 text-slate-500 dark:text-muted-foreground">
                    {userRole}
                  </p>
                </div>
                
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-500 p-[1px]">
                  <div className="w-full h-full rounded-full flex items-center justify-center transition-colors duration-300
                    bg-white dark:bg-black"
                  >
                    <User className="w-4 h-4 text-slate-700 dark:text-white" />
                  </div>
                </div>
                
                <button onClick={logout} className="p-2 rounded-full transition-colors
                  hover:bg-red-500/10 text-slate-400 hover:text-red-600
                  dark:hover:bg-red-500/20 dark:text-muted-foreground dark:hover:text-red-400"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Resto del código permanece igual */}
      {/* Main Content */}
      <div className="pt-20">
        <section className="relative">
          <HeroGlobe isDarkMode={isDarkMode} />
        </section>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="relative z-20 w-full max-w-none px-4 space-y-6 pb-12">
          
          <div className="w-full">
             <AnalyticsDashboard />
          </div>

          {/* Panel de Aprobaciones (Solo Admin) */}
          {userRole === "admin" && (
            <div className="w-full rounded-xl p-6 border-t-4 border-t-amber-500 animate-in fade-in slide-in-from-bottom-4 backdrop-blur-md transition-colors duration-300
              bg-white/80 border border-slate-200/50 shadow-xl
              dark:bg-white/5 dark:border-white/5 dark:shadow-none"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-3
                    text-slate-900 dark:text-white"
                  >
                    <ClipboardList className="w-8 h-8 text-amber-500" />
                    Solicitudes Pendientes
                  </h2>
                  <p className="mt-1 transition-colors text-slate-500 dark:text-muted-foreground">
                    Gestión de pedidos fuera de catálogo
                  </p>
                </div>
                
                {/* Controles */}
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setShowHistoryModal(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors text-sm font-medium
                      bg-white border-slate-200/50 hover:bg-slate-50 text-slate-600 hover:text-slate-900
                      dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 dark:text-muted-foreground dark:hover:text-white"
                  >
                    <History className="w-4 h-4" />
                    Historial
                  </button>

                  <div className="border px-4 py-2 rounded-full
                    bg-amber-50 border-amber-200
                    dark:bg-amber-500/10 dark:border-amber-500/20"
                  >
                    <span className="text-amber-600 dark:text-amber-500 font-mono font-bold">
                      {visiblePending.length} Pendientes
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                {visiblePending.length === 0 ? (
                  <div className="text-center py-12 border border-dashed rounded-lg
                    border-slate-300 bg-slate-50/50
                    dark:border-white/10 dark:bg-white/5"
                  >
                    <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500/50" />
                    <p className="font-medium text-slate-900 dark:text-white">Todo al día</p>
                    <p className="text-sm text-slate-500 dark:text-muted-foreground">No hay solicitudes pendientes.</p>
                  </div>
                ) : (
                  visiblePending.map((item, idx) => (
                    <div 
                      key={`${item.id}-${idx}`} 
                      className="flex flex-col md:flex-row justify-between items-center p-4 rounded-lg border transition-all
                        bg-white border-slate-200/50 hover:shadow-md hover:border-blue-200
                        dark:bg-white/5 dark:border-white/5 dark:hover:bg-white/10"
                    >
                      <div className="flex items-center gap-4 mb-4 md:mb-0 w-full md:w-auto">
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center border
                          bg-blue-50 border-blue-100
                          dark:bg-blue-900/50 dark:border-blue-500/30"
                        >
                          <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">#{idx + 1}</span>
                        </div>
                        <div>
                          {/* Ahora usamos descripcion */}
                          <h4 className="font-bold text-lg text-slate-900 dark:text-white">{item.descripcion}</h4> 
                          <div className="flex gap-3 text-sm text-slate-500 dark:text-muted-foreground">
                            <span className="flex items-center gap-1">
                               <User className="w-3 h-3" /> {item.proveedor.nombre || "Requester View"}
                            </span>
                            <span>•</span>
                             {/* Ahora usamos costo_varianza */}
                            <span className="font-mono text-slate-900 dark:text-white">
                              Varianza: €{item.datos_financieros.costo_varianza.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                        <button 
                          onClick={() => handleProcess(item.id, 'rejected')}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200
                            bg-red-50 border-red-100 text-red-600 hover:bg-red-600 hover:text-white
                            dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400 dark:hover:bg-red-500 dark:hover:text-white"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Rechazar</span>
                        </button>
                        
                        <button 
                          onClick={() => handleProcess(item.id, 'approved')}
                          className="flex items-center gap-2 px-6 py-2 rounded-lg border transition-all duration-200 font-medium
                            bg-green-50 border-green-100 text-green-600 hover:bg-green-600 hover:text-white
                            dark:bg-green-500/10 dark:border-green-500/20 dark:text-green-400 dark:hover:bg-green-500 dark:hover:text-white"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Aceptar</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <div className="w-full">
            <ProcurementModule />
          </div>
        </div>
      </div>

      {/* Modal de Historial (Adaptado a Slate) */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
            onClick={() => setShowHistoryModal(false)}
          />
          
          <div className="relative w-full max-w-2xl rounded-xl border shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200 overflow-hidden
            bg-white border-slate-200
            dark:glass-card dark:border-white/10"
          >
            
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-white/10">
              <h3 className="text-xl font-bold flex items-center gap-2
                text-slate-900 dark:text-white"
              >
                <History className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                Historial de Decisiones
              </h3>
              <button 
                onClick={() => setShowHistoryModal(false)}
                className="p-2 rounded-full transition-colors
                  hover:bg-slate-100 text-slate-500
                  dark:hover:bg-white/10 dark:text-muted-foreground dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-50/50 dark:bg-transparent">
              {history.length === 0 ? (
                <div className="text-center py-12 text-slate-400 dark:text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No hay registros recientes en el historial.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-lg border
                      bg-white border-slate-200
                      dark:bg-white/5 dark:border-white/5"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                          item.status === 'approved' 
                            ? 'bg-green-50 border-green-200 text-green-600 dark:bg-green-500/10 dark:border-green-500/20 dark:text-green-400' 
                            : 'bg-red-50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400'
                        }`}>
                          {item.status === 'approved' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                        </div>
                        <div>
                           {/* Ahora usamos descripcion */}
                          <p className="font-medium text-slate-900 dark:text-white">{item.descripcion}</p>
                          <p className="text-xs text-slate-500 dark:text-muted-foreground">
                            {item.proveedor.nombre} • <span className="font-mono text-slate-700 dark:text-white/60">Varianza: €{item.datos_financieros.costo_varianza.toFixed(2)}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                         <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide ${
                           item.status === 'approved'
                             ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
                             : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                         }`}>
                           {item.status === 'approved' ? 'Aceptado' : 'Rechazado'}
                         </span>
                         <p className="text-xs text-slate-400 dark:text-muted-foreground mt-1 font-mono">{item.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t text-center
              border-slate-100 bg-white
              dark:border-white/10 dark:bg-black/20"
            >
              <p className="text-xs text-slate-400 dark:text-muted-foreground">Mostrando historial de la sesión actual</p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}