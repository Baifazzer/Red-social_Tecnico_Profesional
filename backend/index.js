import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import dotenv from 'dotenv';

// 1. IMPORTAR TUS RUTAS
import authRoutes from './routes/auth.js';
import perfilesRoutes from './routes/perfiles.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

connectDB();

// 2. MONTAR LAS RUTAS DE AUTENTICACIÓN
app.use('/api/auth', authRoutes);
app.use('/api/perfiles', perfilesRoutes);

app.get('/', (req, res) => {
    res.send('Servidor corriendo');
});

// 3. LEVANTAR EL SERVIDOR 
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});