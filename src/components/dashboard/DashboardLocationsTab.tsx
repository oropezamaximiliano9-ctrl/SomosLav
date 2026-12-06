import { FormEvent } from "react";
import { ArrowLeft, ChevronRight, Edit2, MapPin, PackageSearch, Plus } from "lucide-react";
import { LocationModal } from "./LocationModal";

interface DashboardLocationsTabProps {
  locations: any[];
  orders: any[];
  selectedLocation: any | null;
  setSelectedLocation: (loc: any | null) => void;
  showLocModal: boolean;
  setShowLocModal: (show: boolean) => void;
  editingLoc: any;
  setEditingLoc: (loc: any) => void;
  savingLoc: boolean;
  onSaveLocation: (e: FormEvent) => Promise<void>;
  updatingOrderId: string | null;
  onUpdateOrderStatus: (orderId: string, newStatus: string) => Promise<void>;
}

export function DashboardLocationsTab({
  locations,
  orders,
  selectedLocation,
  setSelectedLocation,
  showLocModal,
  setShowLocModal,
  editingLoc,
  setEditingLoc,
  savingLoc,
  onSaveLocation,
  updatingOrderId,
  onUpdateOrderStatus,
}: DashboardLocationsTabProps) {
  if (selectedLocation) {
    return (
      <div key="location-detail" className="space-y-4 w-full">
        <div className="flex items-center gap-3 mb-2">
          <button
            onClick={() => setSelectedLocation(null)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              {selectedLocation.name}
            </h3>
            <p className="text-xs text-gray-500">{selectedLocation.address}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-2xs">
          <h4 className="font-medium text-sm text-gray-700 border-b border-gray-100 pb-2 text-left">
            Órdenes en esta ubicación (Simulado)
          </h4>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-gray-400 space-y-4 py-8">
              <PackageSearch className="w-10 h-10 opacity-25" />
              <p className="text-sm">No hay órdenes registradas.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between border border-gray-100 bg-gray-50/70 rounded-xl gap-3"
                >
                  <div className="space-y-1 text-left">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 text-sm">{o.userName}</p>
                      <div className="relative">
                        <select
                          value={o.status}
                          onChange={(e) => onUpdateOrderStatus(o.id, e.target.value)}
                          disabled={updatingOrderId === o.id}
                          className={`text-[11px] font-semibold border px-2 py-0.5 pr-5 rounded-md cursor-pointer appearance-none outline-none transition-all ${
                            o.status === "completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : o.status === "processing"
                              ? "bg-sky-50 text-sky-700 border-sky-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <option value="pending">Pendiente</option>
                          <option value="processing">Procesando</option>
                          <option value="completed">Completado</option>
                        </select>
                        <div
                          className={`pointer-events-none absolute inset-y-0 right-1.5 flex items-center text-[7px] ${
                            o.status === "completed"
                              ? "text-emerald-600"
                              : o.status === "processing"
                              ? "text-sky-600"
                              : "text-amber-600"
                          }`}
                        >
                          ▼
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-mono tabular-nums">
                      <span>{o.bagId}</span>
                      <span className="text-gray-300">·</span>
                      <span>
                        {new Date(o.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="text-gray-300">·</span>
                      <span translate="no" className="notranslate">
                        {o.deliveryType || "Estándar"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    <span className="text-xs text-gray-400 font-mono tabular-nums">
                      #{String(o.id || "").padStart(4, "0")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div key="locations-list" className="space-y-4 w-full">
      <div className="flex justify-between items-center bg-white border border-gray-200 rounded-xl p-4 shadow-2xs">
        <div>
          <h3 className="font-semibold text-gray-900 text-left">Sucursales Activas</h3>
          <p className="text-xs text-gray-500 text-left">Administra los puntos de recolección</p>
        </div>
        <button
          onClick={() => {
            setEditingLoc({ name: "", address: "", isActive: true });
            setShowLocModal(true);
          }}
          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="inline">Nuevo Punto</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="bg-white hover:bg-gray-50/70 border border-gray-200 text-left rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors group shadow-2xs"
            onClick={() => setSelectedLocation(loc)}
          >
            <div>
              <h4 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                {loc.name}
              </h4>
              <p className="text-xs text-gray-500 mt-1">{loc.address}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingLoc(loc);
                  setShowLocModal(true);
                }}
                className="p-2 text-gray-400 hover:text-gray-700 rounded-lg transition-colors cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors ml-1" />
            </div>
          </div>
        ))}
      </div>

      {showLocModal && (
        <LocationModal
          editingLoc={editingLoc}
          setEditingLoc={setEditingLoc}
          onSave={onSaveLocation}
          onClose={() => setShowLocModal(false)}
          savingLoc={savingLoc}
        />
      )}
    </div>
  );
}
