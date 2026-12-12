import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];
export const ICONO = { "Aires split": "🌬️", "Aires de ventana": "🌬️", Neveras: "🧊", Lavadoras: "🫧", Secadoras: "♨️", "Instalación": "🔧", Mantenimiento: "🧰", "Reparación": "🛠️", "Diagnóstico": "🔍" };

// El padre aparece por opacidad y posición; el recorte (clip-path) solo se aplica a la imagen interna,
// así el observador de scroll nunca queda atascado con un elemento totalmente recortado.
export function Tarjeta({ p, i, boton, accion, oscuro, anim = true }) {
  const v = anim
    ? { initial: "oculto", whileInView: "visible", viewport: { once: true, margin: "-40px" }, transition: { duration: 0.7, delay: (i % 3) * 0.1, ease } }
    : {};
  const dto = p.precio_antes && p.precio_num && p.precio_antes > p.precio_num ? Math.round((1 - p.precio_num / p.precio_antes) * 100) : 0;
  const agotado = p.stock != null && p.stock <= 0;
  return (
    <motion.article
      variants={{ oculto: { opacity: 0, y: 48 }, visible: { opacity: 1, y: 0 } }}
      {...v}
      className={"group rounded-3xl overflow-hidden flex flex-col h-full " + (oscuro ? "bg-[#101214] text-[#f1ece1]" : "bg-white text-[#101214]")}
    >
      <motion.div
        variants={{ oculto: { clipPath: "inset(0 0 100% 0)" }, visible: { clipPath: "inset(0 0 0% 0)" } }}
        transition={{ duration: 0.9, delay: (i % 3) * 0.1 + 0.1, ease }}
        className="relative h-48 overflow-hidden grid place-items-center text-6xl bg-[#ff5a1f]/20"
      >
        {p.imagen_url ? <img src={p.imagen_url} alt={p.nombre} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" /> : ICONO[p.categoria] || "🛠️"}
        <div className="absolute top-3 left-3 flex gap-1 flex-wrap">
          {dto > 0 && <span className="bg-[#ffd23f] text-[#101214] text-xs font-extrabold px-2 py-0.5 rounded-full">-{dto}%</span>}
          {p.condicion && p.condicion !== "Nuevo" && <span className="bg-[#101214] text-[#f1ece1] text-xs font-bold px-2 py-0.5 rounded-full">{p.condicion}</span>}
          {agotado && <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">Agotado</span>}
        </div>
      </motion.div>
      <div className="p-5 flex flex-col flex-1">
        <span className="text-xs font-bold text-[#ff5a1f]">{p.categoria}{p.marca ? " · " + p.marca : ""}</span>
        <h3 className="font-display text-2xl mt-1">{p.nombre}</h3>
        <p className="text-sm opacity-70 mt-1 flex-1">{p.descripcion}</p>
        {p.stock != null && p.stock > 0 && p.stock <= 5 && <span className="text-xs font-bold text-[#ff5a1f] mt-2">¡Quedan {p.stock}!</span>}
        <div className="flex justify-between items-center mt-4 gap-3">
          <div>
            <b className="text-xl">{p.precio || "Consultar"}</b>
            {dto > 0 && <s className="ml-2 text-sm opacity-50">${p.precio_antes}</s>}
          </div>
          <button disabled={agotado} onClick={() => accion(p)} className="px-4 py-2 rounded-full bg-[#ff5a1f] text-[#101214] text-sm font-bold disabled:opacity-40">{agotado ? "Agotado" : boton}</button>
        </div>
      </div>
    </motion.article>
  );
}
