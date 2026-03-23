import { useFetch } from '../hooks/useFetch';
export default function DashboardPage() {
  const { data, loading, error } = useFetch('/dashboard');
  if (loading) return <div className="panel">Cargando dashboard...</div>;
  if (error) return <div className="message error">{error}</div>;
  return (<>
    <div className="topbar"><div><h2 style={{ margin:0 }}>Dashboard</h2><div className="small">Resumen general del sistema</div></div></div>
    <section className="cards">
      <article className="card"><h4>Clientes activos</h4><strong>{data.resumen.clientes}</strong></article>
      <article className="card"><h4>Equipos registrados</h4><strong>{data.resumen.equipos}</strong></article>
      <article className="card"><h4>Usuarios activos</h4><strong>{data.resumen.usuarios}</strong></article>
      <article className="card"><h4>Tipos de estado</h4><strong>{data.resumen.estados}</strong></article>
    </section>
    <section className="grid-2">
      <article className="panel"><h3>Equipos por estado</h3><ul className="list-clean">{data.estados.map((item)=><li key={item.nombre_estado}><strong>{item.nombre_estado}</strong><div className="small">{item.total} equipo(s)</div></li>)}</ul></article>
      <article className="panel"><h3>Órdenes de trabajo</h3><ul className="list-clean">{data.ordenesTrabajo.map((item)=><li key={item.estado_orden}><strong>{item.estado_orden}</strong><div className="small">{item.total} orden(es)</div></li>)}</ul></article>
    </section>
    <section className="panel" style={{ marginTop:18 }}><h3>Actividad reciente</h3><ul className="list-clean">{data.actividadReciente.map((item)=><li key={item.id_bitacora}><strong>{item.nombre_usuario}</strong> - {item.accion_realizada}<div className="small">{new Date(item.fecha_hora).toLocaleString('es-CO')}</div></li>)}</ul></section>
  </>);
}
