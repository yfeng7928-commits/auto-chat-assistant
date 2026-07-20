import express from 'express';

const domains = [
  {
    id: 'programming',
    name: 'Programming & Technology',
    description: 'Software development, coding, debugging',
    icon: '💻',
    keywords: ['code', 'debug', 'javascript', 'python', 'react']
  },
  {
    id: 'immigration',
    name: 'Immigration & Visas',
    description: 'Immigration law, visa applications, residency',
    icon: '🌍',
    keywords: ['visa', 'immigration', 'passport', 'green card']
  },
  {
    id: 'legal',
    name: 'Legal & Compliance',
    description: 'Legal advice, contracts, regulations',
    icon: '⚖️',
    keywords: ['law', 'legal', 'contract', 'attorney']
  },
  {
    id: 'medical',
    name: 'Medical & Health',
    description: 'Healthcare, medical treatments, symptoms',
    icon: '🏥',
    keywords: ['doctor', 'medical', 'health', 'disease']
  },
  {
    id: 'business',
    name: 'Business & Finance',
    description: 'Business strategy, finance, investments',
    icon: '💼',
    keywords: ['business', 'finance', 'investment', 'market']
  }
];

export const domainRouter = express.Router();

// Get all domains
domainRouter.get('/list', (req, res) => {
  res.json({ domains });
});

// Get specific domain
domainRouter.get('/:id', (req, res) => {
  const domain = domains.find(d => d.id === req.params.id);
  if (!domain) {
    return res.status(404).json({ error: 'Domain not found' });
  }
  res.json({ domain });
});
