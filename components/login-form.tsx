"use client"

import type React from "react"
import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { ShieldCheck, User, Lock, Loader2 } from "lucide-react"

export function LoginForm() {
  const { login } = useAppStore()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"admin" | "user">("user")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      login(email || "demo@gestamp.com", role)
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative transition-colors duration-500
      bg-slate-100
      dark:bg-[url('/abstract-network-background.jpg')] dark:bg-cover dark:bg-center"
    >
      {/* Overlay solo visible en modo oscuro para oscurecer la imagen */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm hidden dark:block" />

      <div className="relative z-10 w-full max-w-md p-8 rounded-2xl shadow-2xl border transition-all duration-300
        bg-white border-slate-200
        dark:glass-card dark:border-white/10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg transition-colors
            bg-blue-600 shadow-blue-600/20 text-white"
          >
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight transition-colors
            text-slate-900 dark:text-white"
          >
            Welcome Back
          </h1>
          <p className="mt-2 transition-colors
            text-slate-500 dark:text-muted-foreground"
          >
            Sign in to access the TailSpend Platform
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Campo Email */}
          <div className="space-y-2">
            <label className="text-sm font-medium ml-1 transition-colors
              text-slate-700 dark:text-gray-300"
            >
              Email Address
            </label>
            <div className="relative group">
              <User className="absolute left-4 top-3.5 w-5 h-5 transition-colors
                text-slate-400 dark:text-muted-foreground group-focus-within:text-blue-500" 
              />
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg py-3 pl-12 pr-4 border outline-none transition-all
                  bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                  dark:bg-white/5 dark:border-white/10 dark:text-white dark:placeholder:text-muted-foreground dark:focus:border-blue-500 dark:focus:ring-blue-500/50"
              />
            </div>
          </div>

          {/* Campo Password */}
          <div className="space-y-2">
            <label className="text-sm font-medium ml-1 transition-colors
              text-slate-700 dark:text-gray-300"
            >
              Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-4 top-3.5 w-5 h-5 transition-colors
                text-slate-400 dark:text-muted-foreground group-focus-within:text-blue-500" 
              />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg py-3 pl-12 pr-4 border outline-none transition-all
                  bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                  dark:bg-white/5 dark:border-white/10 dark:text-white dark:placeholder:text-muted-foreground dark:focus:border-blue-500 dark:focus:ring-blue-500/50"
              />
            </div>
          </div>

          {/* Selector de Rol */}
          <div className="space-y-2">
            <label className="text-sm font-medium ml-1 transition-colors
              text-slate-700 dark:text-gray-300"
            >
              Select Role
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`py-3 rounded-lg border transition-all font-medium ${
                  role === "user"
                    ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20"
                    : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 dark:text-muted-foreground dark:hover:bg-white/10"
                }`}
              >
                Requester
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`py-3 rounded-lg border transition-all font-medium ${
                  role === "admin"
                    ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20"
                    : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 dark:text-muted-foreground dark:hover:bg-white/10"
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-4 rounded-lg shadow-lg shadow-blue-600/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>
      </div>
    </div>
  )
}