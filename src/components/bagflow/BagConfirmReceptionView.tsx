import { Loader2 } from "lucide-react";
import { formatAddressLine } from "../../utils/requests";

interface BagConfirmReceptionViewProps {
  bag: any;
  receiving: boolean;
  onReceiveBag: (selectedDeliveryType?: string) => Promise<void>;
}

export function BagConfirmReceptionView({
  bag,
  receiving,
  onReceiveBag,
}: BagConfirmReceptionViewProps) {
  const isFirstVisit =
    !bag.user || !bag.user.deliveryPreference || bag.user.deliveryPreference === "";
  const addressLine = formatAddressLine(
    bag.user?.addressCalle,
    bag.user?.addressColonia,
    bag.user?.addressNumero
  );

  return (
    <div className="flex-1 flex flex-col mt-4 pb-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-medium text-gray-900 uppercase tracking-tight">
          Confirmar Recepción
        </h1>
      </div>

      <div className="p-6 border border-gray-100 space-y-4 rounded-xl bg-white">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 w-full">
          <div className="text-left space-y-4 w-full">
            {isFirstVisit && (
              <div className="space-y-1.5 pb-4 border-b border-gray-100 w-full">
                <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-[#0f55d8] border border-blue-100 rounded-md text-[10px] sm:text-xs font-bold tracking-widest uppercase">
                  Nuevo Cliente
                </span>
                <h3 className="text-lg font-bold text-slate-900 leading-tight">
                  Primera recepción.
                </h3>
              </div>
            )}
            <div className="space-y-0.5">
              <label className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 block">
                Cliente
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-lg font-bold text-gray-900 leading-none">
                  {bag.user?.name || bag.user?.phone || "Cliente"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {addressLine && (
            <div className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-xl text-left space-y-1">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block">
                Domicilio de Entrega
              </span>
              <p className="text-xs font-bold text-slate-700 leading-normal">{addressLine}</p>
            </div>
          )}

          <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-xl text-left space-y-0.5">
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-blue-700/70 block">
              Entrega
            </span>
            <p className="text-xs font-medium text-slate-700">
              Se coordina directamente por WhatsApp al terminar el servicio.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <button
          onClick={() => onReceiveBag("24 horas")}
          disabled={receiving}
          className="w-full bg-[#0f55d8] text-white p-5 rounded-2xl font-bold flex items-center justify-center transition-all disabled:opacity-50 text-lg cursor-pointer select-none"
        >
          {receiving ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            "Confirmar Recepción"
          )}
        </button>
      </div>
    </div>
  );
}
