import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Reportes from "./Reportes";
import AdminTienda from "./AdminTienda";

const CATS = ["Aires split", "Aires de ventana", "Neveras", "Lavadoras", "Secadoras", "Otros"];
const SERV = ["Instalación", "Mantenimiento", "Reparación", "Diagnóstico", "Otros"];
const btn = "px-3 py-1 rounded-full border border-cian/40 text-sm text-cian";
const fila = "card p-4 flex justify-between items-center gap-3 flex-wrap";
const num = (v) => (v === "" ? null : Number(v));

function useT(t, sel = "*", o = "created_at") {
  const [l, setL] = useState([]);
  const c = () => supabase.from(t).select(sel).order(o, { ascending: false }).then(({ data }) => setL(data || []));
  useEffect(() => { c(); }, []);
  return [l, c];
}

function Gestor({ tabla, tipo, cats }) {
  const vacio = { nombre: "", categoria: cats[0], descripcion: "", precio: "" };
  const [l, c] = useT(tabla);
  const [f, setF] = useState(vacio);
  const [img, setImg] = useState(null);
  const [ed, setEd] = useState(null);
  const [msg, setMsg] = useState("");
  const lista = tipo ? l.filter((p) => p.tipo === tipo) : l;

  async function guardar(e) {
    e.preventDefault();
    const form = e.target;
    setMsg("Guardando...");
    let url = ed ? ed.imagen_url : null;
    if (img) {
      const r = Date.now() + "-" + img.name.replace(/\s/g, "_");
      const { error } = await supabase.storage.from("productos").upload(r, img);
      if (error) { setMsg("No se pudo subir la imagen: " + error.message); return; }
      url = supabase.storage.from("productos").getPublicUrl(r).data.publicUrl;
    }
    const datos = { ...f, precio: f.precio.trim() || null, imagen_url: url, ...(tipo ? { tipo } : {}) };
    const { error } = ed
      ? await supabase.from(tabla).update(datos).eq("id", ed.id)
      : await supabase.from(tabla).insert(datos);
    if (error) { setMsg(error.message); return; }
    setF(vacio); setImg(null); setEd(null); form.reset(); setMsg("Guardado"); c();
  }
  async function aTienda(p) { await supabase.from(tabla).update({ tipo: "marketplace" }).eq("id", p.id); c(); }
  function editar(p) {
    setEd(p);
    setF({ nombre: p.nombre, categoria: p.categoria, descripcion: p.descripcion || "", precio: p.precio || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function borrar(p) {
    if (confirm("¿Eliminar " + p.nombre + "?")) { await supabase.from(tabla).delete().eq("id", p.id); c(); }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={guardar} className="glass p-4 space-y-3">
        <b>{ed ? "Editando: " + ed.nombre : "Agregar nuevo"}</b>
        <input required placeholder="Nombre" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
        <select value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>
          {cats.map((x) => <option key={x}>{x}</option>)}
        </select>
        <input placeholder="Descripción" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} />
        <input placeholder="Precio (ej: $10 - $60 o Desde $10)" value={f.precio} onChange={(e) => setF({ ...f, precio: e.target.value })} />
        <label className="block text-sm text-slate-400">
          Imagen {ed && "(déjala vacía para conservar la actual)"}
          <input type="file" accept="image/*" onChange={(e) => setImg(e.target.files[0])} className="mt-1" />
        </label>
        {msg && <p className="text-sm text-cian">{msg}</p>}
        <div className="flex gap-2">
          <button className="px-6 py-2.5 rounded-xl bg-cian text-black font-semibold">{ed ? "Actualizar" : "Guardar"}</button>
          {ed && <button type="button" className={btn} onClick={() => { setEd(null); setF(vacio); }}>Cancelar</button>}
        </div>
      </form>
      {lista.map((p) => (
        <div key={p.id} className={fila}>
          <div className="flex items-center gap-3">
            {p.imagen_url && <img src={p.imagen_url} alt="" className="h-12 w-12 rounded-lg object-cover" />}
            <div><b>{p.nombre}</b><div className="text-xs text-slate-400">{p.categoria} · {p.precio || "Sin precio"}</div></div>
          </div>
          <div className="flex gap-2">
            {tipo === "catalogo" && <button className={btn} onClick={() => aTienda(p)}>A tienda</button>}
            <button className={btn} onClick={() => editar(p)}>Editar</button>
            <button className={btn} onClick={() => borrar(p)}>Eliminar</button>
          </div>
        </div>
      ))}
      {!lista.length && <p className="text-slate-400">Todavía no hay elementos. Agrega el primero con el formulario.</p>}
    </div>
  );
}

function Solicitudes() {
  const [l, c] = useT("solicitudes");
  async function atender(s) {
    const costo = prompt("Costo del trabajo (opcional)", ""); if (costo === null) return;
    const { data: cl } = await supabase.from("clientes").upsert({ nombre: s.nombre, telefono: s.telefono }, { onConflict: "telefono" }).select().single();
    await supabase.from("trabajos").insert({ cliente_id: cl.id, equipo: s.tipo_equipo, descripcion: s.descripcion, costo: num(costo) });
    await supabase.from("solicitudes").update({ estado: "atendida" }).eq("id", s.id); c();
  }
  return (
    <div className="space-y-3">
      {l.map((s) => (
        <div key={s.id} className={fila}>
          <div><b>{s.nombre}</b> · {s.telefono}<div className="text-sm text-slate-300">{s.tipo_equipo}: {s.descripcion}</div><div className="text-xs text-slate-500">{new Date(s.created_at).toLocaleString()} · {s.estado}</div></div>
          {s.estado !== "atendida" && <button className={btn} onClick={() => atender(s)}>Registrar trabajo</button>}
        </div>
      ))}
      {!l.length && <p className="text-slate-400">Sin solicitudes.</p>}
    </div>
  );
}

function Trabajos() {
  const [l, c] = useT("trabajos", "*, clientes(nombre,telefono)", "fecha");
  async function cambiar(t) { await supabase.from("trabajos").update({ estado: t.estado === "pendiente" ? "terminado" : "pendiente" }).eq("id", t.id); c(); }
  return (
    <div className="space-y-3">
      {l.map((t) => (
        <div key={t.id} className={fila}>
          <div><b>{t.clientes?.nombre}</b> · {t.clientes?.telefono}<div className="text-sm text-slate-300">{t.equipo}: {t.descripcion}</div><div className="text-xs text-slate-500">{t.fecha} · {t.costo != null ? "$" + t.costo : "Sin costo"}</div></div>
          <button className={btn} onClick={() => cambiar(t)}>{t.estado}</button>
        </div>
      ))}
      {!l.length && <p className="text-slate-400">Sin trabajos registrados.</p>}
    </div>
  );
}

function ResenasAdmin() {
  const [l, c] = useT("resenas");
  async function aprobar(r) { await supabase.from("resenas").update({ aprobada: !r.aprobada }).eq("id", r.id); c(); }
  async function borrar(r) { if (confirm("¿Eliminar reseña?")) { await supabase.from("resenas").delete().eq("id", r.id); c(); } }
  return (
    <div className="space-y-3">
      {l.map((r) => (
        <div key={r.id} className={fila}>
          <div><b>{r.nombre}</b> <span className="text-yellow-300">{"★".repeat(r.calificacion)}</span><div className="text-sm text-slate-300">{r.comentario}</div></div>
          <div className="flex gap-2"><button className={btn} onClick={() => aprobar(r)}>{r.aprobada ? "Ocultar" : "Aprobar"}</button><button className={btn} onClick={() => borrar(r)}>Eliminar</button></div>
        </div>
      ))}
      {!l.length && <p className="text-slate-400">Sin reseñas.</p>}
    </div>
  );
}

async function respaldo() {
  const tablas = ["productos", "servicios", "clientes", "trabajos", "solicitudes", "resenas", "reportes", "pedidos"];
  const datos = {};
  for (const t of tablas) { const { data } = await supabase.from(t).select("*"); datos[t] = data || []; }
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "respaldo-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
}

export default function Admin({ salir }) {
  const [tab, setTab] = useState("Catálogo");
  const V = {
    "Catálogo": <Gestor key="c" tabla="productos" tipo="catalogo" cats={CATS} />,
    Tienda: <AdminTienda key="t" />,
    Servicios: <Gestor key="s" tabla="servicios" cats={SERV} />,
    Solicitudes: <Solicitudes />,
    Trabajos: <Trabajos />,
    "Reseñas": <ResenasAdmin />,
    Reportes: <Reportes />,
  };
  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold text-cian">Panel de administración</h1>
        <div className="flex gap-2"><button onClick={respaldo} className={btn}>Respaldo</button><button onClick={salir} className={btn}>Salir</button></div>
      </div>
      <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
        {Object.keys(V).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={"shrink-0 px-4 py-1.5 rounded-full border text-sm " + (tab === t ? "bg-cian text-black border-cian" : "border-white/20")}>{t}</button>
        ))}
      </div>
      <div className="mt-5">{V[tab]}</div>
    </div>
  );
}
