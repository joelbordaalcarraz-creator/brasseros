import { createClient } from "npm:@supabase/supabase-js@2";

type StaffRole = "admin" | "cashier" | "delivery";

const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

function response(
  body: Record<string, string>,
  status: number,
  origin: string,
): Response {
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
    console.error("manage-staff: missing Supabase function environment variables");
    return response({ error: "La función no está configurada en Supabase." }, 500, origin);
  }

  const authorization = request.headers.get("authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    return response({ error: "Inicia sesión para gestionar cuentas." }, 401, origin);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return response({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);
  }

  const { data: managerProfile, error: profileError } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError || managerProfile?.role !== "manager") {
    return response({ error: "Solo el gerente puede gestionar cuentas de personal." }, 403, origin);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return response({ error: "El cuerpo de la solicitud debe ser JSON válido." }, 400, origin);
  }

  if (typeof payload !== "object" || payload === null || !("email" in payload) || !("role" in payload)) {
    return response({ error: "Indica el correo y el rol de la cuenta." }, 400, origin);
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const role = payload.role;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response({ error: "Ingresa un correo electrónico válido." }, 400, origin);
  }
  if (role !== "admin" && role !== "cashier" && role !== "delivery") {
    return response(
      { error: "Solo se pueden asignar los roles Administrador, Caja o Repartidor." },
      400,
      origin,
    );
  }
  const staffRole: StaffRole = role;

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: existingProfile, error: lookupError } = await adminClient
    .from("profiles")
    .select("id, role")
    .eq("email", email)
    .maybeSingle();
  if (lookupError) {
    console.error("manage-staff: profile lookup failed", lookupError.message);
    return response({ error: "No se pudo verificar si el correo ya tiene una cuenta." }, 500, origin);
  }

  if (existingProfile) {
    if (!["customer", "cashier", "admin", "delivery"].includes(existingProfile.role)) {
      return response({ error: "Esta cuenta no se puede modificar desde el panel gerente." }, 409, origin);
    }

    const { error: updateError } = await adminClient
      .from("profiles")
      .update({ role: staffRole })
      .eq("id", existingProfile.id);
    if (updateError) {
      console.error("manage-staff: role assignment failed", updateError.message);
      return response({ error: "No se pudo asignar el rol a la cuenta." }, 500, origin);
    }

    return response({ action: "assigned", email, role: staffRole }, 200, origin);
  }

  const { data: inviteData, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
    email,
  );
  if (inviteError) {
    console.error("manage-staff: invitation failed", inviteError.message);
    return response(
      {
        error:
          "No se pudo enviar la invitación. Si el correo ya tenía cuenta, ejecuta el esquema actualizado para sincronizar sus perfiles.",
      },
      400,
      origin,
    );
  }

  if (!inviteData.user) {
    return response(
      { error: "Supabase aceptó la invitación, pero no devolvió la cuenta creada." },
      500,
      origin,
    );
  }

  const { data: invitedProfile, error: roleError } = await adminClient
    .from("profiles")
    .update({ role: staffRole })
    .eq("id", inviteData.user.id)
    .select("id")
    .maybeSingle();
  if (roleError || !invitedProfile) {
    console.error("manage-staff: invited account role assignment failed", roleError?.message);
    return response(
      {
        error:
          "Se creó la invitación, pero no se pudo asignar el rol. Ejecuta el esquema actualizado y vuelve a enviar el correo desde el panel.",
      },
      500,
      origin,
    );
  }

  return response({ action: "invited", email, role: staffRole }, 200, origin);
});
