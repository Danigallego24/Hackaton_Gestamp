"use client"
import { HeroGlobe } from "@/components/hero-globe"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { ProcurementModule } from "@/components/procurement-module"
import { LoginForm } from "@/components/login-form"
import { useAppStore } from "@/lib/store"
import { User, Bell, AlertTriangle, LogOut } from "lucide-react"

export default function Page() {
  const { userRole, isAuthenticated, logout, cart, pendingApprovals } = useAppStore()

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return (
    <main className="min-h-screen bg-background text-foreground pb-20">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
              G
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              GESTAMP <span className="font-normal text-blue-400">TailSpend</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground border-r border-white/10 pr-6">
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white">
                {userRole === "admin" ? "Admin View" : "Requester View"}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button className="relative p-2 hover:bg-white/5 rounded-full transition-colors">
                <Bell className="w-5 h-5 text-muted-foreground" />
                {pendingApprovals.length > 0 && userRole === "admin" && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </button>
              <div className="flex items-center gap-3 pl-2">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-white">Alex Morgan</p>
                  <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-500 p-[1px]">
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="p-2 hover:bg-red-500/20 rounded-full text-muted-foreground hover:text-red-400 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-20">
        {/* Hero Section with 3D Globe */}
        <section className="relative">
          <HeroGlobe />
        </section>

        {/* Analytics Section */}
        <section className="relative z-20 max-w-7xl mx-auto">
          <AnalyticsDashboard />
        </section>

        {/* Procurement Section */}
        <section className="relative z-20 mt-8">
          <ProcurementModule />
        </section>
      </div>

      {/* Admin Approval Panel (Floating) */}
      {userRole === "admin" && pendingApprovals.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 w-96 glass-card rounded-xl p-4 border-l-4 border-l-amber-500 shadow-2xl animate-in slide-in-from-bottom-10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Pending Approvals
            </h3>
            <span className="bg-amber-500/20 text-amber-400 text-xs px-2 py-1 rounded-full">
              {pendingApprovals.length} items
            </span>
          </div>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {pendingApprovals.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="bg-white/5 p-3 rounded-lg flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  <p className="text-xs text-muted-foreground">€{item.price} • Out of Catalog</p>
                </div>
                <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded transition-colors">
                  Approve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
