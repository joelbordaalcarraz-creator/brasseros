import { createClient } from "npm:@supabase/supabase-js@2";

type Coordinates = { latitude: number; longitude: number };
type OrderItem = { product_id: number; quantity: number };

const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);
const restaurantOrigin: Coordinates = {
  latitude: -13.158810620682432,
  longitude: -74.22369726780046,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function response(body: unknown, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Origin": origin,
      "Content-Type": "application/json",
      Vary: "Origin",
    },
  });
}

function coordinatesFrom(value: Record<string, unknown>): Coordinates | null {
  const { latitude, longitude } = value;
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return { latitude, longitude };
}

function deliveryQuote(distanceMeters: number) {
  const billableKilometers = Math.max(1, Math.ceil(distanceMeters / 1000));
  return {
    distanceMeters,
    billableKilometers,
    fee: 4 + billableKilometers,
  };
}

async function getRoadDistanceMeters(destination: Coordinates, apiKey: string): Promise<number> {
  const routeResponse = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "routes.distanceMeters",
    },
    body: JSON.stringify({
      origin: { location: { latLng: restaurantOrigin } },
      destination: { location: { latLng: destination } },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_UNAWARE",
      computeAlternativeRoutes: false,
      languageCode: "es-PE",
      units: "METRIC",
    }),
  });

  if (!routeResponse.ok) {
    const details = await routeResponse.text();
    console.error("customer-orders: Google Routes request failed", routeResponse.status, details);
    throw new Error(
      "No se pudo calcular la ruta. Verifica la clave y la activación de Routes API.",
    );
  }

  const data: unknown = await routeResponse.json();
  if (!isRecord(data) || !Array.isArray(data.routes) || data.routes.length === 0) {
    throw new Error("Google Maps no encontró una ruta en auto para esa ubicación.");
  }
  const firstRoute = data.routes[0];
  if (!isRecord(firstRoute)) {
    throw new Error("Google Maps devolvió una ruta con formato no válido.");
  }
  const distanceMeters = firstRoute.distanceMeters;
  if (
    typeof distanceMeters !== "number" ||
    !Number.isSafeInteger(distanceMeters) ||
    distanceMeters < 0
  ) {
    throw new Error("Google Maps devolvió una distancia no válida.");
  }
  return distanceMeters;
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  if (!allowedOrigins.has(origin)) {
    return new Response(JSON.stringify({ error: "Origen no autorizado." }), {
      status: 403,
      headers: { "Content-Type": "application/json", Vary: "Origin" },
    });
  }

  if (request.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Origin": origin,
        Vary: "Origin",
      },
    });
  }
  if (request.method !== "POST") {
    return response({ error: "Método no permitido." }, 405, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("customer-orders: missing Supabase function environment variables");
    return response({ error: "La función no está configurada en Supabase." }, 500, origin);
  }

  const authorization = request.headers.get("authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    return response({ error: "Inicia sesión con una cuenta de cliente." }, 401, origin);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return response({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);
  }

  const { data: customerProfile, error: profileError } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("customer-orders: customer profile lookup failed", profileError.message);
    return response({ error: "No se pudo verificar la cuenta de cliente." }, 500, origin);
  }
  if (customerProfile?.role !== "customer") {
    return response({ error: "Solo una cuenta de cliente puede realizar pedidos." }, 403, origin);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return response({ error: "El cuerpo de la solicitud debe ser JSON válido." }, 400, origin);
  }
  if (!isRecord(payload)) {
    return response({ error: "La solicitud no tiene un formato válido." }, 400, origin);
  }

  if (payload.action === "quote") {
    const routesApiKey = Deno.env.get("GOOGLE_ROUTES_API_KEY");
    if (!routesApiKey) {
      console.error("customer-orders: GOOGLE_ROUTES_API_KEY is not configured");
      return response(
        { error: "La cotización por ruta no está configurada en Supabase." },
        500,
        origin,
      );
    }
    const destination = coordinatesFrom(payload);
    if (!destination) {
      return response({ error: "Marca una ubicación GPS válida para el delivery." }, 400, origin);
    }

    try {
      const distanceMeters = await getRoadDistanceMeters(destination, routesApiKey);
      return response(deliveryQuote(distanceMeters), 200, origin);
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo calcular la ruta.";
      return response({ error: message }, 502, origin);
    }
  }

  if (payload.action !== "submit") {
    return response({ error: "La acción de pedido no es válida." }, 400, origin);
  }

  const firstName = typeof payload.firstName === "string" ? payload.firstName.trim() : "";
  const lastName = typeof payload.lastName === "string" ? payload.lastName.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const fulfillment = payload.fulfillment;
  const address = typeof payload.address === "string" ? payload.address.trim() : "";
  const reference = typeof payload.reference === "string" ? payload.reference.trim() : "";
  const notes = typeof payload.notes === "string" ? payload.notes.trim() : "";
  const payment = payload.payment;
  const items = payload.items;

  if (!firstName || !/^[0-9]{9}$/.test(phone)) {
    return response({ error: "Ingresa tu nombre y un celular de 9 dígitos." }, 400, origin);
  }
  if (fulfillment !== "delivery" && fulfillment !== "pickup") {
    return response({ error: "Selecciona delivery o recojo en el local." }, 400, origin);
  }
  if (fulfillment === "delivery" && (!address || !reference)) {
    return response(
      { error: "La dirección y la referencia de entrega son obligatorias." },
      400,
      origin,
    );
  }
  if (payment !== "yape" && payment !== "plin" && payment !== "visa" && payment !== "cash") {
    return response({ error: "El medio de pago seleccionado no es válido." }, 400, origin);
  }
  if (!Array.isArray(items) || items.length === 0) {
    return response(
      { error: "Agrega al menos un producto antes de finalizar el pedido." },
      400,
      origin,
    );
  }

  const orderItems: OrderItem[] = [];
  for (const item of items) {
    if (!isRecord(item)) {
      return response({ error: "Uno de los productos del pedido no es válido." }, 400, origin);
    }
    const productId = item.productId;
    const quantity = item.quantity;
    if (
      typeof productId !== "number" ||
      !Number.isSafeInteger(productId) ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return response(
        { error: "El identificador o la cantidad de un producto no es válido." },
        400,
        origin,
      );
    }
    orderItems.push({ product_id: productId, quantity });
  }

  let coordinates: Coordinates | null = null;
  let distanceMeters: number | null = null;
  if (fulfillment === "delivery") {
    const routesApiKey = Deno.env.get("GOOGLE_ROUTES_API_KEY");
    if (!routesApiKey) {
      console.error("customer-orders: GOOGLE_ROUTES_API_KEY is not configured");
      return response(
        { error: "La cotización por ruta no está configurada en Supabase." },
        500,
        origin,
      );
    }
    coordinates = coordinatesFrom(payload);
    if (!coordinates) {
      return response({ error: "Marca una ubicación GPS válida para el delivery." }, 400, origin);
    }
    try {
      distanceMeters = await getRoadDistanceMeters(coordinates, routesApiKey);
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo calcular la ruta.";
      return response({ error: message }, 502, origin);
    }
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: orderId, error: orderError } = await adminClient.rpc("place_order", {
    p_customer_id: authData.user.id,
    p_delivery_distance_meters: distanceMeters,
    p_first_name: firstName,
    p_last_name: lastName,
    p_phone: phone,
    p_fulfillment: fulfillment,
    p_delivery_address: fulfillment === "delivery" ? address : "",
    p_delivery_reference: fulfillment === "delivery" ? reference : "",
    p_delivery_latitude: coordinates?.latitude ?? null,
    p_delivery_longitude: coordinates?.longitude ?? null,
    p_notes: notes,
    p_payment: payment,
    p_items: orderItems,
  });
  if (orderError) {
    console.error("customer-orders: order creation failed", orderError.message);
    return response({ error: orderError.message }, 400, origin);
  }
  if (
    (typeof orderId !== "number" && typeof orderId !== "string") ||
    !Number.isSafeInteger(Number(orderId))
  ) {
    console.error("customer-orders: place_order returned an invalid order id");
    return response(
      { error: "Supabase no devolvió un identificador de pedido válido." },
      500,
      origin,
    );
  }

  return response({ orderId: Number(orderId) }, 201, origin);
});
