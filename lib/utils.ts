export interface SolicitudProcesada {
  id: string;
  descripcion: string;
  nombre_estandar: string;
  ubicacion: {
    pais: string; // PAIS_DETECTADO
    region: string;
  };
  datos_financieros: {
    costo_varianza: number;
    unidad_compra: string;
    commodity: string;
  };
  proveedor: {
    nombre: string; // supplier_name
    erp_id: string; // supplier_erp_id
  };
  meta: {
    fecha_solicitud: string;
    estado: string;
    tipo: string;
    es_punchout: boolean;
  };
}

export interface SupplierData {
  id: string; // supplier_erp_id o nombre usado como clave única
  name: string; // supplier_name
  itemsCount: number; // Conteo de solicitudes
}

export interface CountryGlobeData {
  code: string; // PAIS_DETECTADO
  name: string;
  lat: number;
  lng: number;
  suppliers: SupplierData[];
}

// -------------------------------------------------------------------------
// 2. MOCK DE GEOLOCALIZACIÓN (Para dar coordenadas al globo)
// -------------------------------------------------------------------------

// Mapa de códigos de país a coordenadas lat/lng
const COUNTRY_GEO_MAP: { [key: string]: { name: string, lat: number, lng: number } } = {
    'ES': { name: 'España', lat: 40.4168, lng: -3.7038 },
    'DE': { name: 'Alemania', lat: 51.1657, lng: 10.4515 },
    'US': { name: 'Estados Unidos', lat: 37.0902, lng: -95.7129 },
    'MX': { name: 'México', lat: 23.6345, lng: -102.5528 },
    'CN': { name: 'China', lat: 35.8617, lng: 104.1954 }, 
    'FR': { name: 'Francia', lat: 46.2276, lng: 2.2137 },
    'BR': { name: 'Brasil', lat: -14.2350, lng: -51.9253 },
    'Desconocido': { name: 'Desconocido', lat: 0, lng: 0 },
};

function getCountryGeoData(countryCode: string) {
    return COUNTRY_GEO_MAP[countryCode] || COUNTRY_GEO_MAP['Desconocido'];
}


// -------------------------------------------------------------------------
// 3. FUNCIÓN DE TRANSFORMACIÓN (Agrupación)
// -------------------------------------------------------------------------

export function transformRawDataToGlobe(rawData: SolicitudProcesada[]): CountryGlobeData[] {
    const dataByCountry = new Map<string, CountryGlobeData>();

    rawData.forEach(solicitud => {
        const countryCode = solicitud.ubicacion.pais;
        const supplierName = solicitud.proveedor.nombre;
        // Usamos el ERP ID como clave si existe, sino el nombre del proveedor
        const supplierId = solicitud.proveedor.erp_id || solicitud.proveedor.nombre; 

        const countryGeo = getCountryGeoData(countryCode);

        // Paso 1: Inicializar el País
        if (!dataByCountry.has(countryCode)) {
            dataByCountry.set(countryCode, {
                code: countryCode,
                name: countryGeo.name,
                lat: countryGeo.lat,
                lng: countryGeo.lng,
                suppliers: [],
            });
        }

        const country = dataByCountry.get(countryCode)!;
        let supplier = country.suppliers.find(s => s.id === supplierId);

        // Paso 2: Inicializar el Proveedor dentro del País
        if (!supplier) {
            supplier = {
                id: supplierId,
                name: supplierName,
                itemsCount: 0,
            };
            country.suppliers.push(supplier);
        }

        // Paso 3: Contar ítems (transacciones)
        supplier.itemsCount += 1;
    });

    // Devolvemos solo los países que tienen transacciones y coordenadas
    return Array.from(dataByCountry.values()).filter(c => c.suppliers.length > 0 && (c.lat !== 0 || c.lng !== 0));
  }