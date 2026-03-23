import EntityPage from '../components/EntityPage';
import { useFetch } from '../hooks/useFetch';
export default function OrdenesTrabajoPage() {
  const { data: equipos } = useFetch('/equipos');
  const { data: usuarios } = useFetch('/usuarios');
  return (
    <EntityPage
      title="Órdenes de trabajo"
      endpoint="/ordenes/trabajo"
      modalTitle="Orden de trabajo"
      searchPlaceholder="Consultar órdenes de trabajo"
      columns={[
        { key:'numero_orden', label:'Número' },
        { key:'tipo_orden', label:'Tipo' },
        { key:'serial', label:'Equipo' },
        { key:'tecnico', label:'Técnico' },
        { key:'estado_orden', label:'Estado', render:(row)=><span className="badge">{row.estado_orden}</span> }
      ]}
      formFields={[
        { name:'numero_orden', label:'Número de orden' },
        { name:'tipo_orden', label:'Tipo de orden' },
        { name:'fecha_estimada', label:'Fecha estimada', type:'datetime-local' },
        { name:'id_equipo', label:'Equipo', type:'select', options:equipos.map((e)=>({ value:e.id_equipo, label:`${e.serial} - ${e.marca || ''} ${e.modelo || ''}` })) },
        { name:'id_tecnico', label:'Técnico', type:'select', options:usuarios.map((u)=>({ value:u.id_usuario, label:`${u.nombre_usuario} (${u.tipo_usuario})` })) },
        { name:'estado_orden', label:'Estado de orden' },
        { name:'descripcion', label:'Descripción', type:'textarea', full:true }
      ]}
      beforeSubmit={(form)=>({ ...form, id_equipo:Number(form.id_equipo), id_tecnico:Number(form.id_tecnico) })}
    />
  );
}
