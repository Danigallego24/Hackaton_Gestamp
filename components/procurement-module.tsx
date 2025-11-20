"use client"

import type React from "react"
import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { PRODUCTS_DB, COUNTRIES } from "@/lib/mock-data"
import { Search, ShoppingCart, AlertTriangle, CheckCircle2, Globe, ShieldCheck, ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export function ProcurementModule() {
  const { selectedCountry, setSelectedCountry, userRole, addToCart, requestApproval } = useAppStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<typeof PRODUCTS_DB>([])
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    const results = PRODUCTS_DB.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    setSearchResults(results)
    setHasSearched(true)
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
    <div id="procurement-module" className="p-6 max-w-7xl mx-auto">
      <div className="glass-card rounded-xl p-8 border-t-4 border-t-blue-500">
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

          <div className="relative">
            <div className="flex items-center gap-2 px-4 py-2 bg-black/40 rounded-lg border border-white/10">
              <Globe className="w-4 h-4 text-blue-400" />
              <select
                value={selectedCountry?.code || ""}
                onChange={(e) => {
                  const country = COUNTRIES.find((c) => c.code === e.target.value) || null
                  setSelectedCountry(country)
                }}
                className="bg-transparent text-white border-none focus:ring-0 cursor-pointer min-w-[150px] appearance-none"
              >
                <option value="" disabled>
                  Select Region
                </option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-gray-900 text-white">
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-muted-foreground pointer-events-none absolute right-4" />
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mb-12">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search for products (e.g., 'gloves', 'monitor')..."
                className="w-full bg-black/50 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={!selectedCountry}
              />
              <button
                type="submit"
                disabled={!selectedCountry}
                className="absolute right-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Search
              </button>
            </div>
          </div>
          {!selectedCountry && (
            <p className="text-center text-red-400 mt-2 text-sm">* Select a country on the map to enable search</p>
          )}
        </form>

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
                              // Admin logic
                              if (isCompliant) {
                                addToCart(product)
                              } else {
                                // Admin can also request approval or just approve directly?
                                // Prompt says "admin pueda tanto comprar como aprobar".
                                // If it's out of catalog, admin might need to "approve" it for themselves or just buy it.
                                // Let's assume Admin can buy anything, but if it's non-compliant, maybe they just add to cart directly.
                                addToCart(product)
                              }
                            }
                          }}
                          className={`w-full mt-4 py-2 rounded-md font-medium flex items-center justify-center gap-2 transition-all ${
                            userRole === "admin"
                              ? "bg-blue-600 hover:bg-blue-500 text-white"
                              : isCompliant
                                ? "bg-blue-600/80 hover:bg-blue-500/80 text-white" // User can request compliant items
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
