import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
// ¡AÑADÍ 'Oferta' A LA IMPORTACIÓN DE ABAJO!
import { User, PerfilEstudiante, PerfilEmpresa, PublicacionEmpleo } from '../models/index.js';

const router = express.Router();

// --- REGISTRO ---
router.post('/register', async (req, res) => {
  try {
    const { nombre, apellido, email, password, rol } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: 'El email ya está en uso' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    user = new User({ nombre, apellido, email, password_hash, rol });
    await user.save();

    if (rol === 'estudiante') {
      await new PerfilEstudiante({ usuario_id: user._id }).save();
    } else if (rol === 'empresa') {
      await new PerfilEmpresa({ usuario_id: user._id, nombre_empresa: nombre }).save();
    }

    const payload = { userId: user._id, rol: user.rol };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({ token, user: { id: user._id, nombre: user.nombre, rol: user.rol } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en el servidor al registrar' });
  }
});

// --- LOGIN ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Credenciales inválidas' });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: 'Credenciales inválidas' });

    const payload = { userId: user._id, rol: user.rol };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({ token, user: { id: user._id, nombre: user.nombre, rol: user.rol } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en el servidor al iniciar sesión' });
  }
});

// --- MIDDLEWARE DE AUTENTICACIÓN ---
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No hay token, permiso denegado' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token no válido' });
  }
};

// --- RUTA 1: SUGERENCIAS DE USUARIOS ---
router.get('/usuarios/sugerencias', auth, async (req, res) => {
  try {
    const sugeridos = await User.find({ _id: { $ne: req.user.userId } })
      .select('nombre apellido rol') 
      .limit(5);

    const perfilesFormateados = sugeridos.map(u => ({
      _id: u._id,
      nombre: `${u.nombre} ${u.apellido || ''}`,
      rol: u.rol,
      especialidad: "Técnico Profesional", 
      rubro: "Sector Industrial",
      puntuacion: Math.random() * (7 - 5) + 5, 
      activos: Math.floor(Math.random() * 3) + 1,
      conectado: false
    }));

    res.json(perfilesFormateados); // <-- AHORA SÍ CIERRA BIEN AQUÍ
  } catch (error) {
    console.error("Error en sugerencias:", error);
    res.status(500).json({ error: 'Error al obtener sugerencias' });
  }
});

// --- RUTA 2: ESPECIALIDADES EN DEMANDA ---
router.get('/ofertas/demanda', async (req, res) => {
  try {
    // IMPORTANTE: Requiere que exista el modelo 'Oferta'
    const estadisticas = await PublicacionEmpleo.aggregate([
      { $unwind: "$especialidades_requeridas" }, 
      { $group: { _id: "$especialidades_requeridas", ofertas: { $sum: 1 } } },
      { $sort: { ofertas: -1 } }, 
      { $limit: 5 } 
    ]);

    const formateado = estadisticas.map(item => ({
      nombre: item._id,
      ofertas: item.ofertas
    }));

    res.json(formateado);
  } catch (error) {
    console.error("Error al calcular demanda:", error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// --- RUTA PARA LEER/CARGAR EL PERFIL (GET) ---
router.get('/perfil', auth, async (req, res) => {
  try {
    const { userId, rol } = req.user;
    
    // 1. Buscamos los datos básicos (y le decimos que NO traiga la contraseña)
    const usuario = await User.findById(userId).select('-password_hash');
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    // 2. Buscamos los datos técnicos del perfil
    let perfilTecnico = null;
    if (rol === 'estudiante') {
      perfilTecnico = await PerfilEstudiante.findOne({ usuario_id: userId });
    } else if (rol === 'empresa') {
      perfilTecnico = await PerfilEmpresa.findOne({ usuario_id: userId });
    }

    // 3. Fusionamos ambas colecciones en un solo paquete para React
    // Usamos el operador spread (...) para extraer todos los campos
    const paqueteCompleto = {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      rol: usuario.rol,
      ...(perfilTecnico ? perfilTecnico._doc : {}) // Si existe el perfil, añade ciudad, destrezas, etc.
    };

    res.json(paqueteCompleto);

  } catch (error) {
    console.error("❌ Error al cargar perfil:", error);
    res.status(500).json({ error: 'Error interno del servidor al cargar perfil' });
  }
});
// --- RUTA PARA GUARDAR LA EDICIÓN DEL PERFIL (CON CHISMOSOS) ---
router.put('/perfiles/editar', auth, async (req, res) => {
  try {
    const { userId, rol } = req.user; 
    const datos = req.body; 

    // LIMPIEZA DE SEGURIDAD
    delete datos._id;
    delete datos.usuario_id;

    // 1. Actualizamos el nombre y apellido en la colección 'User'
    if (datos.nombre || datos.apellido) {
      await User.findByIdAndUpdate(userId, {
        nombre: datos.nombre,
        apellido: datos.apellido
      });
    }

    // 2. Actualizamos los datos técnicos
    let resultadoPerfil;
    if (rol === 'estudiante') {
      resultadoPerfil = await PerfilEstudiante.findOneAndUpdate(
        { usuario_id: userId }, 
        { $set: datos },        
        { returnDocument: 'after', upsert: true } 
      );
    } else if (rol === 'empresa') {
      resultadoPerfil = await PerfilEmpresa.findOneAndUpdate(
        { usuario_id: userId },
        { $set: datos },
        { returnDocument: 'after', upsert: true }
      );
    }

    res.json({ mensaje: 'Perfil guardado con éxito' });

  } catch (error) {
    console.error("❌ ERROR AL GUARDAR:", error);
    res.status(500).json({ error: 'Error interno del servidor al guardar' });
  }
});
export default router;