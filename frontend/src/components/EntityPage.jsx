import { useMemo, useState } from 'react';
import api from '../api/client';
import { useFetch } from '../hooks/useFetch';
import Modal from './Modal';
import DataTable from './DataTable';

export default function EntityPage({ title, endpoint, columns, formFields, modalTitle='Formulario', searchPlaceholder='Buscar...', beforeSubmit }) {
  const [search, setSearch] = useState('');
  const { data, loading, error, refetch } = useFetch(`${endpoint}${search ? `?search=${encodeURIComponent(search)}` : ''}`, [search]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(() => Object.fromEntries(formFields.map((f) => [f.name, f.defaultValue || ''])));
  const [editingId, setEditingId] = useState(null);
  const reset = () => { setForm(Object.fromEntries(formFields.map((f) => [f.name, f.defaultValue || '']))); setEditingId(null); };
  const openCreate = () => { reset(); setOpen(true); };
  const openEdit = (row) => {
    const base = {}; formFields.forEach((f) => { base[f.name] = row[f.name] ?? ''; });
    setForm(base); setEditingId(row.id || row.id_cliente || row.id_equipo || row.id_usuario || row.id_orden_compra || row.id_orden_trabajo); setOpen(true);
  };
  const enhancedColumns = useMemo(() => [...columns, { key:'__actions', label:'Acciones', render:(row)=><button className="btn secondary" onClick={()=>openEdit(row)}>Editar</button> }], [columns]);
  const save = async (e) => {
    e.preventDefault(); setMessage('');
    const payload = beforeSubmit ? beforeSubmit(form) : form;
    try {
      if (editingId) await api.put(`${endpoint}/${editingId}`, payload); else await api.post(endpoint, payload);
      setMessage('Guardado correctamente.'); setOpen(false); reset(); refetch();
    } catch (err) { setMessage(err.response?.data?.message || 'No fue posible guardar.'); }
  };
  return (<>
    <div className="topbar"><div><h2 style={{ margin: 0 }}>{title}</h2><div className="small">Módulo administrativo del sistema.</div></div></div>
    <div className="panel">
      {message && <div className={`message ${message.includes('correctamente') ? 'success' : 'error'}`}>{message}</div>}
      <div className="toolbar">
        <input placeholder={searchPlaceholder} value={search} onChange={(e)=>setSearch(e.target.value)} />
        <div className="actions"><button className="btn" onClick={openCreate}>Nuevo</button><button className="btn secondary" onClick={refetch}>Actualizar</button></div>
      </div>
      {loading ? 'Cargando...' : error ? <div className="message error">{error}</div> : <DataTable columns={enhancedColumns} rows={data} />}
    </div>
    <Modal open={open} title={modalTitle} onClose={()=>setOpen(false)}>
      <form onSubmit={save} className="form-grid">
        {formFields.map((field)=>(
          <label key={field.name} className={field.full ? 'full' : ''}>
            <div className="small" style={{ marginBottom: 6 }}>{field.label}</div>
            {field.type === 'select' ? (
              <select value={form[field.name]} onChange={(e)=>setForm({ ...form, [field.name]: e.target.value })}>
                <option value="">Seleccione...</option>
                {(field.options || []).map((op)=><option key={op.value} value={op.value}>{op.label}</option>)}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea value={form[field.name]} onChange={(e)=>setForm({ ...form, [field.name]: e.target.value })} />
            ) : (
              <input type={field.type || 'text'} value={form[field.name]} onChange={(e)=>setForm({ ...form, [field.name]: e.target.value })} />
            )}
          </label>
        ))}
        <div className="full" style={{ display:'flex', gap:10 }}>
          <button className="btn" type="submit">Guardar</button>
          <button className="btn secondary" type="button" onClick={()=>setOpen(false)}>Cancelar</button>
        </div>
      </form>
    </Modal>
  </>);
}
