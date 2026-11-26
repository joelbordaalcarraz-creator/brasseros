import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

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

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tag?: string;
  oldPrice?: number;
};
const chicken = "/images/pollo-brasa.png";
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
    image:
      "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=85",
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
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=85",
    tag: "A la parrilla",
  },
  {
    id: 6,
    name: "Papas para compartir",
    description: "Una porción generosa de papas doradas, crocantes y recién hechas.",
    price: 12.9,
    category: "Complementos",
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: 7,
    name: "Chicha morada de la casa",
    description: "Refrescante chicha de maíz morado con piña y un toque de canela. 1 L.",
    price: 12,
    category: "Bebidas",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=800&q=85",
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
type Cart = Record<number, number>;
type User = {
  role: "admin" | "caja" | "gerente" | "usuario";
  name: string;
  authUserId?: string;
};
type StaffAccount = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "cashier" | "admin";
  created_at: string;
};
type CustomerDetails = {
  name: string;
  surname: string;
  phone: string;
  address: string;
  reference: string;
};
type PaymentMethod = "Yape" | "Plin" | "Visa" | "Efectivo";
type CashierOrderStatus = "new" | "accepted" | "riderRequested" | "onTheWay" | "delivered";
type CashierOrder = {
  id: number;
  customer: string;
  phone: string;
  address: string;
  summary: string;
  total: number;
  payment?: PaymentMethod;
  status: CashierOrderStatus;
};
type CashClose = { id: number; total: number; orderCount: number; closedAt: string };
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
const cashierWorkflow: { status: CashierOrderStatus; title: string }[] = [
  { status: "new", title: "Pedidos ingresados" },
  { status: "accepted", title: "Pedidos aceptados" },
  { status: "riderRequested", title: "Motorizado solicitado" },
  { status: "onTheWay", title: "Pedidos en camino" },
  { status: "delivered", title: "Pedidos entregados" },
];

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
    (value.role === "cashier" || value.role === "admin") &&
    "created_at" in value &&
    typeof value.created_at === "string"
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
    typeof value.closedAt === "string"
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

type AuthPage = "login" | "signup" | "terms" | "privacy";

const authPageRoutes: Record<AuthPage, string> = {
  login: "#/",
  signup: "#/registro",
  terms: "#/terminos-y-condiciones",
  privacy: "#/politica-de-privacidad",
};

function getAuthPageFromHash(): AuthPage {
  switch (window.location.hash) {
    case "#/registro":
      return "signup";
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
            <span className="login-panel-icon">
              <Icon name="flame" size={27} />
            </span>
            <span className="eyebrow">BRASA & FUEGO</span>
          </a>
          <span className="eyebrow">INFORMACIÓN PARA CLIENTES</span>
          <h2>{isTerms ? "Términos y condiciones" : "Política de privacidad"}</h2>
          <p className="legal-updated">Última actualización: 26 de noviembre de 2026</p>

          {isTerms ? (
            <div className="legal-copy">
              <p>
                Estos términos describen el uso de la aplicación Brasa & Fuego para consultar el
                menú, crear una cuenta y preparar pedidos.
              </p>
              <h3>Cuenta y acceso</h3>
              <p>
                Proporciona datos correctos y mantén protegidas tus credenciales. Cada persona es
                responsable del uso que se haga desde su cuenta. Los permisos de Caja,
                Administración y Gerencia son asignados por el negocio.
              </p>
              <h3>Menú, precios y pedidos</h3>
              <p>
                Los productos y precios que aparecen pueden cambiar. Un pedido solo se considera
                confirmado cuando el negocio lo acepta por sus canales habilitados. La selección de
                productos en esta versión es una demostración: no se envía un pedido real ni se
                procesa un cobro.
              </p>
              <h3>Uso adecuado</h3>
              <p>
                No intentes acceder a cuentas ajenas, evadir los permisos asignados ni interferir
                con el funcionamiento de la aplicación.
              </p>
              <h3>Disponibilidad y cambios</h3>
              <p>
                La aplicación puede modificarse o dejar de estar disponible durante tareas de
                mantenimiento. Estos términos podrán actualizarse; la versión vigente estará
                publicada en esta página.
              </p>
            </div>
          ) : (
            <div className="legal-copy">
              <p>
                Esta política explica qué información utiliza Brasa & Fuego al iniciar sesión y
                navegar por esta versión de la aplicación.
              </p>
              <h3>Información de cuenta</h3>
              <p>
                Para registrarte podemos recibir tu nombre y correo electrónico. Si ingresas con
                Google, Supabase Auth recibe los datos básicos autorizados por tu cuenta de Google.
                La contraseña es gestionada por Supabase Auth y no se guarda en el código de la
                aplicación.
              </p>
              <h3>Datos guardados en este dispositivo</h3>
              <p>
                Los datos del perfil que ingresas, como teléfono, dirección y referencia, pueden
                guardarse en el almacenamiento local del navegador. Los pedidos y cierres de caja
                de esta demostración también se guardan localmente y no se comparten entre
                dispositivos.
              </p>
              <h3>Uso, proveedores y seguridad</h3>
              <p>
                La información se utiliza para permitir el acceso y mostrar las funciones de la
                aplicación. Supabase presta el servicio de autenticación; Google interviene cuando
                eliges iniciar sesión con Google. No ingreses números completos de tarjeta: esta
                versión no procesa pagos.
              </p>
              <h3>Control de tus datos</h3>
              <p>
                Puedes borrar los datos locales limpiando el almacenamiento del navegador. Para
                solicitar cambios o eliminación de tu cuenta de autenticación, contacta al
                responsable del proyecto Brasa & Fuego.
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
      <p className="login-page-footer">BRASA & FUEGO · HECHO A FUEGO LENTO</p>
    </main>
  );
}

export default function App() {
  const [products, setProducts] = useState(initialProducts);
  const [category, setCategory] = useState("Todos");
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [modal, setModal] = useState<"cart" | "checkout" | "orders" | "profile" | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [googleLoginLoading, setGoogleLoginLoading] = useState(false);
  const [authPage, setAuthPage] = useState<AuthPage>(() => getAuthPageFromHash());
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<StaffAccount["role"]>("cashier");
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffSubmitting, setStaffSubmitting] = useState(false);
  const [staffSuccess, setStaffSuccess] = useState("");
  const [staffError, setStaffError] = useState("");
  const [loadedCashierData] = useState(loadCashierData);
  const [loadedCustomerProfile] = useState(loadCustomerProfile);
  const [cashierOrders, setCashierOrders] = useState(loadedCashierData.orders);
  const [closedOrderIds, setClosedOrderIds] = useState<Set<number>>(
    () => new Set(loadedCashierData.closedOrderIds),
  );
  const [cashClosures, setCashClosures] = useState(loadedCashierData.closures);
  const [cashierStorageError, setCashierStorageError] = useState(loadedCashierData.error);
  const [profileStorageError, setProfileStorageError] = useState(loadedCustomerProfile.error);
  const [cashCloseModalOpen, setCashCloseModalOpen] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [step, setStep] = useState(1);
  const [payment, setPayment] = useState<PaymentMethod>("Yape");
  const [details, setDetails] = useState<CustomerDetails>(loadedCustomerProfile.details);
  const [editing, setEditing] = useState<Product | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const [toast, setToast] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [delivery, setDelivery] = useState(true);
  const items = products.filter((p) => cart[p.id] > 0);
  const quantity = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = items.reduce((s, p) => s + p.price * cart[p.id], 0);
  const shipping = delivery && quantity ? 5 : 0;
  const customerPhone = details.phone.replace(/\D/g, "");
  const customerOrders = customerPhone
    ? cashierOrders.filter((order) => order.phone.replace(/\D/g, "") === customerPhone)
    : [];
  const deliveredOrders = cashierOrders.filter(
    (order) => order.status === "delivered" && !closedOrderIds.has(order.id),
  );
  const cashCloseTotal = deliveredOrders.reduce((total, order) => total + order.total, 0);
  const filtered = products.filter(
    (p) =>
      (category === "Todos" || p.category === category) &&
      `${p.name} ${p.description}`.toLowerCase().includes(search.toLowerCase()),
  );
  useEffect(() => {
    function syncAuthPage() {
      setAuthPage(getAuthPageFromHash());
      setLoginError("");
    }

    window.addEventListener("hashchange", syncAuthPage);
    return () => window.removeEventListener("hashchange", syncAuthPage);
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
        .select("role, first_name, last_name")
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
              : profile.role === "customer"
                ? "usuario"
                : null;
      if (!role) {
        setLoginError("Tu cuenta no tiene un rol habilitado en esta aplicación.");
        setAuthLoading(false);
        return;
      }

      const profileName = [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim();
      const metadataName =
        authUser.user_metadata.full_name || authUser.user_metadata.name || authUser.email;
      setUser({
        role,
        name: profileName || metadataName || "Cliente",
        authUserId: authUser.id,
      });
      navigateAuthPage("login");
      setLoginError("");
      setAuthLoading(false);
    }

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        requestedUserId = null;
        setUser(null);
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
  useEffect(() => {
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
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + delta) }));
  }
  function goHome() {
    setModal(null);
    document.getElementById("inicio")?.scrollIntoView({ behavior: "smooth" });
  }
  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const profile = {
      ...details,
      name: details.name.trim(),
      surname: details.surname.trim(),
      phone: details.phone.trim(),
      address: details.address.trim(),
      reference: details.reference.trim(),
    };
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
      notify("¡Bienvenido a Brasa & Fuego!");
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
          emailRedirectTo: window.location.origin,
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

  async function loginWithGoogle() {
    const client = supabase;
    if (!client) {
      setLoginError("Configura la URL y la clave pública de Supabase en .env.");
      return;
    }

    setLoginError("");
    setGoogleLoginLoading(true);
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      setGoogleLoginLoading(false);
      setLoginError(`No se pudo iniciar sesión con Google: ${error.message}`);
    }
  }
  async function logout() {
    setModal(null);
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
            : `Se asignó el rol de ${staffRole === "cashier" ? "Caja" : "administrador"} a ${email}.`,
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
  function updateCashierOrder(id: number, status: CashierOrderStatus) {
    setCashierOrders((orders) =>
      orders.map((order) => (order.id === id ? { ...order, status } : order)),
    );
  }
  function closeCash() {
    if (!deliveredOrders.length) {
      notify("No hay pedidos entregados pendientes de cierre.");
      return;
    }
    const orderIds = deliveredOrders.map((order) => order.id);
    setCashClosures((closures) => [
      {
        id: Date.now(),
        total: cashCloseTotal,
        orderCount: deliveredOrders.length,
        closedAt: new Date().toLocaleString("es-PE"),
      },
      ...closures,
    ]);
    setClosedOrderIds((closed) => new Set([...closed, ...orderIds]));
    notify("Cierre de caja registrado.");
  }
  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const imageFile = data.get("image");
    let image = editing?.image || chicken;
    if (imageFile instanceof File && imageFile.size > 0) {
      if (!imageFile.type.startsWith("image/")) {
        setImageError("Selecciona un archivo de imagen válido.");
        return;
      }
      try {
        image = await readImageAsDataUrl(imageFile);
      } catch {
        setImageError("No se pudo cargar la imagen. Inténtalo nuevamente.");
        return;
      }
    }
    const product: Product = {
      id: editing?.id || Date.now(),
      name: String(data.get("name")),
      description: String(data.get("description")),
      price: Number(data.get("price")),
      category: String(data.get("category")),
      image,
    };
    setProducts((ps) =>
      editing ? ps.map((p) => (p.id === editing.id ? product : p)) : [...ps, product],
    );
    setEditing(null);
    setImagePreview(null);
    setImageError("");
    form.reset();
    notify("Producto guardado en esta demostración");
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
        <button className={!delivery ? "selected" : ""} onClick={() => setDelivery(false)}>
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
              <img src={p.image} alt="" />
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
          <span>{quantity ? money(shipping) : "—"}</span>
        </div>
        <div className="total">
          <b>Total</b>
          <b>{money(subtotal + shipping)}</b>
        </div>
      </div>
      <button
        className="primary checkout-button"
        disabled={!quantity}
        onClick={() => {
          setStep(1);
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

  if (!user && authLoading) {
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-panel">
            <div className="login-panel-icon" role="img" aria-label="Logotipo de Brasa y Fuego">
              <Icon name="flame" size={28} />
            </div>
            <h2>Verificando tu sesión</h2>
            <p className="modal-description">Un momento, estamos comprobando tu cuenta.</p>
          </section>
        </div>
      </main>
    );
  }

  if (!user && (authPage === "terms" || authPage === "privacy")) {
    return <LegalPage page={authPage} />;
  }

  if (!user) {
    const isSignupPage = authPage === "signup";
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-panel">
            <div className="login-panel-icon" role="img" aria-label="Logotipo de Brasa y Fuego">
              <Icon name="flame" size={28} />
            </div>
            <span className="eyebrow">BIENVENIDO A LA BUENA BRASA</span>
            <h2>{isSignupPage ? "Crea tu cuenta" : "Inicia sesión"}</h2>
            <p className="modal-description">
              {isSignupPage
                ? "Regístrate para guardar tus datos y realizar pedidos."
                : "Ingresa con tu cuenta para explorar la carta y realizar tu pedido."}
            </p>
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
                      minLength={isSignupPage ? 8 : undefined}
                      autoComplete={isSignupPage ? "new-password" : "current-password"}
                      placeholder={isSignupPage ? "Mínimo 8 caracteres" : "Tu contraseña"}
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
                    {authSubmitting
                      ? "Un momento..."
                      : isSignupPage
                        ? "Crear cuenta"
                        : "Ingresar"}
                    {!authSubmitting && <Icon name="arrow" size={17} />}
                  </button>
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
              <span className="google-auth-mark" aria-hidden="true">
                G
              </span>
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
              <div className="auth-legal-links">
                <a href={authPageRoutes.terms}>Términos y condiciones</a>
                <span aria-hidden="true">·</span>
                <a href={authPageRoutes.privacy}>Política de privacidad</a>
              </div>
            </nav>
          </section>
        </div>
        <p className="login-page-footer">BRASA & FUEGO · HECHO A FUEGO LENTO</p>
      </main>
    );
  }

  const hasManagementLayout = user.role === "admin" || user.role === "gerente";

  return (
    <div
      className={
        hasManagementLayout
          ? user.role === "gerente"
            ? "manager-session"
            : "admin-session"
          : user.role === "caja"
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
          <a className="brand" href="#" aria-label="Brasa y Fuego inicio">
            <span className="brand-mark">
              <Icon name="flame" size={31} />
            </span>
            <span>
              BRASA<span className="amp">&</span>FUEGO<small>POLLERÍA · BROASTER · PARRILLAS</small>
            </span>
          </a>
          <div className="header-actions">
            <button
              className="customer-logout"
              onClick={() => void logout()}
            >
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
              <div className="product-grid">
                {filtered.map((p, index) => (
                  <article className="product-card" key={p.id}>
                    <div className={`product-image image-${p.id}`}>
                      <img src={p.image} alt={p.name} loading="lazy" />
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
                              onClick={() => changeQty(p.id, 1)}
                              aria-label={`Agregar ${p.name}`}
                            >
                              <Icon name="plus" size={15} />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="add-button"
                            onClick={() => changeQty(p.id, 1)}
                            aria-label={`Agregar ${p.name}`}
                          >
                            <Icon name="plus" size={19} />
                            <span>Agregar</span>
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
              BRASA<span className="amp">&</span>FUEGO<small>EL SABOR QUE SIEMPRE PROVOCA.</small>
            </span>
          </a>
          <span>Hecho a fuego lento. Disfrutado sin apuro.</span>
          <small>© {new Date().getFullYear()} Brasa & Fuego</small>
        </div>
        <div className="demo-footer">
          Versión de demostración · Los datos son temporales y no se procesan pedidos ni pagos
          reales.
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
          <button
            className="mobile-nav-button"
            type="button"
            onClick={() => setModal("orders")}
          >
            <Icon name="clock" size={20} />
            <span>Pedidos</span>
          </button>
          <button
            className="mobile-nav-button"
            type="button"
            onClick={() => setModal("profile")}
          >
            <Icon name="user" size={20} />
            <span>Perfil</span>
          </button>
        </nav>
      )}
      {user.role === "usuario" && (
        <button
          className="floating-cart"
          aria-label={`Revisar carrito con ${quantity} ${quantity === 1 ? "producto" : "productos"}, total ${money(subtotal + shipping)}`}
          onClick={() => setModal("cart")}
        >
          <span className="floating-cart-icon">
            <Icon name="bag" size={21} />
          </span>
        </button>
      )}
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={18} />
          {toast}
        </div>
      )}

      {user.role === "caja" && (
        <>
          <header className="cashier-page-header">
            <a className="brand" href="#" aria-label="Brasa y Fuego panel de caja">
              <span className="brand-mark">
                <Icon name="bag" size={25} />
              </span>
              <span>
                BRASA<span className="amp">&</span>FUEGO<small>PANEL DE CAJA</small>
              </span>
            </a>
            <button className="text-button" onClick={() => void logout()}>
              Cerrar sesión <Icon name="arrow" size={16} />
            </button>
          </header>
          <main className="cashier-dashboard">
            <div className="cashier-title">
              <span className="eyebrow">GESTIÓN DE PEDIDOS</span>
              <h1>Panel de caja</h1>
              <p>Gestiona pedidos de clientes y actualiza su avance hasta la entrega.</p>
              {cashierStorageError && (
                <p className="cashier-storage-warning" role="alert">
                  {cashierStorageError}
                </p>
              )}
            </div>
            <section className="cash-close-card" aria-label="Cierre de caja">
              <button
                className="primary"
                onClick={() => setCashCloseModalOpen(true)}
              >
                Cierre de caja <Icon name="arrow" size={17} />
              </button>
            </section>
            <section className="cashier-orders">
              <div className="cashier-section-heading">
                <div>
                  <h2>Pedidos</h2>
                  <p>{cashierOrders.length} pedidos registrados</p>
                </div>
              </div>
              {cashierOrders.length === 0 ? (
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
                                  {cashierStatusLabel[order.status]}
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
                                  <div>
                                    <dt>Modo de pago</dt>
                                    <dd>{order.payment || "No especificado"}</dd>
                                  </div>
                                </dl>
                                {order.status === "new" && (
                                  <button
                                    className="primary cashier-order-action"
                                    onClick={() => updateCashierOrder(order.id, "accepted")}
                                  >
                                    Aceptar pedido <Icon name="check" size={17} />
                                  </button>
                                )}
                                {order.status === "accepted" && (
                                  <div className="cashier-order-actions">
                                    <a
                                      className="secondary cashier-whatsapp"
                                      href={`https://wa.me/?text=${encodeURIComponent(
                                        `Hola, solicito un motorizado para el pedido #${String(order.id).slice(-6)}. Cliente: ${order.customer}. Teléfono: ${order.phone}. Dirección: ${order.address}. Pedido: ${order.summary}. Pago: ${order.payment || "No especificado"}. Total: ${money(order.total)}.`,
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      Solicitar motorizado por WhatsApp
                                    </a>
                                    <button
                                      className="primary cashier-order-action"
                                      onClick={() => updateCashierOrder(order.id, "riderRequested")}
                                    >
                                      Marcar motorizado solicitado
                                    </button>
                                  </div>
                                )}
                                {order.status === "riderRequested" && (
                                  <button
                                    className="primary cashier-order-action"
                                    onClick={() => updateCashierOrder(order.id, "onTheWay")}
                                  >
                                    Marcar pedido en camino <Icon name="bike" size={17} />
                                  </button>
                                )}
                                {order.status === "onTheWay" && (
                                  <button
                                    className="primary cashier-order-action"
                                    onClick={() => updateCashierOrder(order.id, "delivered")}
                                  >
                                    Marcar pedido entregado <Icon name="check" size={17} />
                                  </button>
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
                  <span className="eyebrow">BRASA & FUEGO · CAJA</span>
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
                  <button
                    className="secondary"
                    onClick={() => setCashCloseModalOpen(false)}
                  >
                    Volver
                  </button>
                  <button
                    className="primary"
                    disabled={!deliveredOrders.length}
                    onClick={() => {
                      window.print();
                      closeCash();
                      setCashCloseModalOpen(false);
                    }}
                  >
                    Imprimir cierre <Icon name="check" size={17} />
                  </button>
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {(hasManagementLayout || modal) && (
        <>
          {hasManagementLayout && (
            <header className="admin-page-header">
              <a
                className="brand"
                href="#"
                aria-label={`Brasa y Fuego ${user.role === "gerente" ? "gerencia" : "administración"}`}
              >
                <span className="brand-mark">
                  <Icon name={user.role === "gerente" ? "user" : "flame"} size={27} />
                </span>
                <span>
                  BRASA<span className="amp">&</span>FUEGO
                  <small>{user.role === "gerente" ? "PANEL GERENTE" : "ADMINISTRACIÓN"}</small>
                </span>
              </a>
              <button
                className="text-button"
                onClick={() => void logout()}
              >
                Cerrar sesión <Icon name="arrow" size={16} />
              </button>
            </header>
          )}
        <main
          className={hasManagementLayout ? "admin-page-content" : "modal-backdrop"}
          onClick={hasManagementLayout ? undefined : () => setModal(null)}
        >
          <section
            className={
              hasManagementLayout
                ? "admin-panel-view"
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
            role={hasManagementLayout ? undefined : "dialog"}
            aria-modal={hasManagementLayout ? undefined : true}
            aria-label={
              hasManagementLayout
                ? undefined
                : modal === "cart"
                  ? "Tu carrito"
                  : modal === "orders"
                    ? "Mis pedidos"
                    : modal === "profile"
                      ? "Perfil del cliente"
                      : "Completar pedido"
            }
            onClick={hasManagementLayout ? undefined : (e) => e.stopPropagation()}
          >
            {!hasManagementLayout && (
              <button className="modal-close" onClick={() => setModal(null)} aria-label="Cerrar">
                <Icon name="close" />
              </button>
            )}
            {modal === "profile" && (
              <>
                <span className="eyebrow">TUS DATOS PARA EL PEDIDO</span>
                <h2>Mi perfil</h2>
                <p className="modal-description">
                  Guarda tus datos en este navegador para completar tus pedidos más rápido.
                </p>
                <form className="form-stack" onSubmit={saveProfile}>
                  <div className="form-row">
                    <label>
                      Nombres
                      <input
                        required
                        value={details.name}
                        onChange={(event) =>
                          setDetails({ ...details, name: event.target.value })
                        }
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
                      value={details.phone}
                      onChange={(event) => setDetails({ ...details, phone: event.target.value })}
                      placeholder="Ej. 987 654 321"
                      autoComplete="tel"
                    />
                  </label>
                  {profileStorageError && (
                    <p className="form-error" role="alert">
                      {profileStorageError}
                    </p>
                  )}
                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setModal(null)}
                    >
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
                  Consulta el estado de los pedidos asociados al celular de tu perfil.
                </p>
                {!customerPhone ? (
                  <div className="customer-orders-empty">
                    <Icon name="user" size={26} />
                    <p>Completa tu perfil para asociar y consultar tus pedidos.</p>
                    <button className="secondary" onClick={() => setModal("profile")}>
                      Completar perfil
                    </button>
                  </div>
                ) : customerOrders.length ? (
                  <div className="customer-orders-list">
                    {customerOrders.map((order) => {
                      const currentTrackingIndex = customerTrackingSteps.findIndex(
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
                                {cashierStatusLabel[order.status]}
                              </span>
                            </div>
                            <strong>{money(order.total)}</strong>
                          </div>
                          <p>{order.summary}</p>
                          <p className="customer-order-tracking-title">Seguimiento del pedido</p>
                          <ol className="customer-order-tracking" aria-label="Estados del pedido">
                            {customerTrackingSteps.map((trackingStep, index) => {
                              const isComplete = index <= currentTrackingIndex;
                              const isCurrent = index === currentTrackingIndex;
                              return (
                                <li
                                  className={`customer-order-tracking-step ${isComplete ? "complete" : ""} ${isCurrent ? "current" : ""}`}
                                  aria-current={isCurrent ? "step" : undefined}
                                  key={trackingStep.status}
                                >
                                  <span className="customer-order-tracking-marker" aria-hidden="true">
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
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="customer-orders-empty">
                    <Icon name="bag" size={26} />
                    <p>Aún no hay pedidos asociados a este número de celular.</p>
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
                    <form
                      className="form-stack"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (step === 3) {
                          const orderedItems = items
                            .map((product) => `${cart[product.id]} x ${product.name}`)
                            .join(", ");
                          addCashierOrder({
                            customer: `${details.name} ${details.surname}`.trim(),
                            phone: details.phone,
                            address: delivery
                              ? [details.address, details.reference].filter(Boolean).join(" · ")
                              : "Recojo en el local",
                            summary: orderNote.trim()
                              ? `${orderedItems} · Nota: ${orderNote.trim()}`
                              : orderedItems,
                            total: subtotal + shipping,
                            payment,
                          });
                          notify("Pedido enviado al panel de Caja.");
                          setStep(4);
                        } else setStep(step + 1);
                      }}
                    >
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
                              value={details.phone}
                              onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                              placeholder="Ej. 987 654 321"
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
                                  onChange={(e) =>
                                    setDetails({ ...details, reference: e.target.value })
                                  }
                                  placeholder="Departamento, piso o punto de referencia"
                                />
                              </label>
                              <div className="info-box">
                                <Icon name="clock" size={19} />
                                <span>
                                  Tiempo estimado: <b>35–50 minutos</b>
                                  <br />
                                  Envío: {money(shipping)} · Sujeto a cobertura.
                                </span>
                              </div>
                              <div className="info-box live-tracking-note">
                                <Icon name="bike" size={19} />
                                <span>
                                  <b>Seguimiento del pedido</b>
                                  <br />
                                  Consulta los cambios de estado desde Mis pedidos. No incluye
                                  ubicación GPS en vivo.
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="info-box">
                              <Icon name="bag" size={24} />
                              <span>
                                <b>Recojo en el local</b>
                                <br />
                                La dirección y el horario se confirmarán cuando el restaurante esté
                                conectado. No acudas al local con este pedido de prueba.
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
                                  src={`/pago/${method.toLowerCase()}.png`}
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
                              <span>{money(shipping)}</span>
                            </div>
                            <div>
                              <b>Total del pedido</b>
                              <strong>{money(subtotal + shipping)}</strong>
                            </div>
                          </div>
                          <div className="demo-box">
                            <b>Pedido para Caja</b>
                            <p>
                              Al finalizar, el pedido aparecerá en el panel de Caja. Esta demo no
                              procesa pagos.
                            </p>
                          </div>
                        </>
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
                        <button className="primary" type="submit">
                          {step === 3 ? "Finalizar pedido de prueba" : "Continuar"}
                          <Icon name="arrow" size={17} />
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
                      para la vida real.
                    </h2>
                    <p>
                      {details.name}, tu pedido se envió a Caja por{" "}
                      <b>{money(subtotal + shipping)}</b>, con pago en {payment}.
                    </p>
                    <div className="demo-box">
                      El personal de Caja ya puede aceptar y gestionar este pedido. No se ha
                      realizado ningún cobro; los datos son temporales en esta demostración.
                    </div>
                    <button
                      className="primary"
                      onClick={() => {
                        setCart({});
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
                  Invita cuentas nuevas de Caja o administrador, o asigna uno de esos roles a una
                  cuenta existente usando su correo.
                </p>
                <section className="manager-account-section" aria-labelledby="manager-accounts-title">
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
                          else setStaffRole("cashier");
                        }}
                      >
                        <option value="cashier">Caja</option>
                        <option value="admin">Administrador</option>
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
                      <p>Solo se muestran las cuentas de Caja y Administrador.</p>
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
                      Aún no hay cuentas de Caja o Administrador asignadas.
                    </p>
                  ) : (
                    <div className="manager-account-list">
                      {staffAccounts.map((account) => (
                        <article className="manager-account-row" key={account.id}>
                          <div className="manager-account-identity">
                            <strong>
                              {[account.first_name, account.last_name].filter(Boolean).join(" ") ||
                                "Sin nombre"}
                            </strong>
                            <span>{account.email || "Cuenta de Google"}</span>
                            <small>
                              Registrada{" "}
                              {new Date(account.created_at).toLocaleDateString("es-PE")}
                            </small>
                          </div>
                          <span className="manager-role-badge">
                            {account.role === "cashier" ? "Caja" : "Administrador"}
                          </span>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
            {user.role === "admin" && (
              <>
                <span className="eyebrow">PANEL DE ADMINISTRADOR · DEMO</span>
                <h2>Administra tu carta.</h2>
                <p className="modal-description">
                  Gestiona la carta. Los cambios son temporales.
                </p>
                <div className="admin-grid">
                  <div>
                    <h3>{editing ? "Editar producto" : "Agregar producto"}</h3>
                    <form key={editing?.id || "new"} onSubmit={saveProduct} className="form-stack">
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
                        Imagen del producto
                        <input
                          type="file"
                          name="image"
                          accept="image/*"
                          required={!editing}
                          onChange={async (event) => {
                            const file = event.currentTarget.files?.[0];
                            setImageError("");
                            if (!file) return;
                            if (!file.type.startsWith("image/")) {
                              setImagePreview(null);
                              setImageError("Selecciona un archivo de imagen válido.");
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
                          <img src={p.image} alt="" />
                          <div>
                            <b>{p.name}</b>
                            <span>{money(p.price)}</span>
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
                            onClick={() => {
                              if (window.confirm(`¿Eliminar ${p.name} de esta demostración?`)) {
                                setProducts((ps) => ps.filter((x) => x.id !== p.id));
                                setCart((c) => {
                                  const next = { ...c };
                                  delete next[p.id];
                                  return next;
                                });
                                if (editing?.id === p.id) {
                                  setEditing(null);
                                  setImagePreview(null);
                                  setImageError("");
                                }
                              }
                            }}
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
          </section>
        </main>
        </>
      )}
    </div>
  );
}
