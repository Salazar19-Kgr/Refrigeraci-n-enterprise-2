// Sirve la web y, una vez al día, consulta Supabase para que el proyecto nunca se pause por inactividad.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(mantenerActivo(env));
  },
};

async function mantenerActivo(env) {
  for (const tabla of ["servicios", "productos", "resenas"]) {
    try {
      const r = await fetch(env.SUPABASE_URL + "/rest/v1/" + tabla + "?select=id&limit=1", {
        headers: { apikey: env.SUPABASE_KEY },
      });
      console.log("Supabase activo:", tabla, r.status);
    } catch (e) {
      console.log("Error al consultar", tabla, String(e));
    }
  }
}
