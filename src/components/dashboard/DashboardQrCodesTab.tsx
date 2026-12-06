import { Loader2, Plus } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

interface DashboardQrCodesTabProps {
  bags: any[];
  creatingBag: boolean;
  onCreateBag: () => Promise<void>;
  onSelectQRBag: (bag: any) => void;
}

export function DashboardQrCodesTab({
  bags,
  creatingBag,
  onCreateBag,
  onSelectQRBag,
}: DashboardQrCodesTabProps) {
  const unassignedBags = bags.filter((b) => b.status === "unassigned");
  const assignedBags = bags.filter((b) => b.status === "assigned");

  return (
    <div className="space-y-5 pb-12 w-full">
      <div className="flex justify-between items-center bg-white border border-gray-200 rounded-xl p-4 shadow-2xs">
        <div>
          <h3 className="font-semibold text-gray-900 text-left">
            Generador de QR para Cestos
          </h3>
          <p className="text-xs text-gray-500 text-left">
            Imprime los siguientes códigos para pegarlos en los cestos físicos.
          </p>
        </div>
        <button
          onClick={onCreateBag}
          disabled={creatingBag}
          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 flex-shrink-0 ml-4 cursor-pointer"
        >
          {creatingBag ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          <span className="inline">Nuevo Cesto</span>
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-2xs">
        <h4 className="font-medium text-gray-800 text-left border-b border-gray-100 pb-2">
          Cestos Sin Asignar ({unassignedBags.length})
        </h4>
        {unassignedBags.length === 0 ? (
          <p className="text-sm text-gray-400 text-left py-4">No hay cestos sin asignar.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 pt-1">
            {unassignedBags.map((bag) => {
              const qrUrl = `${window.location.origin}/cesto/${bag.id}`;
              return (
                <div
                  key={bag.id}
                  onClick={() => onSelectQRBag(bag)}
                  className="flex flex-col items-center justify-center p-3.5 border border-gray-200 rounded-xl bg-gray-50/70 hover:bg-gray-100/80 transition-colors cursor-pointer"
                >
                  <div className="p-2 bg-white rounded-lg border border-gray-100 mb-2.5 pointer-events-none">
                    <QRCodeSVG value={qrUrl} size={80} />
                  </div>
                  <span className="font-mono text-xs font-semibold text-gray-900">{bag.id}</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">Sin asignar</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-2xs">
        <h4 className="font-medium text-gray-800 text-left border-b border-gray-100 pb-2">
          Cestos Asignados ({assignedBags.length})
        </h4>
        {assignedBags.length === 0 ? (
          <p className="text-sm text-gray-400 text-left py-4">
            No hay cestos asignados a órdenes actualmente.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 pt-1">
            {assignedBags.map((bag) => {
              const qrUrl = `${window.location.origin}/cesto/${bag.id}`;
              return (
                <div
                  key={bag.id}
                  onClick={() => onSelectQRBag(bag)}
                  className="flex flex-col items-center justify-center p-3.5 border border-blue-200 rounded-xl bg-blue-50/60 hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  <div className="p-2 bg-white rounded-lg border border-blue-100 mb-2.5 pointer-events-none">
                    <QRCodeSVG value={qrUrl} size={80} />
                  </div>
                  <span className="font-mono text-xs font-semibold text-gray-900">{bag.id}</span>
                  <span className="text-[10px] text-blue-600 mt-0.5 font-medium">Asignado</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
