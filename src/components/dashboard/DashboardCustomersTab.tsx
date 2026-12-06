import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Loader2,
  MapPin,
  MessageCircle,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { CustomerDetailModal } from "./CustomerDetailModal";
import { formatBagId } from "../../utils/dashboardMetrics";
import {
  buildWhatsAppHref,
  formatAddressLine,
  formatCustomerDisplayTitle,
  formatPhoneMX,
  formatShortDateTime,
} from "../../utils/requests";

interface DashboardCustomersTabProps {
  customers: any[];
  selectedCustomer: any | null;
  customerOrders: any[];
  loadingCustOrders: boolean;
  editingCustomer: any | null;
  setEditingCustomer: (c: any | null) => void;
  savingCustomer: boolean;
  deletingCustomers: boolean;
  onSelectCustomer: (cust: any) => Promise<void>;
  onBackFromCustomer: () => void;
  onOpenOrderBreakdown: (order: any) => void;
  onSaveCustomerDetails: (customer: any) => Promise<void>;
  onDeleteCustomer: (customer: any, includeRelated: boolean) => Promise<void>;
  onClearAllCustomers: (includeRelated: boolean) => Promise<void>;
}

export function DashboardCustomersTab({
  customers,
  selectedCustomer,
  customerOrders,
  loadingCustOrders,
  editingCustomer,
  setEditingCustomer,
  savingCustomer,
  deletingCustomers,
  onSelectCustomer,
  onBackFromCustomer,
  onOpenOrderBreakdown,
  onSaveCustomerDetails,
  onDeleteCustomer,
  onClearAllCustomers,
}: DashboardCustomersTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showClearModal, setShowClearModal] = useState(false);
  const [clearIncludeRelated, setClearIncludeRelated] = useState(true);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((cust) => {
      const haystack = [
        cust.name,
        cust.phone,
        cust.addressCalle,
        cust.addressColonia,
        cust.preferredTime,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [customers, searchQuery]);

  if (selectedCustomer) {
    return (
      <CustomerDetailModal
        selectedCustomer={selectedCustomer}
        customerOrders={customerOrders}
        loadingCustOrders={loadingCustOrders}
        editingCustomer={editingCustomer}
        setEditingCustomer={setEditingCustomer}
        savingCustomer={savingCustomer}
        deletingCustomer={deletingCustomers}
        onBack={onBackFromCustomer}
        onSelectOrder={onOpenOrderBreakdown}
        onSaveCustomerDetails={onSaveCustomerDetails}
        onDeleteCustomer={onDeleteCustomer}
        formatBagId={formatBagId}
      />
    );
  }

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por teléfono, nombre o dirección..."
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        {customers.length > 0 && (
          <button
            type="button"
            disabled={deletingCustomers}
            onClick={() => {
              setClearIncludeRelated(true);
              setShowClearModal(true);
            }}
            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Borrar todos
          </button>
        )}
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-gray-400 py-12 bg-white border border-gray-100 rounded-xl">
          <Users className="w-12 h-12 opacity-25 mb-3" />
          <p className="text-sm">No se encontraron clientes.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCustomers.map((cust) => {
            const hasName = Boolean(cust.name && cust.name.trim());
            const title = formatCustomerDisplayTitle(cust);
            const addressLine = formatAddressLine(
              cust.addressCalle,
              cust.addressColonia,
              cust.addressNumero
            );
            const waHref = buildWhatsAppHref(cust.phone);
            const avatarLabel = hasName
              ? cust.name.trim().substring(0, 2).toUpperCase()
              : (cust.phone || "").replace(/\D/g, "").slice(-2) || "CL";
            const timestamp = cust.lastRequestAt || cust.createdAt;

            return (
              <div
                key={cust.id}
                onClick={() => onSelectCustomer(cust)}
                className="group p-4 bg-white flex flex-col gap-3 text-sm transition-all rounded-xl border border-slate-200 cursor-pointer text-left"
              >
                <div className="flex items-start gap-3 text-left w-full min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs tracking-wider select-none font-mono">
                    {avatarLabel}
                  </div>
                  <div className="space-y-1 text-left min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`font-bold text-slate-900 text-[14px] leading-tight tracking-tight truncate ${
                          hasName ? "" : "font-mono"
                        }`}
                      >
                        {title}
                      </p>
                      {timestamp && (
                        <span className="text-[10px] text-slate-400 font-medium shrink-0">
                          {formatShortDateTime(timestamp)}
                        </span>
                      )}
                    </div>

                    {hasName && cust.phone && (
                      <p className="text-xs font-mono text-slate-500">
                        {formatPhoneMX(cust.phone)}
                      </p>
                    )}

                    <div className="flex items-start gap-1.5 text-xs text-slate-500 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="text-slate-600 break-words leading-normal">
                        {addressLine || (
                          <span className="text-slate-400 italic font-normal">
                            Sin dirección registrada
                          </span>
                        )}
                      </span>
                    </div>

                    {cust.preferredTime?.trim() && (
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0f55d8] pt-0.5">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span className="truncate">{cust.preferredTime.trim()}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md font-mono">
                      {cust.orderCount || 0} {(cust.orderCount || 0) === 1 ? "orden" : "órdenes"}
                    </span>
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md"
                      >
                        <MessageCircle className="w-3 h-3" />
                        WhatsApp
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                      PERFIL
                    </span>
                    <div className="p-1 rounded-full border border-slate-200 bg-slate-50 text-slate-400">
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showClearModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5 text-left space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  ¿Borrar {customers.length}{" "}
                  {customers.length === 1 ? "cliente anterior" : "clientes anteriores"}?
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Esta acción elimina permanentemente los registros de clientes en Firestore. Tus
                  cestos QR y ubicaciones se conservan (los cestos asignados volverán a quedar
                  disponibles).
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-lg p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={clearIncludeRelated}
                onChange={(e) => setClearIncludeRelated(e.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span className="text-xs text-slate-700 leading-snug">
                Borrar también sus órdenes y solicitudes anteriores (recomendado para dejar el panel
                limpio).
              </span>
            </label>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={deletingCustomers}
                onClick={() => setShowClearModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingCustomers}
                onClick={async () => {
                  await onClearAllCustomers(clearIncludeRelated);
                  setShowClearModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {deletingCustomers && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Sí, borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
