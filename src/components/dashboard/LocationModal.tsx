import { FormEvent } from "react";
import { Loader2 } from "lucide-react";

interface LocationModalProps {
  editingLoc: any;
  setEditingLoc: (loc: any) => void;
  onSave: (e: FormEvent) => Promise<void>;
  onClose: () => void;
  savingLoc: boolean;
}

export function LocationModal({
  editingLoc,
  setEditingLoc,
  onSave,
  onClose,
  savingLoc,
}: LocationModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-md p-6 flex flex-col items-stretch text-left shadow-xl">
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          {editingLoc?.id ? "Editar Punto" : "Nuevo Punto de Recolección"}
        </h2>
        <form onSubmit={onSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 ml-1">
              Nombre
            </label>
            <input
              required
              type="text"
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              value={editingLoc?.name || ""}
              onChange={(e) => setEditingLoc({ ...editingLoc, name: e.target.value })}
              placeholder="Ej. Sucursal Palmas"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 ml-1">
              Dirección
            </label>
            <input
              required
              type="text"
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              value={editingLoc?.address || ""}
              onChange={(e) => setEditingLoc({ ...editingLoc, address: e.target.value })}
              placeholder="Ej. Paseo de las Palmas 209"
            />
          </div>
          <div className="flex items-center justify-between py-1">
            <label className="text-sm font-medium text-gray-700">Punto Activo</label>
            <input
              type="checkbox"
              checked={editingLoc?.isActive === true || editingLoc?.isActive === 1}
              onChange={(e) => setEditingLoc({ ...editingLoc, isActive: e.target.checked })}
              className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl font-semibold bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200 transition-colors text-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingLoc}
              className="flex-1 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-xs cursor-pointer"
            >
              {savingLoc && <Loader2 className="w-4 h-4 animate-spin" />}
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
