"use client"

import { useEffect, useRef, useState, useMemo } from "react"
import createGlobe from "cobe"
import { useAppStore } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { X, Truck, Landmark, Loader2 } from "lucide-react" 
import { 
  SolicitudProcesada, 
  transformRawDataToGlobe, 
  CountryGlobeData 
} from "@/lib/utils" 

interface HeroGlobeProps {
  isDarkMode?: boolean
}

// --- HOOK DE DATOS (Fetch y Transformación) ---
function useGlobeData() {
    const [data, setData] = useState<CountryGlobeData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const setAllTransactions = useAppStore(state => state.setAllTransactions);
    

    useEffect(() => {
        async function fetchData() {
            try {
                setIsLoading(true);
                // 1. Fetch de los datos de la BD
                const response = await fetch('/api/resultados'); 
                
                if (!response.ok) {
                    throw new Error(`Error ${response.status}: Fallo al cargar datos de la API.`);
                }
                
                const rawData: SolicitudProcesada[] = await response.json();
                
                // 2. Almacenamos las transacciones crudas en el store para usarlas en el Compliance Hub
                setAllTransactions(rawData);

                // 3. Transformamos para el Globo
                const transformedData = transformRawDataToGlobe(rawData);
                
                setData(transformedData);
                setError(null);
            } catch (err: any) {
                console.error("Error al obtener datos del globo:", err);
                setError(err.message || "Error desconocido al cargar datos.");
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [setAllTransactions]); // Dependencia del store

    return { data, isLoading, error };
}
// -----------------------------------------------------------


export function HeroGlobe({ isDarkMode = true }: HeroGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const { data: allCountriesData, isLoading, error } = useGlobeData();
  
  const { 
    selectedCountry, 
    setSelectedCountry, 
    selectedSupplier, 
    setSelectedSupplier 
  } = useAppStore();

  const currentCountrySuppliers = useMemo(() => {
    return selectedCountry ? selectedCountry.suppliers : [];
  }, [selectedCountry]);
  
  // Sincronizar los marcadores del globo con los datos obtenidos
  const globeMarkers = useMemo(() => {
    return allCountriesData.map(c => ({ 
      // 🐛 CORRECCIÓN DEL ERROR TS2322: Aseguramos que la ubicación es una tupla [number, number]
      location: [c.lat, c.lng] as [number, number], 
      size: 0.05 
    }));
  }, [allCountriesData]);


  useEffect(() => {
    let phi = 0

    if (!canvasRef.current || allCountriesData.length === 0) return

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: 1000 * 2,
      height: 1000 * 2,
      phi: 0,
      theta: 0,
      mapSamples: 16000,
      mapBrightness: 6,
      markers: globeMarkers, 
      diffuse: 1.2,

      dark: isDarkMode ? 1 : 0, 
      baseColor: isDarkMode ? [0.05, 0.05, 0.2] : [1, 1, 1],

      markerColor: [0.1, 0.8, 1],
      glowColor: [0, 0.5, 1],

      onRender: (state) => {
        state.phi = phi
        phi += 0.003
      },
    })

    return () => {
      globe.destroy()
    }
  }, [isDarkMode, allCountriesData, globeMarkers])

  // Función para manejar la selección del proveedor y el scroll
  const handleSelectSupplier = (supplierId: string) => {
    const supplier = currentCountrySuppliers.find((s) => s.id === supplierId);
    setSelectedSupplier(supplier || null); 

    const element = document.getElementById("procurement-module")
    element?.scrollIntoView({ behavior: "smooth" })
  }

  // --- Manejo de Estados de Carga y Error ---
  if (isLoading) {
    return (
      <div className="relative w-full h-[600px] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        <p className="ml-3 text-lg text-slate-600 dark:text-muted-foreground">Cargando datos globales...</p>
      </div>
    );
  }

  if (error || allCountriesData.length === 0) {
    return (
      <div className="relative w-full h-[600px] flex flex-col items-center justify-center text-center p-10">
        <X className="w-10 h-10 text-red-500 mb-3" />
        <h2 className="text-xl font-bold dark:text-white">Error de Carga de Datos</h2>
        <p className="text-slate-500 dark:text-muted-foreground max-w-md">
          {error || "No se encontraron datos de transacciones geo-categorizadas para mostrar."}
        </p>
      </div>
    );
  }
  // ------------------------------------------

  return (
    <div className="relative w-full h-[600px] flex items-center justify-center overflow-hidden">
      
      {/* FONDO AMBIENTAL DETRÁS DE LA BOLA */}
      <div className={`absolute w-[800px] h-[800px] rounded-full -z-0 transition-opacity duration-500 pointer-events-none bg-blue-100/40 blur-3xl
        ${isDarkMode ? "opacity-0" : "opacity-100"}`} 
      />

      {/* DEGRADADO INFERIOR (Conexión con la página) */}
      <div className={`absolute inset-0 z-10 pointer-events-none bg-gradient-to-b transition-colors duration-500
        ${isDarkMode 
          ? "from-transparent via-background/10 to-background" 
          : "from-transparent via-transparent to-slate-100"
        }`} 
      />

      {/* --- UI OVERLAYS (Títulos y Popups) --- */}
      
      {/* TÍTULO */}
      <div className="absolute z-20 top-10 left-10 max-w-md">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className={`text-5xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r mb-4 transition-all duration-500
            ${isDarkMode 
              ? "from-white to-white/60" 
              : "from-slate-900 to-slate-600" 
            }`}
          >
            Global Spend Tail Management
          </h1>
          <p className={`text-lg mb-8 transition-colors duration-500
            ${isDarkMode ? "text-muted-foreground" : "text-slate-600"}`}
          >
            Visualize, Analyze, and Optimize your procurement efficiency across the globe. Select a region to begin.
          </p>

          <div className="flex flex-wrap gap-2 mb-8">
            {/* Iteramos sobre los datos reales de la BD */}
            {allCountriesData.map((country) => ( 
              <button
                key={country.code}
                onClick={() => {
                   setSelectedCountry(country)
                   setSelectedSupplier(null) 
                }}
                className={`px-4 py-2 rounded-full transition-all text-sm font-medium flex items-center gap-2 border ${
                  selectedCountry?.code === country.code
                    ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20"
                    : isDarkMode 
                      ? "glass hover:bg-white/10 border-white/10 text-muted-foreground" 
                      : "bg-white/60 border-slate-300 text-slate-600 hover:bg-white hover:text-slate-900 shadow-sm"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${selectedCountry?.code === country.code ? "bg-white" : "bg-blue-500"} animate-pulse`}
                />
                {country.name}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* POPUP PROVEEDORES */}
      <AnimatePresence>
        {selectedCountry && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: 20 }}
            className={`absolute z-30 top-20 right-10 w-80 rounded-xl border shadow-2xl overflow-hidden backdrop-blur-md transition-colors duration-500
              ${isDarkMode
                ? "glass-card border-white/10"
                : "bg-white/90 border-slate-200 shadow-slate-200/50"
              }`}
          >
            <div className={`p-4 border-b flex justify-between items-center transition-colors duration-500
              ${isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50/80 border-slate-200"}`}
            >
              <h3 className={`font-bold flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                <Truck className="w-4 h-4 text-amber-500" />
                Proveedores en {selectedCountry.code}
              </h3>
              <button
                onClick={() => setSelectedCountry(null)}
                className={`transition-colors ${isDarkMode ? "text-muted-foreground hover:text-white" : "text-slate-400 hover:text-slate-900"}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-[300px] overflow-y-auto custom-scrollbar">
              <p className={`text-xs mb-3 uppercase tracking-wider font-semibold
                ${isDarkMode ? "text-muted-foreground" : "text-slate-500"}`}
              >
                Proveedores Potenciales de Tail Spend
              </p>
              <div className="space-y-2">
                {currentCountrySuppliers.map((supplier) => (
                  <button
                    key={supplier.id}
                    onClick={() => handleSelectSupplier(supplier.id)}
                    className={`flex items-center justify-between p-2 rounded transition-all w-full text-left border ${
                      selectedSupplier?.id === supplier.id
                        ? "bg-blue-600 text-white border-blue-600 shadow-md"
                        : isDarkMode
                        ? "bg-white/5 hover:bg-white/10 border-transparent text-gray-200 hover:border-white/10"
                        : "bg-slate-100 hover:bg-slate-200/50 border-transparent text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                        <Landmark className={`w-3 h-3 ${selectedSupplier?.id === supplier.id ? 'text-white' : 'text-blue-500'}`} />
                        <span className={`text-sm font-medium ${selectedSupplier?.id === supplier.id ? 'text-white' : isDarkMode ? 'text-gray-200' : 'text-slate-700'}`}>{supplier.name}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                       selectedSupplier?.id === supplier.id
                        ? "bg-white/20 text-white"
                        : "bg-blue-500/20 text-blue-500"
                    }`}>
                      {supplier.itemsCount} items
                    </span>
                  </button>
                ))}
                
                {currentCountrySuppliers.length === 0 && (
                     <p className="text-center py-4 text-xs italic text-slate-400 dark:text-muted-foreground">
                        No hay proveedores de alta dispersión en este país.
                     </p>
                )}
              </div>
            </div>

            <div className="p-4 border-t transition-colors duration-500
              border-slate-100 bg-white
              dark:border-white/10 dark:bg-black/20"
            >
              <button
                onClick={() => handleSelectSupplier(selectedSupplier?.id || currentCountrySuppliers[0]?.id)}
                disabled={!selectedSupplier && currentCountrySuppliers.length === 0}
                className={`w-full text-sm py-2 rounded flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-600/20 font-medium
                  ${!selectedSupplier && currentCountrySuppliers.length > 0 
                     ? "bg-blue-600 hover:bg-blue-500 text-white"
                     : selectedSupplier
                     ? "bg-blue-600 hover:bg-blue-500 text-white"
                     : "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed shadow-none"
                  }`}
              >
                <Truck className="w-4 h-4" />
                Ver Estado de Compliance
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas
        ref={canvasRef}
        style={{ width: 1000, height: 1000, maxWidth: "100%", aspectRatio: 1 }}
        className="opacity-100 relative z-0 transition-opacity duration-500"
      />
    </div>
  )
}