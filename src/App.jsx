import { useEffect, useState } from "react";
import { motion, MotionConfig, useScroll, useSpring } from "framer-motion";
import { supabase } from "./supabase";
import Admin from "./Admin";
import Login from "./Login";
import Footer from "./Legal";
import SolicitudNueva, { preguntar } from "./Solicitud";

const rev = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
};
const ICONO = { "Aires split": "🌬️", "Aires de ventana": "🌬️", Neveras: "🧊", Lavadoras: "🫧", Secadoras: "♨️", "Instalación": "🔧", Mantenimiento: "🧰", "Reparación": "🛠️", "Diagnóstico": "🔍" };
const PALABRAS = ["Instalación", "Mantenimiento", "Reparación", "Tienda oficial"];
const LINKS = [["servicios", "Servicios"], ["catalogo", "Catálogo"], ["tienda", "Tienda"]];

// Cambia el tema de color según la sección que cruza el centro de la pantalla
function useTema(dep) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) document.body.dataset.tema = e.target.dataset.tema || ""; }),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    document.querySelectorAll("[data-tema]").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [dep]);
}

const Fondo = () => (
  <div className="fondo"><div className="blob b1" /><div className="blob b2" /></div>
);

function Progreso() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX: x }} className="fixed top-0 inset-x-0 h-1 origin-left bg-cian z-50" />;
}

function Nav() {
  return (
    <nav className="fixed top-2 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-5 rounded-full px-5 py-2 text-sm backdrop-blur-md bg-black/40 border border-white/10">
        <a href="#inicio" className="font-bold text-cian">Refrigeración Enterprise</a>
        {LINKS.map(([h, t]) => <a key={h} href={"#" + h} className="hidden sm:block text-slate-300 hover:text-cian">{t}</a>)}
        <a href="#solicitud" className="bg-cian text-black px-3 py-0.5 rounded-full font-semibold">Contacto</a>
      </div>
    </nav>
  );
}

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % PALABRAS.length), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <section id="inicio" data-tema="" className="min-h-screen flex items-center px-6 pt-24">
      <div className="max-w-5xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl md:text-8xl font-black leading-[1.02]"
          style={{ backgroundImage: "linear-gradient(90deg,#fff 30%,rgb(var(--ac)))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
        >
          Tu equipo<br />en las mejores manos
        </motion.h1>
        <div className="h-10 mt-6 overflow-hidden text-2xl font-semibold text-cian">
          <motion.span key={i} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }} className="block">{PALABRAS[i]}</motion.span>
        </div>
        <motion.div {...rev} className="mt-8 flex gap-3 flex-wrap">
          <a href="#solicitud" className="px-7 py-3 rounded-full bg-cian text-black font-semibold glow">Solicitar servicio</a>
          <a href="#servicios" className="px-7 py-3 rounded-full border border-white/25">Ver servicios</a>
        </motion.div>
        <div className="mt-12 flex gap-3 flex-wrap">
          {["Diagnóstico preciso", "Repuestos originales", "Instalación profesional"].map((t, n) => (
            <span key={t} className="chip" style={{ animationDelay: -n * 1.3 + "s" }}>{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const L = ["Instalación", "Mantenimiento", "Reparación", "Diagnóstico", "Tienda oficial", "Atención personalizada"];
  return (
    <div className="overflow-hidden py-5 border-y border-white/10">
      <div className="marq">
        {[...L, ...L].map((t, i) => <span key={i} className="text-xl font-bold text-white/40 whitespace-nowrap">{t} <span className="text-cian">✦</span></span>)}
      </div>
    </div>
  );
}

function Seccion({ id, tema, titulo, sub, children }) {
  return (
    <section id={id} data-tema={tema} className="px-6 py-24 max-w-6xl mx-auto scroll-mt-16">
      <motion.h2 {...rev} className="text-3xl md:text-5xl font-extrabold">{titulo}</motion.h2>
      {sub && <motion.p {...rev} className="mt-3 text-slate-300 max-w-xl">{sub}</motion.p>}
      {children}
    </section>
  );
}

function useDatos(tabla, tipo) {
  const [l, setL] = useState(null);
  useEffect(() => {
    let q = supabase.from(tabla).select("*").order("created_at", { ascending: false });
    if (tipo) q = q.eq("tipo", tipo);
    q.then(({ data }) => setL(data || []));
  }, []);
  return l;
}

function Tarjeta({ p, i, boton, accion }) {
  return (
    <motion.article {...rev} transition={{ ...rev.transition, delay: Math.min(i, 5) * 0.07 }} whileHover={{ y: -6 }} className="card overflow-hidden flex flex-col">
      <div className="h-44 grid place-items-center text-6xl" style={{ backgroundImage: "linear-gradient(135deg,rgb(var(--ac)/.35),rgb(var(--ac)/.05))" }}>
        {p.imagen_url ? <img src={p.imagen_url} alt={p.nombre} loading="lazy" className="h-full w-full object-cover" /> : ICONO[p.categoria] || "🛠️"}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <span className="text-xs text-cian">{p.categoria}</span>
        <h3 className="text-lg font-bold mt-1">{p.nombre}</h3>
        <p className="text-sm text-slate-400 mt-1 flex-1">{p.descripcion}</p>
        <div className="flex justify-between items-center mt-4 gap-3">
          <b className="text-lg">{p.precio || "Consultar"}</b>
          <button onClick={() => accion(p)} className="px-4 py-1.5 rounded-full bg-cian text-black text-sm font-semibold">{boton}</button>
        </div>
      </div>
    </motion.article>
  );
}

function Grilla({ tabla, tipo, boton, prefijo, vacio }) {
  const l = useDatos(tabla, tipo);
  const [cat, setCat] = useState("Todos");
  if (!l) return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">{[0, 1, 2].map((n) => <div key={n} className="card h-72 animate-pulse" />)}</div>;
  if (!l.length) return <p className="mt-10 text-slate-400">{vacio}</p>;
  const cats = ["Todos", ...new Set(l.map((p) => p.categoria))];
  return (
    <>
      {cats.length > 2 && (
        <div className="flex gap-2 flex-wrap mt-8">
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={"px-4 py-1.5 rounded-full border text-sm " + (cat === c ? "bg-cian text-black border-cian" : "border-white/20")}>{c}</button>)}
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {l.filter((p) => cat === "Todos" || p.categoria === cat).map((p, i) => (
          <Tarjeta key={p.id} p={p} i={i} boton={boton} accion={(x) => preguntar({ nombre: x.nombre, categoria: prefijo })} />
        ))}
      </div>
    </>
  );
}

function Resenas() {
  const [l, setL] = useState([]);
  const [f, setF] = useState({ nombre: "", calificacion: 5, comentario: "" });
  const [ok, setOk] = useState(false);
  useEffect(() => {
    supabase.from("resenas").select("*").order("created_at", { ascending: false }).limit(6).then(({ data }) => setL(data || []));
  }, []);
  async function enviar(e) {
    e.preventDefault();
    const { error } = await supabase.from("resenas").insert({ ...f, calificacion: Number(f.calificacion) });
    if (!error) setOk(true);
  }
  return (
    <>
      <div className="grid md:grid-cols-3 gap-5 mt-10">
        {l.map((r) => (
          <motion.div key={r.id} {...rev} className="card p-5">
            <div className="text-yellow-300">{"★".repeat(r.calificacion)}</div>
            <p className="text-sm mt-2 text-slate-300">{r.comentario}</p>
            <b className="block mt-3 text-cian text-sm">{r.nombre}</b>
          </motion.div>
        ))}
      </div>
      {!l.length && <p className="mt-6 text-slate-400">Sé el primero en dejar tu reseña.</p>}
      {ok ? <p className="mt-8 text-cian">¡Gracias! Tu reseña se publicará cuando sea aprobada.</p> : (
        <form onSubmit={enviar} className="glass p-5 mt-8 max-w-xl space-y-3">
          <b>Deja tu reseña</b>
          <input required placeholder="Tu nombre" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
          <select value={f.calificacion} onChange={(e) => setF({ ...f, calificacion: e.target.value })}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
          </select>
          <textarea required rows={3} placeholder="Cuéntanos tu experiencia" value={f.comentario} onChange={(e) => setF({ ...f, comentario: e.target.value })} />
          <button className="px-6 py-2.5 rounded-xl bg-cian text-black font-semibold">Publicar reseña</button>
        </form>
      )}
    </>
  );
}

export default function App() {
  const [login, setLogin] = useState(false);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { supabase.auth.getSession().then(({ data }) => setAdmin(!!data.session)); }, []);
  useTema(admin);
  if (admin) {
    return (
      <MotionConfig reducedMotion="user">
        <Fondo />
        <Admin salir={async () => { await supabase.auth.signOut(); setAdmin(false); }} />
      </MotionConfig>
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <Fondo /><Progreso /><Nav />
      <main>
        <Hero />
        <Marquee />
        <Seccion id="servicios" tema="atardecer" titulo="Reparaciones con precio claro" sub="Elige el servicio que necesitas y te confirmamos el precio final antes de empezar.">
          <Grilla tabla="servicios" boton="Solicitar" prefijo="Servicio" vacio="Estamos preparando la lista de servicios." />
        </Seccion>
        <Seccion id="catalogo" tema="oceano" titulo="Catálogo de equipos" sub="Equipos de alta eficiencia para tu hogar, negocio o industria.">
          <Grilla tabla="productos" tipo="catalogo" boton="Consultar" prefijo="Catálogo" vacio="Pronto agregaremos equipos al catálogo." />
        </Seccion>
        <Seccion id="tienda" tema="lima" titulo="Tienda oficial" sub="Solo productos de Refrigeración Enterprise, sin vendedores externos.">
          <Grilla tabla="productos" tipo="marketplace" boton="Comprar" prefijo="Compra en tienda" vacio="Muy pronto publicaremos los productos de la tienda." />
        </Seccion>
        <div data-tema="rosa"><SolicitudNueva /></div>
        <Seccion id="resenas" tema="rosa" titulo="Lo que dicen nuestros clientes">
          <Resenas />
        </Seccion>
      </main>
      <Footer abrirAdmin={() => setLogin(true)} />
      {login && <Login cerrar={() => setLogin(false)} entrar={() => { setLogin(false); setAdmin(true); }} />}
    </MotionConfig>
  );
}
