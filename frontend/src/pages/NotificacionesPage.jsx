import api from '../api/client';
import DataTable from '../components/DataTable';
import { useFetch } from '../hooks/useFetch';
export default function NotificacionesPage() {
  const { data, loading, error, refetch } = useFetch('/notificaciones');
  const marcarLeida = async (id) => { await api.patch(`/notificaciones/${id}/leida`); refetch(); };
  return (<>
    <div className="topbar"><div><h2 style={{ margin:0 }}>Notificaciones</h2><div className="small">Alertas PopUp e historial operativo.</div></div></div>
    <div className="panel">
      <div className="toolbar"><div /><div className="actions"><button className="btn secondary" onClick={refetch}>Actualizar</button></div></div>
      {loading ? 'Cargando...' : error ? <div className="message error">{error}</div> : <DataTable columns={[
        { key:'titulo', label:'Título' }, { key:'mensaje', label:'Mensaje' }, { key:'tipo', label:'Tipo', render:(row)=><span className="badge">{row.tipo}</span> },
        { key:'creada_en', label:'Fecha', render:(row)=>new Date(row.creada_en).toLocaleString('es-CO') }, { key:'leida', label:'Estado', render:(row)=>row.leida ? 'Leída' : 'Pendiente' },
        { key:'acciones', label:'Acciones', render:(row)=>!row.leida ? <button className="btn success" onClick={()=>marcarLeida(row.id_notificacion)}>Marcar leída</button> : '-' }
      ]} rows={data} />}
    </div>
  </>);
}
