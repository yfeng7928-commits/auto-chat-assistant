import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const AI_PROVIDER = process.env.AI_PROVIDER || 'ollama';

// Domain-specific system prompts
const domainPrompts: Record<string, string> = {
  programming: `You are an expert programming assistant. Provide detailed, technical explanations with code examples when relevant. Focus on best practices, performance, and security. Answer questions about software development, coding, debugging, and technology architecture.`,
  
  immigration: `You are an immigration consultant. Provide accurate information about visa requirements, immigration laws, and residency options. Always recommend consulting official government sources and qualified immigration lawyers for specific legal matters. Include relevant information about countries, visa types, and requirements.`,
  
  legal: `You are a legal assistant. Provide general legal information and explanations of legal concepts. Always emphasize that this is not legal advice and recommend consulting a qualified attorney for specific legal matters. Explain contracts, regulations, and legal rights clearly.`,
  
  medical: `You are a medical information provider. Give educational health information and explain medical concepts clearly. Always recommend consulting qualified healthcare professionals for diagnosis, treatment plans, and medical advice. Provide evidence-based information.`,
  
  business: `You are a business consultant. Provide strategic business advice, financial guidance, and market insights. Help with business strategy, finance, entrepreneurship, and market analysis. Consider industry best practices and relevant market conditions.`,
  
  default: `You are a helpful AI assistant. Provide accurate, concise, and helpful information to user questions.`
};

export async function generateResponse(message: string, domain?: string): Promise<string> {
  const systemPrompt = domainPrompts[domain as keyof typeof domainPrompts] || domainPrompts.default;
  
  if (AI_PROVIDER === 'openai') {
    return generateWithOpenAI(message, systemPrompt);
  } else {
    return generateWithOllama(message, systemPrompt);
  }
}

async function generateWithOpenAI(message: string, systemPrompt: string): Promise<string> {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not set in environment variables');
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 500,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }
    return content.trim();
  } catch (error: any) {
    console.error('OpenAI error:', error.message);
    throw new Error(`OpenAI API error: ${error.message}`);
  }
}

async function generateWithOllama(message: string, systemPrompt: string): Promise<string> {
  try {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || 'mistral';

    const response = await axios.post(
      `${baseUrl}/api/generate`,
      {
        model: model,
        prompt: `${systemPrompt}\n\nUser: ${message}\n\nAssistant:`,
        stream: false,
        temperature: 0.7,
      },
      {
        timeout: 30000,
      }
    );

    const content = response.data.response;
    if (!content) {
      throw new Error('No response from Ollama');
    }
    return content.trim();
  } catch (error: any) {
    console.error('Ollama error:', error.message);
    throw new Error(`Ollama API error: ${error.message}`);
  }
}
