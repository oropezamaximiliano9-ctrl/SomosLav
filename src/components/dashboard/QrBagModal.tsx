import { Download } from "lucide-react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";

interface QrBagModalProps {
  selectedQRBag: any;
  onClose: () => void;
  onExportPdf: (bagId: string) => void;
}

export function QrBagModal({
  selectedQRBag,
  onClose,
  onExportPdf,
}: QrBagModalProps) {
  if (!selectedQRBag) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-gray-200 rounded-2xl w-full max-w-sm overflow-hidden p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center justify-center space-y-5">
          <h2 className="text-2xl font-bold text-gray-900 font-mono tracking-tight">
            {selectedQRBag.id}
          </h2>
          <div className="p-5 bg-white border border-gray-200 rounded-xl relative">
            <QRCodeSVG
              value={`${window.location.origin}/cesto/${selectedQRBag.id}`}
              size={220}
            />
            {/* Hidden high-res canvas used for generating crisp PDF vector graphics */}
            <div style={{ display: "none" }}>
              <QRCodeCanvas
                id="qr-canvas-hidden"
                value={`${window.location.origin}/cesto/${selectedQRBag.id}`}
                size={400}
                level="H"
                includeMargin={true}
              />
            </div>
          </div>
          <div className="flex flex-col items-center space-y-1">
            <span
              className={`text-xs font-semibold ${
                selectedQRBag.status === "assigned" ? "text-blue-600" : "text-gray-500"
              }`}
            >
              {selectedQRBag.status === "assigned" ? "Asignado" : "Sin asignar"}
            </span>
            {selectedQRBag.status === "assigned" ? (
              <div className="flex flex-col items-center">
                <p className="text-sm font-semibold text-gray-900 text-center px-4">
                  {selectedQRBag.userName || "Cliente Asignado"}
                </p>
                {selectedQRBag.assignedAt && (
                  <p className="text-xs text-gray-500 mt-1 font-mono tabular-nums">
                    Asignado:{" "}
                    {new Date(selectedQRBag.assignedAt).toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-400 text-center px-4">Sin cliente asignado</p>
            )}
          </div>

          <div className="w-full space-y-2 mt-2">
            <button
              onClick={() => onExportPdf(selectedQRBag.id)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Descargar Etiqueta PDF
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 font-medium rounded-xl transition-colors text-sm cursor-pointer"
              autoFocus
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
