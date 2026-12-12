import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

const CATS = ["Aires split", "Aires de ventana", "Neveras", "Lavadoras", "Secadoras", "Repuestos", "Herramientas", "Otros"];
const btn = "px-3 py-1 rounded-full border border-cian/40 text-sm text-cian";
const num = (v) => (v === "" || v == null ? null : Number(v));
const vacio = { nombre: "", categoria: CATS[0], marca: "", descripcion: "", precio_num: "", precio_antes: "", stock: "", condicion: "Nuevo" };

export default function AdminTienda() {
  const [l, setL] = useState([]);
  const [f, setF] = useState(vacio);
  const [img, setImg] = useState(null);
  const [ed, setEd] = useState(null);
  const [msg, setMsg] = useState("");
  const cargar = () => supabase.from("productos").select("*").eq("tipo", "marketplace").order("created_at", { ascending: false }).then(({ data }) => setL(data || []));
  useEffect(() => { cargar(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const prev = useMemo(() => (img ? URL.createObjectURL(img) : ed ? ed.imagen_url : null), [img, ed]);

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
    const pn = num(f.precio_num);
    const datos = {
      nombre: f.nombre, categoria: f.categoria, marca: f.marca.trim() || null, descripcion: f.descripcion,
      precio_num: pn, precio_antes: num(f.precio_antes), precio: pn != null ? "$" + pn : null,
      stock: num(f.stock), condicion: f.condicion, imagen_url: url, tipo: "marketplace",
    };
    const { error } = ed ? await supabase.from("productos").update(datos).eq("id", ed.id) : await supabase.from("productos").insert(datos);
    if (error) { setMsg(error.message); return; }
    setF(vacio); setImg(null); setEd(null); form.reset(); setMsg("Guardado"); cargar();
  }
  function editar(p) {
    setEd(p);
    setF({ nombre: p.nombre, categoria: p.categoria, marca: p.marca || "", descripcion: p.descripcion || "", precio_num: p.precio_num ?? "", precio_antes: p.precio_antes ?? "", stock: p.stock ?? "", condicion: p.condicion || "Nuevo" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function borrar(p) { if (confirm("¿Eliminar " + p.nombre + "?")) { await supabase.from("productos").delete().eq("id", p.id); cargar(); } }
  async function alCatalogo(p) { await supabase.from("productos").update({ tipo: "catalogo" }).eq("id", p.id); cargar(); }

  return (
    <div className="space-y-4">
      <form onSubmit={guardar} className="glass p-4 space-y-3">
        <b>{ed ? "Editando: " + ed.nombre : "Nuevo producto de la tienda"}</b>
        <input required placeholder="Nombre" value={f.nombre} onChange={set("nombre")} />
        <div className="grid grid-cols-2 gap-3">
          <select value={f.categoria} onChange={set("categoria")}>{CATS.map((x) => <option key={x}>{x}</option>)}</select>
          <input placeholder="Marca" value={f.marca} onChange={set("marca")} />
        </div>
        <input placeholder="Descripción" value={f.descripcion} onChange={set("descripcion")} />
        <div className="grid grid-cols-2 gap-3">
          <input required type="number" step="0.01" inputMode="decimal" placeholder="Precio ($)" value={f.precio_num} onChange={set("precio_num")} />
          <input type="number" step="0.01" inputMode="decimal" placeholder="Precio anterior (oferta)" value={f.precio_antes} onChange={set("precio_antes")} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" inputMode="numeric" placeholder="Stock (vacío = sin límite)" value={f.stock} onChange={set("stock")} />
          <select value={f.condicion} onChange={set("condicion")}>{["Nuevo", "Reacondicionado", "Usado"].map((x) => <option key={x}>{x}</option>)}</select>
        </div>
        <label className="block text-sm text-slate-400">
          Foto {ed && "(déjala vacía para conservar la actual)"}
          <input type="file" accept="image/*" onChange={(e) => setImg(e.target.files[0])} className="mt-1" />
        </label>
        {prev && <img src={prev} alt="" className="h-32 rounded-xl object-cover" />}
        {msg && <p className="text-sm text-cian">{msg}</p>}
        <div className="flex gap-2">
          <button className="px-6 py-2.5 rounded-xl bg-cian text-black font-semibold">{ed ? "Actualizar" : "Publicar"}</button>
          {ed && <button type="button" className={btn} onClick={() => { setEd(null); setF(vacio); }}>Cancelar</button>}
        </div>
      </form>
      {l.map((p) => (
        <div key={p.id} className="card p-4 flex justify-between items-center gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            {p.imagen_url && <img src={p.imagen_url} alt="" className="h-12 w-12 rounded-lg object-cover" />}
            <div><b>{p.nombre}</b><div className="text-xs text-slate-400">{p.categoria} · {p.precio_num != null ? "$" + p.precio_num : "Sin precio"} · stock {p.stock ?? "sin límite"}</div></div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button className={btn} onClick={() => editar(p)}>Editar</button>
            <button className={btn} onClick={() => alCatalogo(p)}>A catálogo</button>
            <button className={btn} onClick={() => borrar(p)}>Eliminar</button>
          </div>
        </div>
      ))}
      {!l.length && <p className="text-slate-400">La tienda está vacía. Publica el primer producto o mueve uno desde el catálogo.</p>}
    </div>
  );
}
