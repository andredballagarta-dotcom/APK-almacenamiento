import { useState } from 'react';
import api from '../api/client';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useFetch } from '../hooks/useFetch';
export default function EstadosPage() {
  const { data, loading, error, refetch } = useFetch('/estados');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nombre_estado:'', descripcion:'' });
  const [message, setMessage] = useState('');
  const save = async (e) => {
    e.preventDefault(); setMessage('');
    try { await api.post('/estados', form); setOpen(false); setForm({ nombre_estado:'', descripcion:'' }); refetch(); setMessage('Estado creado correctamente.'); }
    catch (err) { setMessage(err.response?.data?.message || 'No fue posible crear el estado.'); }
  };
  return (<>
    <div className="topbar"><div><h2 style={{ margin:0 }}>Estados de equipos</h2><div className="small">Control de estados operativos.</div></div></div>
    <div className="panel">
      {message && <div className={`message ${message.includes('correctamente') ? 'success' : 'error'}`}>{message}</div>}
      <div className="toolbar"><div /><div className="actions"><button className="btn" onClick={()=>setOpen(true)}>Nuevo estado</button><button className="btn secondary" onClick={refetch}>Actualizar</button></div></div>
      {loading ? 'Cargando...' : error ? <div className="message error">{error}</div> : <DataTable columns={[{ key:'nombre_estado', label:'Estado' }, { key:'descripcion', label:'Descripción' }, { key:'total_equipos', label:'Equipos asociados' }]} rows={data} />}
    </div>
    <Modal open={open} title="Nuevo estado" onClose={()=>setOpen(false)}>
      <form onSubmit={save} className="form-grid">
        <label className="full"><div className="small">Nombre</div><input value={form.nombre_estado} onChange={(e)=>setForm({ ...form, nombre_estado:e.target.value })} /></label>
        <label className="full"><div className="small">Descripción</div><textarea value={form.descripcion} onChange={(e)=>setForm({ ...form, descripcion:e.target.value })} /></label>
        <div className="full" style={{ display:'flex', gap:10 }}><button className="btn" type="submit">Guardar</button><button className="btn secondary" type="button" onClick={()=>setOpen(false)}>Cancelar</button></div>
      </form>
    </Modal>
  </>);
}
