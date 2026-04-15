import jwt from 'jsonwebtoken';

export const verificarToken = (req, res, next) => {
  // 1. Buscamos el token en la cabecera de la petición
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ error: 'Acceso denegado. No hay token de seguridad.' });

  try {
    // 2. Extraemos el token (quitando la palabra "Bearer ")
    const token = authHeader.replace('Bearer ', '');
    
    // 3. Verificamos que sea válido y no haya expirado
    const verificado = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Si es válido, guardamos los datos del usuario (userId, rol) para usarlos en la ruta
    req.user = verificado;
    next(); // "Puedes pasar"
  } catch (error) {
    res.status(400).json({ error: 'Token inválido o expirado' });
  }
};