import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';

const ROLES = [
  { id: 'estudiante', label: 'Estudiante egresado', desc: 'Busca oportunidades laborales', ico: 'M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z' },
  { id: 'empresa',    label: 'Empresa',             desc: 'Publica ofertas y contrata',  ico: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
];

export default function AuthPage({ onLogin }) {
  const [modo, setModo] = useState('login');
  const [rol, setRol] = useState('estudiante');
  const [paso, setPaso] = useState(1);
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', password: '', confirmar: '', empresa: '', rubro: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function upd(k, v) {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(p => ({ ...p, [k]: '' }));
  }

  function validarPaso1() {
    const e = {};
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Email inválido';
    if (form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    if (modo === 'registro' && form.password !== form.confirmar) e.confirmar = 'Las contraseñas no coinciden';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validarPaso2() {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'Requerido';
    if (!form.apellido.trim()) e.apellido = 'Requerido';
    if (rol === 'empresa' && !form.empresa.trim()) e.empresa = 'Requerido';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // --- FUNCIÓN DE LOGIN REAL ---
  async function handleSubmitLogin(e) {
    e.preventDefault();
    if (!validarPaso1()) return;
    
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Credenciales inválidas');

      onLogin(data.user, data.token);
      navigate('/');
    } catch (err) {
      setErrors({ email: err.message });
    } finally {
      setLoading(false);
    }
  }

  // --- FUNCIÓN DE REGISTRO REAL (PASO A PASO) ---
  async function handleSiguiente(e) {
    e.preventDefault();
    
    // Si estamos en el paso 1 (Email/Password), solo validamos y pasamos al siguiente
    if (paso === 1) {
      if (validarPaso1()) {
        setPaso(2);
      }
      return;
    }

    // Si estamos en el paso 2 (Datos personales), hacemos la petición al servidor
    if (paso === 2) {
      if (!validarPaso2()) return;

      setLoading(true);
      try {
        const res = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: form.nombre,
            apellido: form.apellido,
            email: form.email,
            password: form.password,
            rol: rol
          })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al crear cuenta');

        onLogin(data.user, data.token);
        navigate('/');
      } catch (err) {
        setErrors({ nombre: err.message });
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">
            <div className="auth-logo-ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <span className="auth-logo-txt">Red TP</span>
          </div>
          <h1 className="auth-left-titulo">La plataforma que conecta el talento técnico con el mundo laboral</h1>
          <p className="auth-left-sub">Diseñada para estudiantes del Bío-Bío y las empresas que buscan su formación.</p>
          <div className="auth-features">
            {[
              { ico: '🎓', txt: 'Perfil profesional con destrezas y validación' },
              { ico: '💼', txt: 'Ofertas de empleo filtradas por tu especialidad' },
              { ico: '💬', txt: 'Mensajería directa con empresas' },
              { ico: '⭐', txt: 'Historial y puntuación de trabajos realizados' },
            ].map(f => (
              <div key={f.txt} className="auth-feature-item">
                <span className="auth-feature-ico">{f.ico}</span>
                <span>{f.txt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-tabs">
            <button className={`auth-tab ${modo === 'login' ? 'active' : ''}`} onClick={() => { setModo('login'); setPaso(1); setErrors({}); }}>
              Iniciar sesión
            </button>
            <button className={`auth-tab ${modo === 'registro' ? 'active' : ''}`} onClick={() => { setModo('registro'); setPaso(1); setErrors({}); }}>
              Crear cuenta
            </button>
          </div>

          {modo === 'login' ? (
            <form className="auth-form" onSubmit={handleSubmitLogin} noValidate>
              <h2 className="auth-form-titulo">Bienvenido de vuelta</h2>
              <p className="auth-form-sub">Ingresa tus credenciales para continuar</p>

              <div className="form-group">
                <label>Correo electrónico</label>
                <input type="email" placeholder="tu@correo.cl" value={form.email} onChange={e => upd('email', e.target.value)} className={errors.email ? 'error' : ''} />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label>Contraseña</label>
                <input type="password" placeholder="••••••••" value={form.password} onChange={e => upd('password', e.target.value)} className={errors.password ? 'error' : ''} />
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button type="submit" className={`auth-submit ${loading ? 'loading' : ''}`} disabled={loading}>
                {loading ? <span className="spinner" /> : 'Iniciar sesión'}
              </button>

              <p className="auth-switch">
                ¿No tienes cuenta? <button type="button" onClick={() => setModo('registro')}>Regístrate aquí</button>
              </p>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleSiguiente} noValidate>
              <div className="auth-pasos">
                <div className={`auth-paso-dot ${paso >= 1 ? 'done' : ''}`}>1</div>
                <div className={`auth-paso-line ${paso >= 2 ? 'done' : ''}`} />
                <div className={`auth-paso-dot ${paso >= 2 ? 'done' : ''}`}>2</div>
              </div>
              <h2 className="auth-form-titulo">{paso === 1 ? 'Crea tu cuenta' : 'Tu información'}</h2>
              <p className="auth-form-sub">{paso === 1 ? 'Ingresa tu correo y contraseña' : 'Cuéntanos un poco más sobre ti'}</p>

              {paso === 1 && (
                <>
                  <div className="form-group">
                    <label>Correo electrónico</label>
                    <input type="email" placeholder="tu@correo.cl" value={form.email} onChange={e => upd('email', e.target.value)} className={errors.email ? 'error' : ''} />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>
                  <div className="form-group">
                    <label>Contraseña</label>
                    <input type="password" placeholder="Mínimo 6 caracteres" value={form.password} onChange={e => upd('password', e.target.value)} className={errors.password ? 'error' : ''} />
                    {errors.password && <span className="form-error">{errors.password}</span>}
                  </div>
                  <div className="form-group">
                    <label>Confirmar contraseña</label>
                    <input type="password" placeholder="Repite tu contraseña" value={form.confirmar} onChange={e => upd('confirmar', e.target.value)} className={errors.confirmar ? 'error' : ''} />
                    {errors.confirmar && <span className="form-error">{errors.confirmar}</span>}
                  </div>
                </>
              )}

              {paso === 2 && (
                <>
                  <div className="rol-selector">
                    {ROLES.map(r => (
                      <button type="button" key={r.id} className={`rol-card ${rol === r.id ? 'active' : ''}`} onClick={() => setRol(r.id)}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={r.ico} /></svg>
                        <span className="rol-label">{r.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre</label>
                      <input type="text" placeholder="Ej: Juan" value={form.nombre} onChange={e => upd('nombre', e.target.value)} className={errors.nombre ? 'error' : ''} />
                      {errors.nombre && <span className="form-error">{errors.nombre}</span>}
                    </div>
                    <div className="form-group">
                      <label>Apellido</label>
                      <input type="text" placeholder="Ej: Pérez" value={form.apellido} onChange={e => upd('apellido', e.target.value)} className={errors.apellido ? 'error' : ''} />
                      {errors.apellido && <span className="form-error">{errors.apellido}</span>}
                    </div>
                  </div>
                  {rol === 'empresa' && (
                    <div className="form-group">
                      <label>Nombre de la empresa</label>
                      <input type="text" placeholder="Ej: TechChile S.A." value={form.empresa} onChange={e => upd('empresa', e.target.value)} className={errors.empresa ? 'error' : ''} />
                      {errors.empresa && <span className="form-error">{errors.empresa}</span>}
                    </div>
                  )}
                </>
              )}

              <div className="auth-form-actions">
                {paso === 2 && <button type="button" className="auth-back" onClick={() => setPaso(1)}>← Volver</button>}
                <button type="submit" className={`auth-submit ${loading ? 'loading' : ''}`} disabled={loading}>
                  {loading ? <span className="spinner" /> : paso === 1 ? 'Continuar →' : 'Crear cuenta'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}