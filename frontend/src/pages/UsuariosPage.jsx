import { useMemo, useState } from 'react';
import api from '../api/client';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useFetch } from '../hooks/useFetch';
export default function UsuariosPage() {
  const { data: rows, loading, error, refetch } = useFetch('/usuarios');
  const { data: permisos } = useFetch('/catalogos/permisos');
  const [open, setOpen] = useState(false);
  const [permOpen, setPermOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [permUserId, setPermUserId] = useState(null);
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ nombre_usuario:'', password:'', tipo_usuario:'tecnico', estado:'activo' });
  const openEdit = (row) => { setEditingId(row.id_usuario); setForm({ nombre_usuario:row.nombre_usuario, password:'', tipo_usuario:row.tipo_usuario, estado:row.estado }); setOpen(true); };
  const openPerms = (row) => { setPermUserId(row.id_usuario); setSelectedPerms(permisos.filter((p)=>row.permisos?.includes(p.nombre_permiso)).map((p)=>p.id_permiso)); setPermOpen(true); };
  const save = async (e) => {
    e.preventDefault(); setMessage('');
    try { if (editingId) await api.put(`/usuarios/${editingId}`, form); else await api.post('/usuarios', form); setOpen(false); setEditingId(null); setForm({ nombre_usuario:'', password:'', tipo_usuario:'tecnico', estado:'activo' }); refetch(); setMessage('Usuario guardado correctamente.'); }
    catch (err) { setMessage(err.response?.data?.message || 'No fue posible guardar el usuario.'); }
  };
  const savePerms = async () => {
    setMessage('');
    try { await api.put(`/usuarios/${permUserId}/permisos`, { permisos:selectedPerms }); setPermOpen(false); refetch(); setMessage('Permisos actualizados correctamente.'); }
    catch (err) { setMessage(err.response?.data?.message || 'No fue posible actualizar permisos.'); }
  };
  const columns = useMemo(()=>[
    { key:'nombre_usuario', label:'Usuario' }, { key:'tipo_usuario', label:'Rol' }, { key:'estado', label:'Estado', render:(row)=><span className="badge">{row.estado}</span> },
    { key:'permisos', label:'Permisos', render:(row)=><div className="small">{(row.permisos || []).join(', ')}</div> },
    { key:'acciones', label:'Acciones', render:(row)=><div style={{ display:'flex', gap:8, flexWrap:'wrap' }}><button className="btn secondary" onClick={()=>openEdit(row)}>Editar</button><button className="btn warning" onClick={()=>openPerms(row)}>Permisos</button></div> }
  ],[permisos]);
  return (<>
    <div className="topbar"><div><h2 style={{ margin:0 }}>Usuarios administrativos</h2><div className="small">Gestión de usuarios, roles y permisos.</div></div></div>
    <div className="panel">
      {message && <div className={`message ${message.includes('correctamente') ? 'success' : 'error'}`}>{message}</div>}
      <div className="toolbar"><div /><div className="actions"><button className="btn" onClick={()=>{ setEditingId(null); setOpen(true); }}>Nuevo usuario</button><button className="btn secondary" onClick={refetch}>Actualizar</button></div></div>
      {loading ? 'Cargando...' : error ? <div className="message error">{error}</div> : <DataTable columns={columns} rows={rows} />}
    </div>
    <Modal open={open} title={editingId ? 'Editar usuario' : 'Nuevo usuario'} onClose={()=>setOpen(false)}>
      <form onSubmit={save} className="form-grid">
        <label><div className="small">Usuario</div><input value={form.nombre_usuario} onChange={(e)=>setForm({ ...form, nombre_usuario:e.target.value })} /></label>
        <label><div className="small">Contraseña</div><input type="password" value={form.password} onChange={(e)=>setForm({ ...form, password:e.target.value })} /></label>
        <label><div className="small">Rol</div><select value={form.tipo_usuario} onChange={(e)=>setForm({ ...form, tipo_usuario:e.target.value })}><option value="administrador">Administrador</option><option value="recepcionista">Recepcionista</option><option value="almacenista">Almacenista</option><option value="tecnico">Técnico</option></select></label>
        <label><div className="small">Estado</div><select value={form.estado} onChange={(e)=>setForm({ ...form, estado:e.target.value })}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></label>
        <div className="full" style={{ display:'flex', gap:10 }}><button className="btn" type="submit">Guardar</button><button className="btn secondary" type="button" onClick={()=>setOpen(false)}>Cancelar</button></div>
      </form>
    </Modal>
    <Modal open={permOpen} title="Asignación de permisos" onClose={()=>setPermOpen(false)}>
      <div className="form-grid">
        {permisos.map((permiso)=><label key={permiso.id_permiso} className="full" style={{ display:'flex', gap:10, alignItems:'center' }}><input type="checkbox" checked={selectedPerms.includes(permiso.id_permiso)} onChange={(e)=>{ if (e.target.checked) setSelectedPerms([...selectedPerms, permiso.id_permiso]); else setSelectedPerms(selectedPerms.filter((id)=>id !== permiso.id_permiso)); }} style={{ width:18 }} /><span>{permiso.nombre_permiso}</span></label>)}
        <div className="full" style={{ display:'flex', gap:10 }}><button className="btn" onClick={savePerms}>Guardar permisos</button><button className="btn secondary" onClick={()=>setPermOpen(false)}>Cancelar</button></div>
      </div>
    </Modal>
  </>);
}
