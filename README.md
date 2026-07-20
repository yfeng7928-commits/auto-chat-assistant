# Auto Chat Assistant - 自动聊天助手

一个**桌面应用**，可以根据聊天内容自动识别对方的专业背景，用相应专业领域的知识自动回复。

## 功能特性

✨ **多领域专业支持**
- 🖥️ 编程/技术
- 🏢 移民/签证
- ⚖️ 法律/合规
- 🏥 医学/健康
- 💼 商业/财务

✨ **核心功能**
- 🤖 AI自动回复（基于领域专业知识）
- 🎯 专业背景识别
- 💬 自然语言理解
- 📁 多媒体支持（文件、图片等）
- 💾 聊天记录管理

## 技术栈

- **Frontend**: Electron + React + TypeScript
- **Backend**: Node.js + Express
- **AI/NLP**: OpenAI API / Local LLM (Ollama)
- **Database**: SQLite

## 快速开始

### 安装依赖
```bash
npm install
```

### 配置环境
```bash
cp .env.example .env
```

### 开发模式
```bash
npm run dev
```

### 打包发布
```bash
npm run build
```

## 工作流程

1. 用户在聊天界面输入信息
2. 系统识别消息的专业领域
3. 调用对应领域的知识库和AI模型
4. 生成专业的自动回复
5. 显示回复并保存聊天记录

## 许可

MIT License