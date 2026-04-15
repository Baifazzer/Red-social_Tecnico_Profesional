import express from 'express';
import { verificarToken } from '../middleware/auth.js';
import { User, PerfilEstudiante, PerfilEmpresa } from '../models/index.js';

const router = express.Router();

// --- OBTENER MI PERFIL (GET) ---
// Usamos verificarToken para asegurarnos de que solo el dueño pueda ver esto
router.get('/mi-perfil', verificarToken, async (req, res) => {
  try {
    const { userId, rol } = req.user;
    let perfil = null;
    
    // Buscamos los datos básicos del usuario (sin enviar la contraseña)
    const userData = await User.findById(userId).select('-password_hash');

    // Dependiendo del rol, buscamos en una colección u otra
    if (rol === 'estudiante') {
      perfil = await PerfilEstudiante.findOne({ usuario_id: userId });
    } else if (rol === 'empresa') {
      perfil = await PerfilEmpresa.findOne({ usuario_id: userId });
    }

    if (!perfil) return res.status(404).json({ error: 'Perfil no encontrado' });

    // Devolvemos todo unificado
    res.json({ usuario: userData, perfil });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al cargar el perfil' });
  }
});

// --- ACTUALIZAR MI PERFIL (PUT) ---
router.put('/editar', verificarToken, async (req, res) => {
  try {
    const { userId, rol } = req.user;
    const datosNuevos = req.body; // Lo que React nos envía para guardar
    let perfilActualizado = null;

    if (rol === 'estudiante') {
      perfilActualizado = await PerfilEstudiante.findOneAndUpdate(
        { usuario_id: userId },
        { $set: datosNuevos },
        { new: true } // Esto hace que Mongoose nos devuelva el documento ya actualizado
      );
    } else if (rol === 'empresa') {
      perfilActualizado = await PerfilEmpresa.findOneAndUpdate(
        { usuario_id: userId },
        { $set: datosNuevos },
        { new: true }
      );
    }

    res.json({ mensaje: 'Perfil guardado con éxito', perfil: perfilActualizado });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al guardar el perfil' });
  }
});

export default router;