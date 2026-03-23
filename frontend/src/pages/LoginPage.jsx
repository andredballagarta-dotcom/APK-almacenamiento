import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const [form, setForm] = useState({ nombre_usuario:'', password:'' });
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;
  const submit = async (e) => {
    e.preventDefault(); setError('');
    try { await login(form.nombre_usuario, form.password); }
    catch (err) { setError(err.response?.data?.message || 'No fue posible iniciar sesión'); }
  };
  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo"><img src="/logo-eleodora.png" alt="Eleodora" /></div>
        <h2 style={{ marginTop: 0 }}>Sistema de Gestión de Almacenamiento</h2>
        <p className="small">Ingrese sus credenciales para continuar.</p>
        {error && <div className="message error">{error}</div>}
        <form onSubmit={submit}>
          <div style={{ marginBottom: 12 }}><div className="small" style={{ marginBottom: 6 }}>Usuario</div><input value={form.nombre_usuario} onChange={(e)=>setForm({ ...form, nombre_usuario:e.target.value })} /></div>
          <div style={{ marginBottom: 16 }}><div className="small" style={{ marginBottom: 6 }}>Contraseña</div><input type="password" value={form.password} onChange={(e)=>setForm({ ...form, password:e.target.value })} /></div>
          <button className="btn" style={{ width:'100%' }} disabled={loading}>{loading ? 'Ingresando...' : 'Iniciar sesión'}</button>
        </form>
        <div className="small" style={{ marginTop:16 }}>Solicite sus credenciales al administrador del sistema.</div>
      </div>
    </div>
  );
}
