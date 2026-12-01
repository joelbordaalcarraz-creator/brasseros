import { createClient } from "npm:@supabase/supabase-js@2";

const bucket = "product-images";
const maxFileBytes = 5 * 1024 * 1024;
const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);
const mimeExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function response(body: Record<string, string>, status: number, origin: string): Response {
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

function hasExpectedSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }
  return false;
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
    console.error("product-images: missing Supabase function environment variables");
    return response({ error: "La función no está configurada en Supabase." }, 500, origin);
  }

  const accessToken = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    return response({ error: "Inicia sesión con una cuenta administradora." }, 401, origin);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return response({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);
  }

  const { data: profile, error: profileError } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("product-images: profile lookup failed", profileError.message);
    return response({ error: "No se pudo verificar la cuenta." }, 500, origin);
  }
  if (profile?.role !== "admin") {
    return response({ error: "Solo una cuenta administradora puede subir imágenes." }, 403, origin);
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxFileBytes + 65536) {
    return response({ error: "La imagen supera el límite de 5 MB." }, 413, origin);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return response({ error: "Envía la imagen como formulario multipart válido." }, 400, origin);
  }
  const file = formData.get("image");
  if (!(file instanceof File)) {
    return response({ error: "No se encontró el archivo de imagen." }, 400, origin);
  }
  if (file.size === 0) {
    return response({ error: "El archivo de imagen está vacío." }, 400, origin);
  }
  if (file.size > maxFileBytes) {
    return response({ error: "La imagen supera el límite de 5 MB." }, 413, origin);
  }

  const extension = mimeExtensions[file.type];
  if (!extension) {
    return response({ error: "Solo se permiten imágenes JPG, PNG o WebP." }, 415, origin);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasExpectedSignature(bytes, file.type)) {
    return response(
      { error: "El contenido no coincide con el tipo de imagen declarado." },
      415,
      origin,
    );
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const path = `products/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await adminClient.storage.from(bucket).upload(path, bytes, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) {
    console.error("product-images: storage upload failed", uploadError.message);
    return response({ error: "No se pudo guardar la imagen en Storage." }, 500, origin);
  }

  return response({ path }, 201, origin);
});
