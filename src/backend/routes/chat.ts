import express from 'express';
import {
  saveMessage,
  getConversationMessages,
  createConversation,
  getOrCreateUser,
  updateConversationDomain,
} from '../database/db';
import { generateResponse } from '../services/aiService';
import { detectDomain } from '../services/domainDetection';

export const chatRouter = express.Router();

// Start new conversation
chatRouter.post('/start', async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const userId = await getOrCreateUser(username);
    const conversationId = await createConversation(userId);

    res.json({ conversationId, userId });
  } catch (error: any) {
    console.error('Error starting conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send message and get AI response
chatRouter.post('/send', async (req, res) => {
  try {
    const { conversationId, message } = req.body;
    if (!conversationId || !message) {
      return res.status(400).json({ error: 'conversationId and message are required' });
    }

    // Detect domain
    const domain = detectDomain(message);
    console.log(`Detected domain: ${domain}`);

    // Save user message
    await saveMessage(conversationId, 'user', message, domain);

    // Generate AI response
    let aiResponse: string;
    try {
      aiResponse = await generateResponse(message, domain || undefined);
    } catch (aiError: any) {
      console.error('AI generation error:', aiError);
      aiResponse = `I encountered an error generating a response: ${aiError.message}`;
    }

    // Save AI response
    await saveMessage(conversationId, 'assistant', aiResponse, domain);

    // Update conversation domain if detected
    if (domain) {
      await updateConversationDomain(conversationId, domain);
    }

    res.json({ reply: aiResponse, domain });
  } catch (error: any) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get chat history
chatRouter.get('/history/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    if (!conversationId) {
      return res.status(400).json({ error: 'conversationId is required' });
    }

    const messages = await getConversationMessages(parseInt(conversationId));
    res.json({ messages });
  } catch (error: any) {
    console.error('Error retrieving history:', error);
    res.status(500).json({ error: error.message });
  }
});
