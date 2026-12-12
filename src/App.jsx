import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useScroll, useSpring, useTransform } from "framer-motion";
import { supabase } from "./supabase";
import Admin from "./Admin";
import Login from "./Login";
import Footer from "./Legal";
import SolicitudNueva, { preguntar } from "./Solicitud";

const ease = [0.22, 1, 0.36, 1];
const ICONO = { "Aires split": "🌬️", "Aires de ventana": "🌬️", Neveras: "🧊", Lavadoras: "🫧", Secadoras: "♨️", "Instalación": "🔧", Mantenimiento: "🧰", "Reparación": "🛠️", "Diagnóstico": "🔍" };
const PALABRAS = ["Instalación", "Mantenimiento", "Reparación", "Tienda oficial"];
const LINKS = [["servicios", "Servicios"], ["catalogo", "Catálogo"], ["tienda", "Tienda"]];

function useDatos(tabla, tipo) {
  const [l, setL] = useState(null);
  useEffect(() => {
    let q = supabase.from(tabla).select("*").order("created_at", { ascending: false });
    if (tipo) q = q.eq("tipo", tipo);
    q.then(({ data }) => setL(data || []));
  }, []);
  return l;
}

function Pista({ texto, estilo }) {
  return (
    <motion.div style={estilo} className="absolute bottom-6 inset-x-0 flex justify-center pointer-events-none z-10">
      <div className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold bg-black/70 text-[#f1ece1] border border-white/15">
        {texto}
        <svg className="animate-bounce" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
      </div>
    </motion.div>
  );
}

function Progreso() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX: x }} className="fixed top-0 inset-x-0 h-1 origin-left bg-cian z-50" />;
}

function Nav() {
  return (
    <nav className="fixed top-2 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-5 rounded-full px-5 py-2 text-sm backdrop-blur-md bg-black/60 border border-white/10">
        <a href="#inicio" className="font-bold text-cian">Refrigeración Enterprise</a>
        {LINKS.map(([h, t]) => <a key={h} href={"#" + h} className="hidden sm:block text-[#f1ece1]/80 hover:text-cian">{t}</a>)}
        <a href="#solicitud" className="bg-cian text-black px-3 py-0.5 rounded-full font-semibold">Contacto</a>
      </div>
    </nav>
  );
}

// Inicio: el titular sube por líneas y, al bajar, un círculo naranja crece hasta ser el fondo de la siguiente sección
function Hero() {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % PALABRAS.length), 2400);
    return () => clearInterval(t);
  }, []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const disco = useTransform(p, [0, 1], [0.12, 3.4]);
  const ty = useTransform(p, [0, 1], ["0%", "-35%"]);
  const op = useTransform(p, [0, 0.55], [1, 0]);
  const pistaOp = useTransform(p, [0, 0.08], [1, 0]);
  return (
    <section ref={ref} id="inicio" className="relative h-[190vh] bg-[#101214]">
      <div className="sticky top-0 h-[100svh] overflow-hidden flex items-center px-6">
        <motion.div style={{ scale: disco, x: "-50%", y: "-50%" }} className="absolute left-1/2 top-[78%] w-[60vmax] h-[60vmax] rounded-full bg-[#ff5a1f]" />
        <motion.div style={{ y: ty, opacity: op }} className="relative max-w-6xl mx-auto w-full">
          <h1 className="font-display text-[clamp(3.6rem,14vw,11rem)] leading-[.92]">
            {["Tu equipo", "en las", "mejores manos"].map((t, n) => (
              <span key={t} className="block overflow-hidden pb-1">
                <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.15 * n, ease }}>{t}</motion.span>
              </span>
            ))}
          </h1>
          <div className="h-10 mt-6 overflow-hidden text-2xl font-extrabold text-cian">
            <motion.span key={i} initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }} className="block">{PALABRAS[i]}</motion.span>
          </div>
          <div className="mt-8 flex gap-3 flex-wrap">
            <a href="#solicitud" className="px-7 py-3 rounded-full bg-cian text-black font-bold glow">Solicitar servicio</a>
            <a href="#servicios" className="px-7 py-3 rounded-full border border-white/30">Ver servicios</a>
          </div>
        </motion.div>
        <Pista texto="Baja para descubrir" estilo={{ opacity: pistaOp }} />
      </div>
    </section>
  );
}

function Tarjeta({ p, i, boton, accion, oscuro }) {
  return (
    <motion.article
      initial={{ clipPath: "inset(0 0 100% 0)", y: 40 }}
      whileInView={{ clipPath: "inset(0 0 0% 0)", y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (i % 3) * 0.1, ease }}
      className={"group rounded-3xl overflow-hidden flex flex-col h-full " + (oscuro ? "bg-[#101214] text-[#f1ece1]" : "bg-white text-[#101214]")}
    >
      <div className="h-48 overflow-hidden grid place-items-center text-6xl bg-[#ff5a1f]/20">
        {p.imagen_url ? <img src={p.imagen_url} alt={p.nombre} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" /> : ICONO[p.categoria] || "🛠️"}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <span className="text-xs font-bold text-[#ff5a1f]">{p.categoria}</span>
        <h3 className="font-display text-2xl mt-1">{p.nombre}</h3>
        <p className="text-sm opacity-70 mt-1 flex-1">{p.descripcion}</p>
        <div className="flex justify-between items-center mt-4 gap-3">
          <b className="text-xl">{p.precio || "Consultar"}</b>
          <button onClick={() => accion(p)} className="px-4 py-2 rounded-full bg-[#ff5a1f] text-[#101214] text-sm font-bold">{boton}</button>
        </div>
      </div>
    </motion.article>
  );
}

// Servicios: la sección se queda fija y al bajar las tarjetas avanzan hacia el lado
function Servicios() {
  const l = useDatos("servicios");
  const box = useRef(null);
  const row = useRef(null);
  const [dx, setDx] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: box, offset: ["start start", "end end"] });
  const x = useTransform(p, [0, 1], [0, -dx]);
  const pistaOp = useTransform(p, [0, 0.05], [1, 0]);
  const fantasma = useTransform(p, [0, 1], ["8%", "-35%"]);
  useEffect(() => {
    if (!l || !row.current) return;
    const m = () => setDx(Math.max(0, row.current.scrollWidth - window.innerWidth));
    m();
    window.addEventListener("resize", m);
    return () => window.removeEventListener("resize", m);
  }, [l]);
  return (
    <section id="servicios" ref={box} style={{ height: `calc(100svh + ${dx}px)` }} className="relative bg-[#ff5a1f] text-[#101214]">
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center">
        <Pista texto="Sigue bajando: los servicios avanzan solos" estilo={{ opacity: pistaOp }} />
        <motion.div style={{ x: fantasma }} className="absolute top-16 left-0 font-display text-[24vw] leading-none whitespace-nowrap opacity-15 select-none pointer-events-none">Reparaciones</motion.div>
        <div className="relative px-6 max-w-6xl w-full mx-auto">
          <h2 className="font-display text-4xl md:text-6xl">Reparaciones con precio claro</h2>
          <p className="mt-2 max-w-md font-semibold">Elige el servicio y te confirmamos el precio final antes de empezar.</p>
        </div>
        {!l ? <div className="px-6 mt-8"><div className="h-72 w-72 rounded-3xl bg-black/20 animate-pulse" /></div>
          : !l.length ? <p className="px-6 mt-8 font-semibold">Estamos preparando la lista de servicios.</p>
          : (
            <motion.div ref={row} style={{ x }} className="relative flex gap-6 px-6 w-max mt-8 will-change-transform">
              {l.map((s, n) => (
                <div key={s.id} className="w-[78vw] md:w-[30vw] shrink-0">
                  <Tarjeta p={s} i={n} oscuro boton="Solicitar" accion={(v) => preguntar({ nombre: v.nombre, categoria: "Servicio" })} />
                </div>
              ))}
            </motion.div>
          )}
      </div>
    </section>
  );
}

function Catalogo() {
  const l = useDatos("productos", "catalogo");
  const [cat, setCat] = useState("Todos");
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const fantasma = useTransform(p, [0, 1], ["25%", "-45%"]);
  const cats = l ? ["Todos", ...new Set(l.map((x) => x.categoria))] : [];
  return (
    <section id="catalogo" ref={ref} className="relative overflow-hidden bg-[#f1ece1] text-[#101214] px-6 py-28">
      <motion.div style={{ x: fantasma }} className="absolute top-8 left-0 font-display text-[22vw] leading-none whitespace-nowrap text-[#101214]/10 select-none pointer-events-none">Catálogo de equipos</motion.div>
      <div className="relative max-w-6xl mx-auto">
        <h2 className="font-display text-5xl md:text-7xl max-w-3xl">Equipos para tu hogar o negocio</h2>
        <p className="mt-3 text-sm font-semibold opacity-70 max-w-md">Consejo: toca Consultar en cualquier equipo y te llevamos al formulario con el producto ya escrito.</p>
        {cats.length > 2 && (
          <div className="flex gap-2 flex-wrap mt-8">
            {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={"px-4 py-1.5 rounded-full border-2 text-sm font-bold " + (cat === c ? "bg-[#101214] text-[#f1ece1] border-[#101214]" : "border-[#101214]/30")}>{c}</button>)}
          </div>
        )}
        {!l ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">{[0, 1, 2].map((n) => <div key={n} className="h-72 rounded-3xl bg-black/10 animate-pulse" />)}</div>
          : !l.length ? <p className="mt-10 font-semibold">Pronto agregaremos equipos al catálogo.</p>
          : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
              {l.filter((x) => cat === "Todos" || x.categoria === cat).map((x, n) => (
                <div key={x.id} className={n % 3 === 1 ? "md:mt-14" : ""}>
                  <Tarjeta p={x} i={n} boton="Consultar" accion={(v) => preguntar({ nombre: v.nombre, categoria: "Catálogo" })} />
                </div>
              ))}
            </div>
          )}
      </div>
    </section>
  );
}

// Tienda: carrusel que se desliza con el dedo
function Tienda() {
  const l = useDatos("productos", "marketplace");
  return (
    <section id="tienda" className="bg-[#ffd23f] text-[#101214] py-28">
      <div className="px-6 max-w-6xl mx-auto">
        <h2 className="font-display text-5xl md:text-7xl">Tienda oficial</h2>
        <p className="mt-2 font-semibold max-w-md">Solo productos de Refrigeración Enterprise, sin vendedores externos.</p>
        {l && l.length > 1 && <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#101214] text-[#f1ece1] px-4 py-1.5 text-sm font-bold">Desliza hacia el lado para ver más <span className="animate-pulse">→</span></p>}
      </div>
      {!l ? <div className="px-6 mt-10"><div className="h-72 w-72 rounded-3xl bg-black/10 animate-pulse" /></div>
        : !l.length ? <p className="px-6 max-w-6xl mx-auto mt-10 font-semibold">Muy pronto publicaremos los productos de la tienda.</p>
        : (
          <div className="mt-10 flex gap-5 overflow-x-auto snap-x snap-mandatory px-6 pb-6 sin-barra">
            {l.map((x, n) => (
              <div key={x.id} className="snap-center shrink-0 w-[78vw] md:w-[26rem]">
                <Tarjeta p={x} i={n} oscuro boton="Comprar" accion={(v) => preguntar({ nombre: v.nombre, categoria: "Compra en tienda" })} />
              </div>
            ))}
          </div>
        )}
    </section>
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
    <section className="px-6 py-24 max-w-6xl mx-auto">
      <h2 className="font-display text-4xl md:text-6xl">Lo que dicen nuestros clientes</h2>
      <div className="grid md:grid-cols-3 gap-5 mt-10">
        {l.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="text-[#ffd23f]">{"★".repeat(r.calificacion)}</div>
            <p className="text-sm mt-2 opacity-80">{r.comentario}</p>
            <b className="block mt-3 text-cian text-sm">{r.nombre}</b>
          </div>
        ))}
      </div>
      {!l.length && <p className="mt-6 opacity-70">Sé el primero en dejar tu reseña.</p>}
      {ok ? <p className="mt-8 text-cian">¡Gracias! Tu reseña se publicará cuando sea aprobada.</p> : (
        <form onSubmit={enviar} className="glass p-5 mt-8 max-w-xl space-y-3">
          <b>Deja tu reseña</b>
          <input required placeholder="Tu nombre" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
          <select value={f.calificacion} onChange={(e) => setF({ ...f, calificacion: e.target.value })}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
          </select>
          <textarea required rows={3} placeholder="Cuéntanos tu experiencia" value={f.comentario} onChange={(e) => setF({ ...f, comentario: e.target.value })} />
          <button className="px-6 py-2.5 rounded-xl bg-cian text-black font-bold">Publicar reseña</button>
        </form>
      )}
    </section>
  );
}

export default function App() {
  const [login, setLogin] = useState(false);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { supabase.auth.getSession().then(({ data }) => setAdmin(!!data.session)); }, []);
  if (admin) {
    return <Admin salir={async () => { await supabase.auth.signOut(); setAdmin(false); }} />;
  }
  return (
    <MotionConfig reducedMotion="user">
      <Progreso /><Nav />
      <main>
        <Hero />
        <Servicios />
        <Catalogo />
        <Tienda />
        <div className="bg-[#101214]">
          <p className="px-6 pt-20 max-w-xl mx-auto text-sm opacity-80">Consejo: cuéntanos la marca, el modelo y qué falla presenta tu equipo. Así te damos un diagnóstico más rápido.</p>
          <SolicitudNueva />
          <Resenas />
        </div>
      </main>
      <Footer abrirAdmin={() => setLogin(true)} />
      {login && <Login cerrar={() => setLogin(false)} entrar={() => { setLogin(false); setAdmin(true); }} />}
    </MotionConfig>
  );
}
