import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import dns from 'dns';

import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import sessionRoutes from './routes/sessions.js';
import githubRoutes from './routes/github.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  dns.setServers(['8.8.8.8', '8.8.4.4']);

  dns.resolveSrv(
    '_mongodb._tcp.cluster0.ywcuvti.mongodb.net',
    (err, addresses) => {
      if (err) {
        console.error('DNS SRV resolution failed:', err.message);
      } else {
        console.log('SRV records resolved:', addresses);
      }
    }
  );
}

// Connect to MongoDB
connectDB();

app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'https://context-keeper-ten.vercel.app',
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/github', githubRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running!' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});