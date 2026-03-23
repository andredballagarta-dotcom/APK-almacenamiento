import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationCenter from '../components/NotificationCenter';
const nav = [['/','Dashboard'],['/clientes','Clientes'],['/equipos','Equipos'],['/estados','Estados'],['/ordenes-compra','Órdenes de compra'],['/ordenes-trabajo','Órdenes de trabajo'],['/usuarios','Usuarios'],['/bitacora','Bitácora'],['/notificaciones','Notificaciones']];
export default function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="layout">
      <aside className="sidebar">
        <img src="/logo-eleodora.png" alt="Eleodora" />
        <h2>Sistema de Almacenamiento</h2>
        {nav.map(([to,label])=><NavLink key={to} to={to} end={to==='/' } className={({isActive})=>`nav-link ${isActive ? 'active' : ''}`}>{label}</NavLink>)}
        <div style={{ marginTop: 16 }} className="small"><strong style={{ color:'#fff' }}>{user?.nombre_usuario}</strong><br />Rol: {user?.tipo_usuario}</div>
        <button className="btn danger" style={{ marginTop:16, width:'100%' }} onClick={logout}>Cerrar sesión</button>
      </aside>
      <main className="content"><NotificationCenter /><Outlet /></main>
    </div>
  );
}
