# 🤖 使用指南 - Auto Chat Assistant

## 📋 目录
1. [快速开始](#快速开始)
2. [配置AI服务](#配置ai服务)
3. [使用说明](#使用说明)
4. [数据库](#数据库)
5. [故障排除](#故障排除)

---

## 快速开始

### 1. 安装依赖

```bash
cd auto-chat-assistant
npm install
```

### 2. 配置环境变量

复制 `.env.example` 创建 `.env` 文件：

```bash
cp .env.example .env
```

### 3. 选择AI提供商

#### 选项A：使用 Ollama (推荐本地开发)

**Ollama 是什么？**
- 免费的本地LLM运行工具
- 无需API密钥
- 离线使用
- 速度快

**安装 Ollama：**

1. 访问 https://ollama.ai
2. 下载并安装对应系统版本
3. 打开终端运行：

```bash
# 下载并启动 Mistral 模型（推荐）
ollama run mistral

# 或者使用其他模型
ollama run llama2      # Llama 2
ollama run neural-chat # Neural Chat
ollama run codellama   # Code Llama
```

**配置 .env：**

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=mistral
SERVER_PORT=3001
NODE_ENV=development
DATABASE_PATH=./data/chat.db
UI_PORT=3000
```

#### 选项B：使用 OpenAI (生产环境)

**获取 API Key：**

1. 访问 https://platform.openai.com
2. 注册或登录账户
3. 转到 API Keys 页面
4. 创建新的 API Key
5. 复制密钥

**配置 .env：**

```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-3.5-turbo
SERVER_PORT=3001
NODE_ENV=development
DATABASE_PATH=./data/chat.db
UI_PORT=3000
```

### 4. 启动应用

#### 终端1：启动后端服务

```bash
npm run dev:backend
```

你应该看到：
```
✅ Database initialized
🚀 Server running on port 3001
📊 Database: ./data/chat.db
🤖 AI Provider: ollama
```

#### 终端2：启动 Electron 应用

```bash
npm run dev:electron
```

应用会在 http://localhost:3000 启动

---

## 使用说明

### 1. 登录

- 输入用户名（可以是任何名字）
- 点击 "Start Chatting" 开始

### 2. 聊天功能

#### 自动领域识别

应用会自动识别您的消息属于哪个专业领域：

- **编程** 💻
  - 关键词：code, debug, javascript, python, react, node.js 等
  - 例如："How do I fix this JavaScript bug?"

- **移民** 🌍
  - 关键词：visa, immigration, passport, green card 等
  - 例如："What are the requirements for a US work visa?"

- **法律** ⚖️
  - 关键词：law, legal, contract, attorney 等
  - 例如："How do I review a contract?"

- **医学** 🏥
  - 关键词：doctor, medical, health, disease 等
  - 例如："What are common symptoms of the flu?"

- **商业** 💼
  - 关键词：business, finance, investment, market 等
  - 例如："How do I start a business?"

#### 领域特定回复

每个领域都有专业的AI回复系统提示词：
- 编程：代码示例和最佳实践
- 移民：政策信息和法律建议
- 法律：法律概念解释
- 医学：医疗信息教育
- 商业：策略指导和市场洞察

### 3. 聊天记录

所有对话自动保存到数据库 `./data/chat.db`：
- 用户信息
- 对话ID
- 消息记录
- 检测到的领域
- 时间戳

---

## 数据库

### 数据库架构

```sql
-- 用户表
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  username TEXT UNIQUE,
  created_at DATETIME
);

-- 对话表
CREATE TABLE conversations (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  title TEXT,
  domain TEXT,
  created_at DATETIME,
  updated_at DATETIME
);

-- 消息表
CREATE TABLE messages (
  id INTEGER PRIMARY KEY,
  conversation_id INTEGER,
  sender TEXT,
  content TEXT,
  domain TEXT,
  created_at DATETIME
);
```

### 访问数据库

使用 SQLite 工具查看数据：

```bash
# 安装 SQLite 命令行工具
sqlite3 data/chat.db

# 查询用户
SELECT * FROM users;

# 查询对话
SELECT * FROM conversations;

# 查询消息
SELECT * FROM messages;

# 查询特定对话的消息
SELECT * FROM messages WHERE conversation_id = 1;
```

---

## 故障排除

### 问题1：后端无法启动

**错误：** `Error: ENOENT: no such file or directory`

**解决方案：**
```bash
# 确保依赖已安装
npm install

# 检查Node.js版本（需要 v16+）
node --version
```

### 问题2：Ollama 连接失败

**错误：** `Ollama API error: connect ECONNREFUSED`

**解决方案：**
```bash
# 确保 Ollama 正在运行
# macOS/Linux 终端运行：
ollama serve

# 验证 Ollama 是否运行：
curl http://localhost:11434/api/tags
```

### 问题3：OpenAI API 失败

**错误：** `OpenAI API error: 401 Unauthorized`

**解决方案：**
1. 检查 API Key 是否正确
2. 确保 API Key 有效期未过期
3. 检查账户余额
4. 验证 .env 文件中的键名拼写

### 问题4：数据库无法初始化

**错误：** `Database initialization error: ENOENT`

**解决方案：**
```bash
# 手动创建数据目录
mkdir -p data

# 重启服务
npm run dev:backend
```

### 问题5：消息未保存

**检查清单：**
1. 数据库路径是否正确（`DATABASE_PATH` 环境变量）
2. 数据目录是否有写入权限
3. SQLite 是否安装

---

## 完整工作流程

1. **用户登录** → 创建新用户和对话
2. **用户输入消息** → 保存到数据库
3. **领域检测** → 关键词匹配检测专业领域
4. **AI回复生成** → 使用领域专业系统提示词
5. **保存回复** → 存储到数据库
6. **显示结果** → 界面实时显示

---

## API 端点

### 聊天接口

**启动对话**
```
POST /api/chat/start
Body: { username: "john" }
Response: { conversationId: 1, userId: 1 }
```

**发送消息**
```
POST /api/chat/send
Body: { conversationId: 1, message: "How do I learn Python?" }
Response: { reply: "...", domain: "programming" }
```

**获取历史**
```
GET /api/chat/history/:conversationId
Response: { messages: [...] }
```

### 领域接口

**获取所有领域**
```
GET /api/domain/list
Response: { domains: [...] }
```

**获取特定领域**
```
GET /api/domain/:id
Response: { domain: {...} }
```

---

## 常见问题 FAQ

**Q: 我可以离线使用吗？**
A: 是的，使用 Ollama 可以完全离线运行。OpenAI 需要网络连接。

**Q: 支持哪些语言？**
A: 支持英文和中文。其他语言取决于你使用的AI模型。

**Q: 数据安全吗？**
A: 所有数据存储在本地数据库中。使用 Ollama 时完全离线。OpenAI 使用 HTTPS 加密。

**Q: 可以自定义领域吗？**
A: 可以。编辑 `src/backend/services/domainDetection.ts` 中的关键词和系统提示词。

**Q: 支持多个用户同时使用吗？**
A: 是的，每个用户有独立的对话和消息记录。

---

## 下一步

- 🎨 自定义 UI 主题
- 📊 添加对话统计
- 🔍 实现搜索功能
- 📁 导出对话记录
- 🌐 部署到服务器

