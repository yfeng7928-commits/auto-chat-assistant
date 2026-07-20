import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.SERVER_PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Detect professional domain
app.post('/api/ai/detect-domain', (req, res) => {
  const { message } = req.body;
  const keywords = {
    programming: ['code', 'debug', 'function', 'javascript', 'python'],
    immigration: ['visa', 'immigration', 'passport', 'green card'],
    legal: ['law', 'legal', 'contract', 'attorney'],
    medical: ['doctor', 'medical', 'health', 'disease'],
    business: ['business', 'finance', 'investment', 'market']
  };

  let detectedDomain = null;
  for (const [domain, kws] of Object.entries(keywords)) {
    if (kws.some(kw => message.toLowerCase().includes(kw))) {
      detectedDomain = domain;
      break;
    }
  }

  res.json({ domain: detectedDomain, confidence: detectedDomain ? 0.8 : 0.1 });
});

// Generate reply
app.post('/api/ai/generate-reply', (req, res) => {
  const { message, domain } = req.body;
  const replies = {
    programming: 'This is a programming question. I can help you with code, debugging, and best practices.',
    immigration: 'This is an immigration-related question. I can provide information about visas and residency.',
    legal: 'This is a legal question. I recommend consulting a qualified attorney.',
    medical: 'This is a medical question. Please consult with a healthcare professional.',
    business: 'This is a business question. I can provide strategic guidance and market insights.'
  };

  const reply = replies[domain as keyof typeof replies] || 'I can help you with this question.';
  res.json({ reply, domain });
});

// Get domains list
app.get('/api/domain/list', (req, res) => {
  const domains = [
    { id: 'programming', name: 'Programming & Technology', description: 'Software development, coding, debugging' },
    { id: 'immigration', name: 'Immigration & Visas', description: 'Immigration law, visa applications, residency' },
    { id: 'legal', name: 'Legal & Compliance', description: 'Legal advice, contracts, regulations' },
    { id: 'medical', name: 'Medical & Health', description: 'Healthcare, medical treatments, symptoms' },
    { id: 'business', name: 'Business & Finance', description: 'Business strategy, finance, investments' }
  ];
  res.json({ domains });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

export default app;