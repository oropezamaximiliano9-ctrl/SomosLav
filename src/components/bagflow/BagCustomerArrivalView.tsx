import { Package } from "lucide-react";

interface BagCustomerArrivalViewProps {
  bag: any;
}

export function BagCustomerArrivalView({ bag }: BagCustomerArrivalViewProps) {
  const clientFirstName = bag.user?.name?.split(" ")[0] || "Cliente";

  return (
    <div className="flex-1 flex flex-col items-center justify-start text-center py-4 px-4 space-y-6 max-w-sm mx-auto w-full">
      <div className="space-y-1.5 pt-2">
        <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 text-[#0f55d8] flex items-center justify-center mx-auto mb-2">
          <Package className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Hola, {clientFirstName}
        </h2>
        <p className="text-xs text-slate-500 max-w-[280px] mx-auto leading-relaxed">
          Este cesto SOMOS está vinculado a tu cuenta.
        </p>
      </div>

      <div className="w-full bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4 text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              Titular
            </span>
            <p className="text-sm font-bold text-slate-800">
              {bag.user?.name || "Cliente Registrado"}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              Cesto
            </span>
            <p className="text-xs font-mono font-bold text-[#0f55d8]">{bag.id}</p>
          </div>
        </div>

        {bag.user?.preferredTime && (
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">
              Fecha Registrada
            </span>
            <p className="text-xs font-bold text-slate-700 mt-0.5">{bag.user.preferredTime}</p>
          </div>
        )}

        {bag.activeOrder && (
          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-xs text-slate-700">
            <span className="font-bold text-[#0f55d8] block">
              Orden #{String(bag.activeOrder.id || "").padStart(4, "0")} en curso
            </span>
            <span className="text-[11px] text-slate-500">
              Estado:{" "}
              {bag.activeOrder.status === "processing"
                ? "En proceso de lavado"
                : bag.activeOrder.status === "completed"
                ? "Completada"
                : "Recibida"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
