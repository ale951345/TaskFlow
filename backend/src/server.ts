
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { conectarBaseDatos } from './config/database';
import authRoutes from './routes/authRoutes';
import tareaRoutes from './routes/tareaRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    mensaje: 'Servidor de TaskFlow funcionando correctamente.'
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/tareas', tareaRoutes);

const iniciarServidor = async (): Promise<void> => {
  try {
    await conectarBaseDatos();

    app.listen(PORT, () => {
      console.log(`Servidor TaskFlow ejecutándose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error);
    process.exit(1);
  }
};

iniciarServidor();
