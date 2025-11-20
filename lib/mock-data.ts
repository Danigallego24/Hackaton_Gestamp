export interface Product {
  id: string
  name: string
  category: string
  price: number
  currency: string
  inCatalog: boolean
  image: string
}

export interface Country {
  code: string
  name: string
  lat: number
  lng: number
  catalog: Product[]
}

export const PRODUCTS_DB: Product[] = [
  {
    id: "1",
    name: "Industrial Safety Gloves",
    category: "Safety",
    price: 25.5,
    currency: "EUR",
    inCatalog: true,
    image: "/industrial-gloves.jpg",
  },
  {
    id: "2",
    name: "Hydraulic Fluid 5L",
    category: "Maintenance",
    price: 120.0,
    currency: "EUR",
    inCatalog: true,
    image: "/hydraulic-fluid.jpg",
  },
  {
    id: "3",
    name: "Steel Toe Boots",
    category: "Safety",
    price: 85.0,
    currency: "EUR",
    inCatalog: true,
    image: "/steel-toe-boots.jpg",
  },
  {
    id: "4",
    name: 'Office Monitor 27"',
    category: "IT",
    price: 250.0,
    currency: "EUR",
    inCatalog: false,
    image: "/computer-monitor.png",
  },
  {
    id: "5",
    name: "Welding Mask",
    category: "Safety",
    price: 150.0,
    currency: "EUR",
    inCatalog: true,
    image: "/welding-mask.jpg",
  },
  {
    id: "6",
    name: "Ergonomic Chair",
    category: "Office",
    price: 300.0,
    currency: "EUR",
    inCatalog: false,
    image: "/office-chair.jpg",
  },
]

export const COUNTRIES: Country[] = [
  {
    code: "ES",
    name: "Spain",
    lat: 40.4637,
    lng: -3.7492,
    catalog: [PRODUCTS_DB[0], PRODUCTS_DB[1], PRODUCTS_DB[4]],
  },
  {
    code: "DE",
    name: "Germany",
    lat: 51.1657,
    lng: 10.4515,
    catalog: [PRODUCTS_DB[0], PRODUCTS_DB[2], PRODUCTS_DB[4]],
  },
  {
    code: "US",
    name: "USA",
    lat: 37.0902,
    lng: -95.7129,
    catalog: [PRODUCTS_DB[1], PRODUCTS_DB[2], PRODUCTS_DB[3]],
  },
  {
    code: "BR",
    name: "Brazil",
    lat: -14.235,
    lng: -51.9253,
    catalog: [PRODUCTS_DB[0], PRODUCTS_DB[1]],
  },
  {
    code: "CN",
    name: "China",
    lat: 35.8617,
    lng: 104.1954,
    catalog: [PRODUCTS_DB[0], PRODUCTS_DB[1], PRODUCTS_DB[2], PRODUCTS_DB[4]],
  },
]

export const CHART_DATA = {
  monthlySpend: [
    { name: "Jan", value: 4000 },
    { name: "Feb", value: 3000 },
    { name: "Mar", value: 2000 },
    { name: "Apr", value: 2780 },
    { name: "May", value: 1890 },
    { name: "Jun", value: 2390 },
    { name: "Jul", value: 3490 },
  ],
  categorySpend: [
    { name: "Safety", value: 45 },
    { name: "Maintenance", value: 30 },
    { name: "IT", value: 15 },
    { name: "Office", value: 10 },
  ],
}
