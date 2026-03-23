import EntityPage from '../components/EntityPage';
import { useFetch } from '../hooks/useFetch';
export default function OrdenesCompraPage() {
  const { data: clientes } = useFetch('/clientes');
  return (
    <EntityPage
      title="Órdenes de compra"
      endpoint="/ordenes/compras"
      modalTitle="Orden de compra"
      searchPlaceholder="Consultar órdenes de compra"
      columns={[
        { key:'numero_orden', label:'Número' },
        { key:'nombre_cliente', label:'Cliente' },
        { key:'valor_total', label:'Valor total' },
        { key:'fecha_orden', label:'Fecha', render:(row)=>new Date(row.fecha_orden).toLocaleDateString('es-CO') },
        { key:'observaciones', label:'Observaciones' }
      ]}
      formFields={[
        { name:'numero_orden', label:'Número de orden' },
        { name:'id_cliente', label:'Cliente', type:'select', options:clientes.map((c)=>({ value:c.id_cliente, label:c.nombre_cliente })) },
        { name:'valor_total', label:'Valor total', type:'number' },
        { name:'observaciones', label:'Observaciones', type:'textarea', full:true }
      ]}
      beforeSubmit={(form)=>({ ...form, id_cliente:Number(form.id_cliente), valor_total:Number(form.valor_total || 0) })}
    />
  );
}
