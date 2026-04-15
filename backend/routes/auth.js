import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, PerfilEstudiante, PerfilEmpresa } from '../models/index.js';


const router = express.Router();

// REGISTRO 
router.post('/register', async (req, res) => {
  try {
    const { nombre, apellido, email, password, rol } = req.body;

    // 1. Verificar si el usuario ya existe
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: 'El email ya está en uso' });

    // 2. Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 3. Crear el Usuario
    user = new User({ nombre, apellido, email, password_hash, rol });
    await user.save();

    // 4. Crear el Perfil asociado automáticamente
    if (rol === 'estudiante') {
      await new PerfilEstudiante({ usuario_id: user._id }).save();
    } else if (rol === 'empresa') {
      // Usamos el 'nombre' del registro como 'nombre_empresa' por defecto
      await new PerfilEmpresa({ usuario_id: user._id, nombre_empresa: nombre }).save();
    }

    // 5. Generar Token
    const payload = { userId: user._id, rol: user.rol };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({ token, user: { id: user._id, nombre: user.nombre, rol: user.rol } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en el servidor al registrar' });
  }
});

//  LOGIN 
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Buscar usuario
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Credenciales inválidas' });

    // 2. Verificar contraseña
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: 'Credenciales inválidas' });

    // 3. Generar Token
    const payload = { userId: user._id, rol: user.rol };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({ token, user: { id: user._id, nombre: user.nombre, rol: user.rol } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en el servidor al iniciar sesión' });
  }
});

export default router;