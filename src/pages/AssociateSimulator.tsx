import { Link } from "react-router-dom";
import { ArrowLeft, Play } from "lucide-react";
import FlowSimulator from "../components/FlowSimulator";

export default function AssociateSimulator() {
  return (
    <div className="flex-1 flex flex-col pt-4 h-full pb-12 overflow-y-auto select-none">
      <div className="w-full max-w-md mx-auto px-4 pb-12 mt-2">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Play className="w-6 h-6 text-amber-500" />
            <h1 className="text-xl font-medium tracking-widest text-gray-900 uppercase">Simulador</h1>
          </div>
          <Link
            to="/scanner"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Escáner
          </Link>
        </div>

        {/* Content Card Wrapper */}
        <div className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-xs">
          <FlowSimulator />
        </div>
      </div>
    </div>
  );
}
