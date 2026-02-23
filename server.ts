import 'dotenv/config';
import express from 'express';
import * as fs from 'fs/promises';
import path from 'path';
import { processTurn } from './aiLogic.js';
import { TaskService } from './service.js';

const app = express();
const port = 3005;
const taskService = new TaskService();
await taskService.initialize();

app.use(express.json());
app.use(express.static('public'));

const historyPath = path.join(process.cwd(), 'history.json');

async function loadHistory(): Promise<any[]> {
    try {
        const data = await fs.readFile(historyPath, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function saveHistory(history: any[]) {
    await fs.writeFile(historyPath, JSON.stringify(history, null, 2));
}

// Ensure history.json exists
try {
    await fs.access(historyPath);
} catch {
    await saveHistory([]);
}

let chatHistory = await loadHistory();

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    chatHistory.push({
        role: 'user',
        parts: [{ text: message }],
    });

    try {
        const result = await processTurn(chatHistory);
        chatHistory = result.contents;
        await saveHistory(chatHistory);
        res.json({ text: result.text });
    } catch (error: any) {
        console.error('AI Error:', error);
        res.status(500).json({ error: error.message || 'AI processing failed' });
    }
});

app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await taskService.listTasks();
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/reset', async (req, res) => {
    chatHistory = [];
    await saveHistory([]);
    res.json({ status: 'history reset' });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
