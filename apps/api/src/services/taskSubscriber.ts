import db from "../database";
import { taskTable } from "../database/schema";
import { initNats, subscribe } from "../lib/nats";

async function startTaskService() {
    await initNats();

    await subscribe('ai.task.extracted', async (data) => {
        // console.log("Task Service received AI task:", data);

        await db.insert(taskTable).values({
            projectId: data.projectId,
            title: data.title,
            description: data.description,
            userEmail: data.assigneeEmail ?? null,
            status: "to-do",
            priority: "low",
            dueDate: data.dueDate ? new Date(data.dueDate) : null,
            createdAt: new Date(),
        });

        console.log("Task stored in DB");

    })
}

startTaskService().catch(console.error);