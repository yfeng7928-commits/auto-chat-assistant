import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './database/db';
import { chatRouter } from './routes/chat';
import { domainRouter } from './routes/domain';

dotenv.config();

const app = express();
const PORT = process.env.SERVER_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database on startup
initializeDatabase()
  .then(() => console.log('✅ Database initialized'))
  .catch(err => console.error('❌ Database initialization error:', err));

// Routes
app.use('/api/chat', chatRouter);
app.use('/api/domain', domainRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Database: ${process.env.DATABASE_PATH || './data/chat.db'}`);
  console.log(`🤖 AI Provider: ${process.env.AI_PROVIDER || 'ollama'}`);
});

export default app;
