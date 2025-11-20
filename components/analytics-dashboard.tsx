"use client"

import { useState } from "react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from "recharts"
import { CHART_DATA } from "@/lib/mock-data"
import { TrendingUp, Activity, Calendar, Layers } from "lucide-react"
import { GlassSelect } from "@/components/ui/glass-select"

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass p-3 rounded-lg border border-white/10">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-sm text-blue-400">{payload[0].value.toLocaleString()} EUR</p>
      </div>
    )
  }
  return null
}

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState("6M")
  const [viewMode, setViewMode] = useState("category")

  const timeOptions = [
    { value: "1M", label: "Last Month" },
    { value: "3M", label: "Last 3 Months" },
    { value: "6M", label: "Last 6 Months" },
    { value: "1Y", label: "Last Year" },
  ]

  const viewOptions = [
    { value: "category", label: "By Category" },
    { value: "department", label: "By Department" },
    { value: "region", label: "By Region" },
    { value: "supplier", label: "By Supplier" },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-20">
      
      {/* GRAFICA 1 */}
      <div className="glass-card rounded-xl p-6 flex flex-col"> {/* Añadido flex flex-col */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              Global Spend Evolution
            </h3>
            <p className="text-sm text-muted-foreground">Monthly expenditure analysis</p>
          </div>
          <div className="w-[180px] z-30">
            <GlassSelect 
              value={timeRange}
              onChange={setTimeRange}
              options={timeOptions}
              icon={Calendar}
              placeholder="Select Range"
            />
          </div>
        </div>

        {/* CORRECCIÓN AQUÍ: Añadido 'min-w-0' y 'flex-1' */}
        <div className="h-[300px] w-full min-w-0 relative z-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={CHART_DATA.monthlySpend}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `€${value / 1000}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0ea5e9"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorValue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* GRAFICA 2 */}
      <div className="glass-card rounded-xl p-6 flex flex-col"> {/* Añadido flex flex-col */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-500" />
              Spend {viewMode === 'category' ? 'by Category' : `by ${viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}`}
            </h3>
            <p className="text-sm text-muted-foreground">Distribution across organization</p>
          </div>
          <div className="w-[180px] z-30">
            <GlassSelect 
              value={viewMode}
              onChange={setViewMode}
              options={viewOptions}
              icon={Layers}
              placeholder="Select View"
            />
          </div>
        </div>

        {/* CORRECCIÓN AQUÍ: Añadido 'min-w-0' y 'flex-1' */}
        <div className="h-[300px] w-full min-w-0 relative z-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={CHART_DATA.categorySpend} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.05)" }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="glass p-3 rounded-lg border border-white/10">
                        <p className="text-sm font-medium text-white">{payload[0].payload.name}</p>
                        <p className="text-sm text-purple-400">{payload[0].value}% of Total</p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                {CHART_DATA.categorySpend.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={["#3b82f6", "#8b5cf6", "#ec4899", "#10b981"][index % 4]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}