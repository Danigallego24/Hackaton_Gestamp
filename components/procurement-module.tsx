"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { useAppStore } from "@/lib/store"
import { PRODUCTS_DB, COUNTRIES } from "@/lib/mock-data"
import { GlassSelect } from "@/components/ui/glass-select" 
import { Search, ShoppingCart, AlertTriangle, CheckCircle2, Globe, ShieldCheck, Filter } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export function ProcurementModule() {
  const { selectedCountry, setSelectedCountry, userRole, addToCart, requestApproval } = useAppStore()
  
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [searchResults, setSearchResults] = useState<typeof PRODUCTS_DB>([])
  const [hasSearched, setHasSearched] = useState(false)

  // Opciones para el select de Categorías
  const categoryOptions = useMemo(() => {
    const cats = Array.from(new Set(PRODUCTS_DB.map((p) => p.category))).sort()
    return cats.map(c => ({ value: c, label: c }))
  }, [])

  // Opciones para el select de Países
  const countryOptions = useMemo(() => {
    return COUNTRIES.map(c => ({ value: c.code, label: c.name }))
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSelectedCategory("")
    const results = PRODUCTS_DB.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    setSearchResults(results)
    setHasSearched(true)
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    if(category === "") return; 

    setSearchQuery("") 
    const results = PRODUCTS_DB.filter((p) => p.category === category)
    setSearchResults(results)
    setHasSearched(true)
  }

  const handleCountryChange = (code: string) => {
     const country = COUNTRIES.find((c) => c.code === code) || null
     setSelectedCountry(country)
  }

  const checkCompliance = (product: (typeof PRODUCTS_DB)[0]) => {
    if (!selectedCountry) return { status: "error", message: "Select a country first" }
    const inCatalog = selectedCountry.catalog.some((p) => p.id === product.id)
    if (inCatalog) {
      return { status: "success", message: "In Catalog - Approved for Direct Purchase" }
    } else {
      return { status: "warning", message: "Out of Catalog - Requires Admin Approval" }
    }
  }

  return (
    <div id="procurement-module" className="w-full">
      <div className="glass-card rounded-xl p-8 border-t-4 border-t-blue-500">
        
        {/* HEADER: Título y Selector de País */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-blue-500" />
              Compliance Procurement Hub
            </h2>
            <p className="text-muted-foreground mt-1">
              {selectedCountry
                ? `Purchasing for region: ${selectedCountry.name}`
                : "Select a region to view available catalogs and compliance rules"}
            </p>
          </div>

          {/* Selector de País con GlassSelect */}
          <div className="w-[200px]">
             <GlassSelect 
                value={selectedCountry?.code || ""}
                onChange={handleCountryChange}
                options={countryOptions}
                placeholder="Select Region"
                icon={Globe}
             />
          </div>
        </div>

        {/* BARRA DE HERRAMIENTAS */}
        <div className="flex flex-col md:flex-row gap-6 mb-12 max-w-5xl mx-auto">
            
          {/* 1. Selector de Categoría */}
          <div className="relative group min-w-[280px]">
             {/* Glow effect only if country selected */}
             <div className={`absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${!selectedCountry ? 'hidden' : 'block'}`}></div>
             
             <GlassSelect 
                value={selectedCategory}
                onChange={handleCategoryChange}
                options={categoryOptions}
                placeholder="All Categories"
                icon={Filter}
                disabled={!selectedCountry}
                className="h-full"
             />
          </div>

          {/* 2. Buscador de Texto */}
          <form onSubmit={handleSearch} className="relative flex-1 group">
            <div className={`absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${!selectedCountry ? 'hidden' : 'block'}`}></div>
            
            <div className="relative flex items-center">
              {/* Icono Lupa adaptativo */}
              <Search className={`absolute left-4 w-5 h-5 z-20 pointer-events-none transition-colors duration-200 ${
                searchQuery.length > 0 
                  ? "text-slate-900 dark:text-white" 
                  : "text-slate-400 dark:text-muted-foreground"
              }`} />
              
              <input
                type="text"
                placeholder="Search products by name..."
                className={`
                  w-full rounded-lg py-4 pl-12 pr-4 border outline-none transition-all relative z-10
                  focus:outline-none focus:ring-2
                  
                  /* MODO CLARO (Light Mode) */
                  bg-white border-slate-200 text-slate-900 placeholder:text-slate-400
                  focus:ring-blue-500/20
                  
                  /* MODO OSCURO (Dark Mode) */
                  dark:bg-black/90 dark:border-white/10 dark:text-white dark:placeholder:text-muted-foreground
                  dark:focus:ring-blue-500/50

                  /* ESTADO BLOQUEADO (Disabled) */
                  disabled:cursor-not-allowed
                  disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200
                  disabled:dark:bg-black/90 disabled:dark:opacity-60 disabled:dark:border-white/5
                `}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={!selectedCountry}
              />
              
              <button
                type="submit"
                disabled={!selectedCountry}
                className="absolute right-2 z-30 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:opacity-0 disabled:cursor-not-allowed shadow-md shadow-blue-600/20"
              >
                Search
              </button>
            </div>
          </form>
        </div>
        
        {/* Warning if no country selected */}
        {!selectedCountry && (
           <p className="text-center text-red-400 -mt-8 mb-8 text-sm">* Select a country above to enable search</p>
        )}

        {/* Results Grid */}
        <AnimatePresence>
          {hasSearched && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {searchResults.length > 0 ? (
                searchResults.map((product) => {
                  const compliance = checkCompliance(product)
                  const isCompliant = compliance.status === "success"

                  return (
                    <div
                      key={product.id}
                      className="glass rounded-lg overflow-hidden group hover:border-blue-500/30 transition-all"
                    >
                      <div className="h-40 bg-white/5 relative overflow-hidden">
                        <img
                          src={product.image || "/placeholder.svg"}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                            isCompliant
                              ? "bg-green-500/20 text-green-400 border border-green-500/30"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {isCompliant ? "Catalog Item" : "Non-Catalog"}
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-white text-lg">{product.name}</h3>
                            <p className="text-sm text-muted-foreground">{product.category}</p>
                          </div>
                          <span className="text-lg font-bold text-white">€{product.price}</span>
                        </div>

                        <div
                          className={`mt-4 p-3 rounded-lg text-sm flex items-start gap-2 ${
                            isCompliant ? "bg-green-500/10 text-green-200" : "bg-amber-500/10 text-amber-200"
                          }`}
                        >
                          {isCompliant ? (
                            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                          )}
                          {compliance.message}
                        </div>

                        <button
                          onClick={() => {
                            if (userRole === "user") {
                              requestApproval(product)
                            } else {
                              addToCart(product)
                            }
                          }}
                          className={`w-full mt-4 py-2 rounded-md font-medium flex items-center justify-center gap-2 transition-all ${
                            userRole === "admin"
                              ? "bg-blue-600 hover:bg-blue-500 text-white"
                              : isCompliant
                                ? "bg-blue-600/80 hover:bg-blue-500/80 text-white"
                                : "bg-transparent border border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                          }`}
                        >
                          {userRole === "admin" ? (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              {isCompliant ? "Buy Now" : "Approve & Buy"}
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4 h-4" />
                              Request Purchase
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No products found matching your search.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}