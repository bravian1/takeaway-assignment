import 'dotenv/config';
import * as readline from 'readline';
import { processTurn } from './aiLogic.js';
import { TaskService } from './service.js';

async function main() {
    const taskService = new TaskService();
    await taskService.initialize();
    const contents: any[] = [];

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: 'User: ',
    });

    console.log('Welcome to Tasker-Ai! Type your request below (or "exit" to quit).');
    rl.prompt();

    rl.on('line', async (line) => {
        const input = line.trim();
        if (input.toLowerCase() === 'exit') {
            rl.close();
            return;
        }

        if (!input) {
            rl.prompt();
            return;
        }

        contents.push({
            role: 'user',
            parts: [{ text: input }],
        });

        try {
            const result = await processTurn(contents);
            if (result.text) {
                console.log(`Tasker-Ai: ${result.text}`);
            }
        } catch (error) {
            console.error('Error:', error);
        }
        rl.prompt();
    });
}

main();