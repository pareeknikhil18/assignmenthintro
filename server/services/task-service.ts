/**
 * Task Service - Business logic for task operations
 */

import { PrismaClient } from '@prisma/client';

export class TaskService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Create a new task
   */
  async createTask(data: {
    listId: string;
    title: string;
    description?: string;
    position: number;
    priority?: string;
    assignedTo?: string;
  }) {
    return this.prisma.task.create({
      data: {
        ...data,
        priority: data.priority || 'medium',
      },
      include: {
        assignee: true,
      },
    });
  }

  /**
   * Get task by ID
   */
  async getTask(taskId: string) {
    return this.prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: true,
        comments: {
          include: {
            author: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  /**
   * Update task
   */
  async updateTask(taskId: string, data: Record<string, any>) {
    return this.prisma.task.update({
      where: { id: taskId },
      data,
      include: {
        assignee: true,
      },
    });
  }

  /**
   * Delete task
   */
  async deleteTask(taskId: string) {
    return this.prisma.task.delete({
      where: { id: taskId },
    });
  }

  /**
   * Get tasks by list
   */
  async getTasksByList(listId: string) {
    return this.prisma.task.findMany({
      where: { listId },
      orderBy: { position: 'asc' },
      include: {
        assignee: true,
      },
    });
  }

  /**
   * Move task to different list and position
   */
  async moveTask(
    taskId: string,
    listId: string,
    position: number,
    userId: string
  ) {
    return this.prisma.$transaction(async (tx) => {
      // Get current task
      const task = await tx.task.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        throw new Error('Task not found');
      }

      // Update the moved task
      const updated = await tx.task.update({
        where: { id: taskId },
        data: {
          listId,
          position,
        },
        include: {
          assignee: true,
        },
      });

      // Reorder other tasks in target list
      const tasksInList = await tx.task.findMany({
        where: {
          listId,
          id: { not: taskId },
        },
        orderBy: { position: 'asc' },
      });

      for (let i = 0; i < tasksInList.length; i++) {
        if (i >= position) {
          await tx.task.update({
            where: { id: tasksInList[i].id },
            data: { position: i + 1 },
          });
        }
      }

      return updated;
    });
  }

  /**
   * Assign task to user
   */
  async assignTask(taskId: string, userId: string, assignedBy: string) {
    return this.prisma.$transaction(async (tx) => {
      // Update task
      const updated = await tx.task.update({
        where: { id: taskId },
        data: { assignedTo: userId },
        include: { assignee: true },
      });

      // Create notification
      await tx.notification.create({
        data: {
          userId,
          title: 'Task Assigned',
          message: 'A task has been assigned to you',
          type: 'task_assigned',
        },
      });

      // Log activity
      await tx.activity.create({
        data: {
          action: 'task_assigned',
          teamId: 'team-id-placeholder', // Should be actual team ID
          userId: assignedBy,
          taskId,
          details: JSON.stringify({ assignedTo: userId }),
        },
      });

      return updated;
    });
  }

  /**
   * Add comment to task
   */
  async addComment(taskId: string, userId: string, content: string) {
    return this.prisma.$transaction(async (tx) => {
      // Create comment
      const comment = await tx.comment.create({
        data: {
          taskId,
          userId,
          content,
        },
        include: {
          author: true,
        },
      });

      // Get task assignee to notify
      const task = await tx.task.findUnique({
        where: { id: taskId },
      });

      if (task?.assignedTo && task.assignedTo !== userId) {
        await tx.notification.create({
          data: {
            userId: task.assignedTo,
            title: 'New Comment',
            message: 'Someone commented on your task',
            type: 'comment_added',
          },
        });
      }

      return comment;
    });
  }

  /**
   * Get tasks assigned to user
   */
  async getTasksAssignedToUser(userId: string) {
    return this.prisma.task.findMany({
      where: { assignedTo: userId },
      include: {
        assignee: true,
        list: true,
      },
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
    });
  }

  /**
   * Search tasks
   */
  async searchTasks(query: string, limit = 10) {
    return this.prisma.task.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: limit,
      include: {
        assignee: true,
        list: true,
      },
    });
  }
}
