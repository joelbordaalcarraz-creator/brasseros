import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode, SyntheticEvent } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import { GoogleSignIn } from "@capawesome/capacitor-google-sign-in";
import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { optimizeProductImageToWebp } from "./lib/optimize-product-image";
import GoogleMapLocation from "./components/GoogleMapLocation";
import type { Coordinates } from "./components/GoogleMapLocation";

const restaurantCoordinates: Coordinates = {
  latitude: -13.158810620682432,
  longitude: -74.22369726780046,
};

type IconName =
  | "bag"
  | "pin"
  | "clock"
  | "arrow"
  | "plus"
  | "minus"
  | "close"
  | "user"
  | "search"
  | "check"
  | "flame"
  | "chevron"
  | "bike"
  | "card"
  | "cash"
  | "phone"
  | "home"
  | "edit"
  | "trash"
  | "leaf"
  | "star";
function Icon({
  name,
  size = 20,
  ...props
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
    bag: (
      <>
        <path d="M5 7h14l1 14H4L5 7Z" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    flame: <path d="M13 2c1 6-5 7-3 12 1-2 3-3 4-4 0 3 5 4 5 8a7 7 0 0 1-14-1c0-6 6-8 8-15Z" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    bike: (
      <>
        <circle cx="5" cy="17" r="3" />
        <circle cx="19" cy="17" r="3" />
        <path d="m5 17 5-9 5 9H5m9-13h3l2 13M8 8h5" />
      </>
    ),
    card: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="M2 10h20M6 15h3" />
      </>
    ),
    cash: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <circle cx="12" cy="12" r="3" />
        <path d="M6 9h.01M18 15h.01" />
      </>
    ),
    phone: <path d="m7 3 3 5-3 3c1 3 3 5 6 6l3-3 5 3c-1 4-3 5-6 4C8 19 5 16 3 9 2 6 3 4 7 3Z" />,
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z" />,
    edit: (
      <>
        <path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-4-4L5 15l-1 5Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 3C5 1 2 10 7 15s15 2 13-12ZM5 20 16 9" />
      </>
    ),
    star: <path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

function AdminSidebar({
  activeSection,
  onSelect,
}: {
  activeSection: AdminSection;
  onSelect: (section: AdminSection) => void;
}) {
  const items: { section: AdminSection; label: string; icon: IconName }[] = [
    { section: "income", label: "Ingresos", icon: "card" },
    { section: "catalog", label: "Administrar carta", icon: "bag" },
    { section: "cash", label: "Administra tu caja", icon: "cash" },
  ];

  return (
    <nav className="admin-sidebar" aria-label="Menú de administración">
      {items.map((item) => (
        <button
          key={item.section}
          type="button"
          className={activeSection === item.section ? "active" : ""}
          aria-current={activeSection === item.section ? "page" : undefined}
          onClick={() => onSelect(item.section)}
        >
          <Icon name={item.icon} size={18} />
          {item.label}
        </button>
      ))}
    </nav>
  );
}

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tag?: string;
  oldPrice?: number;
  stockQuantity?: number | null;
  isActive?: boolean;
  sortOrder?: number;
};
const chicken = "/images/pollo-brasa.webp";
const productImageByCategory: Record<string, string> = {
  "Pollos a la brasa": chicken,
  Combos: chicken,
  Broaster: "/images/broaster.webp",
  Parrillas: "/images/parrilla.webp",
  Complementos: "/images/papas.webp",
  Bebidas: "/images/chicha.webp",
};
const defaultRemoteProductImages = new Map([
  ["photo-1562967914-608f82629710", "/images/broaster.webp"],
  ["photo-1546833999-b9f581a1996d", "/images/parrilla.webp"],
  ["photo-1573080496219-bb080dd4f877", "/images/papas.webp"],
  ["photo-1513558161293-cdaf765edfd7", "/images/chicha.webp"],
  ["/images/pollo-brasa.png", "/images/pollo-brasa.webp"],
  ["/images/broaster.jpg", "/images/broaster.webp"],
  ["/images/parrilla.jpg", "/images/parrilla.webp"],
  ["/images/papas.jpg", "/images/papas.webp"],
  ["/images/chicha.jpg", "/images/chicha.webp"],
]);
function productImageFallback(product: Pick<Product, "category">): string {
  return productImageByCategory[product.category] ?? chicken;
}
function localizeDefaultProductImage(image: string): string {
  for (const [remoteId, localImage] of defaultRemoteProductImages) {
    if (image.includes(remoteId)) return localImage;
  }
  return image;
}
function handleProductImageError(
  event: SyntheticEvent<HTMLImageElement>,
  fallbackImage: string,
) {
  const image = event.currentTarget;
  if (image.dataset.fallbackStage === "placeholder") return;
  if (image.dataset.fallbackStage === "fallback") {
    image.dataset.fallbackStage = "placeholder";
    image.src = "/images/image-fallback.svg";
    return;
  }
  image.dataset.fallbackStage = "fallback";
  image.src = fallbackImage;
}
function handleProductImageLoad(event: SyntheticEvent<HTMLImageElement>) {
  delete event.currentTarget.dataset.fallbackStage;
}
const initialProducts: Product[] = [
  {
    id: 1,
    name: "1/4 de pollo a la brasa",
    description: "Nuestro clásico. Con papas doraditas, ensalada fresca y cremas de la casa.",
    price: 22.9,
    category: "Pollos a la brasa",
    image: chicken,
    tag: "El favorito",
  },
  {
    id: 2,
    name: "Combo para compartir",
    description: "1 pollo a la brasa + papas familiares + ensalada + gaseosa de 1.5 L.",
    price: 69.9,
    oldPrice: 79.9,
    category: "Combos",
    image: chicken,
    tag: "Ahorra S/ 10",
  },
  {
    id: 3,
    name: "Broaster crocante",
    description: "2 piezas de pollo supercrocante, papas fritas y nuestras cremas.",
    price: 19.9,
    category: "Broaster",
    image: "/images/broaster.webp",
  },
  {
    id: 4,
    name: "1/2 pollo a la brasa",
    description: "El doble de sabor, con papas fritas, ensalada fresca y todas las cremas.",
    price: 39.9,
    category: "Pollos a la brasa",
    image: chicken,
  },
  {
    id: 5,
    name: "Parrilla de la casa",
    description: "Jugoso corte de res, chorizo parrillero, papas y chimichurri artesanal.",
    price: 46.9,
    category: "Parrillas",
    image: "/images/parrilla.webp",
    tag: "A la parrilla",
  },
  {
    id: 6,
    name: "Papas para compartir",
    description: "Una porción generosa de papas doradas, crocantes y recién hechas.",
    price: 12.9,
    category: "Complementos",
    image: "/images/papas.webp",
  },
  {
    id: 7,
    name: "Chicha morada de la casa",
    description: "Refrescante chicha de maíz morado con piña y un toque de canela. 1 L.",
    price: 12,
    category: "Bebidas",
    image: "/images/chicha.webp",
  },
];
const categories = [
  { name: "Todos", symbol: "grid" },
  { name: "Pollos a la brasa", symbol: "flame" },
  { name: "Broaster", symbol: "drum" },
  { name: "Parrillas", symbol: "grill" },
  { name: "Combos", symbol: "bag" },
  { name: "Complementos", symbol: "fries" },
  { name: "Bebidas", symbol: "drink" },
];
function CategoryIcon({ type }: { type: string }) {
  if (type === "flame" || type === "bag") return <Icon name={type} size={21} />;
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === "grid" ? (
        <>
          {[3, 14].flatMap((x) =>
            [3, 14].map((y) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="7" height="7" rx="1.5" />
            )),
          )}
        </>
      ) : type === "drum" ? (
        <>
          <path d="M9 15c-6-2-4-11 2-12 7-1 11 6 7 10-2 2-4 3-6 2l-4 5c-1 3-4 1-3-1-3 0-3-4 0-4l2 1" />
        </>
      ) : type === "grill" ? (
        <>
          <ellipse cx="12" cy="10" rx="9" ry="4" />
          <path d="m5 13 3 8m11-8-3 8M7 9l2 2m2-3 2 3m2-3 2 2M9 3V1m6 2V1M8 18h8" />
        </>
      ) : type === "fries" ? (
        <>
          <path d="m5 10 2 11h10l2-11H5Zm2 0V3h3v7m0 0V1h3v9m0 0V4h3v6m0 0V2h3v8" />
        </>
      ) : (
        <>
          <path d="m6 6 2 15h8l2-15H6Zm6 0 2-5h5M5 6h14M9 11h6" />
        </>
      )}
    </svg>
  );
}
const money = (n: number) => `S/ ${n.toFixed(2)}`;
const deliveryMoney = (n: number) => `S/ ${n}`;
const nativeAuthRedirectUrl = "com.brasseros.app://auth/callback";
let googleSignInInitialization: Promise<void> | null = null;
const productImageMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const productImageMaxBytes = 5 * 1024 * 1024;
type Cart = Record<number, number>;
type User = {
  role: "admin" | "caja" | "gerente" | "usuario" | "delivery";
  name: string;
  authUserId?: string;
};
type StaffAccount = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "cashier" | "admin" | "delivery";
  created_at: string;
};
type CustomerDetails = {
  name: string;
  surname: string;
  phone: string;
  address: string;
  reference: string;
};
type DeliveryQuote = {
  distanceMeters: number;
  billableKilometers: number;
  fee: number;
};
type PaymentMethod = "Yape" | "Plin" | "Visa" | "Efectivo";
type CashierOrderStatus =
  | "new"
  | "accepted"
  | "riderRequested"
  | "readyForPickup"
  | "onTheWay"
  | "delivered";
type CashierOrder = {
  id: number;
  customer: string;
  phone: string;
  address: string;
  summary: string;
  total: number;
  payment?: PaymentMethod;
  status: CashierOrderStatus;
  customerId?: string;
  fulfillment?: "delivery" | "pickup";
  notes?: string;
  createdAt?: string;
  cashClosureId?: number | null;
  courierId?: string | null;
  deliveryLocation?: Coordinates | null;
};
type CashClose = {
  id: number;
  total: number;
  orderCount: number;
  closedAt: string;
  closedAtIso?: string;
};
type AdminSection = "income" | "catalog" | "cash";
type CourierAccount = { id: string; email: string; first_name: string; last_name: string };
type RecordedLocation = Coordinates & { recordedAt: string };
type DatabaseOrderItem = { product_name: string; quantity: number; unit_price: number };
type DatabaseDeliveryLocation = {
  order_id: number;
  latitude: number;
  longitude: number;
  recorded_at: string;
};
type DatabaseOrderDeliveryDetails = {
  order_id: number;
  delivery_address: string;
  delivery_reference: string;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
};
type CourierLinkOrder = {
  order_code: string;
  status: "riderRequested" | "onTheWay";
  delivery_address: string;
  delivery_reference: string;
  customer_name: string;
  items: { product_name: string; quantity: number }[];
  total: number;
  payment: "yape" | "plin" | "visa" | "cash" | null;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
};
type PreparedCourierDispatch = { code: string; pin: string; url: string; message: string };
type DatabaseOrder = {
  id: number;
  customer_id: string;
  assigned_courier_id: string | null;
  customer_name: string;
  customer_phone: string;
  fulfillment: "delivery" | "pickup";
  notes: string;
  payment: "yape" | "plin" | "visa" | "cash" | null;
  status: CashierOrderStatus;
  total: number;
  cash_closure_id: number | null;
  created_at: string;
  order_items: DatabaseOrderItem[];
};
type StoredCashierData = {
  orders: CashierOrder[];
  closedOrderIds: number[];
  closures: CashClose[];
};
type LoadedCashierData = StoredCashierData & { error: string };
const cashierDataStorageKey = "brasa-fuego-cashier-data";
const customerProfileStorageKey = "brasa-fuego-customer-profile";
const emptyCustomerDetails: CustomerDetails = {
  name: "",
  surname: "",
  phone: "",
  address: "",
  reference: "",
};
const paymentMethods: PaymentMethod[] = ["Yape", "Plin", "Visa", "Efectivo"];
const cashierStatusLabel: Record<CashierOrderStatus, string> = {
  new: "Nuevo pedido",
  accepted: "Pedido aceptado",
  riderRequested: "Motorizado solicitado",
  readyForPickup: "Listo para recoger",
  onTheWay: "Pedido en camino",
  delivered: "Pedido entregado",
};
const customerTrackingSteps: { status: CashierOrderStatus; title: string }[] = [
  { status: "new", title: "Pedido recibido" },
  { status: "accepted", title: "Pedido aceptado" },
  { status: "riderRequested", title: "Motorizado solicitado" },
  { status: "onTheWay", title: "Pedido en camino" },
  { status: "delivered", title: "Pedido entregado" },
];
const customerPickupTrackingSteps: { status: CashierOrderStatus; title: string }[] = [
  { status: "new", title: "Pedido recibido" },
  { status: "accepted", title: "Pedido aceptado" },
  { status: "readyForPickup", title: "Listo para recoger" },
  { status: "delivered", title: "Pedido recogido" },
];
const cashierWorkflow: { status: CashierOrderStatus; title: string }[] = [
  { status: "new", title: "Pedidos ingresados" },
  { status: "accepted", title: "Pedidos aceptados" },
  { status: "riderRequested", title: "Motorizado solicitado" },
  { status: "readyForPickup", title: "Listos para recoger" },
  { status: "onTheWay", title: "Pedidos en camino" },
  { status: "delivered", title: "Pedidos entregados" },
];

function orderStatusLabel(order: CashierOrder): string {
  if (order.fulfillment === "pickup") {
    if (order.status === "readyForPickup") return "Listo para recoger";
    if (order.status === "delivered") return "Pedido recogido";
  }
  return cashierStatusLabel[order.status];
}

function isCashierOrder(value: unknown): value is CashierOrder {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "customer" in value &&
    typeof value.customer === "string" &&
    "phone" in value &&
    typeof value.phone === "string" &&
    "address" in value &&
    typeof value.address === "string" &&
    "summary" in value &&
    typeof value.summary === "string" &&
    "total" in value &&
    typeof value.total === "number" &&
    "status" in value &&
    (value.status === "new" ||
      value.status === "accepted" ||
      value.status === "riderRequested" ||
      value.status === "readyForPickup" ||
      value.status === "onTheWay" ||
      value.status === "delivered") &&
    (!("payment" in value) ||
      value.payment === "Yape" ||
      value.payment === "Plin" ||
      value.payment === "Visa" ||
      value.payment === "Efectivo")
  );
}

function isStaffAccount(value: unknown): value is StaffAccount {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "email" in value &&
    typeof value.email === "string" &&
    "first_name" in value &&
    typeof value.first_name === "string" &&
    "last_name" in value &&
    typeof value.last_name === "string" &&
    "role" in value &&
    (value.role === "cashier" || value.role === "admin" || value.role === "delivery") &&
    "created_at" in value &&
    typeof value.created_at === "string"
  );
}

function isCourierAccount(value: unknown): value is CourierAccount {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "email" in value &&
    typeof value.email === "string" &&
    "first_name" in value &&
    typeof value.first_name === "string" &&
    "last_name" in value &&
    typeof value.last_name === "string"
  );
}

function isCashClose(value: unknown): value is CashClose {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "total" in value &&
    typeof value.total === "number" &&
    "orderCount" in value &&
    typeof value.orderCount === "number" &&
    "closedAt" in value &&
    typeof value.closedAt === "string" &&
    (!("closedAtIso" in value) || typeof value.closedAtIso === "string")
  );
}

function peruDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function cashCloseDateKey(closure: CashClose): string | null {
  if (closure.closedAtIso) {
    const date = new Date(closure.closedAtIso);
    if (!Number.isNaN(date.getTime())) return peruDateKey(date);
  }

  const localDate = closure.closedAt.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!localDate) return null;
  return `${localDate[3]}-${localDate[2].padStart(2, "0")}-${localDate[1].padStart(2, "0")}`;
}

function finiteNumber(value: unknown): number | null {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizePhone(value: string): string {
  return value.replace(/\D/g, "").slice(0, 9);
}

function meetsPasswordPolicy(password: string): boolean {
  return password.length >= 12 && /\p{L}/u.test(password) && /\p{N}/u.test(password);
}

function isAllowedProductImage(file: File): boolean {
  return file.size > 0 && file.size <= productImageMaxBytes && productImageMimeTypes.has(file.type);
}

function safeInteger(value: unknown): number | null {
  const parsed = finiteNumber(value);
  return parsed !== null && Number.isSafeInteger(parsed) ? parsed : null;
}

function isDeliveryQuote(value: unknown): value is DeliveryQuote {
  if (typeof value !== "object" || value === null) return false;
  const quote = value as Record<string, unknown>;
  const distanceMeters = safeInteger(quote.distanceMeters);
  const billableKilometers = safeInteger(quote.billableKilometers);
  const fee = safeInteger(quote.fee);
  if (distanceMeters === null || billableKilometers === null || fee === null) return false;
  const expectedKilometers = Math.max(1, Math.ceil(distanceMeters / 1000));
  return (
    distanceMeters >= 0 &&
    billableKilometers === expectedKilometers &&
    fee === 4 + expectedKilometers
  );
}

async function supabaseFunctionErrorMessage(error: {
  message: string;
  context?: unknown;
}): Promise<string> {
  if (error.context instanceof Response) {
    const body: unknown = await error.context.clone().json().catch(() => null);
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  }
  return error.message;
}

function isDatabaseProduct(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  const product = value as Record<string, unknown>;
  return (
    safeInteger(product.id) !== null &&
    typeof product.name === "string" &&
    typeof product.description === "string" &&
    finiteNumber(product.price) !== null &&
    (product.old_price === null || finiteNumber(product.old_price) !== null) &&
    typeof product.category === "string" &&
    typeof product.image_url === "string" &&
    (product.tag === null || typeof product.tag === "string") &&
    (product.stock_quantity === null || safeInteger(product.stock_quantity) !== null) &&
    typeof product.is_active === "boolean" &&
    safeInteger(product.sort_order) !== null
  );
}

function mapDatabaseProduct(product: Record<string, unknown>): Product {
  const oldPrice = product.old_price === null ? null : finiteNumber(product.old_price);
  return {
    id: Number(product.id),
    name: String(product.name),
    description: String(product.description),
    price: Number(product.price),
    category: String(product.category),
    image: localizeDefaultProductImage(String(product.image_url)),
    ...(typeof product.tag === "string" ? { tag: product.tag } : {}),
    ...(oldPrice !== null ? { oldPrice } : {}),
    stockQuantity: product.stock_quantity === null ? null : Number(product.stock_quantity),
    isActive: Boolean(product.is_active),
    sortOrder: Number(product.sort_order),
  };
}

function isDatabaseOrder(value: unknown): value is DatabaseOrder {
  if (typeof value !== "object" || value === null) return false;
  const order = value as Record<string, unknown>;
  const status =
    order.status === "new" ||
    order.status === "accepted" ||
    order.status === "riderRequested" ||
    order.status === "readyForPickup" ||
    order.status === "onTheWay" ||
    order.status === "delivered";
  const payment =
    order.payment === null ||
    order.payment === "yape" ||
    order.payment === "plin" ||
    order.payment === "visa" ||
    order.payment === "cash";
  const items = order.order_items;
  return (
    safeInteger(order.id) !== null &&
    typeof order.customer_id === "string" &&
    (order.assigned_courier_id === null || typeof order.assigned_courier_id === "string") &&
    typeof order.customer_name === "string" &&
    typeof order.customer_phone === "string" &&
    (order.fulfillment === "delivery" || order.fulfillment === "pickup") &&
    typeof order.notes === "string" &&
    payment &&
    status &&
    finiteNumber(order.total) !== null &&
    (order.cash_closure_id === null || safeInteger(order.cash_closure_id) !== null) &&
    typeof order.created_at === "string" &&
    Array.isArray(items) &&
    items.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.product_name === "string" &&
        safeInteger(item.quantity) !== null &&
        finiteNumber(item.unit_price) !== null,
    )
  );
}

function isDatabaseOrderDeliveryDetails(value: unknown): value is DatabaseOrderDeliveryDetails {
  if (typeof value !== "object" || value === null) return false;
  const details = value as Record<string, unknown>;
  return (
    safeInteger(details.order_id) !== null &&
    typeof details.delivery_address === "string" &&
    typeof details.delivery_reference === "string" &&
    (details.delivery_latitude === null) === (details.delivery_longitude === null) &&
    (details.delivery_latitude === null || finiteNumber(details.delivery_latitude) !== null) &&
    (details.delivery_longitude === null || finiteNumber(details.delivery_longitude) !== null)
  );
}

function isCourierLinkOrder(value: unknown): value is CourierLinkOrder {
  if (typeof value !== "object" || value === null) return false;
  const order = value as Record<string, unknown>;
  return (
    typeof order.order_code === "string" &&
    (order.status === "riderRequested" || order.status === "onTheWay") &&
    typeof order.delivery_address === "string" &&
    typeof order.delivery_reference === "string" &&
    typeof order.customer_name === "string" &&
    Array.isArray(order.items) &&
    order.items.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.product_name === "string" &&
        safeInteger(item.quantity) !== null,
    ) &&
    typeof order.total === "number" &&
    Number.isFinite(order.total) &&
    (order.payment === null ||
      order.payment === "yape" ||
      order.payment === "plin" ||
      order.payment === "visa" ||
      order.payment === "cash") &&
    (order.delivery_latitude === null || finiteNumber(order.delivery_latitude) !== null) &&
    (order.delivery_longitude === null || finiteNumber(order.delivery_longitude) !== null) &&
    (order.delivery_latitude === null) === (order.delivery_longitude === null)
  );
}

function mapDatabaseOrder(order: DatabaseOrder): CashierOrder {
  const payment: PaymentMethod | undefined =
    order.payment === "yape"
      ? "Yape"
      : order.payment === "plin"
        ? "Plin"
        : order.payment === "visa"
          ? "Visa"
          : order.payment === "cash"
            ? "Efectivo"
            : undefined;
  const summary = order.order_items
    .map((item) => `${item.quantity} x ${item.product_name}`)
    .join(", ");
  return {
    id: order.id,
    customerId: order.customer_id,
    courierId: order.assigned_courier_id,
    customer: order.customer_name,
    phone: order.customer_phone,
    address: order.fulfillment === "pickup" ? "Recojo en el local" : "",
    summary: order.notes ? `${summary} · Nota: ${order.notes}` : summary,
    total: order.total,
    payment,
    status: order.status,
    fulfillment: order.fulfillment,
    deliveryLocation: null,
    notes: order.notes,
    createdAt: order.created_at,
    cashClosureId: order.cash_closure_id,
  };
}

function isDatabaseCashClose(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  const closure = value as Record<string, unknown>;
  return (
    safeInteger(closure.id) !== null &&
    finiteNumber(closure.total) !== null &&
    safeInteger(closure.order_count) !== null &&
    typeof closure.closed_at === "string"
  );
}

function isDatabaseDeliveryLocation(value: unknown): value is DatabaseDeliveryLocation {
  if (typeof value !== "object" || value === null) return false;
  const location = value as Record<string, unknown>;
  const latitude = finiteNumber(location.latitude);
  const longitude = finiteNumber(location.longitude);
  return (
    safeInteger(location.order_id) !== null &&
    latitude !== null &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude !== null &&
    longitude >= -180 &&
    longitude <= 180 &&
    typeof location.recorded_at === "string"
  );
}

function isStoredCashierData(value: unknown): value is StoredCashierData {
  return (
    typeof value === "object" &&
    value !== null &&
    "orders" in value &&
    Array.isArray(value.orders) &&
    value.orders.every(isCashierOrder) &&
    "closedOrderIds" in value &&
    Array.isArray(value.closedOrderIds) &&
    value.closedOrderIds.every((id) => typeof id === "number") &&
    "closures" in value &&
    Array.isArray(value.closures) &&
    value.closures.every(isCashClose)
  );
}

function loadCashierData(): LoadedCashierData {
  const emptyData = { orders: [], closedOrderIds: [], closures: [] };
  try {
    const stored = window.localStorage.getItem(cashierDataStorageKey);
    if (!stored) return { ...emptyData, error: "" };
    const parsed: unknown = JSON.parse(stored);
    if (!isStoredCashierData(parsed)) throw new Error("Los datos guardados no son válidos.");
    return { ...parsed, error: "" };
  } catch {
    return {
      ...emptyData,
      error: "No se pudieron recuperar los pedidos guardados en este navegador.",
    };
  }
}

function isCustomerDetails(value: unknown): value is CustomerDetails {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string" &&
    "surname" in value &&
    typeof value.surname === "string" &&
    "phone" in value &&
    typeof value.phone === "string" &&
    "address" in value &&
    typeof value.address === "string" &&
    "reference" in value &&
    typeof value.reference === "string"
  );
}

function loadCustomerProfile(): { details: CustomerDetails; error: string } {
  try {
    const stored = window.localStorage.getItem(customerProfileStorageKey);
    if (!stored) return { details: emptyCustomerDetails, error: "" };
    const parsed: unknown = JSON.parse(stored);
    if (!isCustomerDetails(parsed)) throw new Error("Los datos guardados no son válidos.");
    return { details: parsed, error: "" };
  } catch {
    return {
      details: emptyCustomerDetails,
      error: "No se pudieron recuperar los datos del perfil en este navegador.",
    };
  }
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("No se pudo leer la imagen."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("No se pudo leer la imagen."));
    reader.onabort = () => reject(new Error("La carga de la imagen fue cancelada."));
    reader.readAsDataURL(file);
  });
}

function getAuthRedirectUrl(): string {
  return Capacitor.isNativePlatform() ? nativeAuthRedirectUrl : window.location.origin;
}

async function initializeNativeGoogleSignIn(clientId: string) {
  if (!googleSignInInitialization) {
    googleSignInInitialization = GoogleSignIn.initialize({ clientId });
  }
  try {
    await googleSignInInitialization;
  } catch (error) {
    googleSignInInitialization = null;
    throw error;
  }
}

function createGoogleNonce(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function hashGoogleNonce(nonce: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function getCurrentCoordinates(): Promise<Coordinates> {
  if (Capacitor.isNativePlatform()) {
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 15000,
    });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  }
  if (!navigator.geolocation) {
    return Promise.reject(new Error("Este navegador no permite obtener la ubicación GPS."));
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      (error) =>
        reject(
          new Error(
            error.code === 1
              ? "Permite el acceso a la ubicación para usar el GPS."
              : error.code === 3
                ? "El GPS tardó demasiado. Vuelve a intentarlo."
                : "No se pudo obtener la ubicación. Verifica la señal GPS.",
          ),
        ),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
    );
  });
}

function getCourierTokenFromHash(): string | null {
  const match = window.location.hash.match(/^#\/motorizado\/([0-9a-f]{64})$/);
  return match?.[1] ?? null;
}

function createCourierToken(): string {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createCourierPin(): string {
  const random = new Uint32Array(1);
  window.crypto.getRandomValues(random);
  return String(random[0] % 1000000).padStart(6, "0");
}

async function hashCourierToken(token: string): Promise<string> {
  if (!window.crypto.subtle) {
    throw new Error("Este navegador no permite crear enlaces privados seguros.");
  }
  const data = new TextEncoder().encode(token);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function CheckoutProgress({ activeStep }: { activeStep: number }) {
  const steps = ["Tu carrito", "Tus datos", "Entrega", "Pago"];
  return (
    <div className="checkout-steps" aria-label={`Paso ${activeStep} de ${steps.length}`}>
      {steps.map((text, i) => {
        const stepNumber = i + 1;
        const completed = stepNumber < activeStep;
        const current = stepNumber === activeStep;
        return (
          <div
            className={completed ? "completed" : current ? "current" : ""}
            key={text}
            aria-current={current ? "step" : undefined}
          >
            <span>{completed ? <Icon name="check" size={14} /> : stepNumber}</span>
            {text}
          </div>
        );
      })}
    </div>
  );
}

type AuthPage = "login" | "signup" | "recover" | "terms" | "privacy";

const authPageRoutes: Record<AuthPage, string> = {
  login: "#/",
  signup: "#/registro",
  recover: "#/recuperar-contrasena",
  terms: "#/terminos-y-condiciones",
  privacy: "#/politica-de-privacidad",
};

function getAuthPageFromHash(): AuthPage {
  switch (window.location.hash) {
    case "#/registro":
      return "signup";
    case "#/recuperar-contrasena":
      return "recover";
    case "#/terminos-y-condiciones":
      return "terms";
    case "#/politica-de-privacidad":
      return "privacy";
    default:
      return "login";
  }
}

function LegalPage({ page }: { page: "terms" | "privacy" }) {
  const isTerms = page === "terms";
  return (
    <main className="login-page legal-page">
      <div className="login-shell legal-shell">
        <section className="login-panel legal-panel">
          <a className="legal-brand" href="#/" aria-label="Volver a iniciar sesión">
            <img
              className="legal-brand-logo"
              src="/brasseros/logo-transparent.png"
              alt="Brasseros"
            />
          </a>
          <span className="eyebrow">INFORMACIÓN PARA CLIENTES</span>
          <h2>{isTerms ? "Términos y condiciones" : "Política de privacidad"}</h2>
          <p className="legal-updated">Última actualización: 3 de diciembre de 2026</p>

          {isTerms ? (
            <div className="legal-copy">
              <p>
                Estos términos regulan el acceso y uso de Brasseros para consultar el menú, crear
                una cuenta y solicitar pedidos. Al utilizar la aplicación, aceptas estas condiciones.
              </p>
              <h3>Cuenta y acceso</h3>
              <p>
                Proporciona información correcta y actualizada, y mantén protegidas tus credenciales.
                Eres responsable de la actividad realizada desde tu cuenta y debes avisar al negocio
                si sospechas que otra persona accedió a ella. Los permisos de Caja, Administración,
                Gerencia y reparto son asignados por el negocio.
              </p>
              <h3>Menú, precios y pedidos</h3>
              <p>
                La disponibilidad de productos y los precios pueden cambiar. Enviar una solicitud no
                significa que el pedido haya sido aceptado: el negocio debe confirmarlo. En la
                versión conectada, los pedidos se registran para que el personal los gestione; en
                modo de demostración, la selección se guarda localmente y no genera un pedido real.
              </p>
              <h3>Delivery, ubicación y pago</h3>
              <p>
                Para cotizar un delivery, la aplicación puede solicitar la dirección y ubicación del
                destino. Google Routes calcula la distancia por calles y la tarifa con las
                coordenadas proporcionadas; revisa los datos y el costo mostrados antes de enviar el
                pedido. La ubicación del repartidor se comparte cuando este inicia el seguimiento
                desde su panel. Esta versión no procesa pagos en línea ni datos de tarjetas; coordina
                el pago con el negocio.
              </p>
              <h3>Disponibilidad y cambios</h3>
              <p>
                La aplicación, el menú y sus funciones pueden cambiar o no estar disponibles durante
                tareas de mantenimiento. Estos términos pueden actualizarse; la versión vigente y
                su fecha de actualización se publican en esta página.
              </p>
              <h3>Consultas</h3>
              <p>
                Para consultas sobre pedidos o estas condiciones, comunícate con el negocio por sus
                canales de atención.
              </p>
            </div>
          ) : (
            <div className="legal-copy">
              <p>
                Esta política explica qué información utiliza Brasseros para administrar cuentas,
                registrar pedidos y coordinar entregas.
              </p>
              <h3>Información que utilizamos</h3>
              <p>
                Según las funciones que utilices, podemos tratar tu nombre, correo electrónico,
                teléfono, dirección, referencia de entrega, productos y cantidades del pedido,
                instrucciones, método de pago seleccionado y datos de la operación. Al iniciar
                sesión con Google, se reciben los datos básicos que autorizas. Supabase Auth
                gestiona la contraseña; la aplicación no la guarda en su código.
              </p>
              <h3>Uso y almacenamiento</h3>
              <p>
                {isSupabaseConfigured
                  ? "Los datos de perfil y pedidos se guardan en los servicios de Supabase utilizados por el negocio y se asocian a tu cuenta cuando corresponde. Se utilizan para administrar el acceso, preparar pedidos, calcular el delivery y coordinar la entrega; el personal autorizado puede acceder a la información que necesita para esas tareas."
                  : "En modo de demostración, los datos de perfil y los pedidos de prueba se guardan en el almacenamiento local de este navegador y no se sincronizan entre dispositivos. Puedes eliminarlos limpiando los datos del sitio en el navegador."}
              </p>
              <h3>Ubicación y seguimiento</h3>
              <p>
                Para cotizar y completar pedidos de delivery conectados, la aplicación puede
                solicitar la ubicación del destino. Las coordenadas se envían a Google Routes para
                calcular la ruta y el costo, y se guardan con el pedido para facilitar la entrega.
                El repartidor comparte su ubicación mientras activa el seguimiento; esta puede
                mostrarse al cliente y al personal autorizado del pedido. La última ubicación del
                repartidor se elimina cuando el pedido se entrega o se reasigna.
              </p>
              <h3>Acceso y proveedores</h3>
              <p>
                La dirección y los detalles de entrega se muestran a quienes gestionan el pedido y
                al repartidor asignado mediante su enlace privado y PIN. Mantén ambos reservados:
                quien los tenga puede consultar la información disponible hasta que el pedido se
                marque como entregado. Supabase presta servicios de autenticación y almacenamiento;
                Google interviene al iniciar sesión con Google, calcular rutas o mostrar mapas.
              </p>
              <h3>Conservación y control de tus datos</h3>
              <p>
                La información se conserva mientras sea necesaria para administrar la cuenta, los
                pedidos y la entrega, además de atender las obligaciones que correspondan. Puedes
                solicitar acceso, corrección o eliminación de tus datos y de tu cuenta contactando
                al negocio por sus canales de atención; podrían pedirte verificar tu identidad.
                Esta versión no procesa pagos en línea: no ingreses números completos de tarjeta.
              </p>
            </div>
          )}

          <nav className="legal-page-links" aria-label="Navegación de cuenta">
            <a href="#/">Volver a iniciar sesión</a>
            <a href="#/registro">Crear cuenta</a>
          </nav>
          <nav className="auth-legal-links legal-document-links" aria-label="Documentos legales">
            <a href={authPageRoutes.terms} aria-current={isTerms ? "page" : undefined}>
              Términos y condiciones
            </a>
            <span aria-hidden="true">·</span>
            <a href={authPageRoutes.privacy} aria-current={!isTerms ? "page" : undefined}>
              Política de privacidad
            </a>
          </nav>
        </section>
      </div>
      <p className="login-page-footer">BRASSEROS · HECHO A FUEGO LENTO</p>
    </main>
  );
}

function ExternalCourierDeliveryPage({ token }: { token: string }) {
  const [order, setOrder] = useState<CourierLinkOrder | null>(null);
  const [pin, setPin] = useState("");
  const [submittedPin, setSubmittedPin] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const pinToVerify = submittedPin ?? "";
    if (pinToVerify.length === 0) return;
    let active = true;
    setLoading(true);

    async function loadDelivery() {
      if (!supabase) {
        setError("El servicio de pedidos no está disponible en este momento.");
        setSubmittedPin(null);
        setLoading(false);
        return;
      }

      try {
        const [tokenHash, pinHash] = await Promise.all([
          hashCourierToken(token),
          hashCourierToken(pinToVerify),
        ]);
        const { data, error: requestError } = await supabase.rpc(
          "courier_get_delivery_manifest_by_token",
          { p_token_hash: tokenHash, p_pin_hash: pinHash },
        );
        if (!active) return;
        if (requestError) {
          setError(`No se pudo consultar el pedido: ${requestError.message}`);
          setSubmittedPin(null);
          return;
        }

        const row = Array.isArray(data) ? data[0] : null;
        if (!isCourierLinkOrder(row)) {
          setError(
            "El PIN no es válido, el enlace ya fue cerrado o se bloqueó temporalmente. Si alcanzaste el límite, espera 15 minutos.",
          );
          setSubmittedPin(null);
          return;
        }
        setOrder(row);
      } catch (requestError) {
        const message = requestError instanceof Error ? requestError.message : String(requestError);
        if (active) {
          setError(`No se pudo abrir el pedido: ${message}`);
          setSubmittedPin(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDelivery();
    return () => {
      active = false;
    };
  }, [submittedPin, token]);

  function submitCourierPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const enteredPin = pin.trim();
    if (!/^(?:\d{4}|\d{6})$/.test(enteredPin)) {
      setError("Ingresa el PIN numérico que recibiste.");
      return;
    }
    setError("");
    setSubmittedPin(enteredPin);
  }

  async function updateDeliveryStatus() {
    const pinToVerify = submittedPin;
    if (!supabase || !order || !pinToVerify || updating) return;
    setUpdating(true);
    setError("");

    const nextStatus = order.status === "riderRequested" ? "onTheWay" : "delivered";
    try {
      const [tokenHash, pinHash] = await Promise.all([
        hashCourierToken(token),
        hashCourierToken(pinToVerify),
      ]);
      const { data, error: requestError } = await supabase.rpc("courier_update_delivery_status", {
        p_token_hash: tokenHash,
        p_pin_hash: pinHash,
        p_status: nextStatus,
      });
      if (requestError) {
        setError(`No se pudo actualizar el pedido: ${requestError.message}`);
        return;
      }
      if (data !== nextStatus) {
        setError("El PIN no es válido o el enlace está bloqueado temporalmente.");
        return;
      }

      if (nextStatus === "delivered") {
        setCompleted(true);
      } else {
        setOrder({ ...order, status: nextStatus });
      }
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : String(requestError);
      setError(`No se pudo actualizar el pedido: ${message}`);
    } finally {
      setUpdating(false);
    }
  }

  const paymentLabel =
    order?.payment === "yape"
      ? "Yape"
      : order?.payment === "plin"
        ? "Plin"
        : order?.payment === "visa"
          ? "Visa"
          : order?.payment === "cash"
            ? "Efectivo"
            : "método por confirmar";
  const hasCoordinates =
    order?.delivery_latitude !== null &&
    order?.delivery_latitude !== undefined &&
    order.delivery_longitude !== null &&
    order.delivery_longitude !== undefined;
  const googleMapsUrl = hasCoordinates
    ? `https://www.google.com/maps/dir/?api=1&origin=${restaurantCoordinates.latitude},${restaurantCoordinates.longitude}&destination=${order.delivery_latitude},${order.delivery_longitude}&travelmode=driving`
    : null;

  return (
    <main className="courier-link-page">
      <section className="courier-link-card" aria-labelledby="courier-link-title">
        {loading ? (
          <div className="courier-link-loading" role="status">
            <span className="eyebrow">BRASSEROS · DESPACHO</span>
            <p>Cargando los datos de entrega...</p>
          </div>
        ) : !order && !completed ? (
          <div className="courier-link-pin-gate">
            <span className="courier-link-success-icon">
              <Icon name="pin" size={30} />
            </span>
            <span className="courier-link-success-label">ACCESO AL DESPACHO</span>
            <h1 id="courier-link-title">Ingresa tu PIN</h1>
            <p>Escribe el PIN que recibiste para ver el pedido.</p>
            <form onSubmit={submitCourierPin}>
              <label htmlFor="courier-pin">PIN de motorizado</label>
              <input
                id="courier-pin"
                name="courier-pin"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="([0-9]{4}|[0-9]{6})"
                maxLength={6}
                required
                value={pin}
                onChange={(event) => {
                  setPin(event.currentTarget.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                placeholder="000000"
              />
              {error && (
                <p className="courier-link-expired-message" role="alert">
                  {error}
                </p>
              )}
              <button className="courier-link-home" type="submit">
                VER PEDIDO
              </button>
            </form>
          </div>
        ) : completed ? (
          <div className="courier-link-success" role="status">
            <span className="courier-link-success-icon">
              <Icon name="check" size={34} />
            </span>
            <span className="courier-link-success-label">ENTREGA COMPLETADA</span>
            <h1 id="courier-link-title">Misión cumplida</h1>
            <p>
              El pedido <strong>#{order?.order_code}</strong> ya fue entregado y finalizado.
            </p>
            <div className="courier-link-disabled">
              <Icon name="check" size={17} />
              <div>
                <b>Enlace desactivado</b>
                <small>Este enlace de despacho se cerró para mantener la plataforma segura.</small>
              </div>
            </div>
            <a className="courier-link-home" href="/">
              VOLVER AL INICIO
            </a>
          </div>
        ) : order ? (
          <>
            <header className="courier-link-header">
              <span className="courier-link-brand-icon">
                <Icon name="pin" size={25} />
              </span>
              <span className="eyebrow">PANEL DE DESPACHO MOTORIZADO</span>
              <h1 id="courier-link-title">#{order.order_code}</h1>
            </header>
            <div className="courier-link-content">
              <section className="courier-link-order-info" aria-label="Detalle de entrega">
                <div className="courier-link-destination-heading">
                  <span className="courier-link-destination-icon">
                    <Icon name="pin" size={20} />
                  </span>
                  <div>
                    <span>CLIENTE &amp; DESTINO:</span>
                    <strong>{order.customer_name}</strong>
                  </div>
                </div>
                <p className="courier-link-address-text">{order.delivery_address}</p>
                {order.delivery_reference && (
                  <small className="courier-link-reference">
                    Referencia: {order.delivery_reference}
                  </small>
                )}
                <div className="courier-link-divider" />
                <span className="courier-link-items-label">PLATOS DE LA COMANDA:</span>
                <ul className="courier-link-items">
                  {order.items.map((item, index) => (
                    <li key={`${item.product_name}-${index}`}>
                      <span>{item.product_name}</span>
                      <strong>× {item.quantity}</strong>
                    </li>
                  ))}
                </ul>
                <div className="courier-link-payment">
                  <div>
                    <Icon name="check" size={17} />
                    <strong>MONTO A COBRAR AL ENTREGAR:</strong>
                    <strong>{money(order.total)}</strong>
                  </div>
                  <small>PAGO CONTRA ENTREGA · {paymentLabel.toUpperCase()}</small>
                </div>
              </section>

              <section
                className={`courier-link-status ${order.status === "riderRequested" ? "is-pickup" : "is-delivery"}`}
                role="status"
              >
                <span className="courier-link-status-icon">
                  <Icon name={order.status === "riderRequested" ? "clock" : "bike"} size={18} />
                </span>
                <div>
                  <strong>
                    {order.status === "riderRequested"
                      ? "EN CAMINO A LA COCINA"
                      : "EN CAMINO A DOMICILIO"}
                  </strong>
                  <p>
                    {order.status === "riderRequested"
                      ? "Cuando cocina te entregue el pedido, presiona el botón."
                      : "Dirígete al destino. Al entregar el pedido, confirma abajo."}
                  </p>
                </div>
              </section>

              {order.status === "onTheWay" && googleMapsUrl && (
                <nav className="courier-link-navigation" aria-label="Abrir navegación">
                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                    <Icon name="pin" size={16} />
                    GOOGLE MAPS
                  </a>
                </nav>
              )}

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className={`courier-link-action ${order.status === "riderRequested" ? "is-pickup" : "is-delivered"}`}
                type="button"
                onClick={() => void updateDeliveryStatus()}
                disabled={updating}
              >
                <Icon
                  name={updating ? "clock" : order.status === "riderRequested" ? "bag" : "check"}
                  size={17}
                />
                {updating
                  ? "ACTUALIZANDO..."
                  : order.status === "riderRequested"
                    ? "PEDIDO RECOGIDO (EN CAMINO AL CLIENTE)"
                    : "CONFIRMAR ENTREGA AL CLIENTE"}
              </button>
              <small className="courier-link-private-note">
                Este enlace es privado para este pedido y se desactiva al confirmar la entrega.
              </small>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(isSupabaseConfigured ? [] : initialProducts);
  const [catalogLoading, setCatalogLoading] = useState(isSupabaseConfigured);
  const [catalogError, setCatalogError] = useState("");
  const [category, setCategory] = useState("Todos");
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [modal, setModal] = useState<"cart" | "checkout" | "orders" | "profile" | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [googleLoginLoading, setGoogleLoginLoading] = useState(false);
  const [authPage, setAuthPage] = useState<AuthPage>(() => getAuthPageFromHash());
  const [courierToken, setCourierToken] = useState<string | null>(() => getCourierTokenFromHash());
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [passwordRecoveryActive, setPasswordRecoveryActive] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<StaffAccount["role"]>("cashier");
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffSubmitting, setStaffSubmitting] = useState(false);
  const [staffSuccess, setStaffSuccess] = useState("");
  const [staffError, setStaffError] = useState("");
  const [loadedCashierData] = useState(() =>
    isSupabaseConfigured
      ? { orders: [], closedOrderIds: [], closures: [], error: "" }
      : loadCashierData(),
  );
  const [loadedCustomerProfile] = useState(() =>
    isSupabaseConfigured ? { details: emptyCustomerDetails, error: "" } : loadCustomerProfile(),
  );
  const [cashierOrders, setCashierOrders] = useState(loadedCashierData.orders);
  const [closedOrderIds, setClosedOrderIds] = useState<Set<number>>(
    () => new Set(loadedCashierData.closedOrderIds),
  );
  const [cashClosures, setCashClosures] = useState(loadedCashierData.closures);
  const [cashierStorageError, setCashierStorageError] = useState(loadedCashierData.error);
  const [orderDataLoading, setOrderDataLoading] = useState(false);
  const [orderDataError, setOrderDataError] = useState("");
  const [orderRefreshVersion, setOrderRefreshVersion] = useState(0);
  const [orderSoundEnabled, setOrderSoundEnabled] = useState(false);
  const orderSoundEnabledRef = useRef(false);
  const observedCashierOrdersRef = useRef<{ owner: string; ids: Set<number> } | null>(null);
  const [courierAccounts, setCourierAccounts] = useState<CourierAccount[]>([]);
  const [couriersLoading, setCouriersLoading] = useState(false);
  const [selectedCourierByOrder, setSelectedCourierByOrder] = useState<Record<number, string>>({});
  const [preparedCourierDispatches, setPreparedCourierDispatches] = useState<
    Record<number, PreparedCourierDispatch>
  >({});
  const [dispatchingOrderId, setDispatchingOrderId] = useState<number | null>(null);
  const [dispatchError, setDispatchError] = useState("");
  const [customerCoordinates, setCustomerCoordinates] = useState<Coordinates | null>(null);
  const [customerLocationLoading, setCustomerLocationLoading] = useState(false);
  const [customerLocationError, setCustomerLocationError] = useState("");
  const [deliveryQuote, setDeliveryQuote] = useState<DeliveryQuote | null>(null);
  const [deliveryQuoteLoading, setDeliveryQuoteLoading] = useState(false);
  const [deliveryLocations, setDeliveryLocations] = useState<Record<number, RecordedLocation>>({});
  const [deliveryLocationError, setDeliveryLocationError] = useState("");
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<number | null>(null);
  const [courierCoordinates, setCourierCoordinates] = useState<Coordinates | null>(null);
  const [courierLocationError, setCourierLocationError] = useState("");
  const lastLocationWriteRef = useRef(0);
  const [profileStorageError, setProfileStorageError] = useState(loadedCustomerProfile.error);
  const [cashCloseModalOpen, setCashCloseModalOpen] = useState(false);
  const [adminOrdersOpen, setAdminOrdersOpen] = useState(false);
  const [adminSection, setAdminSection] = useState<AdminSection>("income");
  const [incomeYear, setIncomeYear] = useState(() => peruDateKey(new Date()).slice(0, 4));
  const [incomeStartDate, setIncomeStartDate] = useState(() => {
    const today = peruDateKey(new Date());
    return `${today.slice(0, 7)}-01`;
  });
  const [incomeEndDate, setIncomeEndDate] = useState(() => peruDateKey(new Date()));
  const [loginError, setLoginError] = useState("");
  const [step, setStep] = useState(1);
  const [payment, setPayment] = useState<PaymentMethod>("Yape");
  const [details, setDetails] = useState<CustomerDetails>(loadedCustomerProfile.details);
  const [editing, setEditing] = useState<Product | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const [toast, setToast] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  const [lastOrderTotal, setLastOrderTotal] = useState<number | null>(null);
  const [cashCloseSubmitting, setCashCloseSubmitting] = useState(false);
  const [delivery, setDelivery] = useState(true);
  const items = products.filter((p) => cart[p.id] > 0);
  const quantity = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = items.reduce((s, p) => s + p.price * cart[p.id], 0);
  const shipping = delivery && quantity ? (supabase ? (deliveryQuote?.fee ?? 0) : 5) : 0;
  const deliveryQuotePending = Boolean(supabase && delivery && quantity && !deliveryQuote);
  const customerPhone = normalizePhone(details.phone);
  const customerOrders = user?.authUserId
    ? cashierOrders.filter((order) => order.customerId === user.authUserId)
    : customerPhone
      ? cashierOrders.filter((order) => order.phone.replace(/\D/g, "") === customerPhone)
      : [];
  const trackedOrderIds =
    user?.role === "usuario"
      ? cashierOrders
          .filter((order) => order.fulfillment === "delivery" && order.courierId)
          .map((order) => order.id)
          .join(",")
      : "";
  const deliveryOrders =
    user?.role === "delivery"
      ? cashierOrders.filter(
          (order) =>
            order.fulfillment === "delivery" &&
            order.courierId === user.authUserId &&
            (order.status === "riderRequested" || order.status === "onTheWay"),
        )
      : [];
  const deliveredOrders = cashierOrders.filter(
    (order) => order.status === "delivered" && !closedOrderIds.has(order.id),
  );
  const cashCloseTotal = deliveredOrders.reduce((total, order) => total + order.total, 0);
  const currentPeruDate = peruDateKey(new Date());
  const datedCashClosures = cashClosures.flatMap((closure) => {
    const dateKey = cashCloseDateKey(closure);
    return dateKey ? [{ closure, dateKey }] : [];
  });
  const monthlyIncome = datedCashClosures
    .filter(({ dateKey }) => dateKey.startsWith(currentPeruDate.slice(0, 7)))
    .reduce((total, { closure }) => total + closure.total, 0);
  const annualIncome = datedCashClosures
    .filter(({ dateKey }) => dateKey.startsWith(`${incomeYear}-`))
    .reduce((total, { closure }) => total + closure.total, 0);
  const isIncomeRangeValid =
    Boolean(incomeStartDate && incomeEndDate) && incomeStartDate <= incomeEndDate;
  const incomeRangeTotal = isIncomeRangeValid
    ? datedCashClosures
        .filter(
          ({ dateKey }) => dateKey >= incomeStartDate && dateKey <= incomeEndDate,
        )
        .reduce((total, { closure }) => total + closure.total, 0)
    : null;
  const incomeYearOptions = Array.from(
    new Set([
      ...datedCashClosures.map(({ dateKey }) => dateKey.slice(0, 4)),
      ...Array.from({ length: 6 }, (_, index) =>
        String(Number(currentPeruDate.slice(0, 4)) - index),
      ),
    ]),
  ).sort((left, right) => Number(right) - Number(left));
  const filtered = products.filter(
    (p) =>
      (category === "Todos" || p.category === category) &&
      `${p.name} ${p.description}`.toLowerCase().includes(search.toLowerCase()),
  );
  useEffect(() => {
    function syncAuthPage() {
      setAuthPage(getAuthPageFromHash());
      setCourierToken(getCourierTokenFromHash());
      setLoginError("");
    }

    window.addEventListener("hashchange", syncAuthPage);
    return () => window.removeEventListener("hashchange", syncAuthPage);
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client || !Capacitor.isNativePlatform()) return;
    const authClient = client;

    let active = true;
    let removeAppUrlListener: (() => void) | null = null;
    const processedUrls = new Set<string>();

    async function handleAuthRedirect(rawUrl: string) {
      if (processedUrls.has(rawUrl)) return;
      let callbackUrl: URL;
      try {
        callbackUrl = new URL(rawUrl);
      } catch {
        return;
      }
      if (
        callbackUrl.protocol !== "com.brasseros.app:" ||
        callbackUrl.hostname !== "auth" ||
        callbackUrl.pathname !== "/callback"
      ) {
        return;
      }
      processedUrls.add(rawUrl);

      try {
        const fragment = new URLSearchParams(callbackUrl.hash.replace(/^#/, ""));
        const authorizationCode = callbackUrl.searchParams.get("code");
        const providerError =
          callbackUrl.searchParams.get("error_description") ??
          fragment.get("error_description");

        if (providerError) {
          throw new Error(providerError);
        }

        if (!authorizationCode) {
          throw new Error("El enlace de autenticación no contiene un código PKCE válido.");
        }

        const { error } = await authClient.auth.exchangeCodeForSession(authorizationCode);
        if (error) throw error;
        if (active) setLoginError("");
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : String(error);
          setLoginError(`No se pudo completar el inicio de sesión: ${message}`);
        }
      } finally {
        if (active) setGoogleLoginLoading(false);
        await Browser.close().catch((error: unknown) => {
          console.error("No se pudo cerrar el navegador de autenticación:", error);
        });
      }
    }

    async function registerDeepLinkListener() {
      const listener = await CapacitorApp.addListener("appUrlOpen", ({ url }) => {
        void handleAuthRedirect(url);
      });
      removeAppUrlListener = () => {
        void listener.remove().catch((error: unknown) => {
          console.error("No se pudo quitar el listener de autenticación:", error);
        });
      };
      const launch = await CapacitorApp.getLaunchUrl();
      if (launch?.url) await handleAuthRedirect(launch.url);
    }

    void registerDeepLinkListener().catch((error: unknown) => {
      if (active) {
        const message = error instanceof Error ? error.message : String(error);
        setLoginError(`No se pudo preparar el inicio de sesión nativo: ${message}`);
      }
    });

    return () => {
      active = false;
      removeAppUrlListener?.();
    };
  }, []);

  function navigateAuthPage(page: AuthPage, preserveMessage = false) {
    if (!preserveMessage) setAuthMessage("");
    setLoginError("");
    setAuthPage(page);
    if (window.location.hash !== authPageRoutes[page]) {
      window.location.hash = authPageRoutes[page];
    }
  }

  async function refreshManagerAccounts(isActive: () => boolean = () => true) {
    if (!supabase) return;
    setStaffLoading(true);
    setStaffError("");
    try {
      const { data, error } = await supabase.rpc("manager_list_accounts");
      if (!isActive()) return;
      if (error) {
        setStaffError(`No se pudieron cargar las cuentas: ${error.message}`);
      } else if (!Array.isArray(data) || !data.every(isStaffAccount)) {
        setStaffError("Supabase devolvió una lista de cuentas con un formato no válido.");
      } else {
        setStaffAccounts(data);
      }
    } catch (error) {
      if (isActive()) {
        const message = error instanceof Error ? error.message : String(error);
        setStaffError(`No se pudieron cargar las cuentas: ${message}`);
      }
    } finally {
      if (isActive()) setStaffLoading(false);
    }
  }

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    const client = supabase;

    let active = true;
    let requestedUserId: string | null = null;

    async function syncProfile(authUser: SupabaseAuthUser, expectedUserId: string) {
      const profileClient = supabase;
      if (!profileClient) return;
      const { data: profile, error } = await profileClient
        .from("profiles")
        .select("role, first_name, last_name, phone, address, reference")
        .eq("id", authUser.id)
        .maybeSingle();

      if (!active || requestedUserId !== expectedUserId) return;
      if (error) {
        setLoginError(`No se pudo cargar tu perfil de Supabase: ${error.message}`);
        setAuthLoading(false);
        return;
      }
      if (!profile) {
        setLoginError("No se encontró tu perfil. Verifica que ejecutaste el esquema de Supabase.");
        setAuthLoading(false);
        return;
      }

      const role =
        profile.role === "admin"
          ? "admin"
          : profile.role === "cashier"
            ? "caja"
            : profile.role === "manager"
              ? "gerente"
              : profile.role === "delivery"
                ? "delivery"
                : profile.role === "customer"
                  ? "usuario"
                  : null;
      if (!role) {
        setLoginError("Tu cuenta no tiene un rol habilitado en esta aplicación.");
        setAuthLoading(false);
        return;
      }

      const profileName = [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim();
      setDetails({
        name: profile.first_name || "",
        surname: profile.last_name || "",
        phone: profile.phone || "",
        address: profile.address || "",
        reference: profile.reference || "",
      });
      const metadataName =
        authUser.user_metadata.full_name || authUser.user_metadata.name || authUser.email;
      setUser({
        role,
        name: profileName || metadataName || "Cliente",
        authUserId: authUser.id,
      });
      if (!getCourierTokenFromHash()) navigateAuthPage("login");
      setLoginError("");
      setAuthLoading(false);
    }

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecoveryActive(true);
        setLoginError("");
      }

      if (!session) {
        requestedUserId = null;
        setUser(null);
        setAdminOrdersOpen(false);
        setAdminSection("income");
        setCustomerCoordinates(null);
        setDeliveryQuote(null);
        setActiveTrackingOrderId(null);
        setCourierCoordinates(null);
        setAuthLoading(false);
        return;
      }

      requestedUserId = session.user.id;
      setAuthLoading(true);
      window.setTimeout(() => {
        void syncProfile(session.user, session.user.id);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase) {
      setCatalogLoading(false);
      return;
    }

    const client = supabase;
    let active = true;
    async function loadProducts() {
      setCatalogLoading(true);
      setCatalogError("");
      try {
        const { data, error } = await client
          .from("products")
          .select(
            "id, name, description, price, old_price, category, image_url, tag, stock_quantity, is_active, sort_order",
          )
          .order("sort_order", { ascending: true })
          .order("id", { ascending: true });
        if (!active) return;
        if (error) {
          setCatalogError(`No se pudo cargar la carta: ${error.message}`);
        } else if (!Array.isArray(data) || !data.every(isDatabaseProduct)) {
          setCatalogError("Supabase devolvió productos con un formato no válido.");
        } else {
          setProducts(data.map(mapDatabaseProduct));
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : String(error);
          setCatalogError(`No se pudo cargar la carta: ${message}`);
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    }

    void loadProducts();
    const channel = client
      .channel("catalog-products")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => void loadProducts(),
      )
      .subscribe();
    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [user?.role]);

  useEffect(() => {
    if (!supabase || !user?.authUserId) {
      if (supabase) {
        setCashierOrders([]);
        setClosedOrderIds(new Set());
        setCashClosures([]);
        setOrderDataError("");
      }
      setOrderDataLoading(false);
      return;
    }
    if (
      user.role !== "usuario" &&
      user.role !== "caja" &&
      user.role !== "admin" &&
      user.role !== "delivery"
    ) {
      setCashierOrders([]);
      setClosedOrderIds(new Set());
      setCashClosures([]);
      setOrderDataLoading(false);
      setOrderDataError("");
      return;
    }

    const client = supabase;
    const activeUser = user;
    let active = true;
    async function loadOrders() {
      setOrderDataLoading(true);
      setOrderDataError("");
      try {
        const ordersQuery = client
          .from("orders")
          .select(
            "id, customer_id, assigned_courier_id, customer_name, customer_phone, fulfillment, notes, payment, status, total, cash_closure_id, created_at, order_items(product_name, quantity, unit_price)",
          )
          .order("created_at", { ascending: false });
        const { data, error } =
          activeUser.role === "usuario"
            ? await ordersQuery.eq("customer_id", activeUser.authUserId)
            : activeUser.role === "delivery"
              ? await ordersQuery.eq("assigned_courier_id", activeUser.authUserId)
              : await ordersQuery;
        if (!active) return;
        if (error) {
          setOrderDataError(`No se pudieron cargar los pedidos: ${error.message}`);
          return;
        }
        if (!Array.isArray(data) || !data.every(isDatabaseOrder)) {
          setOrderDataError("Supabase devolvió pedidos con un formato no válido.");
          return;
        }

        let orders = data.map(mapDatabaseOrder);
        if (activeUser.role === "caja" || activeUser.role === "admin") {
          observeCashierOrders(orders, `${activeUser.authUserId}:${activeUser.role}`);
        }
        const deliveryOrderIds = orders
          .filter((order) => order.fulfillment === "delivery")
          .map((order) => order.id);
        if (
          deliveryOrderIds.length &&
          (activeUser.role === "usuario" || activeUser.role === "delivery")
        ) {
          const { data: privateDetails, error: detailsError } = await client
            .from("order_delivery_details")
            .select(
              "order_id, delivery_address, delivery_reference, delivery_latitude, delivery_longitude",
            )
            .in("order_id", deliveryOrderIds);
          if (!active) return;
          if (detailsError) {
            setOrderDataError(
              `No se pudieron cargar los datos privados de entrega: ${detailsError.message}`,
            );
            return;
          }
          if (
            !Array.isArray(privateDetails) ||
            !privateDetails.every(isDatabaseOrderDeliveryDetails)
          ) {
            setOrderDataError("Supabase devolvió direcciones de entrega con un formato no válido.");
            return;
          }

          const detailsByOrderId = new Map(
            privateDetails.map((details) => [details.order_id, details]),
          );
          if (deliveryOrderIds.some((orderId) => !detailsByOrderId.has(orderId))) {
            setOrderDataError("Faltan datos privados para uno de tus pedidos de delivery.");
            return;
          }
          orders = orders.map((order) => {
            const privateDelivery = detailsByOrderId.get(order.id);
            if (!privateDelivery) return order;
            return {
              ...order,
              address: [privateDelivery.delivery_address, privateDelivery.delivery_reference]
                .filter(Boolean)
                .join(" · "),
              deliveryLocation:
                privateDelivery.delivery_latitude !== null &&
                privateDelivery.delivery_longitude !== null
                  ? {
                      latitude: privateDelivery.delivery_latitude,
                      longitude: privateDelivery.delivery_longitude,
                    }
                  : null,
            };
          });
        }
        setCashierOrders(orders);
        setClosedOrderIds(
          new Set(
            orders
              .filter((order) => order.cashClosureId !== null && order.cashClosureId !== undefined)
              .map((order) => order.id),
          ),
        );

        if (activeUser.role === "caja" || activeUser.role === "admin") {
          const { data: closureData, error: closureError } = await client
            .from("cash_closures")
            .select("id, total, order_count, closed_at")
            .order("closed_at", { ascending: false });
          if (!active) return;
          if (closureError) {
            setOrderDataError(`No se pudieron cargar los cierres de caja: ${closureError.message}`);
          } else if (!Array.isArray(closureData) || !closureData.every(isDatabaseCashClose)) {
            setOrderDataError("Supabase devolvió cierres de caja con un formato no válido.");
          } else {
            setCashClosures(
              closureData.map((closure) => ({
                id: Number(closure.id),
                total: Number(closure.total),
                orderCount: Number(closure.order_count),
                closedAt: new Date(String(closure.closed_at)).toLocaleString("es-PE"),
                closedAtIso: String(closure.closed_at),
              })),
            );
          }
        } else {
          setCashClosures([]);
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : String(error);
          setOrderDataError(`No se pudieron cargar los pedidos: ${message}`);
        }
      } finally {
        if (active) setOrderDataLoading(false);
      }
    }

    void loadOrders();
    const channel = client
      .channel(`orders:${activeUser.authUserId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => void loadOrders(),
      )
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [user?.authUserId, user?.role, orderRefreshVersion]);

  useEffect(() => {
    if (!supabase || (user?.role !== "caja" && user?.role !== "admin")) {
      setCourierAccounts([]);
      setCouriersLoading(false);
      return;
    }

    const client = supabase;
    let active = true;
    async function loadCouriers() {
      setCouriersLoading(true);
      try {
        const { data, error } = await client.rpc("staff_list_delivery_couriers");
        if (!active) return;
        if (error) {
          setOrderDataError(`No se pudieron cargar los repartidores: ${error.message}`);
        } else if (!Array.isArray(data) || !data.every(isCourierAccount)) {
          setOrderDataError("Supabase devolvió repartidores con un formato no válido.");
        } else {
          setCourierAccounts(data);
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : String(error);
          setOrderDataError(`No se pudieron cargar los repartidores: ${message}`);
        }
      } finally {
        if (active) setCouriersLoading(false);
      }
    }

    void loadCouriers();
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    if (!supabase || user?.role !== "usuario" || !trackedOrderIds) {
      setDeliveryLocations({});
      setDeliveryLocationError("");
      return;
    }

    const client = supabase;
    const orderIds = trackedOrderIds.split(",").map(Number);
    let active = true;
    async function loadDeliveryLocations() {
      try {
        const { data, error } = await client
          .from("delivery_locations")
          .select("order_id, latitude, longitude, recorded_at")
          .in("order_id", orderIds)
          .order("recorded_at", { ascending: false });
        if (!active) return;
        if (error) {
          setDeliveryLocationError(
            `No se pudo cargar la ubicación del repartidor: ${error.message}`,
          );
        } else if (!Array.isArray(data) || !data.every(isDatabaseDeliveryLocation)) {
          setDeliveryLocationError("Supabase devolvió ubicaciones con un formato no válido.");
        } else {
          const latestLocations: Record<number, RecordedLocation> = {};
          for (const location of data) {
            if (latestLocations[location.order_id]) continue;
            latestLocations[location.order_id] = {
              latitude: location.latitude,
              longitude: location.longitude,
              recordedAt: location.recorded_at,
            };
          }
          setDeliveryLocations(latestLocations);
          setDeliveryLocationError("");
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : String(error);
          setDeliveryLocationError(`No se pudo cargar la ubicación del repartidor: ${message}`);
        }
      }
    }

    void loadDeliveryLocations();
    const channel = client
      .channel(`delivery-locations:${user.authUserId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "delivery_locations" },
        () => void loadDeliveryLocations(),
      )
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [trackedOrderIds, user?.authUserId, user?.role]);

  useEffect(() => {
    if (
      !supabase ||
      user?.role !== "delivery" ||
      !user.authUserId ||
      activeTrackingOrderId === null
    ) {
      return;
    }
    const trackingOrder = cashierOrders.find((order) => order.id === activeTrackingOrderId);
    if (
      !trackingOrder ||
      trackingOrder.status === "delivered" ||
      trackingOrder.status === "readyForPickup"
    ) {
      setActiveTrackingOrderId(null);
      return;
    }
    const isNative = Capacitor.isNativePlatform();
    if (!isNative && !navigator.geolocation) {
      setCourierLocationError("Este navegador no permite compartir la ubicación GPS.");
      return;
    }

    const client = supabase;
    let active = true;
    let nativeWatchId: string | null = null;
    let browserWatchId: number | null = null;
    setCourierLocationError("");

    const recordPosition = (coordinates: Coordinates) => {
      if (!active) return;
      setCourierCoordinates(coordinates);

      const now = Date.now();
      if (now - lastLocationWriteRef.current < 10000) return;
      lastLocationWriteRef.current = now;
      void client
        .rpc("courier_record_delivery_location", {
          p_order_id: activeTrackingOrderId,
          p_latitude: coordinates.latitude,
          p_longitude: coordinates.longitude,
        })
        .then(
          ({ error }) => {
            if (active && error) {
              setCourierLocationError(`No se pudo compartir tu ubicación: ${error.message}`);
            }
          },
          (error: unknown) => {
            if (active) {
              const message = error instanceof Error ? error.message : String(error);
              setCourierLocationError(`No se pudo compartir tu ubicación: ${message}`);
            }
          },
        );
    };

    const reportLocationError = (message: string) => {
      if (active) setCourierLocationError(message);
    };

    if (isNative) {
      void Geolocation.watchPosition(
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000, interval: 5000 },
        (position, error) => {
          if (error) {
            reportLocationError("Permite el acceso a la ubicación para compartir tu recorrido.");
            return;
          }
          if (!position) return;
          recordPosition({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
      ).then(
        (watchId) => {
          if (!active) {
            void Geolocation.clearWatch({ id: watchId }).catch((error: unknown) => {
              console.error("No se pudo detener el GPS nativo:", error);
            });
            return;
          }
          nativeWatchId = watchId;
        },
        (error: unknown) => {
          const message = error instanceof Error ? error.message : String(error);
          reportLocationError(`No se pudo iniciar el GPS: ${message}`);
        },
      );
    } else {
      browserWatchId = navigator.geolocation.watchPosition(
        (position) =>
          recordPosition({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }),
        (error) => {
          reportLocationError(
            error.code === error.PERMISSION_DENIED
              ? "Permite el acceso a la ubicación para compartir tu recorrido."
              : "No se pudo obtener el GPS. Verifica la señal y vuelve a intentar.",
          );
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
      );
    }

    return () => {
      active = false;
      if (nativeWatchId) {
        void Geolocation.clearWatch({ id: nativeWatchId }).catch((error: unknown) => {
          console.error("No se pudo detener el GPS nativo:", error);
        });
      }
      if (browserWatchId !== null) navigator.geolocation.clearWatch(browserWatchId);
    };
  }, [activeTrackingOrderId, cashierOrders, user?.authUserId, user?.role]);

  useEffect(() => {
    if (user?.role !== "gerente" || !supabase) {
      setStaffAccounts([]);
      setStaffError("");
      setStaffLoading(false);
      return;
    }

    let active = true;
    void refreshManagerAccounts(() => active);

    return () => {
      active = false;
    };
  }, [user?.role]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }

  function speakOrderNotice(message: string) {
    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "es-PE";
    speech.onerror = (event) => {
      if (event.error === "canceled" || event.error === "interrupted") return;
      orderSoundEnabledRef.current = false;
      setOrderSoundEnabled(false);
      notify("No se pudo reproducir el aviso de voz. Actívalo nuevamente.");
    };
    window.speechSynthesis.speak(speech);
  }

  function observeCashierOrders(orders: CashierOrder[], owner: string) {
    const observed = observedCashierOrdersRef.current;
    if (!observed || observed.owner !== owner) {
      observedCashierOrdersRef.current = {
        owner,
        ids: new Set(orders.map((order) => order.id)),
      };
      return;
    }

    for (const order of orders) {
      if (observed.ids.has(order.id)) continue;
      observed.ids.add(order.id);
      if (orderSoundEnabledRef.current) {
        speakOrderNotice("Tienes un pedido, BRASSEROS.");
      }
    }
  }

  function toggleOrderSound() {
    if (!window.speechSynthesis) {
      notify("Este navegador no permite avisos de voz para pedidos.");
      return;
    }

    const enabled = !orderSoundEnabledRef.current;
    orderSoundEnabledRef.current = enabled;
    setOrderSoundEnabled(enabled);
    window.speechSynthesis.cancel();
    if (enabled) speakOrderNotice("Avisos de pedidos activados.");
  }

  useEffect(() => {
    if (supabase || (user?.role !== "caja" && user?.role !== "admin")) return;
    observeCashierOrders(
      cashierOrders,
      `${user.authUserId ?? "local"}:${user.role}`,
    );
  }, [user?.authUserId, user?.role, cashierOrders]);

  useEffect(() => {
    if (supabase) return;
    if (
      cashierStorageError &&
      !cashierOrders.length &&
      !closedOrderIds.size &&
      !cashClosures.length
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        cashierDataStorageKey,
        JSON.stringify({
          orders: cashierOrders,
          closedOrderIds: [...closedOrderIds],
          closures: cashClosures,
        }),
      );
      if (cashierStorageError) setCashierStorageError("");
    } catch {
      setCashierStorageError("No se pudieron guardar los pedidos en este navegador.");
    }
  }, [cashierOrders, closedOrderIds, cashClosures, cashierStorageError]);
  useEffect(() => {
    if (supabase) return;
    function syncCashierData(event: StorageEvent) {
      if (event.key !== cashierDataStorageKey && event.key !== null) return;
      const data = loadCashierData();
      setCashierOrders(data.orders);
      setClosedOrderIds(new Set(data.closedOrderIds));
      setCashClosures(data.closures);
      setCashierStorageError(data.error);
    }
    window.addEventListener("storage", syncCashierData);
    return () => window.removeEventListener("storage", syncCashierData);
  }, []);
  function changeQty(id: number, delta: number) {
    const product = products.find((item) => item.id === id);
    if (!product) return;
    setCart((current) => {
      const nextQuantity = Math.max(0, (current[id] || 0) + delta);
      const boundedQuantity =
        product.stockQuantity === null || product.stockQuantity === undefined
          ? nextQuantity
          : Math.min(nextQuantity, product.stockQuantity);
      return { ...current, [id]: boundedQuantity };
    });
  }
  async function captureCustomerLocation() {
    setCustomerLocationError("");
    setDeliveryQuote(null);
    setCustomerLocationLoading(true);
    try {
      const coordinates = await getCurrentCoordinates();
      setCustomerCoordinates(coordinates);
      if (supabase) {
        setDeliveryQuoteLoading(true);
        const { data, error } = await supabase.functions.invoke("customer-orders", {
          body: {
            action: "quote",
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
          },
        });
        if (error) throw new Error(await supabaseFunctionErrorMessage(error));
        if (!isDeliveryQuote(data)) {
          throw new Error("Supabase devolvió una cotización de envío no válida.");
        }
        setDeliveryQuote(data);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setCustomerLocationError(message);
    } finally {
      setCustomerLocationLoading(false);
      setDeliveryQuoteLoading(false);
    }
  }
  function goHome() {
    setModal(null);
    document.getElementById("inicio")?.scrollIntoView({ behavior: "smooth" });
  }
  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const profile = {
      ...details,
      name: details.name.trim(),
      surname: details.surname.trim(),
      phone: normalizePhone(details.phone),
      address: details.address.trim(),
      reference: details.reference.trim(),
    };
    if (profile.phone.length !== 9) {
      setProfileStorageError("El número de celular debe tener exactamente 9 dígitos.");
      return;
    }

    if (supabase && user?.authUserId) {
      try {
        const { error } = await supabase
          .from("profiles")
          .update({
            first_name: profile.name,
            last_name: profile.surname,
            phone: profile.phone,
            address: profile.address,
            reference: profile.reference,
          })
          .eq("id", user.authUserId);
        if (error) {
          setProfileStorageError(`No se pudo guardar tu perfil: ${error.message}`);
          return;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setProfileStorageError(`No se pudo guardar tu perfil: ${message}`);
        return;
      }
      setDetails(profile);
      setProfileStorageError("");
      setModal(null);
      notify("Perfil guardado en tu cuenta.");
      return;
    }
    try {
      window.localStorage.setItem(customerProfileStorageKey, JSON.stringify(profile));
      setDetails(profile);
      setProfileStorageError("");
      setModal(null);
      notify("Perfil guardado en este navegador.");
    } catch {
      setProfileStorageError("No se pudieron guardar los datos del perfil en este navegador.");
    }
  }
  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckoutError("");
    if (step < 3) {
      if (step === 2 && delivery) {
        if (!details.address.trim()) {
          setCheckoutError("Ingresa la dirección completa de entrega.");
          return;
        }
        if (!details.reference.trim()) {
          setCheckoutError("Ingresa una referencia para encontrar la dirección.");
          return;
        }
        if (supabase && !customerCoordinates) {
          setCheckoutError("Comparte tu ubicación GPS para calcular el costo del delivery.");
          return;
        }
        if (supabase && !deliveryQuote) {
          setCheckoutError("Calcula el costo del delivery antes de continuar.");
          return;
        }
      }
      setStep(step + 1);
      return;
    }

    const phone = normalizePhone(details.phone);
    if (!items.length) {
      setCheckoutError("Agrega al menos un producto antes de finalizar el pedido.");
      return;
    }
    if (phone.length !== 9) {
      setCheckoutError("El número de celular debe tener exactamente 9 dígitos.");
      return;
    }
    if (delivery && !details.address.trim()) {
      setCheckoutError("Ingresa la dirección completa de entrega.");
      return;
    }
    if (delivery && !details.reference.trim()) {
      setCheckoutError("Ingresa una referencia para encontrar la dirección.");
      return;
    }
    if (supabase && delivery && !customerCoordinates) {
      setCheckoutError("Comparte tu ubicación GPS para calcular el costo del delivery.");
      return;
    }
    if (supabase && delivery && !deliveryQuote) {
      setCheckoutError("Calcula el costo del delivery antes de finalizar el pedido.");
      return;
    }
    if (checkoutSubmitting) return;

    setCheckoutSubmitting(true);
    try {
      if (supabase) {
        if (!user?.authUserId) {
          setCheckoutError("Inicia sesión con una cuenta de cliente para realizar el pedido.");
          return;
        }
        const { data, error } = await supabase.functions.invoke("customer-orders", {
          body: {
            action: "submit",
            firstName: details.name.trim(),
            lastName: details.surname.trim(),
            phone,
            fulfillment: delivery ? "delivery" : "pickup",
            address: delivery ? details.address.trim() : "",
            reference: delivery ? details.reference.trim() : "",
            latitude: delivery ? customerCoordinates?.latitude : null,
            longitude: delivery ? customerCoordinates?.longitude : null,
            notes: orderNote.trim(),
            payment:
              payment === "Yape"
                ? "yape"
                : payment === "Plin"
                  ? "plin"
                  : payment === "Visa"
                    ? "visa"
                    : "cash",
            items: items.map((product) => ({
              productId: product.id,
              quantity: cart[product.id],
            })),
          },
        });
        if (error) {
          setCheckoutError(
            `No se pudo registrar el pedido: ${await supabaseFunctionErrorMessage(error)}`,
          );
          return;
        }
        const orderResult: unknown = data;
        const orderId =
          typeof orderResult === "object" &&
          orderResult !== null &&
          "orderId" in orderResult
            ? finiteNumber(orderResult.orderId)
            : null;
        if (orderId === null) {
          setCheckoutError("Supabase no devolvió un identificador de pedido válido.");
          return;
        }
        setLastOrderId(orderId);
        try {
          const totalResult = await supabase
            .from("orders")
            .select("total")
            .eq("id", orderId)
            .single();
          const totalRow: unknown = totalResult.data;
          if (totalResult.error) {
            setCheckoutError(
              `El pedido se registró, pero no se pudo consultar su total: ${totalResult.error.message}`,
            );
          } else if (
            typeof totalRow !== "object" ||
            totalRow === null ||
            !("total" in totalRow) ||
            finiteNumber(totalRow.total) === null
          ) {
            setCheckoutError("El pedido se registró, pero Supabase devolvió un total no válido.");
          } else {
            setLastOrderTotal(Number(totalRow.total));
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          setCheckoutError(`El pedido se registró, pero no se pudo consultar su total: ${message}`);
        }
        setDetails({
          ...details,
          name: details.name.trim(),
          surname: details.surname.trim(),
          phone,
          address: details.address.trim(),
          reference: details.reference.trim(),
        });
        setOrderRefreshVersion((version) => version + 1);
      } else {
        const orderedItems = items
          .map((product) => `${cart[product.id]} x ${product.name}`)
          .join(", ");
        addCashierOrder({
          customer: `${details.name} ${details.surname}`.trim(),
          phone,
          address: delivery
            ? [details.address, details.reference].filter(Boolean).join(" · ")
            : "Recojo en el local",
          summary: orderNote.trim() ? `${orderedItems} · Nota: ${orderNote.trim()}` : orderedItems,
          total: subtotal + shipping,
          payment,
          fulfillment: delivery ? "delivery" : "pickup",
          deliveryLocation: delivery ? customerCoordinates : null,
        });
      }

      setStep(4);
      notify(supabase ? "Pedido registrado correctamente." : "Pedido enviado al panel de Caja.");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setCheckoutError(`No se pudo registrar el pedido: ${message}`);
    } finally {
      setCheckoutSubmitting(false);
    }
  }
  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const account = String(data.get("account")).trim().toLowerCase();
    if (
      (account === "admin" && data.get("password") === "admin123") ||
      (account === "caja" && data.get("password") === "caja123") ||
      (account === "usuario" && data.get("password") === "usuario123")
    ) {
      setUser({
        role: account as User["role"],
        name: account === "admin" ? "Administrador" : account === "caja" ? "Caja" : "Cliente",
      });
      setModal(null);
      setLoginError("");
      notify("¡Bienvenido a Brasseros!");
    } else setLoginError("Revisa el usuario y la contraseña de demostración.");
  }
  async function submitSupabaseAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setLoginError("Configura Supabase para crear una cuenta o iniciar sesión.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email")).trim();
    const password = String(formData.get("password"));
    if (authPage !== "login" && !meetsPasswordPolicy(password)) {
      setLoginError("Usa al menos 12 caracteres, con letras y números.");
      return;
    }
    setLoginError("");
    setAuthMessage("");
    setAuthSubmitting(true);

    try {
      if (authPage === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setLoginError(`No se pudo iniciar sesión: ${error.message}`);
        return;
      }

      const firstName = String(formData.get("first_name")).trim();
      const lastName = String(formData.get("last_name")).trim();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { first_name: firstName, last_name: lastName },
          emailRedirectTo: getAuthRedirectUrl(),
        },
      });
      if (error) {
        setLoginError(`No se pudo crear la cuenta: ${error.message}`);
        return;
      }
      if (!data.session) {
        setAuthMessage(
          "Cuenta creada. Revisa tu correo y confirma la dirección antes de iniciar sesión.",
        );
        navigateAuthPage("login", true);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLoginError(`No se pudo completar la solicitud: ${message}`);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function sendPasswordRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setLoginError("Configura Supabase para recuperar tu cuenta.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    setLoginError("");
    setAuthMessage("");
    setAuthSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: getAuthRedirectUrl(),
      });
      if (error) {
        setLoginError(`No se pudo enviar el correo de recuperación: ${error.message}`);
      } else {
        setAuthMessage(
          "Si el correo está registrado, recibirás un enlace para recuperar tu cuenta.",
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLoginError(`No se pudo enviar el correo de recuperación: ${message}`);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function submitPasswordRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setLoginError("Supabase no está configurado.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password"));
    const passwordConfirmation = String(formData.get("password_confirmation"));
    if (!meetsPasswordPolicy(password)) {
      setLoginError("Usa al menos 12 caracteres, con letras y números.");
      return;
    }
    if (password !== passwordConfirmation) {
      setLoginError("Las contraseñas no coinciden.");
      return;
    }

    setLoginError("");
    setAuthSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setLoginError(`No se pudo actualizar la contraseña: ${error.message}`);
      } else {
        setPasswordRecoveryActive(false);
        notify("Tu contraseña se actualizó correctamente.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLoginError(`No se pudo actualizar la contraseña: ${message}`);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function returnToLogin() {
    if (!supabase) {
      setPasswordRecoveryActive(false);
      navigateAuthPage("login");
      return;
    }

    setLoginError("");
    setAuthSubmitting(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setLoginError(`No se pudo volver al inicio de sesión: ${error.message}`);
        return;
      }

      setPasswordRecoveryActive(false);
      setUser(null);
      navigateAuthPage("login");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLoginError(`No se pudo volver al inicio de sesión: ${message}`);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function loginWithGoogle() {
    const client = supabase;
    if (!client) {
      setLoginError("Configura la URL y la clave pública de Supabase en .env.");
      return;
    }

    setLoginError("");
    const platform = Capacitor.getPlatform();
    const isNative = Capacitor.isNativePlatform();
    const isAndroidNative = platform === "android";
    if (/Android/i.test(navigator.userAgent) && !isAndroidNative) {
      setLoginError(
        "Para iniciar sesión con Google en Android, abre la aplicación Brasseros instalada.",
      );
      return;
    }

    setGoogleLoginLoading(true);
    try {
      if (isAndroidNative) {
        const clientId = import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID?.trim();
        if (!clientId) {
          throw new Error(
            "Falta VITE_GOOGLE_WEB_CLIENT_ID. Configura el ID de cliente web de Google y recompila la app.",
          );
        }

        await initializeNativeGoogleSignIn(clientId);
        const nonce = createGoogleNonce();
        const hashedNonce = await hashGoogleNonce(nonce);
        const result = await GoogleSignIn.signIn({ nonce: hashedNonce });
        const { error } = await client.auth.signInWithIdToken({
          provider: "google",
          token: result.idToken,
          nonce,
        });
        if (error) throw error;
        return;
      }

      const { data, error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: getAuthRedirectUrl(),
          queryParams: { prompt: "select_account" },
          ...(isNative ? { skipBrowserRedirect: true } : {}),
        },
      });
      if (error) throw error;
      if (isNative) {
        if (!data.url) {
          throw new Error("Supabase no devolvió la URL para iniciar sesión.");
        }
        await Browser.open({ url: data.url });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLoginError(`No se pudo iniciar sesión con Google: ${message}`);
    } finally {
      setGoogleLoginLoading(false);
    }
  }
  async function logout() {
    setModal(null);
    setAdminOrdersOpen(false);
    setAdminSection("income");
    setCustomerCoordinates(null);
    setDeliveryQuote(null);
    setActiveTrackingOrderId(null);
    setCourierCoordinates(null);
    if (user?.authUserId && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        notify(`No se pudo cerrar la sesión: ${error.message}`);
        return;
      }
    }
    setUser(null);
    navigateAuthPage("login");
  }
  async function inviteOrAssignStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setStaffError("Supabase no está configurado.");
      return;
    }

    const email = staffEmail.trim().toLowerCase();
    if (!email) {
      setStaffError("Ingresa el correo electrónico de la cuenta.");
      return;
    }

    setStaffSubmitting(true);
    setStaffError("");
    setStaffSuccess("");
    try {
      const { data, error } = await supabase.functions.invoke("manage-staff", {
        body: { email, role: staffRole },
      });
      if (error) {
        let message = error.message;
        if ("context" in error && error.context instanceof Response) {
          try {
            const body: unknown = await error.context.clone().json();
            if (
              typeof body === "object" &&
              body !== null &&
              "error" in body &&
              typeof body.error === "string"
            ) {
              message = body.error;
            }
          } catch {
            message = error.message;
          }
        }
        setStaffError(`No se pudo gestionar la cuenta: ${message}`);
      } else if (
        typeof data !== "object" ||
        data === null ||
        !("action" in data) ||
        (data.action !== "invited" && data.action !== "assigned")
      ) {
        setStaffError("La función de Supabase devolvió una respuesta no válida.");
      } else {
        setStaffEmail("");
        setStaffSuccess(
          data.action === "invited"
            ? `Se envió una invitación a ${email}.`
            : `Se asignó el rol de ${
                staffRole === "cashier"
                  ? "Caja"
                  : staffRole === "delivery"
                    ? "Repartidor"
                    : "administrador"
              } a ${email}.`,
        );
        await refreshManagerAccounts();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setStaffError(`No se pudo gestionar la cuenta: ${message}`);
    } finally {
      setStaffSubmitting(false);
    }
  }
  function addCashierOrder(order: Omit<CashierOrder, "id" | "status">) {
    setCashierOrders((orders) => [{ ...order, id: Date.now(), status: "new" }, ...orders]);
  }
  async function updateCashierOrder(id: number, status: CashierOrderStatus) {
    if (supabase) {
      setOrderDataError("");
      try {
        const { error } = await supabase.rpc("update_order_status", {
          p_order_id: id,
          p_status: status,
        });
        if (error) {
          setOrderDataError(`No se pudo actualizar el pedido: ${error.message}`);
          return;
        }
        setOrderRefreshVersion((version) => version + 1);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setOrderDataError(`No se pudo actualizar el pedido: ${message}`);
      }
      return;
    }
    setCashierOrders((orders) =>
      orders.map((order) => (order.id === id ? { ...order, status } : order)),
    );
  }
  async function assignDeliveryCourier(orderId: number) {
    const courierId = selectedCourierByOrder[orderId];
    if (!courierId) {
      setOrderDataError("Selecciona un repartidor antes de asignarlo.");
      return;
    }
    if (!supabase) {
      setOrderDataError("Supabase debe estar configurado para asignar repartidores.");
      return;
    }
    setOrderDataError("");
    try {
      const { error } = await supabase.rpc("staff_assign_delivery_courier", {
        p_order_id: orderId,
        p_courier_id: courierId,
      });
      if (error) {
        setOrderDataError(`No se pudo asignar el repartidor: ${error.message}`);
        return;
      }
      setSelectedCourierByOrder((selected) => {
        const next = { ...selected };
        delete next[orderId];
        return next;
      });
      setOrderRefreshVersion((version) => version + 1);
      notify("Repartidor asignado al pedido.");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setOrderDataError(`No se pudo asignar el repartidor: ${message}`);
    }
  }
  async function requestExternalCourier(orderId: number) {
    if (!supabase) {
      setDispatchError("Conecta Supabase para generar un enlace privado para el motorizado.");
      return;
    }
    const order = cashierOrders.find((candidate) => candidate.id === orderId);
    if (!order) {
      setDispatchError("No se encontró la información del pedido para preparar el despacho.");
      return;
    }

    const whatsappWindow = window.open("about:blank", "_blank");
    setDispatchingOrderId(orderId);
    setDispatchError("");
    try {
      const token = createCourierToken();
      const tokenHash = await hashCourierToken(token);
      const pin = createCourierPin();
      const pinHash = await hashCourierToken(pin);
      const { data, error } = await supabase.rpc("staff_create_courier_delivery_link", {
        p_order_id: orderId,
        p_token_hash: tokenHash,
        p_pin_hash: pinHash,
      });
      if (error) {
        throw new Error(error.message);
      }
      if (typeof data !== "string" || !data) {
        throw new Error("Supabase no devolvió el código del pedido.");
      }

      const url = new URL(window.location.href);
      url.hash = `/motorizado/${token}`;
      const message = [
        "*🔶 DESPACHO DE DELIVERY — BRASSEROS*",
        "━━━━━━━━━━━━━━━━━━━━",
        `*Pedido:* ${data}`,
        `*Cliente:* ${order.customer}`,
        `*MONTO A COBRAR AL RECIBIR:* ${money(order.total)}`,
        `*Método indicado:* ${order.payment || "Confirmar con el cliente"}`,
        "",
        "*🔗 INICIA EL DESPACHO AQUÍ (ver dirección y navegar):*",
        url.toString(),
        "━━━━━━━━━━━━━━━━━━━━",
        "El PIN de acceso se comunicará por separado; no lo reenvíes junto con este enlace.",
        `Al llegar a cocina, presiona "Pedido recogido (en camino al cliente)". Al entregar, presiona "Confirmar entrega al cliente". ¡Gracias!`,
      ].join("\n");
      setPreparedCourierDispatches((current) => ({
        ...current,
        [orderId]: { code: data, pin, url: url.toString(), message },
      }));
      setOrderRefreshVersion((version) => version + 1);
      notify(`Enlace privado generado para el pedido ${data}.`);

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.opener = null;
        whatsappWindow.location.replace(`https://wa.me/?text=${encodeURIComponent(message)}`);
      } else {
        setDispatchError(
          "El navegador bloqueó la ventana de WhatsApp. Usa el botón para abrir el mensaje preparado.",
        );
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
      const message = error instanceof Error ? error.message : String(error);
      setDispatchError(`No se pudo solicitar el motorizado: ${message}`);
    } finally {
      setDispatchingOrderId(null);
    }
  }
  async function closeCash(printReceipt = false) {
    if (!deliveredOrders.length) {
      notify("No hay pedidos entregados pendientes de cierre.");
      return;
    }
    if (supabase) {
      setCashCloseSubmitting(true);
      setOrderDataError("");
      try {
        const { error } = await supabase.rpc("close_delivered_orders");
        if (error) {
          setOrderDataError(`No se pudo cerrar la caja: ${error.message}`);
          return;
        }
        setOrderRefreshVersion((version) => version + 1);
        if (printReceipt) window.print();
        setCashCloseModalOpen(false);
        notify("Cierre de caja registrado.");
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setOrderDataError(`No se pudo cerrar la caja: ${message}`);
      } finally {
        setCashCloseSubmitting(false);
      }
      return;
    }
    const orderIds = deliveredOrders.map((order) => order.id);
    const closedAt = new Date();
    setCashClosures((closures) => [
      {
        id: Date.now(),
        total: cashCloseTotal,
        orderCount: deliveredOrders.length,
        closedAt: closedAt.toLocaleString("es-PE"),
        closedAtIso: closedAt.toISOString(),
      },
      ...closures,
    ]);
    setClosedOrderIds((closed) => new Set([...closed, ...orderIds]));
    if (printReceipt) window.print();
    setCashCloseModalOpen(false);
    notify("Cierre de caja registrado.");
  }
  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const imageFile = data.get("image");
    let image = editing?.image || chicken;
    let uploadedImagePath: string | null = null;
    const stockText = String(data.get("stock_quantity") ?? "").trim();
    const stockQuantity = stockText === "" ? null : Number(stockText);
    if (stockQuantity !== null && (!Number.isInteger(stockQuantity) || stockQuantity < 0)) {
      setImageError("El stock debe ser un número entero igual o mayor que cero.");
      return;
    }

    try {
      if (imageFile instanceof File && imageFile.name) {
        if (!isAllowedProductImage(imageFile)) {
          setImageError("Usa una imagen JPG, PNG o WebP de máximo 5 MB.");
          return;
        }
        const optimizedImage = await optimizeProductImageToWebp(imageFile);
        if (supabase) {
          const imageForm = new FormData();
          imageForm.set("image", optimizedImage, optimizedImage.name);
          const { data, error } = await supabase.functions.invoke("product-images", {
            body: imageForm,
          });
          if (error) {
            setImageError(`No se pudo subir la imagen: ${error.message}`);
            return;
          }
          const uploadedPath = data?.path;
          if (typeof uploadedPath !== "string" || !uploadedPath) {
            setImageError("La función de imágenes devolvió una respuesta no válida.");
            return;
          }
          uploadedImagePath = uploadedPath;
          image = supabase.storage.from("product-images").getPublicUrl(uploadedPath).data.publicUrl;
        } else {
          image = await readImageAsDataUrl(optimizedImage);
        }
      }

      const productDetails = {
        name: String(data.get("name") ?? "").trim(),
        description: String(data.get("description") ?? "").trim(),
        price: Number(data.get("price")),
        category: String(data.get("category") ?? ""),
        image,
        ...(editing?.tag ? { tag: editing.tag } : {}),
        ...(editing?.oldPrice !== undefined ? { oldPrice: editing.oldPrice } : {}),
        stockQuantity,
      };

      if (supabase) {
        const productData = {
          name: productDetails.name,
          description: productDetails.description,
          price: productDetails.price,
          old_price: editing?.oldPrice ?? null,
          category: productDetails.category,
          image_url: image,
          tag: editing?.tag ?? null,
          stock_quantity: stockQuantity,
          is_active: editing?.isActive ?? true,
          sort_order: editing?.sortOrder ?? products.length,
        };
        const result = editing
          ? await supabase
              .from("products")
              .update(productData)
              .eq("id", editing.id)
              .select(
                "id, name, description, price, old_price, category, image_url, tag, stock_quantity, is_active, sort_order",
              )
              .single()
          : await supabase
              .from("products")
              .insert(productData)
              .select(
                "id, name, description, price, old_price, category, image_url, tag, stock_quantity, is_active, sort_order",
              )
              .single();
        if (result.error) {
          let message = result.error.message;
          if (uploadedImagePath) {
            const { error: cleanupError } = await supabase.storage
              .from("product-images")
              .remove([uploadedImagePath]);
            if (cleanupError) {
              message += ` Además, no se pudo limpiar la imagen subida: ${cleanupError.message}`;
            }
          }
          setImageError(`No se pudo guardar el producto: ${message}`);
          return;
        }
        if (!isDatabaseProduct(result.data)) {
          setImageError("Supabase devolvió el producto guardado con un formato no válido.");
          return;
        }
        const savedProduct = mapDatabaseProduct(result.data);
        setProducts((current) =>
          editing
            ? current.map((product) => (product.id === editing.id ? savedProduct : product))
            : [...current, savedProduct],
        );
      } else {
        const product: Product = { id: editing?.id || Date.now(), ...productDetails };
        setProducts((current) =>
          editing
            ? current.map((item) => (item.id === editing.id ? product : item))
            : [...current, product],
        );
      }

      setEditing(null);
      setImagePreview(null);
      setImageError("");
      form.reset();
      notify(
        supabase ? "Producto guardado en la carta." : "Producto guardado en esta demostración.",
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setImageError(`No se pudo guardar el producto: ${message}`);
    }
  }
  async function deleteProduct(product: Product) {
    if (!window.confirm(`¿Eliminar ${product.name} de la carta?`)) return;
    if (supabase) {
      setCatalogError("");
      try {
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", product.id)
          .select("id")
          .single();
        if (error) {
          setCatalogError(`No se pudo eliminar el producto: ${error.message}`);
          return;
        }
        const storageMarker = "/storage/v1/object/public/product-images/";
        const markerIndex = product.image.indexOf(storageMarker);
        if (markerIndex >= 0) {
          const imagePath = product.image.slice(markerIndex + storageMarker.length).split("?")[0];
          const { error: imageError } = await supabase.storage
            .from("product-images")
            .remove([imagePath]);
          if (imageError) {
            setCatalogError(
              `Producto eliminado, pero no se pudo eliminar su imagen: ${imageError.message}`,
            );
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setCatalogError(`No se pudo eliminar el producto: ${message}`);
        return;
      }
    }
    setProducts((current) => current.filter((item) => item.id !== product.id));
    setCart((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    if (editing?.id === product.id) {
      setEditing(null);
      setImagePreview(null);
      setImageError("");
    }
    notify(
      supabase ? "Producto eliminado de la carta." : "Producto eliminado de esta demostración.",
    );
  }
  const cartContent = (
    <>
      <div className="order-title">
        <h3>Tu carrito</h3>
        <span className="count-pill">
          {quantity} {quantity === 1 ? "producto" : "productos"}
        </span>
      </div>
      <div className="delivery-toggle">
        <button className={delivery ? "selected" : ""} onClick={() => setDelivery(true)}>
          <Icon name="bike" size={16} />
          Delivery
        </button>
        <button
          className={!delivery ? "selected" : ""}
          onClick={() => {
            setDelivery(false);
            setCustomerCoordinates(null);
            setDeliveryQuote(null);
          }}
        >
          <Icon name="bag" size={15} />
          Para recoger
        </button>
      </div>
      {items.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-bag">
            <Icon name="bag" size={31} />
          </div>
          <h4>Aquí empieza algo rico</h4>
          <p>
            Agrega tus favoritos y nosotros
            <br />
            nos encargamos del resto.
          </p>
        </div>
      ) : (
        <div className="cart-items">
          {items.map((p) => (
            <div className="cart-item" key={p.id}>
              <img
                src={p.image}
                alt={p.name}
                onError={(event) => handleProductImageError(event, productImageFallback(p))}
                onLoad={handleProductImageLoad}
              />
              <div>
                <b>{p.name}</b>
                <span>{money(p.price)}</span>
                <div className="quantity">
                  <button
                    aria-label={`Quitar uno de ${p.name}`}
                    onClick={() => changeQty(p.id, -1)}
                  >
                    <Icon name="minus" size={13} />
                  </button>
                  <span>{cart[p.id]}</span>
                  <button
                    aria-label={`Agregar uno de ${p.name}`}
                    onClick={() => changeQty(p.id, 1)}
                  >
                    <Icon name="plus" size={13} />
                  </button>
                </div>
              </div>
              <strong>{money(p.price * cart[p.id])}</strong>
            </div>
          ))}
        </div>
      )}
      <div className="order-totals">
        <div>
          <span>Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        <div>
          <span>Costo de {delivery ? "envío" : "recojo"}</span>
          <span>
            {quantity
              ? deliveryQuotePending
                ? "Cotiza con GPS"
                : deliveryMoney(shipping)
              : "—"}
          </span>
        </div>
        <div className="total">
          <b>Total</b>
          <b>{deliveryQuotePending ? "Pendiente" : money(subtotal + shipping)}</b>
        </div>
      </div>
      <button
        className="primary checkout-button"
        disabled={!quantity}
        onClick={() => {
          setStep(1);
          setCheckoutError("");
          setLastOrderId(null);
          setLastOrderTotal(null);
          setModal("checkout");
        }}
      >
        Continuar con mi pedido <Icon name="arrow" size={18} />
      </button>
      <div className="safe-payment">
        <Icon name="card" size={14} /> Pago fácil y seguro al recibir
      </div>
    </>
  );

  if (courierToken) {
    return <ExternalCourierDeliveryPage token={courierToken} />;
  }

  if (!user && authLoading) {
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-panel">
            <div className="login-panel-icon" role="img" aria-label="Logotipo de Brasseros">
              <Icon name="flame" size={28} />
            </div>
            <h2>Verificando tu sesión</h2>
            <p className="modal-description">Un momento, estamos comprobando tu cuenta.</p>
          </section>
        </div>
      </main>
    );
  }

  if (passwordRecoveryActive) {
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-panel">
            <div className="login-panel-icon" role="img" aria-label="Logotipo de Brasseros">
              <Icon name="flame" size={28} />
            </div>
            <span className="eyebrow">RECUPERACIÓN DE CUENTA</span>
            <h2>Restablece tu contraseña</h2>
            <p className="modal-description">Elige una contraseña nueva para volver a tu cuenta.</p>
            <form onSubmit={submitPasswordRecovery} className="form-stack">
              <label>
                Nueva contraseña
                <input
                  name="password"
                  type="password"
                  required
                  minLength={12}
                  autoComplete="new-password"
                  placeholder="Mínimo 12 caracteres, con letras y números"
                />
              </label>
              <label>
                Confirma tu contraseña
                <input
                  name="password_confirmation"
                  type="password"
                  required
                  minLength={12}
                  autoComplete="new-password"
                  placeholder="Repite tu contraseña"
                />
              </label>
              {loginError && (
                <p className="form-error" role="alert">
                  {loginError}
                </p>
              )}
              <button className="primary" type="submit" disabled={authSubmitting}>
                {authSubmitting ? "Actualizando..." : "Guardar contraseña"}
              </button>
            </form>
            <nav className="auth-page-links" aria-label="Navegación de cuenta">
              <p>
                <a
                  href={authPageRoutes.login}
                  aria-disabled={authSubmitting}
                  onClick={(event) => {
                    event.preventDefault();
                    if (!authSubmitting) void returnToLogin();
                  }}
                >
                  Volver al inicio
                </a>
              </p>
            </nav>
          </section>
        </div>
      </main>
    );
  }

  if (!user && (authPage === "terms" || authPage === "privacy")) {
    return <LegalPage page={authPage} />;
  }

  if (!user && authPage === "recover") {
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-panel">
            <div className="login-panel-icon" role="img" aria-label="Logotipo de Brasseros">
              <Icon name="flame" size={28} />
            </div>
            <span className="eyebrow">RECUPERACIÓN DE CUENTA</span>
            <h2>Recuperar contraseña</h2>
            <p className="modal-description">
              Ingresa el correo asociado a tu cuenta y te enviaremos un enlace para restablecer tu
              contraseña.
            </p>
            {isSupabaseConfigured ? (
              <form onSubmit={sendPasswordRecovery} className="form-stack">
                <label>
                  Correo electrónico
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nombre@correo.com"
                  />
                </label>
                {loginError && (
                  <p className="form-error" role="alert">
                    {loginError}
                  </p>
                )}
                {authMessage && (
                  <p className="auth-success-message" role="status">
                    {authMessage}
                  </p>
                )}
                <button className="primary" type="submit" disabled={authSubmitting}>
                  {authSubmitting ? "Enviando..." : "Enviar enlace"}
                </button>
              </form>
            ) : (
              <p className="form-error" role="alert">
                Configura Supabase para recuperar tu cuenta.
              </p>
            )}
            <nav className="auth-page-links" aria-label="Navegación de cuenta">
              <p>
                <a href={authPageRoutes.login}>Volver a iniciar sesión</a>
              </p>
            </nav>
          </section>
        </div>
      </main>
    );
  }

  if (!user) {
    const isSignupPage = authPage === "signup";
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-panel">
            <img
              className="login-logo"
              src="/brasseros/logo-transparent.png"
              alt="Brasseros, pollos a parrillas"
            />
            {isSignupPage && <h2>Crea tu cuenta</h2>}
            {isSignupPage && (
              <p className="modal-description">
                Regístrate para guardar tus datos y realizar pedidos.
              </p>
            )}
            {isSupabaseConfigured ? (
              <>
                <form onSubmit={submitSupabaseAuth} className="form-stack">
                  {isSignupPage && (
                    <div className="form-row">
                      <label>
                        Nombres
                        <input
                          name="first_name"
                          required
                          autoComplete="given-name"
                          placeholder="Tus nombres"
                        />
                      </label>
                      <label>
                        Apellidos
                        <input
                          name="last_name"
                          required
                          autoComplete="family-name"
                          placeholder="Tus apellidos"
                        />
                      </label>
                    </div>
                  )}
                  <label>
                    Correo electrónico
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="nombre@correo.com"
                    />
                  </label>
                  <label>
                    Contraseña
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={isSignupPage ? 12 : undefined}
                      autoComplete={isSignupPage ? "new-password" : "current-password"}
                      placeholder={
                        isSignupPage ? "Mínimo 12 caracteres, con letras y números" : "Tu contraseña"
                      }
                    />
                  </label>
                  {loginError && (
                    <p className="form-error" role="alert">
                      {loginError}
                    </p>
                  )}
                  {authMessage && (
                    <p className="auth-success-message" role="status">
                      {authMessage}
                    </p>
                  )}
                  <button className="primary" type="submit" disabled={authSubmitting}>
                    {authSubmitting ? "Un momento..." : isSignupPage ? "Crear cuenta" : "Ingresar"}
                    {!authSubmitting && <Icon name="arrow" size={17} />}
                  </button>
                  <p className="auth-account-switch">
                    <span>{isSignupPage ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}</span>
                    <a
                      href={isSignupPage ? authPageRoutes.login : authPageRoutes.signup}
                      onClick={() => {
                        setLoginError("");
                        setAuthMessage("");
                      }}
                    >
                      {isSignupPage ? "Iniciar sesión" : "Crear cuenta"}
                    </a>
                  </p>
                  {!isSignupPage && (
                    <button
                      className="forgot-account-link"
                      type="button"
                      onClick={() => navigateAuthPage("recover")}
                    >
                      <span>¿Olvidaste tu contraseña?</span>{" "}
                      <span className="forgot-account-action">Recuperar contraseña</span>
                    </button>
                  )}
                </form>
                <div className="login-divider" aria-hidden="true">
                  <span>o</span>
                </div>
              </>
            ) : (
              <>
                {isSignupPage ? (
                  <p className="form-error" role="alert">
                    El registro requiere configurar Supabase.
                  </p>
                ) : (
                  <>
                    <form onSubmit={login} className="form-stack">
                      <label>
                        Usuario
                        <input
                          name="account"
                          required
                          placeholder="Ingresa tu usuario"
                          autoComplete="username"
                        />
                      </label>
                      <label>
                        Contraseña
                        <input
                          name="password"
                          type="password"
                          required
                          placeholder="Ingresa tu contraseña"
                          autoComplete="current-password"
                        />
                      </label>
                      {loginError && (
                        <p className="form-error" role="alert">
                          {loginError}
                        </p>
                      )}
                      <button className="primary" type="submit">
                        Ingresar <Icon name="arrow" size={17} />
                      </button>
                    </form>
                    <div className="login-divider" aria-hidden="true">
                      <span>o</span>
                    </div>
                  </>
                )}
              </>
            )}
            <button
              className="google-auth-button"
              type="button"
              onClick={() => void loginWithGoogle()}
              disabled={!isSupabaseConfigured || googleLoginLoading}
              aria-label={isSignupPage ? "Registrarse con Google" : "Continuar con Google"}
            >
              <img className="google-auth-mark" src="/logo/google.webp" alt="" aria-hidden="true" />
              <span>
                {googleLoginLoading
                  ? "Conectando con Google..."
                  : isSignupPage
                    ? "Registrarse con Google"
                    : "Continuar con Google"}
              </span>
              <span aria-hidden="true" />
            </button>
            {!isSupabaseConfigured && (
              <div className="demo-box">
                <b>Accesos de demostración</b>
                <span>
                  Administrador: <code>admin / admin123</code>
                </span>
                <span>
                  Caja: <code>caja / caja123</code>
                </span>
                <span>
                  Cliente: <code>usuario / usuario123</code>
                </span>
                <p>Configura Supabase para habilitar el inicio de sesión con Google.</p>
              </div>
            )}
            <nav className="auth-page-links" aria-label="Cuenta y documentos legales">
              {!isSupabaseConfigured && (
                <p>
                  <span>{isSignupPage ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}</span>
                  <a
                    href={isSignupPage ? authPageRoutes.login : authPageRoutes.signup}
                    onClick={() => {
                      setLoginError("");
                      setAuthMessage("");
                    }}
                  >
                    {isSignupPage ? "Iniciar sesión" : "Crear cuenta"}
                  </a>
                </p>
              )}
              <div className="auth-legal-links">
                <a href={authPageRoutes.terms}>Términos y condiciones</a>
                <span aria-hidden="true">·</span>
                <a href={authPageRoutes.privacy}>Política de privacidad</a>
              </div>
            </nav>
          </section>
        </div>
        <p className="login-page-footer">BRASSEROS · HECHO A FUEGO LENTO</p>
      </main>
    );
  }

  const hasManagementLayout = user.role === "admin" || user.role === "gerente";
  const showManagementPanel = hasManagementLayout && !(user.role === "admin" && adminOrdersOpen);

  function selectAdminSection(section: AdminSection) {
    setAdminSection(section);
    setAdminOrdersOpen(section === "cash");
  }

  return (
    <div
      className={
        hasManagementLayout
          ? user.role === "gerente"
            ? "manager-session"
            : "admin-session"
          : user.role === "caja" || user.role === "delivery"
            ? "cashier-session"
            : "app app-with-floating-cart"
      }
    >
      {user.role === "usuario" && (
        <>
          <div className="announcement" id="inicio">
        <span>El antojo no espera. La buena brasa tampoco.</span>
        <span>
          <Icon name="bike" size={15} /> Delivery todos los días <i /> 12:00 p. m. – 11:00 p. m.
        </span>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" aria-label="Brasseros inicio">
            <span className="brand-mark">
              <Icon name="flame" size={31} />
            </span>
            <span>
              BRASSEROS<small>POLLERÍA · BROASTER · PARRILLAS</small>
            </span>
          </a>
          <div className="header-actions">
                <button className="customer-logout" onClick={() => void logout()}>
              Salir <Icon name="arrow" size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="page-container">
        <div className="service-strip">
          <span>
            <i className="status-dot" />
            <b>Estamos encendidos</b>
            <span className="muted"> · Listos para tu pedido</span>
          </span>
          <span>
            <Icon name="bike" size={18} /> Delivery a tu puerta
          </span>
          <span>
            <Icon name="leaf" size={17} /> Ingredientes frescos
          </span>
          <span>
            <Icon name="card" size={18} /> Yape, Plin, Visa y efectivo
          </span>
        </div>

        <section className="menu-section" id="carta">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HECHO CON FUEGO, SERVIDO CON GANAS</span>
              <h2>
                ¿Qué se te antoja hoy?<span className="orange-dot">.</span>
              </h2>
              <p>Elige tu favorito. Nosotros ponemos el sabor.</p>
            </div>
            <label className="search-box">
              <Icon name="search" size={19} />
              <input
                placeholder="Busca tu antojo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Buscar productos"
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Limpiar búsqueda">
                  <Icon name="close" size={15} />
                </button>
              )}
            </label>
          </div>
          <div className="category-menu">
            <button
              type="button"
              className="category-menu-toggle"
              aria-expanded={categoryMenuOpen}
              aria-controls="category-options"
              onClick={() => setCategoryMenuOpen((open) => !open)}
            >
              <span className="hamburger-lines" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>Categorías</span>
              <span className="category-menu-current">{category}</span>
              <Icon name="chevron" size={16} />
            </button>
            <div
              className={`category-tabs ${categoryMenuOpen ? "expanded" : ""}`}
              id="category-options"
            >
              {categories.map((c) => (
                <button
                  className={category === c.name ? "active" : ""}
                  key={c.name}
                  onClick={() => {
                    setCategory(c.name);
                    setCategoryMenuOpen(false);
                  }}
                >
                  <CategoryIcon type={c.symbol} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="menu-layout">
            <div className="products-area">
              <div className="results-line">
                <h3>{category === "Todos" ? "Los favoritos de la casa" : category}</h3>
                <span>{filtered.length} opciones para disfrutar</span>
              </div>
              {catalogLoading && <p role="status">Cargando la carta...</p>}
              {catalogError && (
                <p className="form-error" role="alert">
                  {catalogError}
                </p>
              )}
              <div className="product-grid">
                {filtered.map((p, index) => (
                  <article className="product-card" key={p.id}>
                    <div className={`product-image image-${p.id}`}>
                      <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        onError={(event) => handleProductImageError(event, productImageFallback(p))}
                        onLoad={handleProductImageLoad}
                      />
                      {p.tag && (
                        <span className={`product-badge ${p.oldPrice ? "promo-badge" : ""}`}>
                          {!p.oldPrice && <Icon name="flame" size={12} />}
                          {p.tag}
                        </span>
                      )}
                    </div>
                    <div className="product-content">
                      <span className="product-category">{p.category}</span>
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                      {p.stockQuantity !== null && p.stockQuantity !== undefined && (
                        <small className="product-stock">
                          {p.stockQuantity === 0 ? "Agotado" : `${p.stockQuantity} disponibles`}
                        </small>
                      )}
                      <div className="product-bottom">
                        <div>
                          <strong>{money(p.price)}</strong>
                          {p.oldPrice && <del>{money(p.oldPrice)}</del>}
                        </div>
                        {cart[p.id] ? (
                          <div className="quantity card-quantity">
                            <button
                              onClick={() => changeQty(p.id, -1)}
                              aria-label={`Quitar ${p.name}`}
                            >
                              <Icon name="minus" size={15} />
                            </button>
                            <span>{cart[p.id]}</span>
                            <button
                              disabled={
                                p.stockQuantity !== null &&
                                p.stockQuantity !== undefined &&
                                cart[p.id] >= p.stockQuantity
                              }
                              onClick={() => changeQty(p.id, 1)}
                              aria-label={`Agregar ${p.name}`}
                            >
                              <Icon name="plus" size={15} />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="add-button"
                            disabled={
                              catalogLoading ||
                              (p.stockQuantity !== null &&
                                p.stockQuantity !== undefined &&
                                p.stockQuantity === 0)
                            }
                            onClick={() => changeQty(p.id, 1)}
                            aria-label={`Agregar ${p.name}`}
                          >
                            <Icon name="plus" size={19} />
                            <span>{p.stockQuantity === 0 ? "Agotado" : "Agregar"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {!filtered.length && (
                <div className="no-results">
                  <Icon name="search" size={30} />
                  <h3>No encontramos ese antojo</h3>
                  <p>Prueba otra búsqueda o explora toda la carta.</p>
                  <button
                    className="text-button"
                    onClick={() => {
                      setSearch("");
                      setCategory("Todos");
                    }}
                  >
                    Ver toda la carta <Icon name="arrow" size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="footer-inner">
          <a className="brand footer-brand" href="#">
            <span className="brand-mark">
              <Icon name="flame" size={26} />
            </span>
            <span>
              BRASSEROS<small>EL SABOR QUE SIEMPRE PROVOCA.</small>
            </span>
          </a>
          <span>Hecho a fuego lento. Disfrutado sin apuro.</span>
          <small>© {new Date().getFullYear()} Brasseros</small>
        </div>
        <div className="demo-footer">
          {supabase
            ? "Pedidos y catálogo conectados al restaurante · Los pagos se realizan presencialmente."
            : "Versión de demostración · Los datos son temporales y los pedidos no se envían al restaurante."}
        </div>
      </footer>
        </>
      )}
      {user.role === "usuario" && (
        <nav className="mobile-bottom-nav" aria-label="Menú principal">
          <button className="mobile-nav-button" type="button" onClick={goHome}>
            <Icon name="home" size={20} />
            <span>Inicio</span>
          </button>
          <button className="mobile-nav-button" type="button" onClick={() => setModal("orders")}>
            <Icon name="clock" size={20} />
            <span>Pedidos</span>
          </button>
          <button className="mobile-nav-button" type="button" onClick={() => setModal("profile")}>
            <Icon name="user" size={20} />
            <span>Perfil</span>
          </button>
        </nav>
      )}
      {user.role === "usuario" && (
        <button
          className="floating-cart"
          aria-label={`Revisar carrito con ${quantity} ${quantity === 1 ? "producto" : "productos"}, ${
            deliveryQuotePending ? "total pendiente de cotizar" : `total ${money(subtotal + shipping)}`
          }`}
          onClick={() => setModal("cart")}
        >
          <span className="floating-cart-icon">
            <Icon name="bag" size={21} />
            {quantity > 0 && (
              <span className="floating-cart-count" aria-hidden="true">
                {quantity > 99 ? "99+" : quantity}
              </span>
            )}
          </span>
        </button>
      )}
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={18} />
          {toast}
        </div>
      )}

      {(user.role === "caja" || (user.role === "admin" && adminOrdersOpen)) && (
        <>
          <header className="cashier-page-header">
            <a className="brand" href="#" aria-label="Brasseros panel de caja">
              <span className="brand-mark">
                <Icon name="bag" size={25} />
              </span>
              <span>
                BRASSEROS<small>PANEL DE CAJA</small>
              </span>
            </a>
            {user.role === "admin" ? (
              <button className="text-button" onClick={() => selectAdminSection("income")}>
                Volver a administración <Icon name="arrow" size={16} />
              </button>
            ) : (
              <button className="text-button" onClick={() => void logout()}>
                Cerrar sesión <Icon name="arrow" size={16} />
              </button>
            )}
          </header>
          <main className={user.role === "admin" ? "admin-cash-layout" : "cashier-dashboard"}>
            {user.role === "admin" && (
              <AdminSidebar activeSection="cash" onSelect={selectAdminSection} />
            )}
            <div className={user.role === "admin" ? "admin-cash-content" : undefined}>
            <div className="cashier-title">
              <span className="eyebrow">GESTIÓN DE PEDIDOS</span>
              <h1>Panel de caja</h1>
              <p>Gestiona pedidos de clientes y actualiza su avance hasta la entrega.</p>
              {cashierStorageError && (
                <p className="cashier-storage-warning" role="alert">
                  {cashierStorageError}
                </p>
              )}
              {orderDataError && (
                <p className="form-error" role="alert">
                  {orderDataError}
                </p>
              )}
            </div>
            <section className="cash-close-card" aria-label="Cierre de caja">
              <button className="primary" onClick={() => setCashCloseModalOpen(true)}>
                Cierre de caja <Icon name="arrow" size={17} />
              </button>
            </section>
            <section className="cashier-orders">
              <div className="cashier-section-heading">
                <div>
                  <h2>Pedidos</h2>
                  <p>{cashierOrders.length} pedidos registrados</p>
                </div>
                <div className="cashier-section-heading-actions">
                  <button
                    className="secondary"
                    type="button"
                    onClick={toggleOrderSound}
                    aria-pressed={orderSoundEnabled}
                  >
                    {orderSoundEnabled ? "Desactivar avisos" : "Activar avisos de voz"}
                  </button>
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => setOrderRefreshVersion((version) => version + 1)}
                    disabled={orderDataLoading}
                  >
                    {orderDataLoading ? "Actualizando..." : "Actualizar pedidos"}
                  </button>
                </div>
              </div>
              {orderDataLoading && cashierOrders.length === 0 ? (
                <div className="cashier-empty">
                  <p>Cargando pedidos...</p>
                </div>
              ) : cashierOrders.length === 0 ? (
                <div className="cashier-empty">
                  <Icon name="bag" size={28} />
                  <p>Aún no hay pedidos. Aparecerán aquí cuando un cliente finalice su compra.</p>
                </div>
              ) : (
                <div className="cashier-board">
                  {cashierWorkflow.map(({ status, title }) => {
                    const stageOrders = cashierOrders.filter((order) => order.status === status);
                    return (
                      <section
                        className="cashier-board-column"
                        key={status}
                        aria-label={`${title}, ${stageOrders.length} pedidos`}
                      >
                        <div className="cashier-board-heading">
                          <h3>{title}</h3>
                          <span>{stageOrders.length}</span>
                        </div>
                        {stageOrders.length ? (
                          <div className="cashier-column-orders">
                            {stageOrders.map((order) => (
                              <article className="cashier-order-card" key={order.id}>
                                <div className="cashier-order-heading">
                                  <div>
                                    <span className="cashier-order-number">
                                      PEDIDO #{String(order.id).slice(-6)}
                                    </span>
                                    <h3>{order.customer}</h3>
                                  </div>
                                  <strong>{money(order.total)}</strong>
                                </div>
                                <span className={`cashier-status status-${order.status}`}>
                                  {orderStatusLabel(order)}
                                </span>
                                <dl className="cashier-order-details">
                                  <div>
                                    <dt>Teléfono</dt>
                                    <dd>{order.phone}</dd>
                                  </div>
                                  <div>
                                    <dt>Pedido</dt>
                                    <dd>{order.summary}</dd>
                                  </div>
                                  <div>
                                    <dt>Modo de pago</dt>
                                    <dd>{order.payment || "No especificado"}</dd>
                                  </div>
                                  {order.courierId && (
                                    <div>
                                      <dt>Repartidor</dt>
                                      <dd>
                                        {courierAccounts.find(
                                          (courier) => courier.id === order.courierId,
                                        )?.email || "Asignado"}
                                      </dd>
                                    </div>
                                  )}
                                </dl>
                                {order.status === "new" && (
                                  <button
                                    className="primary cashier-order-action"
                                    onClick={() => updateCashierOrder(order.id, "accepted")}
                                  >
                                    Aceptar pedido <Icon name="check" size={17} />
                                  </button>
                                )}
                                {order.status === "accepted" &&
                                  (order.fulfillment === "pickup" ? (
                                    <button
                                      className="primary cashier-order-action"
                                      onClick={() => updateCashierOrder(order.id, "readyForPickup")}
                                    >
                                      Marcar listo para recoger <Icon name="check" size={17} />
                                    </button>
                                  ) : (
                                    <div className="cashier-order-actions">
                                      {couriersLoading ? (
                                        <p>Cargando repartidores...</p>
                                      ) : courierAccounts.length ? (
                                        <div className="courier-assignment">
                                          <label>
                                            Asignar repartidor
                                            <select
                                              value={selectedCourierByOrder[order.id] || ""}
                                              onChange={(event) => {
                                                const courierId = event.currentTarget.value;
                                                setSelectedCourierByOrder((selected) => ({
                                                  ...selected,
                                                  [order.id]: courierId,
                                                }));
                                              }}
                                            >
                                              <option value="">Selecciona una cuenta</option>
                                              {courierAccounts.map((courier) => (
                                                <option key={courier.id} value={courier.id}>
                                                  {courier.first_name || courier.last_name
                                                    ? `${courier.first_name} ${courier.last_name}`.trim()
                                                    : courier.email}
                                                </option>
                                              ))}
                                            </select>
                                          </label>
                                          <button
                                            className="primary cashier-order-action"
                                            type="button"
                                            disabled={!selectedCourierByOrder[order.id]}
                                            onClick={() => void assignDeliveryCourier(order.id)}
                                          >
                                            Asignar repartidor
                                          </button>
                                        </div>
                                      ) : (
                                        <p>
                                          Aún no hay repartidores. El gerente puede invitarlos desde
                                          su panel, o puedes pedir un motorizado externo con un
                                          enlace privado.
                                        </p>
                                      )}
                                      <button
                                        className="primary cashier-order-action"
                                        type="button"
                                        disabled={dispatchingOrderId === order.id}
                                        onClick={() => void requestExternalCourier(order.id)}
                                      >
                                        {dispatchingOrderId === order.id
                                          ? "Generando enlace..."
                                          : "Solicitar motorizado por WhatsApp"}
                                        <Icon name="bike" size={17} />
                                      </button>
                                      {dispatchError && (
                                        <p className="form-error" role="alert">
                                          {dispatchError}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                {order.status === "readyForPickup" && (
                                  <button
                                    className="primary cashier-order-action"
                                    onClick={() => updateCashierOrder(order.id, "delivered")}
                                  >
                                    Marcar pedido recogido <Icon name="check" size={17} />
                                  </button>
                                )}
                                {order.fulfillment === "delivery" &&
                                  (order.status === "riderRequested" ||
                                    order.status === "onTheWay") && (
                                    <div className="courier-dispatch-ready">
                                      {dispatchError && (
                                        <p className="form-error" role="alert">
                                          {dispatchError}
                                        </p>
                                      )}
                                      {preparedCourierDispatches[order.id] && (
                                        <>
                                          <p>
                                            Código del pedido:{" "}
                                            <strong>
                                              {preparedCourierDispatches[order.id].code}
                                            </strong>
                                          </p>
                                          <p>
                                            PIN del motorizado (comunícalo por separado):{" "}
                                            <strong>
                                              {preparedCourierDispatches[order.id].pin}
                                            </strong>
                                          </p>
                                          <a
                                            className="secondary cashier-whatsapp"
                                            href={`https://wa.me/?text=${encodeURIComponent(
                                              preparedCourierDispatches[order.id].message,
                                            )}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            Abrir mensaje de WhatsApp
                                          </a>
                                        </>
                                      )}
                                      <button
                                        className="secondary cashier-whatsapp"
                                        type="button"
                                        disabled={dispatchingOrderId === order.id}
                                        onClick={() => void requestExternalCourier(order.id)}
                                      >
                                        {preparedCourierDispatches[order.id]
                                          ? "Generar nuevo enlace"
                                          : "Generar enlace privado del motorizado"}
                                      </button>
                                    </div>
                                  )}
                                {order.status === "delivered" && (
                                  <p className="cashier-close-note">
                                    {closedOrderIds.has(order.id)
                                      ? "Incluido en cierre de caja"
                                      : "Pendiente de cierre de caja"}
                                  </p>
                                )}
                              </article>
                            ))}
                          </div>
                        ) : (
                          <p className="cashier-column-empty">Sin pedidos</p>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </section>
            {cashClosures.length > 0 && (
              <section className="cashier-history">
                <h2>Cierres realizados</h2>
                {cashClosures.map((closure) => (
                  <div className="cashier-history-row" key={closure.id}>
                    <span>{closure.closedAt}</span>
                    <span>
                      {closure.orderCount} pedido{closure.orderCount === 1 ? "" : "s"} entregado
                      {closure.orderCount === 1 ? "" : "s"}
                    </span>
                    <strong>{money(closure.total)}</strong>
                  </div>
                ))}
              </section>
            )}
          </div>
          </main>
          {cashCloseModalOpen && (
            <div
              className="modal-backdrop cash-close-modal-backdrop"
              onClick={() => setCashCloseModalOpen(false)}
            >
              <section
                className="modal cash-close-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cash-close-title"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  className="modal-close"
                  aria-label="Cerrar cierre de caja"
                  onClick={() => setCashCloseModalOpen(false)}
                >
                  <Icon name="close" />
                </button>
                <div className="cash-close-receipt">
                  <span className="eyebrow">BRASSEROS · CAJA</span>
                  <h2 id="cash-close-title">Cierre de caja</h2>
                  <p className="cash-close-date">{new Date().toLocaleString("es-PE")}</p>
                  {deliveredOrders.length ? (
                    <div className="cash-close-table-wrap">
                      <table className="cash-close-table">
                        <thead>
                          <tr>
                            <th>Pedido</th>
                            <th>Cliente</th>
                            <th>Detalle</th>
                            <th>Pago</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {deliveredOrders.map((order) => (
                            <tr key={order.id}>
                              <td>#{String(order.id).slice(-6)}</td>
                              <td>{order.customer}</td>
                              <td>
                                {order.summary}
                                <small>{order.address}</small>
                              </td>
                              <td>{order.payment || "No especificado"}</td>
                              <td>{money(order.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="cash-close-empty">
                      No hay pedidos entregados pendientes de cierre.
                    </p>
                  )}
                  <div className="cash-close-total">
                    <span>
                      Total de {deliveredOrders.length} pedido
                      {deliveredOrders.length === 1 ? "" : "s"} entregado
                      {deliveredOrders.length === 1 ? "" : "s"}
                    </span>
                    <strong>{money(cashCloseTotal)}</strong>
                  </div>
                </div>
                <div className="cash-close-actions">
                  <button className="secondary" onClick={() => setCashCloseModalOpen(false)}>
                    Volver
                  </button>
                  <button
                    className="primary"
                    disabled={!deliveredOrders.length || cashCloseSubmitting}
                    onClick={() => void closeCash(true)}
                  >
                    {cashCloseSubmitting ? "Registrando cierre..." : "Imprimir cierre"}
                    {!cashCloseSubmitting && <Icon name="check" size={17} />}
                  </button>
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {user.role === "delivery" && (
        <>
          <header className="cashier-page-header">
            <a className="brand" href="#" aria-label="Brasseros panel de reparto">
              <span className="brand-mark">
                <Icon name="bike" size={25} />
              </span>
              <span>
                BRASSEROS<small>PANEL DE REPARTO</small>
              </span>
            </a>
            <button className="text-button" onClick={() => void logout()}>
              Cerrar sesión <Icon name="arrow" size={16} />
            </button>
          </header>
          <main className="cashier-dashboard">
            <div className="cashier-title">
              <span className="eyebrow">UBICACIÓN COMPARTIDA SOLO DURANTE EL REPARTO</span>
              <h1>Mis entregas</h1>
              <p>Inicia el GPS cuando salgas hacia el cliente y detenlo al terminar.</p>
              {orderDataError && (
                <p className="form-error" role="alert">
                  {orderDataError}
                </p>
              )}
              {courierLocationError && (
                <p className="form-error" role="alert">
                  {courierLocationError}
                </p>
              )}
            </div>
            <section className="cashier-orders">
              <div className="cashier-section-heading">
                <div>
                  <h2>Pedidos asignados</h2>
                  <p>{deliveryOrders.length} entregas activas</p>
                </div>
                <button
                  className="secondary"
                  type="button"
                  onClick={() => setOrderRefreshVersion((version) => version + 1)}
                  disabled={orderDataLoading}
                >
                  {orderDataLoading ? "Actualizando..." : "Actualizar pedidos"}
                </button>
              </div>
              {orderDataLoading && !deliveryOrders.length ? (
                <div className="cashier-empty">
                  <p>Cargando pedidos...</p>
                </div>
              ) : deliveryOrders.length ? (
                <div className="courier-delivery-list">
                  {deliveryOrders.map((order) => {
                    const isTracking = activeTrackingOrderId === order.id;
                    const mapOrigin =
                      isTracking && courierCoordinates
                        ? courierCoordinates
                        : order.deliveryLocation;
                    return (
                      <article className="cashier-order-card courier-delivery-card" key={order.id}>
                        <div className="cashier-order-heading">
                          <div>
                            <span className="cashier-order-number">
                              PEDIDO #{String(order.id).slice(-6)}
                            </span>
                            <h3>{order.customer}</h3>
                          </div>
                          <strong>{money(order.total)}</strong>
                        </div>
                        <span className={`cashier-status status-${order.status}`}>
                          {orderStatusLabel(order)}
                        </span>
                        <dl className="cashier-order-details">
                          <div>
                            <dt>Teléfono</dt>
                            <dd>{order.phone}</dd>
                          </div>
                          <div>
                            <dt>Dirección</dt>
                            <dd>{order.address}</dd>
                          </div>
                          <div>
                            <dt>Pedido</dt>
                            <dd>{order.summary}</dd>
                          </div>
                        </dl>
                        {mapOrigin && (
                          <GoogleMapLocation
                            origin={mapOrigin}
                            destination={
                              isTracking && courierCoordinates ? order.deliveryLocation : null
                            }
                            title={`Ruta al pedido ${order.id}`}
                          />
                        )}
                        <button
                          className="primary cashier-order-action"
                          type="button"
                          onClick={() => {
                            if (isTracking) {
                              setActiveTrackingOrderId(null);
                              setCourierCoordinates(null);
                              setCourierLocationError("");
                            } else {
                              lastLocationWriteRef.current = 0;
                              setCourierCoordinates(null);
                              setCourierLocationError("");
                              setActiveTrackingOrderId(order.id);
                            }
                          }}
                        >
                          {isTracking ? "Detener GPS" : "Iniciar GPS y compartir ubicación"}
                          <Icon name={isTracking ? "close" : "bike"} size={17} />
                        </button>
                        {isTracking && (
                          <p className="location-consent-note" role="status">
                            Tu ubicación se comparte con el cliente de este pedido cada 10 segundos
                            mientras el GPS esté activo.
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="cashier-empty">
                  <Icon name="bike" size={28} />
                  <p>No tienes entregas activas asignadas.</p>
                </div>
              )}
            </section>
          </main>
        </>
      )}

      {(showManagementPanel || modal) && (
        <>
          {showManagementPanel && (
            <header className="admin-page-header">
              <a
                className="brand"
                href="#"
                aria-label={`Brasseros ${user.role === "gerente" ? "gerencia" : "administración"}`}
              >
                <span className="brand-mark">
                  <Icon name={user.role === "gerente" ? "user" : "flame"} size={27} />
                </span>
                <span>
                  BRASSEROS
                  <small>{user.role === "gerente" ? "PANEL GERENTE" : "ADMINISTRACIÓN"}</small>
                </span>
              </a>
              <button className="text-button" onClick={() => void logout()}>
                Cerrar sesión <Icon name="arrow" size={16} />
              </button>
            </header>
          )}
        <main
          className={showManagementPanel ? "admin-page-content" : "modal-backdrop"}
          onClick={showManagementPanel ? undefined : () => setModal(null)}
        >
          <section
            className={
              showManagementPanel
                ? user.role === "admin"
                  ? "admin-panel-view admin-console"
                  : "admin-panel-view"
                : `modal ${
                    modal === "cart"
                      ? "cart-modal"
                      : modal === "orders"
                        ? "customer-orders-modal"
                        : modal === "profile"
                          ? "profile-modal"
                          : ""
                  }`
            }
            role={showManagementPanel ? undefined : "dialog"}
            aria-modal={showManagementPanel ? undefined : true}
            aria-label={
              showManagementPanel
                ? undefined
                : modal === "cart"
                  ? "Tu carrito"
                  : modal === "orders"
                    ? "Mis pedidos"
                    : modal === "profile"
                      ? "Perfil del cliente"
                      : "Completar pedido"
            }
            onClick={showManagementPanel ? undefined : (e) => e.stopPropagation()}
          >
            {!showManagementPanel && (
              <button className="modal-close" onClick={() => setModal(null)} aria-label="Cerrar">
                <Icon name="close" />
              </button>
            )}
            {showManagementPanel && user.role === "admin" && (
              <AdminSidebar activeSection={adminSection} onSelect={selectAdminSection} />
            )}
            <div
              className={
                showManagementPanel && user.role === "admin" ? "admin-console-content" : undefined
              }
            >
            {modal === "profile" && (
              <>
                <span className="eyebrow">TUS DATOS PARA EL PEDIDO</span>
                <h2>Mi perfil</h2>
                <p className="modal-description">
                  {supabase
                    ? "Guarda tus datos en tu cuenta para completar tus pedidos más rápido."
                    : "Guarda tus datos en este navegador para completar tus pedidos de demostración más rápido."}
                </p>
                <form className="form-stack" onSubmit={saveProfile}>
                  <div className="form-row">
                    <label>
                      Nombres
                      <input
                        required
                        value={details.name}
                          onChange={(event) => setDetails({ ...details, name: event.target.value })}
                        placeholder="Tus nombres"
                        autoComplete="given-name"
                      />
                    </label>
                    <label>
                      Apellidos
                      <input
                        required
                        value={details.surname}
                        onChange={(event) =>
                          setDetails({ ...details, surname: event.target.value })
                        }
                        placeholder="Tus apellidos"
                        autoComplete="family-name"
                      />
                    </label>
                  </div>
                  <label>
                    Número de celular
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      minLength={9}
                      maxLength={9}
                      pattern="[0-9]{9}"
                      title="Ingresa exactamente 9 dígitos."
                      value={normalizePhone(details.phone)}
                      onChange={(event) =>
                        setDetails({ ...details, phone: normalizePhone(event.target.value) })
                      }
                      placeholder="Ej. 987654321"
                      autoComplete="tel"
                    />
                  </label>
                  {profileStorageError && (
                    <p className="form-error" role="alert">
                      {profileStorageError}
                    </p>
                  )}
                  <div className="form-actions">
                      <button type="button" className="secondary" onClick={() => setModal(null)}>
                      Cancelar
                    </button>
                    <button className="primary" type="submit">
                      Guardar perfil <Icon name="check" size={17} />
                    </button>
                  </div>
                </form>
              </>
            )}
            {modal === "cart" && (
              <>
                <span className="eyebrow">TU PEDIDO, PASO A PASO</span>
                <h2>Revisa tu carrito</h2>
                <p className="modal-description">
                  Confirma tus productos y continúa para completar tus datos, entrega y pago.
                </p>
                <CheckoutProgress activeStep={1} />
                <div className="order-card modal-order-card">{cartContent}</div>
              </>
            )}
            {modal === "orders" && (
              <>
                <span className="eyebrow">HISTORIAL DE COMPRA</span>
                <h2>Mis pedidos</h2>
                <p className="modal-description">
                  Consulta el estado de los pedidos asociados a tu cuenta.
                </p>
                <button
                  className="secondary"
                  type="button"
                  onClick={() => setOrderRefreshVersion((version) => version + 1)}
                  disabled={orderDataLoading}
                >
                  {orderDataLoading ? "Actualizando..." : "Actualizar pedidos"}
                </button>
                {orderDataError && (
                  <p className="form-error" role="alert">
                    {orderDataError}
                  </p>
                )}
                {deliveryLocationError && (
                  <p className="form-error" role="alert">
                    {deliveryLocationError}
                  </p>
                )}
                {!user.authUserId && !customerPhone ? (
                  <div className="customer-orders-empty">
                    <Icon name="user" size={26} />
                    <p>Completa tu perfil para consultar tus pedidos de demostración.</p>
                    <button className="secondary" onClick={() => setModal("profile")}>
                      Completar perfil
                    </button>
                  </div>
                ) : orderDataLoading && !customerOrders.length ? (
                  <div className="customer-orders-empty">
                    <p>Cargando tus pedidos...</p>
                  </div>
                ) : customerOrders.length ? (
                  <div className="customer-orders-list">
                    {customerOrders.map((order) => {
                      const trackingSteps =
                        order.fulfillment === "pickup"
                          ? customerPickupTrackingSteps
                          : customerTrackingSteps;
                      const liveLocation = deliveryLocations[order.id];
                      const currentTrackingIndex = trackingSteps.findIndex(
                        ({ status }) => status === order.status,
                      );
                      return (
                        <article className="customer-order-card" key={order.id}>
                          <div className="customer-order-heading">
                            <div>
                              <span className="customer-order-number">
                                PEDIDO #{String(order.id).slice(-6)}
                              </span>
                              <span className={`cashier-status status-${order.status}`}>
                                {orderStatusLabel(order)}
                              </span>
                            </div>
                            <strong>{money(order.total)}</strong>
                          </div>
                          <p>{order.summary}</p>
                          <p className="customer-order-tracking-title">Seguimiento del pedido</p>
                          <ol className="customer-order-tracking" aria-label="Estados del pedido">
                            {trackingSteps.map((trackingStep, index) => {
                              const isComplete = index <= currentTrackingIndex;
                              const isCurrent = index === currentTrackingIndex;
                              return (
                                <li
                                  className={`customer-order-tracking-step ${isComplete ? "complete" : ""} ${isCurrent ? "current" : ""}`}
                                  aria-current={isCurrent ? "step" : undefined}
                                  key={trackingStep.status}
                                >
                                    <span
                                      className="customer-order-tracking-marker"
                                      aria-hidden="true"
                                    >
                                    {isComplete ? <Icon name="check" size={11} /> : index + 1}
                                  </span>
                                  <span>{trackingStep.title}</span>
                                </li>
                              );
                            })}
                          </ol>
                          <small>
                            {order.address} · Pago: {order.payment || "No especificado"}
                          </small>
                          {order.fulfillment === "delivery" && order.deliveryLocation && (
                            <>
                              <p className="customer-order-tracking-title">
                                Ruta desde la tienda
                              </p>
                              <GoogleMapLocation
                                origin={restaurantCoordinates}
                                destination={order.deliveryLocation}
                                title={`Seguimiento del pedido ${order.id}`}
                              />
                              {liveLocation && (
                                <small>
                                  Última actualización:{" "}
                                  {new Date(liveLocation.recordedAt).toLocaleTimeString("es-PE")}
                                </small>
                              )}
                            </>
                          )}
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="customer-orders-empty">
                    <Icon name="bag" size={26} />
                    <p>Aún no hay pedidos asociados a tu cuenta.</p>
                  </div>
                )}
              </>
            )}
            {modal === "checkout" && (
              <>
                {step < 4 ? (
                  <>
                    <span className="eyebrow">YA CASI ESTÁ EN TU MESA</span>
                    <h2>Completa tu pedido</h2>
                    <CheckoutProgress activeStep={step + 1} />
                    <form className="form-stack" onSubmit={(event) => void submitCheckout(event)}>
                      {step === 1 && (
                        <>
                          <div className="form-row">
                            <label>
                              Nombres
                              <input
                                required
                                value={details.name}
                                onChange={(e) => setDetails({ ...details, name: e.target.value })}
                                placeholder="Tus nombres"
                                autoComplete="given-name"
                              />
                            </label>
                            <label>
                              Apellidos
                              <input
                                required
                                value={details.surname}
                                onChange={(e) =>
                                  setDetails({ ...details, surname: e.target.value })
                                }
                                placeholder="Tus apellidos"
                                autoComplete="family-name"
                              />
                            </label>
                          </div>
                          <label>
                            Número de celular
                            <input
                              required
                              type="tel"
                              inputMode="numeric"
                              minLength={9}
                              maxLength={9}
                              pattern="[0-9]{9}"
                              title="Ingresa exactamente 9 dígitos."
                              value={normalizePhone(details.phone)}
                              onChange={(e) =>
                                setDetails({ ...details, phone: normalizePhone(e.target.value) })
                              }
                              placeholder="Ej. 987654321"
                              autoComplete="tel"
                            />
                          </label>
                          <label>
                            Notas para la cocina <span className="optional">(opcional)</span>
                            <textarea
                              value={orderNote}
                              onChange={(e) => setOrderNote(e.target.value)}
                              placeholder="¿Alguna indicación especial?"
                              rows={2}
                            />
                          </label>
                        </>
                      )}
                      {step === 2 && (
                        <>
                          {delivery ? (
                            <>
                              <label>
                                Dirección completa
                                <input
                                  required
                                  value={details.address}
                                  onChange={(e) =>
                                    setDetails({ ...details, address: e.target.value })
                                  }
                                  placeholder="Calle, número, distrito y ciudad"
                                  autoComplete="street-address"
                                />
                              </label>
                              <label>
                                Referencia
                                <input
                                  value={details.reference}
                                  required
                                  onChange={(e) =>
                                    setDetails({ ...details, reference: e.target.value })
                                  }
                                  placeholder="Departamento, piso o punto de referencia"
                                />
                              </label>
                              <button
                                type="button"
                                className="secondary"
                                onClick={() => void captureCustomerLocation()}
                                disabled={customerLocationLoading}
                              >
                                {deliveryQuoteLoading
                                  ? "Calculando tarifa por ruta..."
                                  : customerLocationLoading
                                    ? "Obteniendo ubicación..."
                                    : customerCoordinates
                                      ? "Actualizar ubicación y tarifa"
                                      : "Compartir GPS y calcular tarifa"}
                              </button>
                              <p className="location-consent-note">
                                {supabase
                                  ? "Para calcular el delivery debes compartir tu GPS."
                                  : "La ubicación es opcional y solo se guarda en esta demostración local; no se enviará a un repartidor."}
                              </p>
                              {customerLocationError && (
                                <p className="form-error" role="alert">
                                  {customerLocationError}
                                </p>
                              )}
                              {deliveryQuote && (
                                <div className="info-box" role="status">
                                  <Icon name="bike" size={19} />
                                  <span>
                                    Distancia por ruta:{" "}
                                    <b>{(deliveryQuote.distanceMeters / 1000).toFixed(2)} km</b>
                                    {" · "}Se cobran {deliveryQuote.billableKilometers} km:{" "}
                                    <b>{deliveryMoney(deliveryQuote.fee)}</b>
                                  </span>
                                </div>
                              )}
                              {customerCoordinates && (
                                <>
                                  <GoogleMapLocation
                                    origin={customerCoordinates}
                                    title="Ubicación de entrega seleccionada"
                                  />
                                  <button
                                    type="button"
                                    className="text-button"
                                    onClick={() => {
                                      setCustomerCoordinates(null);
                                      setDeliveryQuote(null);
                                    }}
                                  >
                                    Quitar ubicación GPS
                                  </button>
                                </>
                              )}
                              <div className="info-box">
                                <Icon name="clock" size={19} />
                                <span>
                                  Tiempo estimado: <b>35–50 minutos</b>
                                  <br />
                                  Envío:{" "}
                                  {supabase && !deliveryQuote
                                    ? deliveryQuoteLoading
                                      ? "calculando..."
                                      : "requiere cotización GPS"
                                    : deliveryMoney(shipping)}
                                </span>
                              </div>
                              <div className="info-box live-tracking-note">
                                <Icon name="bike" size={19} />
                                <span>
                                  <b>Seguimiento del pedido</b>
                                  <br />
                                    Consulta el estado y, cuando el repartidor comparta su
                                    recorrido, su ubicación en Mis pedidos.
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="info-box">
                              <Icon name="bag" size={24} />
                              <span>
                                <b>Recojo en el local</b>
                                <br />
                                {supabase
                                  ? "El restaurante confirmará el horario y las instrucciones de recojo."
                                  : "La dirección y el horario se confirmarán cuando el restaurante esté conectado. No acudas al local con este pedido de prueba."}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                      {step === 3 && (
                        <>
                          <p className="modal-description">Selecciona un medio de pago.</p>
                          <div className="payment-methods">
                            {paymentMethods.map((method) => (
                              <label
                                className={`payment-option ${payment === method ? "chosen" : ""}`}
                                key={method}
                              >
                                <input
                                  type="radio"
                                  name="payment"
                                  value={method}
                                  checked={payment === method}
                                  onChange={() => setPayment(method)}
                                />
                                <img
                                  className="payment-method-logo"
                                  src={`/pago/${method.toLowerCase()}.webp`}
                                  alt=""
                                />
                                <span className="payment-method-label">{method}</span>
                              </label>
                            ))}
                          </div>
                          <div className="checkout-summary">
                            <div>
                              <span>{quantity} productos</span>
                              <b>{money(subtotal)}</b>
                            </div>
                            <div>
                              <span>{delivery ? "Delivery" : "Recojo"}</span>
                              <span>
                                {supabase && delivery && !deliveryQuote
                                  ? "Pendiente de cotización"
                                  : deliveryMoney(shipping)}
                              </span>
                            </div>
                            <div>
                              <b>Total del pedido</b>
                              <strong>
                                {supabase && delivery && !deliveryQuote
                                  ? "Pendiente"
                                  : money(subtotal + shipping)}
                              </strong>
                            </div>
                          </div>
                        </>
                      )}
                      {checkoutError && (
                        <p className="form-error" role="alert">
                          {checkoutError}
                        </p>
                      )}
                      <div className="form-actions">
                        {step > 1 && (
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => setStep(step - 1)}
                          >
                            Volver
                          </button>
                        )}
                        <button className="primary" type="submit" disabled={checkoutSubmitting}>
                          {checkoutSubmitting
                            ? "Registrando pedido..."
                            : step === 3
                              ? "Confirmar pedido"
                              : "Continuar"}
                          {!checkoutSubmitting && <Icon name="arrow" size={17} />}
                        </button>
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="success-state">
                    <div className="success-icon">
                      <Icon name="check" size={34} />
                    </div>
                    <span className="eyebrow">¡QUÉ BUENA ELECCIÓN!</span>
                    <h2>
                      Tu antojo está listo
                      <br />
                      para disfrutar.
                    </h2>
                    <p>
                      {details.name}, tu pedido{lastOrderId ? ` #${lastOrderId}` : ""} está{" "}
                      {supabase ? "registrado" : "enviado a Caja"} por{" "}
                      <b>
                        {supabase
                          ? lastOrderTotal === null
                            ? "total pendiente de consulta"
                            : money(lastOrderTotal)
                          : money(subtotal + shipping)}
                      </b>
                      , con pago en {payment}.
                    </p>
                    {checkoutError && (
                      <p className="form-error" role="status">
                        {checkoutError}
                      </p>
                    )}
                    <div className="demo-box">
                      {supabase
                        ? "El restaurante revisará tu pedido y actualizará su estado. El pago se realiza presencialmente."
                        : "El pedido solo se guardó en esta demostración local; no se envió al restaurante ni se realizó un cobro."}
                    </div>
                    <button
                      className="primary"
                      onClick={() => {
                        setCart({});
                        setCustomerCoordinates(null);
                        setDeliveryQuote(null);
                        setModal(null);
                      }}
                    >
                      Volver a la carta <Icon name="arrow" size={17} />
                    </button>
                  </div>
                )}
              </>
            )}
            {user.role === "gerente" && (
              <>
                <span className="eyebrow">GESTIÓN DE ACCESOS</span>
                <h2>Panel de gerente</h2>
                <p className="modal-description">
                  Invita personal de Caja, Administración o Reparto, o asigna uno de esos roles a
                  una cuenta existente usando su correo.
                </p>
                  <section
                    className="manager-account-section"
                    aria-labelledby="manager-accounts-title"
                  >
                  <div className="manager-account-heading">
                    <div>
                      <h3 id="manager-accounts-title">Crear o asignar acceso</h3>
                      <p>
                        Si el correo ya tiene cuenta, se actualiza su rol. Si no, recibirá una
                        invitación por correo.
                      </p>
                    </div>
                  </div>
                  <form className="manager-staff-form" onSubmit={inviteOrAssignStaff}>
                    <label>
                      Correo electrónico
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="persona@correo.com"
                        value={staffEmail}
                        onChange={(event) => setStaffEmail(event.currentTarget.value)}
                      />
                    </label>
                    <label>
                      Rol
                      <select
                        value={staffRole}
                        onChange={(event) => {
                          if (event.currentTarget.value === "admin") setStaffRole("admin");
                            else if (event.currentTarget.value === "delivery")
                              setStaffRole("delivery");
                          else setStaffRole("cashier");
                        }}
                      >
                        <option value="cashier">Caja</option>
                        <option value="admin">Administrador</option>
                        <option value="delivery">Repartidor</option>
                      </select>
                    </label>
                    <button className="primary" type="submit" disabled={staffSubmitting}>
                      {staffSubmitting ? "Procesando..." : "Invitar o asignar"}
                      {!staffSubmitting && <Icon name="arrow" size={16} />}
                    </button>
                  </form>
                  {staffError && (
                    <p className="form-error" role="alert">
                      {staffError}
                    </p>
                  )}
                  {staffSuccess && (
                    <p className="auth-success-message manager-staff-success" role="status">
                      {staffSuccess}
                    </p>
                  )}
                  <div className="manager-account-heading manager-account-list-heading">
                    <div>
                      <h3>Cuentas de personal</h3>
                      <p>Se muestran las cuentas de Caja, Administrador y Repartidor.</p>
                    </div>
                    <button
                      className="secondary"
                      type="button"
                      onClick={() => void refreshManagerAccounts()}
                      disabled={staffLoading}
                    >
                      {staffLoading ? "Actualizando..." : "Actualizar lista"}
                    </button>
                  </div>
                  {staffLoading && staffAccounts.length === 0 ? (
                    <p className="manager-account-empty">Cargando cuentas...</p>
                  ) : staffAccounts.length === 0 ? (
                    <p className="manager-account-empty">
                      Aún no hay cuentas de personal asignadas.
                    </p>
                  ) : (
                    <div className="manager-account-list">
                      {staffAccounts.map((account) => (
                        <article className="manager-account-row" key={account.id}>
                          <div className="manager-account-identity">
                            <strong>
                                {[account.first_name, account.last_name]
                                  .filter(Boolean)
                                  .join(" ") || "Sin nombre"}
                            </strong>
                            <span>{account.email || "Cuenta de Google"}</span>
                            <small>
                              Registrada{" "}
                              {new Date(account.created_at).toLocaleDateString("es-PE")}
                            </small>
                          </div>
                          <span className="manager-role-badge">
                            {account.role === "cashier"
                              ? "Caja"
                              : account.role === "delivery"
                                ? "Repartidor"
                                : "Administrador"}
                          </span>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
            {user.role === "admin" && adminSection === "income" && (
              <section className="admin-income-section" aria-labelledby="admin-income-title">
                <div className="admin-income-heading">
                  <div>
                    <span className="eyebrow">RESUMEN FINANCIERO</span>
                    <h2 id="admin-income-title">Ingresos registrados</h2>
                    <p>Totales de cierres de caja realizados, según la fecha del cierre.</p>
                  </div>
                  {orderDataLoading && <span role="status">Actualizando ingresos...</span>}
                </div>
                {orderDataError && (
                  <p className="form-error" role="alert">
                    {orderDataError}
                  </p>
                )}
                <div className="admin-income-cards">
                  <article className="admin-income-card">
                    <span>Ingresos de este mes</span>
                    <strong>{money(monthlyIncome)}</strong>
                  </article>
                  <article className="admin-income-card">
                    <label htmlFor="admin-income-year">Ingresos del año</label>
                    <select
                      id="admin-income-year"
                      value={incomeYear}
                      onChange={(event) => setIncomeYear(event.currentTarget.value)}
                    >
                      {incomeYearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                    <strong>{money(annualIncome)}</strong>
                  </article>
                </div>
                <div className="admin-income-range">
                  <h3>Consultar por rango de fechas</h3>
                  <div className="admin-income-filters">
                    <label>
                      Desde
                      <input
                        type="date"
                        value={incomeStartDate}
                        onChange={(event) => setIncomeStartDate(event.currentTarget.value)}
                      />
                    </label>
                    <label>
                      Hasta
                      <input
                        type="date"
                        value={incomeEndDate}
                        onChange={(event) => setIncomeEndDate(event.currentTarget.value)}
                      />
                    </label>
                  </div>
                  {incomeRangeTotal === null ? (
                    <p className="form-error" role="alert">
                      La fecha inicial debe ser anterior o igual a la fecha final.
                    </p>
                  ) : (
                    <div className="admin-income-range-total">
                      <span>
                        Total del {incomeStartDate} al {incomeEndDate}
                      </span>
                      <strong>{money(incomeRangeTotal)}</strong>
                    </div>
                  )}
                </div>
              </section>
            )}
            {user.role === "admin" && adminSection === "catalog" && (
              <>
                <span className="eyebrow">PANEL DE ADMINISTRADOR</span>
                <h2>Administra tu carta.</h2>
                  <p className="modal-description">Gestiona los productos y su disponibilidad.</p>
                {catalogError && (
                  <p className="form-error" role="alert">
                    {catalogError}
                  </p>
                )}
                <div className="admin-grid">
                  <div>
                    <h3>{editing ? "Editar producto" : "Agregar producto"}</h3>
                      <form
                        key={editing?.id || "new"}
                        onSubmit={saveProduct}
                        className="form-stack"
                      >
                      <label>
                        Nombre
                        <input
                          required
                          name="name"
                          defaultValue={editing?.name}
                          placeholder="Nombre del producto"
                        />
                      </label>
                      <label>
                        Descripción
                        <textarea
                          required
                          name="description"
                          defaultValue={editing?.description}
                          rows={2}
                          placeholder="¿Qué incluye?"
                        />
                      </label>
                      <div className="form-row">
                        <label>
                          Precio (S/)
                          <input
                            required
                            name="price"
                            type="number"
                            min="0.1"
                            step="0.1"
                            defaultValue={editing?.price}
                          />
                        </label>
                        <label>
                          Categoría
                          <select
                            name="category"
                            defaultValue={editing?.category || "Pollos a la brasa"}
                          >
                            {categories.slice(1).map((c) => (
                              <option key={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <label>
                        Stock disponible <span className="optional">(opcional)</span>
                        <input
                          name="stock_quantity"
                          type="number"
                          min="0"
                          step="1"
                          defaultValue={editing?.stockQuantity ?? ""}
                          placeholder="Vacío = sin control de stock"
                        />
                      </label>
                      <label>
                        Imagen del producto
                        <input
                          type="file"
                          name="image"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          required={!editing}
                          onChange={async (event) => {
                            const file = event.currentTarget.files?.[0];
                            setImageError("");
                            if (!file) return;
                            if (!isAllowedProductImage(file)) {
                              setImagePreview(null);
                              setImageError("Usa una imagen JPG, PNG o WebP de máximo 5 MB.");
                              event.currentTarget.value = "";
                              return;
                            }
                            try {
                              setImagePreview(await readImageAsDataUrl(file));
                            } catch {
                              setImagePreview(null);
                              setImageError("No se pudo cargar la imagen. Inténtalo nuevamente.");
                            }
                          }}
                        />
                      </label>
                      {imageError && (
                        <p className="form-error" role="alert">
                          {imageError}
                        </p>
                      )}
                      {(imagePreview || editing) && (
                        <div className="image-upload-preview">
                          <img
                            src={imagePreview || editing?.image || chicken}
                            alt={`Vista previa de ${editing?.name || "la imagen seleccionada"}`}
                            onError={(event) =>
                              handleProductImageError(
                                event,
                                editing ? productImageFallback(editing) : chicken,
                              )
                            }
                            onLoad={handleProductImageLoad}
                          />
                          <span>Vista previa</span>
                        </div>
                      )}
                      <div className="form-actions">
                        {editing && (
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => {
                              setEditing(null);
                              setImagePreview(null);
                              setImageError("");
                            }}
                          >
                            Cancelar
                          </button>
                        )}
                        <button className="primary">
                          {editing ? "Guardar cambios" : "Agregar producto"}
                          <Icon name="plus" size={17} />
                        </button>
                      </div>
                    </form>
                  </div>
                  <div>
                    <h3>
                      Productos de la carta <span className="count-pill">{products.length}</span>
                    </h3>
                    <div className="admin-products">
                      {products.map((p) => (
                        <div className="admin-product" key={p.id}>
                          <img
                            src={p.image}
                            alt={p.name}
                            onError={(event) =>
                              handleProductImageError(event, productImageFallback(p))
                            }
                            onLoad={handleProductImageLoad}
                          />
                          <div>
                            <b>{p.name}</b>
                            <span>{money(p.price)}</span>
                            <small>
                              {p.stockQuantity === null || p.stockQuantity === undefined
                                ? "Stock sin control"
                                : `${p.stockQuantity} disponibles`}
                            </small>
                          </div>
                          <button
                            onClick={() => {
                              setEditing(p);
                              setImagePreview(p.image);
                              setImageError("");
                            }}
                            aria-label={`Editar ${p.name}`}
                          >
                            <Icon name="edit" size={17} />
                          </button>
                          <button
                            onClick={() => void deleteProduct(p)}
                            aria-label={`Eliminar ${p.name}`}
                          >
                            <Icon name="trash" size={17} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
            </div>
          </section>
        </main>
        </>
      )}
    </div>
  );
}
