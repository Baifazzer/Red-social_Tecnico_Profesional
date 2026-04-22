import { useEffect, useState } from 'react';
import ProfileSidebar from '../components/ProfileSidebar';
import JobCard from '../components/JobCard';
import './HomePage.css';

export default function HomePage() {
  const [usuario, setUsuario] = useState(null);
  const [ofertas, setOfertas] = useState([]);

  useEffect(() => {
    // 1. Cargar usuario real de la sesión
    const storedUser = localStorage.getItem('usuario');
    if (storedUser) setUsuario(JSON.parse(storedUser));

    // 2. Cargar ofertas reales (cuando tengas la ruta en el backend)
    const fetchOfertas = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/ofertas');
        const data = await res.json();
        setOfertas(data);
      } catch (err) {
        console.log("Aún no hay conexión de ofertas, usando lista vacía");
      }
    };
    fetchOfertas();
  }, []);

  return (
    <div className="homepage-layout">
      {/* LADO IZQUIERDO/CENTRO: EL MURO */}
      <main className="feed-section">
        {usuario && (
          <div className="welcome-banner card">
            <h1>¡Hola de nuevo, {usuario.nombre}!</h1>
            <p>Mira lo que hay de nuevo para tu perfil de {usuario.rol}.</p>
          </div>
        )}

        <div className="job-cards-container">
          {ofertas.length > 0 ? (
            ofertas.map(o => <JobCard key={o._id} oferta={o} />)
          ) : (
            <div className="card empty-feed">
              <p>No hay ofertas nuevas hoy. ¡Vuelve más tarde!</p>
            </div>
          )}
        </div>
      </main>

      {/* LADO DERECHO: SUGERENCIAS (Tu ProfileSidebar real) */}
      <aside className="sidebar-section">
        <ProfileSidebar />
      </aside>
    </div>
  );
}