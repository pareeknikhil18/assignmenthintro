/**
 * Board Room - Manages WebSocket connections for a specific board
 * Handles real-time task movements, updates, and multi-user presence
 */

import { PrismaClient } from '@prisma/client';

interface ConnectedUser {
  id: string;
  userId: string;
  email: string;
  name: string;
  socket: any;
  joinedAt: Date;
}

interface TaskMoveEvent {
  taskId: string;
  sourceListId: string;
  targetListId: string;
  sourcePosition: number;
  targetPosition: number;
  userId: string;
}

interface TaskUpdateEvent {
  taskId: string;
  updates: Record<string, any>;
  userId: string;
}

export class BoardRoom {
  private boardId: string;
  private connectedUsers: Map<string, ConnectedUser> = new Map();
  private prisma: PrismaClient;
  private updateQueue: Array<() => Promise<void>> = [];
  private isProcessing = false;

  constructor(boardId: string, prisma: PrismaClient) {
    this.boardId = boardId;
    this.prisma = prisma;
  }

  /**
   * User joins the board room
   */
  public async addUser(
    connectionId: string,
    userId: string,
    socket: any
  ): Promise<void> {
    try {
      // Fetch user data from database
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const connectedUser: ConnectedUser = {
        id: connectionId,
        userId,
        email: user.email,
        name: user.name,
        socket,
        joinedAt: new Date(),
      };

      this.connectedUsers.set(connectionId, connectedUser);

      // Broadcast presence update to all users
      this.broadcastPresenceUpdate();

      console.log(
        `[BoardRoom ${this.boardId}] User ${user.name} (${connectionId}) joined`
      );
    } catch (error) {
      console.error('[BoardRoom] Error adding user:', error);
      throw error;
    }
  }

  /**
   * User leaves the board room
   */
  public removeUser(connectionId: string): void {
    const user = this.connectedUsers.get(connectionId);
    if (user) {
      this.connectedUsers.delete(connectionId);
      this.broadcastPresenceUpdate();
      console.log(
        `[BoardRoom ${this.boardId}] User ${user.name} (${connectionId}) left`
      );
    }
  }

  /**
   * Handle task move event - updates position and list
   */
  public async handleTaskMove(event: TaskMoveEvent): Promise<void> {
    // Queue the update to prevent race conditions
    this.updateQueue.push(async () => {
      try {
        // Start transaction for atomic updates
        await this.prisma.$transaction(async (tx) => {
          // If moving to different list
          if (event.sourceListId !== event.targetListId) {
            // Update tasks in source list
            const sourceTasks = await tx.task.findMany({
              where: { listId: event.sourceListId },
              orderBy: { position: 'asc' },
            });

            // Reorder source list tasks
            for (let i = 0; i < sourceTasks.length; i++) {
              if (sourceTasks[i].id !== event.taskId) {
                if (sourceTasks[i].position > event.sourcePosition) {
                  await tx.task.update({
                    where: { id: sourceTasks[i].id },
                    data: { position: i },
                  });
                }
              }
            }
          }

          // Move task to new position
          await tx.task.update({
            where: { id: event.taskId },
            data: {
              listId: event.targetListId,
              position: event.targetPosition,
            },
          });

          // Create activity log
          await tx.activity.create({
            data: {
              action: 'task_moved',
              teamId: event.userId, // Should be teamId - this is a placeholder
              userId: event.userId,
              taskId: event.taskId,
              details: JSON.stringify({
                sourceListId: event.sourceListId,
                targetListId: event.targetListId,
                sourcePosition: event.sourcePosition,
                targetPosition: event.targetPosition,
              }),
            },
          });
        });

        // Broadcast the change to all connected users
        this.broadcast({
          type: 'task_moved',
          data: event,
          userId: event.userId,
        });

        console.log(
          `[BoardRoom ${this.boardId}] Task ${event.taskId} moved by user ${event.userId}`
        );
      } catch (error) {
        console.error('[BoardRoom] Error handling task move:', error);
        this.notifyError(
          'Failed to move task. Please try again.',
          event.userId
        );
      }
    });

    this.processQueue();
  }

  /**
   * Handle task update event
   */
  public async handleTaskUpdate(event: TaskUpdateEvent): Promise<void> {
    this.updateQueue.push(async () => {
      try {
        await this.prisma.$transaction(async (tx) => {
          // Update task
          await tx.task.update({
            where: { id: event.taskId },
            data: event.updates,
          });

          // Create activity log
          await tx.activity.create({
            data: {
              action: 'task_updated',
              teamId: event.userId,
              userId: event.userId,
              taskId: event.taskId,
              details: JSON.stringify(event.updates),
            },
          });
        });

        // Broadcast the change
        this.broadcast({
          type: 'task_updated',
          data: { taskId: event.taskId, updates: event.updates },
          userId: event.userId,
        });

        console.log(`[BoardRoom ${this.boardId}] Task ${event.taskId} updated`);
      } catch (error) {
        console.error('[BoardRoom] Error updating task:', error);
        this.notifyError(
          'Failed to update task. Please try again.',
          event.userId
        );
      }
    });

    this.processQueue();
  }

  /**
   * Broadcast message to all connected users
   */
  private broadcast(message: any): void {
    const payload = JSON.stringify(message);
    for (const user of this.connectedUsers.values()) {
      try {
        user.socket.send(payload);
      } catch (error) {
        console.error(
          `[BoardRoom] Error sending message to ${user.userId}:`,
          error
        );
      }
    }
  }

  /**
   * Broadcast presence update (who's online)
   */
  private broadcastPresenceUpdate(): void {
    const users = Array.from(this.connectedUsers.values()).map((u) => ({
      id: u.id,
      userId: u.userId,
      name: u.name,
      email: u.email,
      joinedAt: u.joinedAt,
    }));

    this.broadcast({
      type: 'presence_update',
      users,
    });
  }

  /**
   * Notify user of error
   */
  private notifyError(message: string, userId: string): void {
    for (const user of this.connectedUsers.values()) {
      if (user.userId === userId) {
        try {
          user.socket.send(
            JSON.stringify({
              type: 'error',
              message,
            })
          );
        } catch (error) {
          console.error(`[BoardRoom] Error notifying user:`, error);
        }
      }
    }
  }

  /**
   * Process queued updates sequentially
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.updateQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.updateQueue.length > 0) {
      const update = this.updateQueue.shift();
      if (update) {
        try {
          await update();
        } catch (error) {
          console.error('[BoardRoom] Error processing queued update:', error);
        }
      }
    }

    this.isProcessing = false;
  }

  /**
   * Get current active users count
   */
  public getActiveUsersCount(): number {
    return this.connectedUsers.size;
  }

  /**
   * Check if room is empty
   */
  public isEmpty(): boolean {
    return this.connectedUsers.size === 0;
  }
}
