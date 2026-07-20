import sqlite3 from 'sqlite3';
import path from 'path';

const DATABASE_PATH = process.env.DATABASE_PATH || './data/chat.db';

// Ensure data directory exists
import { mkdirSync } from 'fs';
const dataDir = path.dirname(DATABASE_PATH);
try {
  mkdirSync(dataDir, { recursive: true });
} catch (err) {
  // Directory already exists
}

const db = new sqlite3.Database(DATABASE_PATH);

// Initialize database schema
export function initializeDatabase() {
  return new Promise<void>((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Conversations table
      db.run(`
        CREATE TABLE IF NOT EXISTS conversations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT,
          domain TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Messages table
      db.run(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          conversation_id INTEGER NOT NULL,
          sender TEXT NOT NULL,
          content TEXT NOT NULL,
          domain TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (conversation_id) REFERENCES conversations(id)
        )
      `, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

// Get or create user
export function getOrCreateUser(username: string): Promise<number> {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT OR IGNORE INTO users (username) VALUES (?)`,
      [username],
      function(err) {
        if (err) reject(err);
        else {
          db.get(
            `SELECT id FROM users WHERE username = ?`,
            [username],
            (err, row: any) => {
              if (err) reject(err);
              else resolve(row.id);
            }
          );
        }
      }
    );
  });
}

// Create new conversation
export function createConversation(userId: number, domain?: string): Promise<number> {
  return new Promise((resolve, reject) => {
    db.run(
 n      `INSERT INTO conversations (user_id, domain) VALUES (?, ?)`,
      [userId, domain || null],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

// Save message
export function saveMessage(
  conversationId: number,
  sender: string,
  content: string,
  domain?: string
): Promise<number> {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO messages (conversation_id, sender, content, domain) VALUES (?, ?, ?, ?)`,
      [conversationId, sender, content, domain || null],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

// Get conversation messages
export function getConversationMessages(conversationId: number): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`,
      [conversationId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

// Get all conversations for user
export function getUserConversations(userId: number): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

// Update conversation domain
export function updateConversationDomain(conversationId: number, domain: string): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE conversations SET domain = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [domain, conversationId],
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export { db };