import { create } from "zustand"
// ⚠️ Importamos los tipos reales de datos que vienen de la BD, NO los mocks
import type { 
    CountryGlobeData, // El país con su lista de proveedores
    SupplierData,      // El proveedor seleccionado
    SolicitudProcesada // Una única transacción/solicitud de la BD
} from "./utils" 

interface AppState {
    // --- ESTADOS DE AUTENTICACIÓN ---
    isAuthenticated: boolean
    currentUser: { name: string; email: string } | null
    userRole: "admin" | "user"
    
    // --- ESTADOS DE DATOS GLOBALES Y FILTRO ---
    // Guardaremos todas las transacciones cargadas de la BD
    allTransactions: SolicitudProcesada[] | null 
    selectedCountry: CountryGlobeData | null
    selectedSupplier: SupplierData | null // 👈 NUEVO: Proveedor seleccionado
    
    // --- ESTADOS DE COMPRAS/FLUJO DE TRABAJO ---
    // Usaremos SolicitudProcesada en lugar de Product
    cart: SolicitudProcesada[]
    pendingApprovals: SolicitudProcesada[] 

    // --- ACCIONES DE AUTENTICACIÓN ---
    login: (email: string, role: "admin" | "user") => void
    logout: () => void
    setUserRole: (role: "admin" | "user") => void

    // --- ACCIONES DE DATOS GLOBALES Y FILTRO ---
    setAllTransactions: (transactions: SolicitudProcesada[]) => void // 👈 NUEVO: Cargar datos de la BD
    setSelectedCountry: (country: CountryGlobeData | null) => void
    setSelectedSupplier: (supplier: SupplierData | null) => void // 👈 NUEVO: Seleccionar proveedor
    
    // --- ACCIONES DE COMPRAS/FLUJO DE TRABAJO ---
    addToCart: (product: SolicitudProcesada) => void
    requestApproval: (product: SolicitudProcesada) => void
    approvePurchase: (productId: string) => void
}

export const useAppStore = create<AppState>((set) => ({
    // --- ESTADOS INICIALES ---
    isAuthenticated: false,
    currentUser: null,
    userRole: "user",
    allTransactions: null, // Inicialmente nulo
    selectedCountry: null,
    selectedSupplier: null, // Nuevo estado inicial
    cart: [],
    pendingApprovals: [],

    // --- ACCIONES DE AUTENTICACIÓN ---
    login: (email, role) =>
        set({
            isAuthenticated: true,
            userRole: role,
            currentUser: { name: email.split("@")[0], email },
        }),
    logout: () => set({ 
        isAuthenticated: false, 
        currentUser: null, 
        userRole: "user",
        // Limpiamos la selección al desloguearse
        selectedCountry: null, 
        selectedSupplier: null,
    }),
    setUserRole: (role) => set({ userRole: role }),

    // --- ACCIONES DE DATOS GLOBALES Y FILTRO ---
    setAllTransactions: (transactions) => set({ allTransactions: transactions }),
    
    setSelectedCountry: (country) => set({ 
        selectedCountry: country,
        selectedSupplier: null // Limpiamos proveedor al cambiar de país
    }),

    setSelectedSupplier: (supplier) => set({ selectedSupplier: supplier }), // 👈 NUEVA ACCIÓN

    // --- ACCIONES DE COMPRAS/FLUJO DE TRABAJO ---
    addToCart: (product) => set((state) => ({ cart: [...state.cart, product] })),
    
    requestApproval: (product) => set((state) => ({ 
        pendingApprovals: [...state.pendingApprovals, product] 
    })),
    
    approvePurchase: (productId) =>
        set((state) => ({
            pendingApprovals: state.pendingApprovals.filter((p) => p.id !== productId),
            // En una aplicación real, esto movería la SolicitudProcesada al historial de órdenes.
        })),
}))