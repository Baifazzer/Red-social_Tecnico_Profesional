import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ProfileSidebar.css';

function StarRating({ valor }) {
  const puntuacion = typeof valor === 'number' ? valor : 0;
  const pct = ((puntuacion / 7) * 100).toFixed(0);
  
  return (
    <div className="star-rating" title={`${puntuacion.toFixed(1)} / 7`}>
      <div className="star-bar-bg">
        <div className="star-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="star-valor">{puntuacion.toFixed(1)}</span>
    </div>
  );
}

export default function ProfileSidebar() {
  const [perfiles, setPerfiles] = useState([]);
  const [especialidadesDemanda, setEspecialidadesDemanda] = useState([]); 
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatosSidebar = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Petición 1: Perfiles sugeridos
        if (token) {
          const resPerfiles = await fetch('http://localhost:5000/api/usuarios/sugerencias', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const dataPerfiles = await resPerfiles.json();
          if (resPerfiles.ok && Array.isArray(dataPerfiles)) setPerfiles(dataPerfiles);
        }

        // Petición 2: Especialidades en demanda (Real)
        const resDemanda = await fetch('http://localhost:5000/api/ofertas/demanda');
        const dataDemanda = await resDemanda.json();
        if (resDemanda.ok && Array.isArray(dataDemanda)) setEspecialidadesDemanda(dataDemanda);

      } catch (error) {
        console.error("Error en Sidebar:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatosSidebar();
  }, []);

  const toggleConectar = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:5000/api/usuarios/conectar/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setPerfiles(prev => prev.map(p => 
        p._id === id ? { ...p, conectado: !p.conectado } : p
      ));
    } catch (error) {
      console.error("Error al conectar:", error);
    }
  };

  return (
    <aside className="profile-sidebar">
      <div className="sidebar-section card">
        <h2 className="sidebar-title">Perfiles sugeridos</h2>
        <div className="sidebar-perfiles">
          {cargando ? (
            <p className="sidebar-hint">Cargando sugerencias...</p>
          ) : Array.isArray(perfiles) && perfiles.length > 0 ? (
            perfiles.map(p => (
              <div key={p._id} className="sidebar-perfil-item">
                <Link to={p.rol === 'empresa' ? `/empresa/${p._id}` : `/perfil/${p._id}`} className="sidebar-perfil-link">
                  <div className={`avatar sidebar-avatar ${p.rol}`} style={{ width: 40, height: 40, fontSize: 15 }}>
                    {p.nombre ? p.nombre[0].toUpperCase() : 'U'}
                  </div>
                  <div className="sidebar-perfil-info">
                    <p className="sidebar-perfil-nombre">{p.nombre || 'Usuario'}</p>
                    {p.rol === 'estudiante' ? (
                      <>
                        <p className="sidebar-perfil-sub">{p.especialidad || 'Técnico'}</p>
                        <StarRating valor={p.puntuacion} />
                      </>
                    ) : (
                      <p className="sidebar-perfil-sub">
                        {p.rubro || 'Sector Industrial'} · {p.activos || 0} ofertas
                      </p>
                    )}
                  </div>
                </Link>
                <button
                  className={`conectar-btn ${p.conectado ? 'conectado' : ''}`}
                  onClick={() => toggleConectar(p._id)}
                >
                  {p.conectado ? '✓' : '+'}
                </button>
              </div>
            ))
          ) : (
            <p className="sidebar-hint">No hay perfiles nuevos para mostrar.</p>
          )}
        </div>
        <Link to="/explorar" className="sidebar-ver-mas">Ver más perfiles</Link>
      </div>

      <div className="sidebar-section card">
        <h2 className="sidebar-title">Especialidades en demanda</h2>
        <div className="demanda-lista">
          {especialidadesDemanda.length > 0 ? (
            especialidadesDemanda.map(d => (
              <Link key={d.nombre} to={`/buscar?q=${encodeURIComponent(d.nombre)}`} className="demanda-item">
                <span className="demanda-nombre">{d.nombre}</span>
                <span className="badge badge-azul">{d.ofertas}</span>
              </Link>
            ))
          ) : (
            <p className="sidebar-hint">
              {cargando ? "Calculando demanda..." : "No hay ofertas registradas."}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}