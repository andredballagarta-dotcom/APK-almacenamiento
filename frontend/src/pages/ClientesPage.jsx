import EntityPage from '../components/EntityPage';
export default function ClientesPage() {
  return (
    <EntityPage
      title="Clientes"
      endpoint="/clientes"
      modalTitle="Cliente"
      searchPlaceholder="Buscar cliente por nombre, NIT o correo"
      columns={[
        { key:'nombre_cliente', label:'Cliente' },
        { key:'nit_documento', label:'NIT / Documento' },
        { key:'telefono', label:'Teléfono' },
        { key:'correo', label:'Correo' },
        { key:'estado', label:'Estado', render:(row)=><span className="badge">{row.estado}</span> }
      ]}
      formFields={[
        { name:'nombre_cliente', label:'Nombre cliente' },
        { name:'nit_documento', label:'NIT / Documento' },
        { name:'direccion', label:'Dirección', full:true },
        { name:'telefono', label:'Teléfono' },
        { name:'correo', label:'Correo', type:'email' },
        { name:'estado', label:'Estado', type:'select', options:[{ value:'activo', label:'Activo' }, { value:'inactivo', label:'Inactivo' }] }
      ]}
    />
  );
}
