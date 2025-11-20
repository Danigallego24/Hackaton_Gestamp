"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Check } from "lucide-react"

interface Option {
  value: string
  label: string
}

interface GlassSelectProps {
  value: string
  onChange: (value: string) => void
  options: Option[]
  placeholder?: string
  icon?: React.ElementType
  disabled?: boolean
  className?: string
}

export function GlassSelect({
  value,
  onChange,
  options,
  placeholder = "Select option",
  icon: Icon,
  disabled = false,
  className = "",
}: GlassSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = (optionValue: string) => {
    onChange(optionValue)
    setIsOpen(false)
  }

  // Encontrar la etiqueta de la opción seleccionada
  const selectedLabel = options.find((opt) => opt.value === value)?.label

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger (Barra principal) */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          relative flex items-center w-full h-full rounded-lg border px-4 py-3 cursor-pointer transition-all duration-200
          ${disabled 
            ? "opacity-50 cursor-not-allowed bg-slate-100 border-slate-200 dark:bg-black/90 dark:border-white/5" 
            : "hover:border-blue-400/50 dark:hover:border-white/20"
          }
          /* ESTILOS ADAPTATIVOS LIGHT/DARK */
          bg-white/80 border-slate-200 shadow-sm
          dark:bg-black/90 dark:border-white/10 dark:shadow-none
          
          ${isOpen ? "ring-2 ring-blue-500/50 border-blue-500/50" : ""}
        `}
      >
        {Icon && (
          <Icon
            className={`w-5 h-5 mr-3 transition-colors ${
              value || isOpen 
                ? "text-slate-900 dark:text-white" 
                : "text-slate-400 dark:text-muted-foreground"
            }`}
          />
        )}

        <span
          className={`flex-1 text-sm font-medium truncate transition-colors ${
            value 
              ? "text-slate-900 dark:text-white" 
              : "text-slate-500 dark:text-muted-foreground"
          }`}
        >
          {selectedLabel || placeholder}
        </span>

        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          } ${
            // Color del chevron
            isOpen 
              ? "text-slate-900 dark:text-white" 
              : "text-slate-400 dark:text-muted-foreground"
          }`}
        />
      </div>

      {/* Menú Desplegable */}
      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`
              absolute top-full left-0 right-0 mt-2 z-50 max-h-60 overflow-y-auto rounded-xl border backdrop-blur-xl custom-scrollbar shadow-2xl
              /* ESTILOS DEL MENÚ (Light vs Dark) */
              bg-white/95 border-slate-200 text-slate-900
              dark:bg-[#0a0a0a]/95 dark:border-white/10 dark:text-white
            `}
          >
            {/* Opción para limpiar selección */}
            <div
              onClick={() => handleSelect("")}
              className="px-4 py-2.5 text-sm cursor-pointer transition-colors border-b flex items-center
                text-slate-400 hover:text-slate-900 hover:bg-slate-50 border-slate-100
                dark:text-muted-foreground dark:hover:text-white dark:hover:bg-white/5 dark:border-white/5"
            >
              <span className="opacity-70">Reset Selection</span>
            </div>

            {options.map((option) => (
              <div
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={`
                  px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between group
                  ${
                    value === option.value
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white"
                  }
                `}
              >
                <span>{option.label}</span>
                {value === option.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-blue-600 dark:text-blue-400"
                  >
                    <Check className="w-4 h-4" />
                  </motion.div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}