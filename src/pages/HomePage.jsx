import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const [usuario, setUsuario] = useState(null);

  // Leemos el usuario local para saber a quién saludar
  useEffect(() => {
    const storedUser = localStorage.getItem('usuario');
    if (storedUser) {
      setUsuario(JSON.parse(storedUser));
    }
  }, []);

  return (
    <div style={{ padding: '40px 24px', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Mensaje de Bienvenida */}
      {usuario ? (
        <div className="card" style={{ padding: '24px', textAlign: 'center', backgroundColor: 'var(--verde-light)' }}>
          <h1 style={{ color: 'var(--verde)', marginBottom: '8px' }}>¡Bienvenido a la red, {usuario.nombre}!</h1>
          <p style={{ color: 'var(--texto-2)' }}>
            Has iniciado sesión exitosamente como <strong>{usuario.rol}</strong>.
          </p>
          <p style={{ marginTop: '16px', fontSize: '14px' }}>
            <em>(En la Semana 3, aquí aparecerá el Muro con las ofertas de trabajo y noticias).</em>
          </p>
        </div>
      ) : (
        <div className="card" style={{ padding: '40px 24px', textAlign: 'center' }}>
          <h1 style={{ color: 'var(--azul)', marginBottom: '16px' }}>Red Social Técnico-Profesional</h1>
          <p style={{ color: 'var(--texto-2)', marginBottom: '24px' }}>
            Conectando el talento del Centro Educacional Cardenal Caro con las mejores empresas.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/registro" className="btn-primary">Crear mi Perfil</Link>
            <Link to="/login" className="btn-secondary">Ya tengo cuenta</Link>
          </div>
        </div>
      )}

    </div>
  );
}