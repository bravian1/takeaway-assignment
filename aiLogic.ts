import { GoogleGenAI, Type } from '@google/genai';
import { TaskService } from './service.js';

const apiKey = process.env['GEMINI_API_KEY'];
const ai = new GoogleGenAI({ apiKey });

const taskService = new TaskService();

const tools = [
    {
        functionDeclarations: [
            {
                name: 'addTask',
                description: 'Add a new task to the task list',
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        description: {
                            type: Type.STRING,
                            description: 'The description of the task to add',
                        },
                    } as any,
                    required: ['description'],
                },
            },
            {
                name: 'listTasks',
                description: 'List all tasks in the task list',
            },
            {
                name: 'completeTask',
                description: 'Mark a task as completed by its ID',
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        id: {
                            type: Type.NUMBER,
                            description: 'The ID of the task to mark as completed',
                        },
                    } as any,
                    required: ['id'],
                },
            },
        ],
    },
];

const config = {
    tools,
    systemInstruction: {
        parts: [{
            text: `You are an AI assistant called Tasker-Ai that can understand user requests and perform structured actions.
The assistant should support at least three abilities:
1. Task Management (Add, List, Complete)
2. Knowledge Q&A
3. Smart Response Routing (Detect intent automatically).`
        }]
    },
    temperature: 0,
};

const modelName = 'gemini-2.5-flash';

export interface ProcessTurnResult {
    text: string;
    contents: any[];
}

export async function processTurn(contents: any[]): Promise<ProcessTurnResult> {
    const response = await ai.models.generateContent({
        model: modelName,
        config,
        contents,
    });

    const candidate = response.candidates?.[0];
    if (!candidate || !candidate.content) {
        return { text: '<no response>', contents };
    }

    const modelParts = candidate.content.parts || [];
    if (modelParts.length > 0) {
        contents.push({
            role: 'model',
            parts: modelParts,
        });
    }

    let resultText = '';
    for (const part of modelParts) {
        if (part.text) {
            resultText += part.text;
        }
    }

    if (response.functionCalls && response.functionCalls.length > 0) {
        const toolResults = [];

        for (const call of response.functionCalls) {
            let result;
            const args = call.args as any;

            if (call.name === 'addTask') {
                const task = await taskService.addTask(args.description);
                result = { status: 'success', task };
            } else if (call.name === 'listTasks') {
                const tasks = await taskService.listTasks();
                result = { tasks };
            } else if (call.name === 'completeTask') {
                const success = await taskService.completeTask(args.id);
                result = { status: success ? 'success' : 'not_found' };
            }

            toolResults.push({
                functionResponse: {
                    name: call.name,
                    response: result,
                },
            });
        }

        contents.push({
            role: 'user',
            parts: toolResults,
        });

        const nextResult = await processTurn(contents);
        return {
            text: resultText + (nextResult.text ? '\n' + nextResult.text : ''),
            contents: nextResult.contents
        };
    }

    return { text: resultText, contents };
}
