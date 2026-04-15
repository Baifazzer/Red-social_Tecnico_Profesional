import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './assets/NavBar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const session = localStorage.getItem('usuario');
    if (session) setUsuario(JSON.parse(session));
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(userData));
    setUsuario(userData); // ESTO es lo que actualiza la NavBar automáticamente
  };

  const handleLogout = () => {
    localStorage.clear();
    setUsuario(null);
  };

  return (
    <BrowserRouter>
      <NavBar usuario={usuario} onLogout={handleLogout} />
      
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/registro" element={<RegisterPage onLogin={handleLogin} />} />
        {/* ... resto de rutas ... */}
      </Routes>
    </BrowserRouter>
  );
}