export default function DataTable({ columns, rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map((col) => <th key={col.key}>{col.label}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, idx) => (
            <tr key={row.id || row.id_cliente || row.id_equipo || row.id_usuario || row.id_notificacion || row.id_orden_compra || row.id_orden_trabajo || idx}>
              {columns.map((col) => <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>)}
            </tr>
          )) : <tr><td colSpan={columns.length}>No hay registros.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
