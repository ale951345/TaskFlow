
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { conectarBaseDatos } from './config/database';
import authRoutes from './routes/authRoutes';
import tareaRoutes from './routes/tareaRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

const origenesPermitidos = [
  'http://localhost:3000',
  process.env.FRONTEND_URL
].filter((origen): origen is string => Boolean(origen));

app.use(cors({
  origin: origenesPermitidos,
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
      console.log(`Servidor TaskFlow ejecutándose en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error);
    process.exit(1);
  }
};

iniciarServidor();
