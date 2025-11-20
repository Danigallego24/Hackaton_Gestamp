import { create } from "zustand"
import type { Country, Product } from "./mock-data"

interface AppState {
  isAuthenticated: boolean
  currentUser: { name: string; email: string } | null
  selectedCountry: Country | null
  userRole: "admin" | "user"
  cart: Product[]
  pendingApprovals: Product[]

  login: (email: string, role: "admin" | "user") => void
  logout: () => void
  setSelectedCountry: (country: Country | null) => void
  setUserRole: (role: "admin" | "user") => void
  addToCart: (product: Product) => void
  requestApproval: (product: Product) => void
  approvePurchase: (productId: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  isAuthenticated: false,
  currentUser: null,
  selectedCountry: null,
  userRole: "user",
  cart: [],
  pendingApprovals: [],

  login: (email, role) =>
    set({
      isAuthenticated: true,
      userRole: role,
      currentUser: { name: email.split("@")[0], email },
    }),
  logout: () => set({ isAuthenticated: false, currentUser: null, userRole: "user" }),

  setSelectedCountry: (country) => set({ selectedCountry: country }),
  setUserRole: (role) => set({ userRole: role }),
  addToCart: (product) => set((state) => ({ cart: [...state.cart, product] })),
  requestApproval: (product) => set((state) => ({ pendingApprovals: [...state.pendingApprovals, product] })),
  approvePurchase: (productId) =>
    set((state) => ({
      pendingApprovals: state.pendingApprovals.filter((p) => p.id !== productId),
      // In a real app, this would move to orders
    })),
}))
