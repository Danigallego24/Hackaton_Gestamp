"use client"

import type React from "react"
import { useState, useMemo, useEffect } from "react"
import { useAppStore } from "@/lib/store"
// Eliminamos imports de mock-data y usamos tipos reales
import { SolicitudProcesada, SupplierData } from "@/lib/utils" 

import { GlassSelect } from "@/components/ui/glass-select" 
import { Search, ShoppingCart, AlertTriangle, CheckCircle2, Globe, ShieldCheck, Filter, Truck } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

// Interfaz local para el resultado del análisis de riesgo
interface ComplianceResult {
  status: "success" | "warning" | "error";
  message: string;
}

export function ProcurementModule() {
  const { 
    selectedCountry, 
    selectedSupplier, // Proveedor seleccionado del globo
    allTransactions,  // Todos los datos cargados de la BD
    userRole, 
    addToCart, 
    requestApproval 
  } = useAppStore()
  
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  // Tipo corregido para almacenar las transacciones filtradas
  const [searchResults, setSearchResults] = useState<SolicitudProcesada[]>([]) 
  const [hasSearched, setHasSearched] = useState(false)

  // 1. DATA BASE: Filtra todas las transacciones por el proveedor seleccionado
  const baseSupplierTransactions: SolicitudProcesada[] = useMemo(() => {
      if (!selectedSupplier || !allTransactions) return [];
      
      const supplierId = selectedSupplier.id;
      
      // Filtramos por el ID del proveedor (ERP ID o Nombre usado como fallback ID)
      return allTransactions.filter(t => (t.proveedor.erp_id || t.proveedor.nombre) === supplierId);
  }, [selectedSupplier, allTransactions]);

  // Ejecutar filtro inicial al cambiar el proveedor
  useEffect(() => {
    if (selectedSupplier) {
        setSearchResults(baseSupplierTransactions);
        setHasSearched(true);
        setSelectedCategory("");
        setSearchQuery("");
    } else {
        setSearchResults([]);
        setHasSearched(false);
    }
  }, [selectedSupplier, baseSupplierTransactions]);


  // 2. Opciones para el select de Commodities
  const categoryOptions = useMemo(() => {
    if (baseSupplierTransactions.length === 0) return [];

    // Usamos el campo real 'datos_financieros.commodity'
    const cats = Array.from(new Set(baseSupplierTransactions.map((p) => p.datos_financieros.commodity))).sort()
    return cats.map(c => ({ value: c, label: c }))
  }, [baseSupplierTransactions])


  // 3. Lógica de Búsqueda
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    const query = searchQuery.toLowerCase();
    setSelectedCategory("")
    
    // Filtramos sobre las transacciones del proveedor
    const results = baseSupplierTransactions.filter(
      (t) =>
        t.descripcion.toLowerCase().includes(query) ||
        t.nombre_estandar.toLowerCase().includes(query) ||
        t.proveedor.nombre.toLowerCase().includes(query) // Búsqueda por nombre de proveedor también
    )
    setSearchResults(results)
    setHasSearched(true)
  }

  // 4. Lógica de Cambio de Categoría
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setSearchQuery("") 

    if(category === "") {
        setSearchResults(baseSupplierTransactions);
    } else {
        // Filtramos por el campo real 'datos_financieros.commodity'
        const results = baseSupplierTransactions.filter((t) => t.datos_financieros.commodity === category)
        setSearchResults(results)
    }
    setHasSearched(true)
  }
  
  // ⚠️ Eliminamos handleCountryChange ya que la selección de país se maneja exclusivamente en HeroGlobe

  // 5. Compliance Check (Basado en Tail Spend Risk)
  const checkCompliance = (transaction: SolicitudProcesada): ComplianceResult => {
    const isPunchout = transaction.meta.es_punchout;
    const variance = transaction.datos_financieros.costo_varianza;

    if (isPunchout) {
      // Generalmente un punchout es gasto controlado (High Compliance)
      return { status: "success", message: "Punchout Transaction - Controlled Spend (High Compliance)" }
    } 
    
    // No Punchout -> Riesgo de Tail Spend. Evaluamos la varianza.
    if (variance > 50) { // Umbral arbitrario para riesgo alto
      return { 
        status: "error", 
        message: `High Variance Risk (>$50) - Requires immediate review.` 
      }
    } else if (variance > 0) {
      return { 
        status: "warning", 
        message: `Tail Spend: Non-Punchout Item. Requires Admin Approval.` 
      }
    } else {
       return { status: "warning", message: "Non-Punchout/Tail Spend - Requires Review." }
    }
  }

  // Mensajes de estado
  const currentStatusMessage = useMemo(() => {
    if (!selectedCountry) {
        return "Select a region on the globe to start the review process.";
    }
    if (!selectedSupplier) {
        return `Country selected: ${selectedCountry.name}. Now select a supplier from the list on the globe to analyze their transactions.`;
    }
    if (baseSupplierTransactions.length === 0) {
        return `Supplier ${selectedSupplier.name} has no recent transactions to review.`;
    }
    return `Reviewing ${baseSupplierTransactions.length} transactions for Supplier: ${selectedSupplier.name}.`;

  }, [selectedCountry, selectedSupplier, baseSupplierTransactions.length]);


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
              {currentStatusMessage}
            </p>
          </div>

          {/* Display de País y Proveedor */}
          <div className="flex flex-col gap-1 items-end text-sm">
            {selectedCountry && (
                <div className="flex items-center gap-2 text-blue-300">
                    <Globe className="w-4 h-4" />
                    Región: {selectedCountry.name} ({selectedCountry.code})
                </div>
            )}
            {selectedSupplier && (
                <div className="flex items-center gap-2 text-amber-300">
                    <Truck className="w-4 h-4" />
                    Proveedor ID: {selectedSupplier.id}
                </div>
            )}
          </div>
        </div>

        {/* BARRA DE HERRAMIENTAS */}
        <div className="flex flex-col md:flex-row gap-6 mb-12 max-w-5xl mx-auto">
            
          {/* 1. Selector de Categoría */}
          <div className="relative group min-w-[280px]">
            {/* Glow effect only if supplier selected */}
            <div className={`absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${!selectedSupplier ? 'hidden' : 'block'}`}></div>
            
            <GlassSelect 
              value={selectedCategory}
              onChange={handleCategoryChange}
              options={categoryOptions} // Opciones filtradas por proveedor
              placeholder="Filter by Commodity"
              icon={Filter}
              disabled={!selectedSupplier || categoryOptions.length === 0}
              className="h-full"
            />
          </div>

          {/* 2. Buscador de Texto */}
          <form onSubmit={handleSearch} className="relative flex-1 group">
            <div className={`absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${!selectedSupplier ? 'hidden' : 'block'}`}></div>
            
            <div className="relative flex items-center">
              <Search className={`absolute left-4 w-5 h-5 z-20 pointer-events-none transition-colors duration-200 ${
                searchQuery.length > 0 
                  ? "text-slate-900 dark:text-white" 
                  : "text-slate-400 dark:text-muted-foreground"
              }`} />
              
              <input
                type="text"
                placeholder="Search description, material ID, or commodity..."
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
                disabled={!selectedSupplier}
              />
              
              <button
                type="submit"
                disabled={!selectedSupplier}
                className="absolute right-2 z-30 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-600/20"
              >
                Search
              </button>
            </div>
          </form>
        </div>
        
        {/* Warning if no supplier selected */}
        {!selectedSupplier && selectedCountry && baseSupplierTransactions.length === 0 && (
           <p className="text-center text-red-400 -mt-8 mb-8 text-sm">* Select a supplier from the globe list to begin review.</p>
        )}
        
        {/* Warning if no country selected */}
        {!selectedCountry && (
           <p className="text-center text-red-400 -mt-8 mb-8 text-sm">* Select a country on the globe to enable transaction review.</p>
        )}


        {/* Results Grid */}
        <AnimatePresence>
          {hasSearched && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} // Añadido exit animation
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {searchResults.length > 0 ? (
                searchResults.map((transaction) => {
                  const compliance = checkCompliance(transaction)
                  const isCompliant = compliance.status === "success"
                  const isHighRisk = compliance.status === "error"

                  return (
                    <div
                      key={transaction.id}
                      className={`glass rounded-lg overflow-hidden group hover:border-blue-500/30 transition-all ${isHighRisk ? 'border border-red-500/50' : ''}`}
                    >
                      <div className="h-40 bg-white/5 relative overflow-hidden flex items-center justify-center p-4">
                        {/* Placeholder visual, no hay imágenes reales en SolicitudProcesada */}
                         <Truck className="w-16 h-16 text-blue-500/50" />
                        <div
                          className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                            isCompliant
                              ? "bg-green-500/20 text-green-400 border border-green-500/30"
                              : isHighRisk
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {transaction.meta.es_punchout ? "Controlled (Punchout)" : "Tail Spend Risk"}
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            {/* Mostramos la descripción y la commodity */}
                            <h3 className="font-semibold text-white text-lg line-clamp-2">{transaction.descripcion}</h3>
                            <p className="text-sm text-muted-foreground mt-1">Commodity: {transaction.datos_financieros.commodity}</p>
                            <p className="text-xs text-muted-foreground mt-1">Req ID: {transaction.id} • Status: {transaction.meta.estado}</p>
                          </div>
                          {/* Mostramos la Varianza de Precio como métrica clave */}
                          <span className={`text-lg font-bold ml-4 ${isHighRisk ? 'text-red-400' : 'text-amber-400'}`}>
                            Var: €{transaction.datos_financieros.costo_varianza.toFixed(2)}
                          </span>
                        </div>

                        <div
                          className={`mt-4 p-3 rounded-lg text-sm flex items-start gap-2 ${
                            isCompliant ? "bg-green-500/10 text-green-200" 
                            : isHighRisk ? "bg-red-500/10 text-red-200" 
                            : "bg-amber-500/10 text-amber-200"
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
                            // La lógica de aprobación/carrito debe recibir la SolicitudProcesada
                            if (userRole === "user") {
                              requestApproval(transaction)
                            } else {
                              addToCart(transaction)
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
                              {isCompliant ? "Approve Transaction" : "Force Approve & Buy"}
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4 h-4" />
                              Request Purchase Review
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="col-span-full text-center py-12 text-muted-foreground border border-dashed border-white/10 rounded-lg">
                  <p className="text-lg font-medium mb-1">No matches found.</p>
                  <p>Try refining your search or selecting a different commodity.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}