export const domainKeywords: Record<string, string[]> = {
  programming: [
    'code', 'debug', 'function', 'variable', 'javascript', 'python', 'java', 'typescript',
    'react', 'node.js', 'database', 'sql', 'api', 'framework', 'library', 'algorithm',
    'git', 'github', 'npm', 'bug', 'error', 'exception', 'compile', 'runtime',
    'frontend', 'backend', 'full-stack', 'devops', 'docker', 'kubernetes'
  ],
  immigration: [
    'visa', 'immigration', 'emigration', 'passport', 'green card', 'citizenship',
    'work permit', 'study permit', 'residency', 'deportation', 'immigration law',
    'settlement', 'sponsor', 'points', 'ielts', 'toefl', 'country', 'migrate',
    'visa application', 'work visa', 'student visa', 'family sponsorship'
  ],
  legal: [
    'law', 'legal', 'contract', 'agreement', 'attorney', 'lawsuit', 'litigation',
    'jurisdiction', 'compliance', 'regulation', 'statute', 'clause', 'liability',
    'copyright', 'patent', 'trademark', 'court', 'judge', 'evidence',
    'lawyer', 'legal advice', 'corporate law', 'employment law'
  ],
  medical: [
    'doctor', 'medical', 'health', 'disease', 'treatment', 'medicine', 'symptom',
    'diagnosis', 'hospital', 'patient', 'nurse', 'surgery', 'vaccine', 'therapy',
    'clinic', 'prescription', 'drug', 'allergy', 'infection',
    'healthcare', 'physician', 'medication', 'wellness'
  ],
  business: [
    'business', 'company', 'finance', 'investment', 'market', 'customer', 'sales',
    'profit', 'revenue', 'budget', 'strategy', 'management', 'entrepreneur',
    'startup', 'shares', 'stock', 'trading', 'loan', 'accounting',
    'entrepreneur', 'venture', 'capital', 'roi'
  ]
};

export function detectDomain(message: string): string | null {
  const messageLower = message.toLowerCase();
  
  // Score each domain based on keyword matches
  let bestDomain: string | null = null;
  let bestScore = 0;

  for (const [domain, keywords] of Object.entries(domainKeywords)) {
    let score = 0;
    for (const keyword of keywords) {
      if (messageLower.includes(keyword)) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestDomain = domain;
    }
  }

  // Return domain only if we have reasonable confidence (at least 1 keyword match)
  return bestScore > 0 ? bestDomain : null;
}
