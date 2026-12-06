export type BasketRequestStatus = "pending" | "contacted" | "delivered" | "cancelled";

export interface BasketRequest {
  id: string;
  userId: string;
  name?: string;
  phone: string;
  addressCalle: string;
  addressColonia?: string | null;
  distanceKm?: number | null;
  preferredTime?: string;
  status: BasketRequestStatus;
  assignedBagId?: string | null;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export function formatPhoneMX(raw?: string | null): string {
  if (!raw) return "Sin teléfono";
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length > 10 ? digits.slice(-10) : digits;
  if (ten.length === 10) {
    return `${ten.slice(0, 3)} ${ten.slice(3, 6)} ${ten.slice(6)}`;
  }
  return raw;
}

export function buildWhatsAppHref(rawPhone?: string | null, message?: string): string | null {
  if (!rawPhone) return null;
  let clean = rawPhone.replace(/\D/g, "");
  if (!clean) return null;
  if (clean.length === 10) {
    clean = "52" + clean;
  }
  const base = `https://wa.me/${clean}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildRequestWhatsAppMessage(req: Pick<BasketRequest, "name" | "preferredTime" | "addressCalle" | "addressColonia">): string {
  const greeting = req.name?.trim() ? `¡Hola, ${req.name.trim()}!` : "¡Hola!";
  const addressParts = [req.addressCalle?.trim()];
  if (
    req.addressColonia?.trim() &&
    req.addressColonia.trim().toLowerCase() !== (req.addressCalle || "").trim().toLowerCase()
  ) {
    addressParts.push(`Col. ${req.addressColonia.trim()}`);
  }
  const addressText = addressParts.filter(Boolean).join(", ");
  const datePart = req.preferredTime?.trim()
    ? ` para *${req.preferredTime.trim()}*`
    : "";

  return `${greeting} 👋 Te escribimos de *SOMOS* en Coatzacoalcos. Recibimos tu solicitud de cesto${datePart}${
    addressText ? ` en *${addressText}*` : ""
  }. ¿Nos confirmas en qué horario te queda mejor que pasemos a entregártelo?`;
}

export function formatCustomerDisplayTitle(customer: { name?: string | null; phone?: string | null }): string {
  const trimmedName = (customer.name || "").trim();
  if (trimmedName) return trimmedName;
  return formatPhoneMX(customer.phone);
}

export function formatAddressLine(calle?: string | null, colonia?: string | null, numero?: string | null): string {
  const c = (calle || "").trim();
  const col = (colonia || "").trim();
  const num = (numero || "").trim();
  if (!c && !col) return "";
  if (!c) return col;
  const streetWithNum = num && !c.includes(num) ? `${c} ${num}` : c;
  if (!col || col.toLowerCase() === c.toLowerCase() || c.toLowerCase().includes(col.toLowerCase())) {
    return streetWithNum;
  }
  return `${streetWithNum} • Col. ${col}`;
}

export function formatShortDateTime(iso?: string | null): string {
  if (!iso) return "Sin fecha";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Sin fecha";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfTarget) / 86400000);

  const timeStr = date.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (diffDays === 0) return `Hoy, ${timeStr}`;
  if (diffDays === 1) return `Ayer, ${timeStr}`;

  const dateStr = date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
  });
  return `${dateStr}, ${timeStr}`;
}
