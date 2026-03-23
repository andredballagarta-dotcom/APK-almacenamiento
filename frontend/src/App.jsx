import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ClientesPage from './pages/ClientesPage';
import EquiposPage from './pages/EquiposPage';
import EstadosPage from './pages/EstadosPage';
import OrdenesCompraPage from './pages/OrdenesCompraPage';
import OrdenesTrabajoPage from './pages/OrdenesTrabajoPage';
import UsuariosPage from './pages/UsuariosPage';
import BitacoraPage from './pages/BitacoraPage';
import NotificacionesPage from './pages/NotificacionesPage';
function PrivateRoutes() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/clientes" element={<ClientesPage />} />
        <Route path="/equipos" element={<EquiposPage />} />
        <Route path="/estados" element={<EstadosPage />} />
        <Route path="/ordenes-compra" element={<OrdenesCompraPage />} />
        <Route path="/ordenes-trabajo" element={<OrdenesTrabajoPage />} />
        <Route path="/usuarios" element={<UsuariosPage />} />
        <Route path="/bitacora" element={<BitacoraPage />} />
        <Route path="/notificaciones" element={<NotificacionesPage />} />
      </Route>
    </Routes>
  );
}
export default function App() {
  return <Routes><Route path="/login" element={<LoginPage />} /><Route path="/*" element={<PrivateRoutes />} /></Routes>;
}
