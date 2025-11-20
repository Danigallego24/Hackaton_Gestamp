"use client"

import { useEffect, useRef } from "react"
import createGlobe from "cobe"
import { useAppStore } from "@/lib/store"
import { COUNTRIES } from "@/lib/mock-data"
import { motion, AnimatePresence } from "framer-motion"
import { X, ShoppingBag } from "lucide-react"

export function HeroGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { selectedCountry, setSelectedCountry } = useAppStore()

  useEffect(() => {
    let phi = 0

    if (!canvasRef.current) return

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: 1000 * 2,
      height: 1000 * 2,
      phi: 0,
      theta: 0,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.05, 0.05, 0.1], // Dark background
      markerColor: [0, 0.6, 1], // Gestamp Blueish
      glowColor: [0, 0.3, 0.6],
      markers: COUNTRIES.map((c) => ({ location: [c.lat, c.lng], size: 0.05 })),
      onRender: (state) => {
        // Called on every animation frame.
        // `state` will be an empty object, return updated params.
        state.phi = phi
        phi += 0.003
      },
    })

    return () => {
      globe.destroy()
    }
  }, [])

  return (
    <div className="relative w-full h-[600px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background z-10 pointer-events-none" />

      {/* Country Selection & Popup */}
      <div className="absolute z-20 top-10 left-10 max-w-md">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-5xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60 mb-4">
            Global Spend Tail Management
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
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
                    : "glass hover:bg-white/10 border-white/10 text-muted-foreground"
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

      {/* Catalog Popup */}
      <AnimatePresence>
        {selectedCountry && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: 20 }}
            className="absolute z-30 top-20 right-10 w-80 glass-card rounded-xl border border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="font-bold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {selectedCountry.name} Catalog
              </h3>
              <button
                onClick={() => setSelectedCountry(null)}
                className="text-muted-foreground hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-[300px] overflow-y-auto custom-scrollbar">
              <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider font-semibold">
                Available Categories
              </p>
              <div className="space-y-2">
                {Array.from(new Set(selectedCountry.catalog.map((p) => p.category))).map((category) => (
                  <div
                    key={category}
                    className="flex items-center justify-between p-2 rounded bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <span className="text-sm text-gray-200">{category}</span>
                    <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">
                      {selectedCountry.catalog.filter((p) => p.category === category).length} items
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Total Items</span>
                  <span className="text-sm font-bold text-white">{selectedCountry.catalog.length}</span>
                </div>
                <button
                  onClick={() => {
                    const element = document.getElementById("procurement-module")
                    element?.scrollIntoView({ behavior: "smooth" })
                  }}
                  className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded flex items-center justify-center gap-2 transition-colors"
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
        className="opacity-80 hover:opacity-100 transition-opacity duration-1000"
      />
    </div>
  )
}
