import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './assets/NavBar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import './index.css';

export default function App() {
  const [usuario, setUsuario] = useState(null);

  // Al cargar la app, revisamos si ya hay una sesión guardada
  useEffect(() => {
    const storedUser = localStorage.getItem('usuario');
    if (storedUser) {
      setUsuario(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(userData));
    setUsuario(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  return (
    <BrowserRouter>
      {/* Pasamos el usuario real y la función de logout al NavBar */}
      <NavBar usuario={usuario} onLogout={handleLogout} />
      
      <Routes>
        <Route path="/" element={<HomePage />} />
        
        {/* Rutas de Autenticación */}
        <Route 
          path="/login" 
          element={!usuario ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/" />} 
        />
        <Route 
          path="/registro" 
          element={!usuario ? <RegisterPage onLogin={handleLogin} /> : <Navigate to="/" />} 
        />

        {/* Rutas Pendientes */}
        <Route path="/perfil/:id" element={<div style={{ padding: '40px 24px' }}>Perfil de usuario — próximamente</div>} />
        <Route path="/empresa/:id" element={<div style={{ padding: '40px 24px' }}>Perfil de empresa — próximamente</div>} />
        <Route path="/oferta/:id" element={<div style={{ padding: '40px 24px' }}>Detalle de oferta — próximamente</div>} />
      </Routes>
    </BrowserRouter>
  );
}