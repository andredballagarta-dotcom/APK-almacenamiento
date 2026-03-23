import DataTable from '../components/DataTable';
import { useFetch } from '../hooks/useFetch';
export default function BitacoraPage() {
  const { data, loading, error, refetch } = useFetch('/bitacora');
  return (<>
    <div className="topbar"><div><h2 style={{ margin:0 }}>Bitácora</h2><div className="small">Trazabilidad de acciones del sistema.</div></div></div>
    <div className="panel">
      <div className="toolbar"><div /><div className="actions"><button className="btn secondary" onClick={refetch}>Actualizar</button></div></div>
      {loading ? 'Cargando...' : error ? <div className="message error">{error}</div> : <DataTable columns={[
        { key:'fecha_hora', label:'Fecha', render:(row)=>new Date(row.fecha_hora).toLocaleString('es-CO') },
        { key:'nombre_usuario', label:'Usuario' }, { key:'accion_realizada', label:'Acción' }, { key:'tabla_afectada', label:'Tabla' }, { key:'registro_afectado', label:'Registro' }
      ]} rows={data} />}
    </div>
  </>);
}
