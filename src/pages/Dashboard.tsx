import { useState, useEffect, useMemo, FormEvent } from "react";
import {
  Loader2,
  FileText,
  MapPin,
  QrCode,
  Users,
  LayoutGrid,
  Inbox,
  RefreshCw,
  MessageCircle,
  X,
} from "lucide-react";
import {
  collection,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  doc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { generateBagQrLabelPdf } from "../utils/pdf";
import { dismissKeyboard } from "../utils/keyboard";
import { getDeliveryDayDescription, getMetricsForRange } from "../utils/dashboardMetrics";
import {
  BasketRequest,
  BasketRequestStatus,
  buildWhatsAppHref,
  formatCustomerDisplayTitle,
} from "../utils/requests";
import { QrBagModal } from "../components/dashboard/QrBagModal";
import { DashboardGeneralTab } from "../components/dashboard/DashboardGeneralTab";
import { DashboardRequestsTab } from "../components/dashboard/DashboardRequestsTab";
import { DashboardOrdersTab } from "../components/dashboard/DashboardOrdersTab";
import { DashboardLocationsTab } from "../components/dashboard/DashboardLocationsTab";
import { DashboardQrCodesTab } from "../components/dashboard/DashboardQrCodesTab";
import { DashboardCustomersTab } from "../components/dashboard/DashboardCustomersTab";

const getTimestamp = (iso?: string | null) => {
  if (!iso) return 0;
  const ms = new Date(iso).getTime();
  return Number.isNaN(ms) ? 0 : ms;
};

const sortByCreatedDesc = (a: any, b: any) =>
  getTimestamp(b.createdAt) - getTimestamp(a.createdAt);

const sortUsersNewestFirst = (a: any, b: any) => {
  const bTime = getTimestamp(b.lastRequestAt || b.createdAt);
  const aTime = getTimestamp(a.lastRequestAt || a.createdAt);
  if (bTime !== aTime) return bTime - aTime;
  return (a.name || a.phone || "").localeCompare(b.name || b.phone || "");
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<
    "general" | "requests" | "orders" | "locations" | "qrcodes" | "customers"
  >("requests");
  const [requests, setRequests] = useState<BasketRequest[]>([]);
  const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [bags, setBags] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [deletingCustomers, setDeletingCustomers] = useState(false);
  const [completedOrderWaPrompt, setCompletedOrderWaPrompt] = useState<{
    orderId: string;
    label: string;
    href: string;
  } | null>(null);

  // Analytics & Tooltip state
  const [timeRange, setTimeRange] = useState<"7d" | "4w" | "6m" | "all">("7d");
  const [activeMetricTooltip, setActiveMetricTooltip] = useState<string | null>(null);

  // Orders Filter State
  const [orderFilter, setOrderFilter] = useState<"all" | "pending" | "processing" | "completed">(
    "all"
  );
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Customers Management State
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [loadingCustOrders, setLoadingCustOrders] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [savingCustomer, setSavingCustomer] = useState(false);

  // Location Modal State
  const [showLocModal, setShowLocModal] = useState(false);
  const [editingLoc, setEditingLoc] = useState<any>(null);
  const [savingLoc, setSavingLoc] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);

  // QR creation state
  const [creatingBag, setCreatingBag] = useState(false);
  const [selectedQRBag, setSelectedQRBag] = useState<any>(null);

  useEffect(() => {
    void fetchData(true);
  }, []);

  // Real-time bounded listener for incoming basket_requests
  useEffect(() => {
    const requestsQuery = query(
      collection(db, "basket_requests"),
      orderBy("createdAt", "desc"),
      limit(100)
    );
    const unsubscribe = onSnapshot(
      requestsQuery,
      (snapshot) => {
        const list: BasketRequest[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Partial<BasketRequest>;
          list.push({
            id: data.id || docSnap.id,
            userId: data.userId || "",
            name: data.name || "",
            phone: data.phone || "",
            addressCalle: data.addressCalle || "",
            addressColonia: data.addressColonia ?? null,
            distanceKm: typeof data.distanceKm === "number" ? data.distanceKm : null,
            preferredTime: data.preferredTime || "",
            status: (data.status as BasketRequestStatus) || "pending",
            assignedBagId: data.assignedBagId ?? null,
            notes: data.notes || "",
            createdAt: data.createdAt || "",
            updatedAt: data.updatedAt || "",
          });
        });
        setRequests(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, "basket_requests");
        } catch (err: any) {
          setErrorObj(err?.message || "No se pudieron escuchar las solicitudes.");
        }
      }
    );
    return unsubscribe;
  }, []);

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setErrorObj(null);

    try {
      const [ordersSnap, locationsSnap, bagsSnap, usersSnap] = await Promise.all([
        getDocs(query(collection(db, "orders"), limit(500))),
        getDocs(query(collection(db, "locations"), limit(50))),
        getDocs(query(collection(db, "bags"), limit(500))),
        getDocs(query(collection(db, "users"), limit(500))),
      ]);

      const usersList: any[] = [];
      const usersMap: Record<string, any> = {};
      usersSnap.forEach((snap) => {
        const raw = snap.data();
        const u = { ...raw, id: raw.id || snap.id };
        usersList.push(u);
        usersMap[u.id] = u;
      });
      usersList.sort(sortUsersNewestFirst);

      const rawOrdersList: any[] = [];
      ordersSnap.forEach((snap) => rawOrdersList.push({ ...snap.data(), id: snap.data().id || snap.id }));
      rawOrdersList.sort(sortByCreatedDesc);

      const ordersData = rawOrdersList.map((ord) => {
        const u = ord.userId ? usersMap[ord.userId] : null;
        return {
          id: ord.id,
          userId: ord.userId,
          bagId: ord.bagId,
          status: ord.status,
          createdAt: ord.createdAt,
          deliveryType: ord.deliveryType,
          financialCalc: ord.financialCalc,
          user: u,
          userName: u ? formatCustomerDisplayTitle(u) : "Usuario no encontrado",
          userPhone: u ? u.phone || "" : "",
          addressCalle: u ? u.addressCalle || "" : "",
          addressColonia: u ? u.addressColonia || "" : "",
          preferredTime: u ? u.preferredTime || "" : "",
        };
      });

      const locationsData: any[] = [];
      locationsSnap.forEach((snap) => {
        const data = snap.data();
        if (data.isActive === 1 || data.isActive === true) {
          locationsData.push(data);
        }
      });
      if (locationsData.length === 0) {
        locationsData.push({
          id: "loc_1",
          name: "Ubicación Palmas",
          address: "Paseo de las Palmas 209, Coatzacoalcos, Veracruz",
          isActive: 1,
          latitude: 18.1404,
          longitude: -94.4632,
        });
      }

      const rawBagsList: any[] = [];
      bagsSnap.forEach((snap) => rawBagsList.push({ ...snap.data(), id: snap.data().id || snap.id }));
      rawBagsList.sort((a, b) => (a.id || "").localeCompare(b.id || ""));

      const bagsData = rawBagsList.map((bag) => {
        const u = bag.userId ? usersMap[bag.userId] : null;
        let assignedAt = bag.assignedAt || null;

        if (!assignedAt && bag.status === "assigned") {
          const bagOrders = rawOrdersList.filter((o) => o.bagId === bag.id && o.createdAt);
          if (bagOrders.length > 0) {
            const firstOrderDate = new Date(
              Math.min(...bagOrders.map((o) => new Date(o.createdAt).getTime()))
            );
            assignedAt = firstOrderDate.toISOString();
          }
        }

        return {
          id: bag.id,
          status: bag.status,
          userId: bag.userId,
          userName: u ? formatCustomerDisplayTitle(u) : "",
          assignedAt,
        };
      });

      const customersData = usersList
        .filter((u) => u.role !== "admin" && u.id !== "admin")
        .map((u) => {
          let orderCount = 0;
          rawOrdersList.forEach((ord) => {
            if (ord.userId === u.id) {
              orderCount++;
            }
          });
          return { ...u, orderCount };
        });

      setOrders(ordersData);
      setLocations(locationsData);
      setBags(bagsData);
      setCustomers(customersData);
    } catch (err: any) {
      console.error("Direct Firestore fetching failed on dashboard:", err);
      setErrorObj(err.message || "Error de conexión");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, status: BasketRequestStatus) => {
    setUpdatingRequestId(requestId);
    setErrorObj(null);
    const nowIso = new Date().toISOString();
    const existingReq = requests.find((r) => r.id === requestId);
    const bagIdToRelease =
      status === "pending" && existingReq?.assignedBagId ? existingReq.assignedBagId : null;

    try {
      if (bagIdToRelease) {
        const bagRef = doc(db, "bags", bagIdToRelease);
        const bagSnap = await getDoc(bagRef);
        const batch = writeBatch(db);
        if (bagSnap.exists()) {
          batch.update(bagRef, {
            status: "unassigned",
            userId: null,
            assignedAt: null,
          });
        }
        batch.update(doc(db, "basket_requests", requestId), {
          status: "pending",
          assignedBagId: null,
          updatedAt: nowIso,
        });
        await batch.commit();
        await fetchData(false);
      } else {
        await updateDoc(doc(db, "basket_requests", requestId), {
          status,
          updatedAt: nowIso,
        });
      }
    } catch (err: any) {
      try {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          bagIdToRelease ? `bags/${bagIdToRelease}` : `basket_requests/${requestId}`
        );
      } catch (wrapped: any) {
        setErrorObj(wrapped?.message || "No se pudo actualizar la solicitud.");
      }
    } finally {
      setUpdatingRequestId(null);
    }
  };

  const handleAssignBagToRequest = async (request: BasketRequest, bagId: string) => {
    setUpdatingRequestId(request.id);
    setErrorObj(null);
    const nowIso = new Date().toISOString();
    try {
      let targetUserId = request.userId;
      if (!targetUserId && request.phone) {
        const userSnap = await getDocs(
          query(collection(db, "users"), where("phone", "==", request.phone), limit(1))
        );
        if (!userSnap.empty) {
          targetUserId = userSnap.docs[0].id;
        }
      }

      await updateDoc(doc(db, "bags", bagId), {
        status: "assigned",
        userId: targetUserId || null,
        assignedAt: nowIso,
      });

      await updateDoc(doc(db, "basket_requests", request.id), {
        assignedBagId: bagId,
        status: "delivered",
        updatedAt: nowIso,
      });

      await fetchData(false);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `bags/${bagId}`);
      } catch (wrapped: any) {
        setErrorObj(wrapped?.message || "No se pudo asignar el cesto.");
      }
    } finally {
      setUpdatingRequestId(null);
    }
  };

  const handleOpenCustomerById = (userId: string, phone: string) => {
    const matched =
      customers.find((c) => c.id === userId) ||
      customers.find((c) => c.phone && c.phone.trim() === phone.trim());
    setActiveTab("customers");
    if (matched) {
      void handleSelectCustomer(matched);
    } else {
      setSelectedCustomer(null);
      void fetchData(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      await updateDoc(doc(db, "orders", orderId), { status: newStatus });
      const orderObj = orders.find((o) => o.id === orderId);
      await fetchData(false);

      if (newStatus === "completed" && orderObj) {
        const suggestedDay = getDeliveryDayDescription();
        const timeInput = orderObj.preferredTime || "Por coordinar por WhatsApp";
        const dCalle = orderObj.addressCalle || "";
        const dColonia = orderObj.addressColonia || "";
        const locationPart = dCalle
          ? `${dCalle}${dColonia && dColonia !== dCalle ? `, Col. ${dColonia}` : ""}`
          : "Mostrador / Recoger presencial";

        const message = `¡Hola, *${orderObj.userName}*! 🧺\n\nTe comunicamos de *SOMOS lavandería* que tu ropa del *Cesto ${orderObj.bagId}* (Orden *#${String(orderObj.id || "").padStart(4, "0")}*) ya está lista, limpia y doblada. ✅\n\n🚚 *Programación de Entrega:*\n📅 *Día:* ${suggestedDay}\n⏰ *Horario:* ${timeInput}\n📍 *Domicilio:* ${locationPart}\n\n¡Muchas gracias por tu confianza! Si tienes alguna duda o necesitas cambiar el horario, avísanos con un mensaje aquí.`;

        const waHref = buildWhatsAppHref(orderObj.userPhone, message);
        if (waHref) {
          setCompletedOrderWaPrompt({
            orderId: String(orderObj.id || ""),
            label: orderObj.userName || orderObj.userPhone || "Cliente",
            href: waHref,
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleCreateBag = async () => {
    setCreatingBag(true);
    try {
      const bagsSnap = await getDocs(query(collection(db, "bags"), limit(500)));
      let nextNum = bagsSnap.size + 1;
      let bagId = `CESTO-${nextNum.toString().padStart(3, "0")}`;

      while ((await getDoc(doc(db, "bags", bagId))).exists()) {
        nextNum++;
        bagId = `CESTO-${nextNum.toString().padStart(3, "0")}`;
      }

      await setDoc(doc(db, "bags", bagId), { id: bagId, status: "unassigned", userId: null });
      await fetchData(false);
    } catch (err) {
      console.error("Failed to create bag client-side in Firestore:", err);
    } finally {
      setCreatingBag(false);
    }
  };

  const handleSaveLocation = async (e: FormEvent) => {
    e.preventDefault();
    dismissKeyboard();
    setSavingLoc(true);
    try {
      const { id, name, address, isActive } = editingLoc;
      if (id) {
        await updateDoc(doc(db, "locations", id), {
          name,
          address: address || null,
          isActive: isActive ? 1 : 0,
        });
      } else {
        const newId = "loc_" + Date.now();
        await setDoc(doc(db, "locations", newId), {
          id: newId,
          name,
          address: address || null,
          isActive: isActive !== false ? 1 : 0,
        });
      }
      setShowLocModal(false);
      await fetchData(false);
    } catch (err) {
      console.error("Failed to save location client-side in Firestore:", err);
    } finally {
      setSavingLoc(false);
    }
  };

  const handleExportBagLabelPdf = (bagId: string) => {
    const canvas = document.getElementById("qr-canvas-hidden") as HTMLCanvasElement;
    if (canvas) {
      generateBagQrLabelPdf(bagId, canvas.toDataURL("image/png"));
    }
  };

  const handleSelectCustomer = async (cust: any) => {
    setSelectedCustomer(cust);
    setLoadingCustOrders(true);
    try {
      const customerOrdersQuery = query(
        collection(db, "orders"),
        where("userId", "==", cust.id),
        limit(100)
      );
      const ordersSnap = await getDocs(customerOrdersQuery);
      const customerOrdersList: any[] = [];
      ordersSnap.forEach((oSnap) => {
        const o = oSnap.data();
        customerOrdersList.push({ ...o, id: o.id || oSnap.id });
      });

      customerOrdersList.sort(sortByCreatedDesc);
      setCustomerOrders(customerOrdersList);
    } catch (err) {
      console.error("Failed to fetch customer orders client-side in Firestore:", err);
    } finally {
      setLoadingCustOrders(false);
    }
  };

  const handleSaveCustomerDetails = async (custDetails: any) => {
    dismissKeyboard();
    setSavingCustomer(true);
    try {
      const {
        id,
        name,
        phone,
        deliveryPreference,
        addressColonia,
        addressCalle,
        addressNumero,
        preferredTime,
        addressReferences,
        credits,
      } = custDetails;
      const cleanedCalle = (addressCalle || "").trim();
      const cleanedColonia = (addressColonia || "").trim();
      const distinctColonia =
        cleanedColonia && cleanedColonia.toLowerCase() !== cleanedCalle.toLowerCase()
          ? cleanedColonia
          : null;

      await updateDoc(doc(db, "users", id), {
        name: (name || "").trim(),
        phone: (phone || "").trim(),
        deliveryPreference: deliveryPreference || "24 horas",
        addressColonia: distinctColonia,
        addressCalle: cleanedCalle || null,
        addressNumero: (addressNumero || "").trim() || null,
        preferredTime: (preferredTime || "").trim(),
        addressReferences: (addressReferences || "").trim(),
        credits: credits !== undefined ? Number(credits) : 0,
        updatedAt: new Date().toISOString(),
      });
      await fetchData(false);
      setSelectedCustomer({
        ...custDetails,
        name: (name || "").trim(),
        phone: (phone || "").trim(),
        addressCalle: cleanedCalle || null,
        addressColonia: distinctColonia,
        preferredTime: (preferredTime || "").trim(),
        addressReferences: (addressReferences || "").trim(),
      });
      setEditingCustomer(null);
    } catch (err) {
      console.error("Failed to save customer details client-side in Firestore:", err);
    } finally {
      setSavingCustomer(false);
    }
  };

  const commitBatchOperations = async (
    ops: Array<(batch: ReturnType<typeof writeBatch>) => void>
  ) => {
    const CHUNK_SIZE = 400;
    for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
      const batch = writeBatch(db);
      const chunk = ops.slice(i, i + CHUNK_SIZE);
      chunk.forEach((fn) => fn(batch));
      await batch.commit();
    }
  };

  const handleDeleteCustomer = async (cust: any, includeRelated: boolean) => {
    if (!cust?.id) return;
    setDeletingCustomers(true);
    setErrorObj(null);
    setActionNotice(null);
    try {
      const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];
      ops.push((batch) => batch.delete(doc(db, "users", cust.id)));

      const bagsSnap = await getDocs(
        query(collection(db, "bags"), where("userId", "==", cust.id), limit(100))
      );
      bagsSnap.forEach((bDoc) => {
        ops.push((batch) =>
          batch.update(bDoc.ref, {
            status: "unassigned",
            userId: null,
            assignedAt: null,
          })
        );
      });

      if (includeRelated) {
        const [custOrdersSnap, custReqsSnap] = await Promise.all([
          getDocs(query(collection(db, "orders"), where("userId", "==", cust.id), limit(200))),
          getDocs(
            query(collection(db, "basket_requests"), where("userId", "==", cust.id), limit(200))
          ),
        ]);
        custOrdersSnap.forEach((d) => ops.push((batch) => batch.delete(d.ref)));
        custReqsSnap.forEach((d) => ops.push((batch) => batch.delete(d.ref)));
      }

      if (ops.length === 1) {
        await deleteDoc(doc(db, "users", cust.id));
      } else {
        await commitBatchOperations(ops);
      }

      setSelectedCustomer(null);
      setEditingCustomer(null);
      await fetchData(false);
      setActionNotice("Cliente eliminado correctamente.");
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `users/${cust.id}`);
      } catch (wrapped: any) {
        setErrorObj(wrapped?.message || "No se pudo eliminar el cliente.");
      }
    } finally {
      setDeletingCustomers(false);
    }
  };

  const handleClearAllCustomers = async (includeRelated: boolean) => {
    setDeletingCustomers(true);
    setErrorObj(null);
    setActionNotice(null);
    try {
      const [usersSnap, bagsSnap] = await Promise.all([
        getDocs(query(collection(db, "users"), limit(500))),
        getDocs(query(collection(db, "bags"), limit(500))),
      ]);

      const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];
      let deletedUsersCount = 0;

      usersSnap.forEach((uDoc) => {
        const data = uDoc.data();
        if (data.role !== "admin" && uDoc.id !== "admin" && data.id !== "admin") {
          ops.push((batch) => batch.delete(uDoc.ref));
          deletedUsersCount++;
        }
      });

      bagsSnap.forEach((bDoc) => {
        const data = bDoc.data();
        if (data.status === "assigned" || data.userId) {
          ops.push((batch) =>
            batch.update(bDoc.ref, {
              status: "unassigned",
              userId: null,
              assignedAt: null,
            })
          );
        }
      });

      if (includeRelated) {
        const [ordersSnap, reqsSnap] = await Promise.all([
          getDocs(query(collection(db, "orders"), limit(500))),
          getDocs(query(collection(db, "basket_requests"), limit(500))),
        ]);
        ordersSnap.forEach((d) => ops.push((batch) => batch.delete(d.ref)));
        reqsSnap.forEach((d) => ops.push((batch) => batch.delete(d.ref)));
      }

      if (ops.length > 0) {
        await commitBatchOperations(ops);
      }

      try {
        localStorage.removeItem("simulated_users");
      } catch {}

      setSelectedCustomer(null);
      setEditingCustomer(null);
      setSelectedOrder(null);
      await fetchData(false);
      setActionNotice(
        deletedUsersCount > 0
          ? `Se eliminaron ${deletedUsersCount} ${deletedUsersCount === 1 ? "cliente" : "clientes"} y se liberaron los cestos asignados.`
          : "No había clientes anteriores por eliminar."
      );
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.DELETE, "users");
      } catch (wrapped: any) {
        setErrorObj(wrapped?.message || "No se pudieron borrar los clientes.");
      }
    } finally {
      setDeletingCustomers(false);
    }
  };

  const pendingRequestsCount = useMemo(
    () => requests.filter((r) => r.status === "pending").length,
    [requests]
  );

  const availableBags = useMemo(
    () => bags.filter((b) => b.status !== "assigned"),
    [bags]
  );

  const metrics = getMetricsForRange(orders, customers, timeRange);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-500">Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pt-0 pb-4">
      {errorObj && (
        <div className="mb-4 bg-red-50 text-red-600 p-3.5 rounded-xl border border-red-100 text-xs break-words">
          {errorObj}
        </div>
      )}

      {actionNotice && (
        <div className="mb-4 bg-blue-50 text-blue-800 p-3 rounded-xl border border-blue-200 text-xs flex items-center justify-between gap-2">
          <span className="font-medium">{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="p-1 text-blue-700 hover:bg-blue-100 rounded-md cursor-pointer shrink-0"
            aria-label="Cerrar mensaje"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {completedOrderWaPrompt && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-2">
          <div className="min-w-0 text-left">
            <p className="text-xs font-bold text-emerald-900 truncate">
              Orden #{completedOrderWaPrompt.orderId.padStart(4, "0")} completada
            </p>
            <p className="text-[11px] text-emerald-700 truncate">
              Avisar a {completedOrderWaPrompt.label} por WhatsApp
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={completedOrderWaPrompt.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-[#25D366] text-white text-xs font-bold px-3 py-1.5 rounded-lg"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Enviar
            </a>
            <button
              type="button"
              onClick={() => setCompletedOrderWaPrompt(null)}
              className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer"
              aria-label="Cerrar mensaje"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-gray-900">Administración</h1>
        <button
          type="button"
          onClick={() => void fetchData(false)}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      <div className="border-b border-gray-200 mb-5">
        <nav className="-mb-px flex space-x-5 overflow-x-auto" aria-label="Tabs">
          <button
            onClick={() => setActiveTab("requests")}
            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-1.5 cursor-pointer ${
              activeTab === "requests"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <Inbox className="w-4 h-4" />
            Solicitudes
            {pendingRequestsCount > 0 && (
              <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-amber-500 text-white">
                {pendingRequestsCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("general")}
            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-1.5 cursor-pointer ${
              activeTab === "general"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            General
          </button>
          <button
            onClick={() => {
              setActiveTab("orders");
              setSelectedOrder(null);
            }}
            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-1.5 cursor-pointer ${
              activeTab === "orders"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <FileText className="w-4 h-4" />
            Órdenes
          </button>
          <button
            onClick={() => {
              setActiveTab("customers");
              setSelectedCustomer(null);
            }}
            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-1.5 cursor-pointer ${
              activeTab === "customers"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <Users className="w-4 h-4" />
            Clientes
          </button>
          <button
            onClick={() => setActiveTab("locations")}
            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-1.5 cursor-pointer ${
              activeTab === "locations"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <MapPin className="w-4 h-4" />
            Puntos de Recolección
          </button>
          <button
            onClick={() => setActiveTab("qrcodes")}
            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-1.5 cursor-pointer ${
              activeTab === "qrcodes"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            <QrCode className="w-4 h-4" />
            Gestión de Cestos
          </button>
        </nav>
      </div>

      <div className="min-h-[420px] flex flex-col justify-start">
        {activeTab === "requests" && (
          <DashboardRequestsTab
            requests={requests}
            availableBags={availableBags}
            customersCount={customers.length}
            updatingRequestId={updatingRequestId}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onAssignBagToRequest={handleAssignBagToRequest}
            onOpenCustomerById={handleOpenCustomerById}
            onGoToCustomersTab={() => {
              setActiveTab("customers");
              setSelectedCustomer(null);
            }}
          />
        )}

        {activeTab === "general" && (
          <DashboardGeneralTab
            metrics={metrics}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            activeMetricTooltip={activeMetricTooltip}
            setActiveMetricTooltip={setActiveMetricTooltip}
          />
        )}

        {activeTab === "orders" && (
          <DashboardOrdersTab
            orders={orders}
            orderFilter={orderFilter}
            setOrderFilter={setOrderFilter}
            selectedOrder={selectedOrder}
            setSelectedOrder={setSelectedOrder}
            updatingOrderId={updatingOrderId}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === "locations" && (
          <DashboardLocationsTab
            locations={locations}
            orders={orders}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            showLocModal={showLocModal}
            setShowLocModal={setShowLocModal}
            editingLoc={editingLoc}
            setEditingLoc={setEditingLoc}
            savingLoc={savingLoc}
            onSaveLocation={handleSaveLocation}
            updatingOrderId={updatingOrderId}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === "qrcodes" && (
          <DashboardQrCodesTab
            bags={bags}
            creatingBag={creatingBag}
            onCreateBag={handleCreateBag}
            onSelectQRBag={setSelectedQRBag}
          />
        )}

        {activeTab === "customers" && (
          <DashboardCustomersTab
            customers={customers}
            selectedCustomer={selectedCustomer}
            customerOrders={customerOrders}
            loadingCustOrders={loadingCustOrders}
            editingCustomer={editingCustomer}
            setEditingCustomer={setEditingCustomer}
            savingCustomer={savingCustomer}
            deletingCustomers={deletingCustomers}
            onSelectCustomer={handleSelectCustomer}
            onBackFromCustomer={() => setSelectedCustomer(null)}
            onOpenOrderBreakdown={(o) => {
              setActiveTab("orders");
              setSelectedOrder(o);
            }}
            onSaveCustomerDetails={handleSaveCustomerDetails}
            onDeleteCustomer={handleDeleteCustomer}
            onClearAllCustomers={handleClearAllCustomers}
          />
        )}
      </div>

      {selectedQRBag && (
        <QrBagModal
          selectedQRBag={selectedQRBag}
          onClose={() => setSelectedQRBag(null)}
          onExportPdf={handleExportBagLabelPdf}
        />
      )}
    </div>
  );
}
