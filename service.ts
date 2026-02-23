import * as fs from 'fs/promises';
import * as path from 'path';

export interface Task {
    id: number;
    description: string;
    completed: boolean;
}

export class TaskService {
    private filePath = path.join(process.cwd(), 'tasks.json');

    async initialize(): Promise<void> {
        try {
            await fs.access(this.filePath);
        } catch {
            await this.saveTasks([]);
        }
    }

    async getTasks(): Promise<Task[]> {
        try {
            const data = await fs.readFile(this.filePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    async saveTasks(tasks: Task[]): Promise<void> {
        await fs.writeFile(this.filePath, JSON.stringify(tasks, null, 2));
    }

    async addTask(description: string): Promise<Task> {
        const tasks = await this.getTasks();
        const newTask: Task = {
            id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
            description,
            completed: false,
        };
        tasks.push(newTask);
        await this.saveTasks(tasks);
        return newTask;
    }

    async listTasks(): Promise<Task[]> {
        return this.getTasks();
    }

    async completeTask(id: number): Promise<boolean> {
        const tasks = await this.getTasks();
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = true;
            await this.saveTasks(tasks);
            return true;
        }
        return false;
    }
}
