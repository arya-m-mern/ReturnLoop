import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import orderRoutes from './routes/orders.js';
import returnRoutes from './routes/returns.js';
import inventoryRoutes from './routes/inventory.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Welcome to ReturnLoop API!');
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ReturnLoop API is running!',
  });
});

app.use('/api/orders', orderRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ReturnLoop server running on port ${PORT}`);
  });
};

startServer();
