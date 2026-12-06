import { ChevronDown, Info } from "lucide-react";
import { ServicePreferenceChart } from "./ServicePreferenceChart";
import { CustomerFrequencyChart } from "./CustomerFrequencyChart";

interface DashboardGeneralTabProps {
  metrics: any;
  timeRange: "7d" | "4w" | "6m" | "all";
  setTimeRange: (range: "7d" | "4w" | "6m" | "all") => void;
  activeMetricTooltip: string | null;
  setActiveMetricTooltip: (key: string | null) => void;
}

export function DashboardGeneralTab({
  metrics,
  timeRange,
  setTimeRange,
  activeMetricTooltip,
  setActiveMetricTooltip,
}: DashboardGeneralTabProps) {
  const toggleTooltip = (key: string) =>
    setActiveMetricTooltip(activeMetricTooltip === key ? null : key);

  return (
    <div className="space-y-5 w-full text-left">
      <div className="flex justify-end pt-1 pb-1">
        <div className="relative">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as "7d" | "4w" | "6m" | "all")}
            className="appearance-none bg-white border border-gray-200 px-3 py-1.5 pr-8 rounded-lg text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer leading-none shadow-2xs"
          >
            <option value="7d">Últimos 7 Días</option>
            <option value="4w">Últimos 4 Semanas</option>
            <option value="6m">Últimos 6 Meses</option>
            <option value="all">Histórico Completo</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Margen Neto Promedio Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 text-center flex flex-col items-center justify-center shadow-2xs">
        <div className="text-xs font-medium text-gray-500 mb-1.5">Margen Neto Promedio</div>
        <div className="flex items-baseline gap-2">
          <div className="text-5xl font-bold text-gray-900 tracking-tighter leading-none tabular-nums">
            32%
          </div>
          <div
            className={`text-[13px] font-medium tabular-nums ${
              metrics.revenue.trend.isPositive ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {metrics.revenue.trend.isPositive ? "▲" : "▼"} {metrics.revenue.trend.percent}%
          </div>
        </div>
      </div>

      {/* Dynamic stats cards responsive grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Metric 1: Completadas */}
        <div
          className="relative bg-white hover:bg-gray-50/70 border border-gray-200 p-3 text-left flex flex-col justify-between min-h-[5.5rem] rounded-xl cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("completed")}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-gray-500">Órdenes completadas</span>
            <Info
              className={`w-3 h-3 shrink-0 transition-colors ${
                activeMetricTooltip === "completed" ? "text-blue-600" : "text-gray-300"
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-gray-900 leading-none tabular-nums">
              {metrics.completed.value}
            </span>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                metrics.completed.trend.isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {metrics.completed.trend.isPositive ? "▲" : "▼"} {metrics.completed.trend.percent}%
            </span>
          </div>
          {activeMetricTooltip === "completed" && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                Total de órdenes con estado &quot;Completado&quot;.
              </p>
            </div>
          )}
        </div>

        {/* Metric 2: Peso Promedio / Cesto */}
        <div
          className="relative bg-white hover:bg-gray-50/70 border border-gray-200 p-3 text-left flex flex-col justify-between min-h-[5.5rem] rounded-xl cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("kilos")}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-gray-500">Peso Promedio / Cesto</span>
            <Info
              className={`w-3 h-3 shrink-0 transition-colors ${
                activeMetricTooltip === "kilos" ? "text-blue-600" : "text-gray-300"
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold text-gray-900 leading-none tabular-nums">
                {metrics.kilos.value.toLocaleString(undefined, {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </span>
              <span className="text-[9px] text-gray-400 font-semibold font-mono">KG</span>
            </div>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                metrics.kilos.trend.isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {metrics.kilos.trend.isPositive ? "▲" : "▼"} {metrics.kilos.trend.percent}%
            </span>
          </div>
          {activeMetricTooltip === "kilos" && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                (Total de kilos) / (Total de órdenes completadas)
              </p>
            </div>
          )}
        </div>

        {/* Metric 3: Ingresos */}
        <div
          className="relative bg-white hover:bg-gray-50/70 border border-gray-200 p-3 text-left flex flex-col justify-between min-h-[5.5rem] rounded-xl cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("revenue")}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-gray-500">Ingresos</span>
            <Info
              className={`w-3 h-3 shrink-0 transition-colors ${
                activeMetricTooltip === "revenue" ? "text-blue-600" : "text-gray-300"
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold text-gray-900 leading-none tabular-nums">
                {metrics.revenue.value.toLocaleString()}
              </span>
              <span className="text-[9px] text-gray-400 font-semibold font-mono">MXN</span>
            </div>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                metrics.revenue.trend.isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {metrics.revenue.trend.isPositive ? "▲" : "▼"} {metrics.revenue.trend.percent}%
            </span>
          </div>
          {activeMetricTooltip === "revenue" && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                Dinero generado por las órdenes completadas.
              </p>
            </div>
          )}
        </div>

        {/* Metric 4: Ganancia Acumulada */}
        <div
          className="relative bg-white hover:bg-gray-50/70 border border-gray-200 p-3 text-left flex flex-col justify-between min-h-[5.5rem] rounded-xl cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("profit")}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-gray-500">Ganancia acumulada</span>
            <Info
              className={`w-3 h-3 shrink-0 transition-colors ${
                activeMetricTooltip === "profit" ? "text-blue-600" : "text-gray-300"
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-gray-900 leading-none tabular-nums">
              $
              {(metrics.revenue.value * 0.32).toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </span>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                metrics.revenue.trend.isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {metrics.revenue.trend.isPositive ? "▲" : "▼"} {metrics.revenue.trend.percent}%
            </span>
          </div>
          {activeMetricTooltip === "profit" && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">Ganancia neta.</p>
            </div>
          )}
        </div>

        {/* Metric 5: Clientes nuevos */}
        <div
          className="relative bg-white hover:bg-gray-50/70 border border-gray-200 p-3 text-left flex flex-col justify-between min-h-[5.5rem] rounded-xl cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("customers")}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-gray-500">Clientes nuevos</span>
            <Info
              className={`w-3 h-3 shrink-0 transition-colors ${
                activeMetricTooltip === "customers" ? "text-blue-600" : "text-gray-300"
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-gray-900 leading-none tabular-nums">
              {metrics.customers.value}
            </span>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                metrics.customers.trend.isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {metrics.customers.trend.isPositive ? "▲" : "▼"} {metrics.customers.trend.percent}%
            </span>
          </div>
          {activeMetricTooltip === "customers" && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                Nuevos clientes registrados.
              </p>
            </div>
          )}
        </div>

        {/* Metric 6: Clientes Recurrentes */}
        <div
          className="relative bg-white hover:bg-gray-50/70 border border-gray-200 p-3 text-left flex flex-col justify-between min-h-[5.5rem] rounded-xl cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("recurrentes")}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-gray-500">Clientes recurrentes</span>
            <Info
              className={`w-3 h-3 shrink-0 transition-colors ${
                activeMetricTooltip === "recurrentes" ? "text-blue-600" : "text-gray-300"
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-gray-900 leading-none tabular-nums">
              {metrics.recurrent.value}
            </span>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                metrics.recurrent.trend.isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {metrics.recurrent.trend.isPositive ? "▲" : "▼"} {metrics.recurrent.trend.percent}%
            </span>
          </div>
          {activeMetricTooltip === "recurrentes" && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                Clientes del período actual que ya tenían órdenes previas.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-3">
        <div
          className="relative bg-white border border-gray-200 px-4 py-3.5 rounded-xl text-left flex flex-col justify-between cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("services")}
        >
          <div>
            <div className="border-b border-gray-100 pb-2 mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Preferencias de Entrega</h3>
              <div
                className={`flex items-center gap-1 transition-colors ${
                  activeMetricTooltip === "services" ? "text-blue-600" : "text-gray-400"
                }`}
              >
                <span className="text-[10px] font-medium">Detalles</span>
                <Info className="w-3 h-3" />
              </div>
            </div>
          </div>
          {activeMetricTooltip === "services" && (
            <div className="absolute z-20 left-4 right-4 top-10 mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                Distribución de los servicios completados según la preferencia de entrega.
              </p>
            </div>
          )}
          <div className="mt-1 w-full flex-1 flex flex-col justify-center">
            <ServicePreferenceChart preferences={metrics.servicePreferences} />
          </div>
        </div>

        <div
          className="relative bg-white border border-gray-200 px-4 py-3.5 rounded-xl text-left flex flex-col justify-between cursor-pointer transition-colors shadow-2xs"
          onClick={() => toggleTooltip("frequencies")}
        >
          <div>
            <div className="border-b border-gray-100 pb-2 mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Frecuencia de Pedidos</h3>
              <div
                className={`flex items-center gap-1 transition-colors ${
                  activeMetricTooltip === "frequencies" ? "text-blue-600" : "text-gray-400"
                }`}
              >
                <span className="text-[10px] font-medium">Detalles</span>
                <Info className="w-3 h-3" />
              </div>
            </div>
          </div>
          {activeMetricTooltip === "frequencies" && (
            <div className="absolute z-20 left-4 right-4 top-10 mt-1 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
              <p className="text-[10px] text-gray-700 leading-tight">
                Clasificación de clientes según las órdenes completadas en los últimos 30 días.
              </p>
            </div>
          )}
          <div className="mt-1 w-full flex-1 flex flex-col justify-center">
            <CustomerFrequencyChart frequency={metrics.customerFrequency} />
          </div>
        </div>
      </div>
    </div>
  );
}
