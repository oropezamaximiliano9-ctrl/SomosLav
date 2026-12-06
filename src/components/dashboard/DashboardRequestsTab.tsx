import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  ChevronDown,
  Clock,
  Inbox,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  QrCode,
  Search,
  User,
} from "lucide-react";
import {
  BasketRequest,
  BasketRequestStatus,
  buildRequestWhatsAppMessage,
  buildWhatsAppHref,
  formatAddressLine,
  formatPhoneMX,
  formatShortDateTime,
} from "../../utils/requests";
import { formatBagId } from "../../utils/dashboardMetrics";

interface DashboardRequestsTabProps {
  requests: BasketRequest[];
  availableBags: { id: string; status: string }[];
  customersCount: number;
  updatingRequestId: string | null;
  onUpdateRequestStatus: (requestId: string, status: BasketRequestStatus) => Promise<void>;
  onAssignBagToRequest: (request: BasketRequest, bagId: string) => Promise<void>;
  onOpenCustomerById: (userId: string, phone: string) => void;
  onGoToCustomersTab: () => void;
}

const STATUS_SELECT_STYLES: Record<
  BasketRequestStatus,
  { selectClass: string; chevronClass: string }
> = {
  pending: {
    selectClass: "bg-amber-50 text-amber-800 border-amber-200",
    chevronClass: "text-amber-600",
  },
  contacted: {
    selectClass: "bg-sky-50 text-sky-800 border-sky-200",
    chevronClass: "text-sky-600",
  },
  delivered: {
    selectClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    chevronClass: "text-emerald-600",
  },
  cancelled: {
    selectClass: "bg-slate-100 text-slate-600 border-slate-200",
    chevronClass: "text-slate-500",
  },
};

export function DashboardRequestsTab({
  requests,
  availableBags,
  customersCount,
  updatingRequestId,
  onUpdateRequestStatus,
  onAssignBagToRequest,
  onOpenCustomerById,
  onGoToCustomersTab,
}: DashboardRequestsTabProps) {
  const [statusFilter, setStatusFilter] = useState<"pending" | "contacted" | "delivered" | "all">(
    "pending"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [assigningRequestId, setAssigningRequestId] = useState<string | null>(null);
  const [selectedBagByReq, setSelectedBagByReq] = useState<Record<string, string>>({});

  const counts = useMemo(() => {
    let pending = 0;
    let contacted = 0;
    let delivered = 0;
    requests.forEach((r) => {
      if (r.status === "pending") pending++;
      else if (r.status === "contacted") contacted++;
      else if (r.status === "delivered") delivered++;
    });
    return { pending, contacted, delivered, all: requests.length };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        req.phone,
        req.name,
        req.addressCalle,
        req.addressColonia,
        req.preferredTime,
        req.assignedBagId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requests, statusFilter, searchQuery]);

  return (
    <div className="space-y-4 w-full text-left">
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: "pending", label: "Pendientes", count: counts.pending },
            { id: "contacted", label: "Contact.", count: counts.contacted },
            { id: "delivered", label: "Entreg.", count: counts.delivered },
            { id: "all", label: "Todas", count: counts.all },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-2 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                active
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className="block text-base font-bold leading-none font-mono">{tab.count}</span>
              <span className="block text-[10px] font-semibold mt-1 truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar por teléfono, dirección o fecha..."
          className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      {requests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3">
          <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Inbox className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800">
              Aún no hay solicitudes en esta bandeja
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cada nuevo registro del formulario aparecerá aquí en tiempo real con su fecha elegida,
              dirección y acceso directo a WhatsApp.
            </p>
          </div>
          {customersCount > 0 && (
            <button
              type="button"
              onClick={onGoToCustomersTab}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f55d8] bg-blue-50 border border-blue-100 px-3.5 py-2 rounded-lg cursor-pointer"
            >
              Ver {customersCount} registros anteriores en Clientes
            </button>
          )}
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-2">
          <p className="text-sm font-medium text-slate-600">
            No hay solicitudes en este filtro.
          </p>
          {statusFilter !== "all" && (
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="text-xs font-semibold text-[#0f55d8] underline cursor-pointer"
            >
              Ver todas ({requests.length})
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((req) => {
            const statusStyle =
              STATUS_SELECT_STYLES[req.status] || STATUS_SELECT_STYLES.pending;
            const isBusy = updatingRequestId === req.id;
            const waHref = buildWhatsAppHref(req.phone, buildRequestWhatsAppMessage(req));
            const addressLine = formatAddressLine(req.addressCalle, req.addressColonia);
            const isAssigning = assigningRequestId === req.id;
            const chosenBag = selectedBagByReq[req.id] ?? availableBags[0]?.id ?? "";
            const canAssignBag = !req.assignedBagId && req.status === "contacted";

            return (
              <div
                key={req.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="relative inline-flex items-center">
                    <select
                      aria-label="Estado de la solicitud"
                      value={req.status}
                      disabled={isBusy}
                      onChange={(e) =>
                        onUpdateRequestStatus(req.id, e.target.value as BasketRequestStatus)
                      }
                      className={`appearance-none text-[11px] font-semibold pl-2.5 pr-7 py-1 rounded-lg border cursor-pointer outline-none transition-colors disabled:opacity-60 ${statusStyle.selectClass}`}
                    >
                      <option value="pending">Pendiente</option>
                      <option value="contacted">Contactado</option>
                      <option value="delivered">Entregado</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                    <div
                      className={`pointer-events-none absolute inset-y-0 right-2 flex items-center ${statusStyle.chevronClass}`}
                    >
                      {isBusy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatShortDateTime(req.createdAt)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-slate-900 font-mono tracking-tight">
                      {formatPhoneMX(req.phone)}
                    </p>
                    {req.name?.trim() && (
                      <p className="text-xs font-medium text-slate-600 truncate mt-0.5">
                        {req.name.trim()}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCustomerById(req.userId, req.phone)}
                    className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    <User className="w-3 h-3" />
                    Perfil
                  </button>
                </div>

                <div className="flex items-center gap-2 bg-blue-50/70 border border-blue-100 rounded-lg px-3 py-2">
                  <Calendar className="w-3.5 h-3.5 text-[#0f55d8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700/70 block leading-none">
                      Fecha elegida
                    </span>
                    <span className="text-xs font-bold text-slate-900 block mt-0.5 truncate">
                      {req.preferredTime?.trim() || "Sin fecha especificada"}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug break-words">
                      {addressLine || "Sin dirección registrada"}
                    </p>
                    {typeof req.distanceKm === "number" && req.distanceKm > 0 && (
                      <span className="inline-block text-[10px] font-mono font-semibold text-slate-500 mt-0.5">
                        ~{req.distanceKm.toFixed(1)} km desde base
                      </span>
                    )}
                  </div>
                </div>

                {req.assignedBagId && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                    <Package className="w-3.5 h-3.5 shrink-0" />
                    <span>Cesto vinculado: {formatBagId(req.assignedBagId)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (req.status === "pending" && !isBusy) {
                          void onUpdateRequestStatus(req.id, "contacted");
                        }
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-lg transition-colors ${
                        req.status === "pending"
                          ? "bg-[#25D366] hover:bg-[#1ebe5d] text-white"
                          : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {req.status === "pending" ? "Contactar por WhatsApp" : "WhatsApp"}
                    </a>
                  )}

                  {canAssignBag && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setAssigningRequestId(isAssigning ? null : req.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#0f55d8] hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Package className="w-3.5 h-3.5" />
                      {isAssigning ? "Cerrar" : "Asignar cesto"}
                    </button>
                  )}
                </div>

                {canAssignBag && isAssigning && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        Vincular cesto físico
                      </span>
                      <Link
                        to={`/associate/link?phone=${encodeURIComponent(req.phone)}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f55d8]"
                      >
                        <QrCode className="w-3 h-3" />
                        Escanear QR
                      </Link>
                    </div>

                    {availableBags.length > 0 ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={chosenBag}
                          onChange={(e) =>
                            setSelectedBagByReq((prev) => ({
                              ...prev,
                              [req.id]: e.target.value,
                            }))
                          }
                          className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-mono font-bold text-slate-800"
                        >
                          {availableBags.map((b) => (
                            <option key={b.id} value={b.id}>
                              {formatBagId(b.id)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={isBusy || !chosenBag}
                          onClick={async () => {
                            if (!chosenBag) return;
                            await onAssignBagToRequest(req, chosenBag);
                            setAssigningRequestId(null);
                          }}
                          className="bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-lg cursor-pointer disabled:opacity-50 flex items-center gap-1"
                        >
                          {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          Confirmar
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        No hay cestos disponibles sin asignar. Crea uno nuevo en{" "}
                        <span className="font-semibold text-slate-700">Gestión de Cestos</span> o
                        escanea un QR.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
