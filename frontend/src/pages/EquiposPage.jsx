import { useMemo, useState } from 'react';
import api from '../api/client';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useFetch } from '../hooks/useFetch';
export default function EquiposPage() {
  const [search, setSearch] = useState('');
  const { data: rows, loading, error, refetch } = useFetch(`/equipos${search ? `?search=${encodeURIComponent(search)}` : ''}`, [search]);
  const { data: estados } = useFetch('/catalogos/estados');
  const { data: clientes } = useFetch('/clientes');
  const [open, setOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ serial:'', procesador:'', ram:'', ssd:'', tipo_pantalla:'', marca:'', modelo:'', id_estado:'', id_cliente:'' });
  const reset = () => { setForm({ serial:'', procesador:'', ram:'', ssd:'', tipo_pantalla:'', marca:'', modelo:'', id_estado:'', id_cliente:'' }); setEditingId(null); };
  const openCreate = () => { reset(); setOpen(true); };
  const openEdit = (row) => { setEditingId(row.id_equipo); setForm({ serial:row.serial||'', procesador:row.procesador||'', ram:row.ram||'', ssd:row.ssd||'', tipo_pantalla:row.tipo_pantalla||'', marca:row.marca||'', modelo:row.modelo||'', id_estado:String(row.id_estado||''), id_cliente:String(row.id_cliente||'') }); setOpen(true); };
  const verDetalle = async (row) => { const { data } = await api.get(`/equipos/${row.id_equipo}`); setDetalle(data); setDetalleOpen(true); };
  const save = async (e) => {
    e.preventDefault(); setMessage('');
    try {
      const payload = { ...form, id_estado:Number(form.id_estado), id_cliente:Number(form.id_cliente) };
      if (editingId) await api.put(`/equipos/${editingId}`, payload); else await api.post('/equipos', payload);
      setOpen(false); reset(); refetch(); setMessage('Equipo guardado correctamente.');
    } catch (err) { setMessage(err.response?.data?.message || 'No fue posible guardar el equipo.'); }
  };
  const columns = useMemo(()=>[
    { key:'serial', label:'Serial' }, { key:'marca', label:'Marca' }, { key:'modelo', label:'Modelo' },
    { key:'nombre_cliente', label:'Cliente' }, { key:'nombre_estado', label:'Estado', render:(row)=><span className="badge">{row.nombre_estado}</span> },
    { key:'acciones', label:'Acciones', render:(row)=><div style={{ display:'flex', gap:8, flexWrap:'wrap' }}><button className="btn secondary" onClick={()=>openEdit(row)}>Editar</button><button className="btn warning" onClick={()=>verDetalle(row)}>Historial</button></div> }
  ],[]);
  return (<>
    <div className="topbar"><div><h2 style={{ margin:0 }}>Equipos</h2><div className="small">Registro, consulta, edición y trazabilidad.</div></div></div>
    <div className="panel">
      {message && <div className={`message ${message.includes('correctamente') ? 'success' : 'error'}`}>{message}</div>}
      <div className="toolbar"><input placeholder="Buscar por serial, marca, modelo o cliente" value={search} onChange={(e)=>setSearch(e.target.value)} /><div className="actions"><button className="btn" onClick={openCreate}>Nuevo equipo</button><button className="btn secondary" onClick={refetch}>Actualizar</button></div></div>
      {loading ? 'Cargando...' : error ? <div className="message error">{error}</div> : <DataTable columns={columns} rows={rows} />}
    </div>
    <Modal open={open} title={editingId ? 'Editar equipo' : 'Nuevo equipo'} onClose={()=>setOpen(false)}>
      <form onSubmit={save} className="form-grid">
        <label><div className="small">Serial</div><input value={form.serial} onChange={(e)=>setForm({ ...form, serial:e.target.value })} /></label>
        <label><div className="small">Procesador</div><input value={form.procesador} onChange={(e)=>setForm({ ...form, procesador:e.target.value })} /></label>
        <label><div className="small">RAM</div><input value={form.ram} onChange={(e)=>setForm({ ...form, ram:e.target.value })} /></label>
        <label><div className="small">SSD</div><input value={form.ssd} onChange={(e)=>setForm({ ...form, ssd:e.target.value })} /></label>
        <label><div className="small">Tipo de pantalla</div><input value={form.tipo_pantalla} onChange={(e)=>setForm({ ...form, tipo_pantalla:e.target.value })} /></label>
        <label><div className="small">Marca</div><input value={form.marca} onChange={(e)=>setForm({ ...form, marca:e.target.value })} /></label>
        <label><div className="small">Modelo</div><input value={form.modelo} onChange={(e)=>setForm({ ...form, modelo:e.target.value })} /></label>
        <label><div className="small">Estado</div><select value={form.id_estado} onChange={(e)=>setForm({ ...form, id_estado:e.target.value })}><option value="">Seleccione...</option>{estados.map((item)=><option key={item.id_estado} value={item.id_estado}>{item.nombre_estado}</option>)}</select></label>
        <label className="full"><div className="small">Cliente</div><select value={form.id_cliente} onChange={(e)=>setForm({ ...form, id_cliente:e.target.value })}><option value="">Seleccione...</option>{clientes.map((item)=><option key={item.id_cliente} value={item.id_cliente}>{item.nombre_cliente}</option>)}</select></label>
        <div className="full" style={{ display:'flex', gap:10 }}><button className="btn" type="submit">Guardar</button><button className="btn secondary" type="button" onClick={()=>setOpen(false)}>Cancelar</button></div>
      </form>
    </Modal>
    <Modal open={detalleOpen} title="Detalle e historial del equipo" onClose={()=>setDetalleOpen(false)}>
      {detalle?.equipo ? <>
        <div className="panel"><strong>{detalle.equipo.serial}</strong><div className="small">{detalle.equipo.marca} {detalle.equipo.modelo} · {detalle.equipo.nombre_estado}</div><div className="small">Cliente: {detalle.equipo.nombre_cliente}</div></div>
        <div className="panel" style={{ marginTop:16 }}><h3>Historial</h3><ul className="list-clean">{detalle.historial.map((item)=><li key={item.id_historial}><strong>{item.tipo_evento}</strong> - {item.descripcion}<div className="small">{item.nombre_usuario} · {new Date(item.fecha_evento).toLocaleString('es-CO')} · {item.ubicacion}</div></li>)}</ul></div>
      </> : 'Sin información'}
    </Modal>
  </>);
}
