const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim();
const supabaseAnonKey = (
  process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
)?.trim();

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Configura SUPABASE_URL y SUPABASE_ANON_KEY antes de ejecutar el script.");
}

const endpoint = new URL("/rest/v1/products?select=id&limit=1", supabaseUrl);
const response = await fetch(endpoint, {
  headers: {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
  },
});

if (!response.ok) {
  const details = await response.text();
  throw new Error(`La consulta a Supabase falló (${response.status}): ${details}`);
}

console.log(`Consulta de actividad a Supabase completada: ${new Date().toISOString()}`);
