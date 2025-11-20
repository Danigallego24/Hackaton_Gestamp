"use client"

import { useEffect, useRef } from "react"
import createGlobe from "cobe"
import { useAppStore } from "@/lib/store"
import { COUNTRIES } from "@/lib/mock-data"
import { motion, AnimatePresence } from "framer-motion"
import { X, ShoppingBag } from "lucide-react"

interface HeroGlobeProps {
  isDarkMode?: boolean
}

export function HeroGlobe({ isDarkMode = true }: HeroGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { selectedCountry, setSelectedCountry } = useAppStore()

  useEffect(() => {
    let phi = 0

    if (!canvasRef.current) return

    // --- CONFIGURACIÓN CONDICIONAL DE LA BOLA ---
    // Aquí está la clave: cambiamos la base según el modo, pero mantenemos el azul.
    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: 1000 * 2,
      height: 1000 * 2,
      phi: 0,
      theta: 0,
      mapSamples: 16000,
      mapBrightness: 6,
      markers: COUNTRIES.map((c) => ({ location: [c.lat, c.lng], size: 0.05 })),
      diffuse: 1.2,

      // 1. Modo de iluminación y Color Base (CAMBIAN SEGÚN EL TEMA)
      // Si es claro (isDarkMode false), dark es 0 y la base es BLANCA [1,1,1]
      dark: isDarkMode ? 1 : 0, 
      baseColor: isDarkMode ? [0.05, 0.05, 0.2] : [1, 1, 1],

      // 2. Puntos y Resplandor (SIEMPRE AZULES, NO CAMBIAN)
      // Mantenemos el azul intenso que pediste en ambas versiones
      markerColor: [0.1, 0.8, 1], // Puntos Cyan brillantes
      glowColor: [0, 0.5, 1],     // Resplandor Azul fuerte

      onRender: (state) => {
        state.phi = phi
        phi += 0.003
      },
    })

    return () => {
      globe.destroy()
    }
    // IMPORTANTE: Añadimos isDarkMode a las dependencias para que la bola
    // se regenere con los nuevos colores al cambiar el switch.
  }, [isDarkMode])

  return (
    <div className="relative w-full h-[600px] flex items-center justify-center overflow-hidden">
      
      {/* FONDO AMBIENTAL DETRÁS DE LA BOLA */}
      {/* En modo claro, ponemos un halo azul suave detrás para reforzar el "glow" azul sobre el blanco */}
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
            {COUNTRIES.map((country) => (
              <button
                key={country.code}
                onClick={() => setSelectedCountry(country)}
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

      {/* POPUP CATÁLOGO */}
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
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {selectedCountry.name} Catalog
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
                Available Categories
              </p>
              <div className="space-y-2">
                {Array.from(new Set(selectedCountry.catalog.map((p) => p.category))).map((category) => (
                  <div
                    key={category}
                    className={`flex items-center justify-between p-2 rounded transition-colors
                      ${isDarkMode 
                        ? "bg-white/5 hover:bg-white/10" 
                        : "bg-slate-100 hover:bg-slate-200/50"}`}
                  >
                    <span className={`text-sm ${isDarkMode ? "text-gray-200" : "text-slate-700"}`}>{category}</span>
                    <span className="text-xs bg-blue-500/20 text-blue-500 px-2 py-0.5 rounded-full font-medium">
                      {selectedCountry.catalog.filter((p) => p.category === category).length} items
                    </span>
                  </div>
                ))}
              </div>

              <div className={`mt-4 pt-4 border-t ${isDarkMode ? "border-white/10" : "border-slate-100"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs ${isDarkMode ? "text-muted-foreground" : "text-slate-500"}`}>Total Items</span>
                  <span className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>{selectedCountry.catalog.length}</span>
                </div>
                <button
                  onClick={() => {
                    const element = document.getElementById("procurement-module")
                    element?.scrollIntoView({ behavior: "smooth" })
                  }}
                  className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-600/20"
                >
                  <ShoppingBag className="w-4 h-4" />
                  View Products
                </button>
              </div>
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