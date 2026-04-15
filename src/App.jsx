import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Componentes y Páginas
import NavBar from './assets/NavBar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MiPerfil from './pages/MiPerfil';
import Configuracion from './pages/Configuracion';
import './index.css';

export default function App() {
  const [usuario, setUsuario] = useState(null);

  // 1. MANTENEMOS NUESTRA LÓGICA DE SESIÓN (Persistencia en LocalStorage)
  useEffect(() => {
    const session = localStorage.getItem('usuario');
    if (session) setUsuario(JSON.parse(session));
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(userData));
    setUsuario(userData); 
  };

  const handleLogout = () => {
    localStorage.clear();
    setUsuario(null);
  };

  return (
    <BrowserRouter>
      {/* 2. MANTENEMOS LA NAVBAR SIEMPRE VISIBLE (Para que muestre "Ingresar/Registrarse" a los invitados) */}
      <NavBar usuario={usuario} onLogout={handleLogout} />
      
      <Routes>
        {/* 3. RUTAS PÚBLICAS DE AUTENTICACIÓN (Nuestras) */}
        {/* Si ya hay usuario, estas rutas lo devuelven al inicio */}
        <Route path="/login" element={usuario ? <Navigate to="/" replace /> : <LoginPage onLogin={handleLogin} />} />
        <Route path="/registro" element={usuario ? <Navigate to="/" replace /> : <RegisterPage onLogin={handleLogin} />} />
        
        {/* Compatibilidad: Si alguien entra a la ruta /acceso de tu compañero, lo mandamos a nuestro login */}
        <Route path="/acceso" element={<Navigate to="/login" replace />} />

        {/* 4. RUTAS PROTEGIDAS (Integrando el trabajo de tu compañero) */}
        {/* Si NO hay usuario, estas rutas lo expulsan al login */}
        <Route path="/" element={usuario ? <HomePage /> : <Navigate to="/login" replace />} />
        <Route path="/perfil" element={usuario ? <MiPerfil usuario={usuario} /> : <Navigate to="/login" replace />} />
        <Route path="/configuracion" element={usuario ? <Configuracion /> : <Navigate to="/login" replace />} />
        
        {/* Rutas en construcción protegidas */}
        <Route path="/perfil/:id" element={usuario ? <div style={{padding:'40px 24px'}}>Perfil público — próximamente</div> : <Navigate to="/login" replace />} />
        <Route path="/empresa/:id" element={usuario ? <div style={{padding:'40px 24px'}}>Perfil empresa — próximamente</div> : <Navigate to="/login" replace />} />
        <Route path="/oferta/:id" element={usuario ? <div style={{padding:'40px 24px'}}>Detalle oferta — próximamente</div> : <Navigate to="/login" replace />} />
        <Route path="/mensajes" element={usuario ? <div style={{padding:'40px 24px'}}>Mensajes — próximamente</div> : <Navigate to="/login" replace />} />
        <Route path="/notificaciones" element={usuario ? <div style={{padding:'40px 24px'}}>Notificaciones — próximamente</div> : <Navigate to="/login" replace />} />
        <Route path="/explorar" element={usuario ? <div style={{padding:'40px 24px'}}>Explorar — próximamente</div> : <Navigate to="/login" replace />} />
        
        {/* Ruta comodín (Si ponen una URL que no existe) */}
        <Route path="*" element={<Navigate to={usuario ? '/' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}