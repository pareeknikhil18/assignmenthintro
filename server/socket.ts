/**
 * WebSocket Server - Main entry point for real-time communication
 * Manages board rooms, user connections, and message routing
 */

import { PrismaClient } from '@prisma/client';
import { BoardRoom } from './sockets/board-room';

interface WebSocketMessage {
  type: string;
  boardId?: string;
  data?: any;
  userId?: string;
}

interface ConnectionContext {
  id: string;
  userId: string;
  boardId?: string;
  socket: any;
}

export class WebSocketServer {
  private boardRooms: Map<string, BoardRoom> = new Map();
  private connections: Map<string, ConnectionContext> = new Map();
  private prisma: PrismaClient;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.prisma = new PrismaClient();
    this.startHeartbeat();
  }

  /**
   * Initialize WebSocket connection
   */
  public async handleConnection(socket: any, connectionId: string): Promise<void> {
    console.log(`[WebSocket] New connection: ${connectionId}`);

    // Set up event listeners
    socket.on('message', (data: string) => {
      this.handleMessage(connectionId, data);
    });

    socket.on('close', () => {
      this.handleDisconnect(connectionId);
    });

    socket.on('error', (error: Error) => {
      console.error(`[WebSocket] Socket error for ${connectionId}:`, error);
    });

    // Store connection
    this.connections.set(connectionId, {
      id: connectionId,
      userId: '',
      socket,
    });
  }

  /**
   * Handle incoming message
   */
  private async handleMessage(connectionId: string, rawData: string): Promise<void> {
    try {
      const message: WebSocketMessage = JSON.parse(rawData);
      const context = this.connections.get(connectionId);

      if (!context) {
        console.warn(`[WebSocket] Connection context not found: ${connectionId}`);
        return;
      }

      switch (message.type) {
        case 'join_board':
          await this.handleJoinBoard(connectionId, context, message);
          break;

        case 'leave_board':
          this.handleLeaveBoard(connectionId, context);
          break;

        case 'task_move':
          if (context.boardId) {
            await this.handleTaskMove(context.boardId, message);
          }
          break;

        case 'task_update':
          if (context.boardId) {
            await this.handleTaskUpdate(context.boardId, message);
          }
          break;

        case 'ping':
          this.sendPong(context);
          break;

        default:
          console.warn(`[WebSocket] Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error('[WebSocket] Error handling message:', error);
    }
  }

  /**
   * Handle user joining a board
   */
  private async handleJoinBoard(
    connectionId: string,
    context: ConnectionContext,
    message: WebSocketMessage
  ): Promise<void> {
    try {
      const { boardId, userId } = message;

      if (!boardId || !userId) {
        throw new Error('Missing boardId or userId');
      }

      // Verify user has access to board
      const board = await this.prisma.board.findUnique({
        where: { id: boardId },
        include: { team: { include: { members: true } } },
      });

      if (!board) {
        throw new Error('Board not found');
      }

      const hasMemberAccess = board.team.members.some(
        (m) => m.userId === userId
      );

      if (!hasMemberAccess) {
        throw new Error('User does not have access to this board');
      }

      // Update context
      context.userId = userId;
      context.boardId = boardId;

      // Get or create board room
      let room = this.boardRooms.get(boardId);
      if (!room) {
        room = new BoardRoom(boardId, this.prisma);
        this.boardRooms.set(boardId, room);
      }

      // Add user to room
      await room.addUser(connectionId, userId, context.socket);

      console.log(
        `[WebSocket] User ${userId} joined board ${boardId} via connection ${connectionId}`
      );
    } catch (error) {
      console.error('[WebSocket] Error joining board:', error);
      this.sendError(context, 'Failed to join board');
    }
  }

  /**
   * Handle user leaving a board
   */
  private handleLeaveBoard(
    connectionId: string,
    context: ConnectionContext
  ): void {
    if (context.boardId) {
      const room = this.boardRooms.get(context.boardId);
      if (room) {
        room.removeUser(connectionId);

        // Clean up empty rooms
        if (room.isEmpty()) {
          this.boardRooms.delete(context.boardId);
          console.log(`[WebSocket] Board room ${context.boardId} cleaned up`);
        }
      }

      context.boardId = undefined;
    }
  }

  /**
   * Handle task move event
   */
  private async handleTaskMove(
    boardId: string,
    message: WebSocketMessage
  ): Promise<void> {
    const room = this.boardRooms.get(boardId);
    if (room) {
      await room.handleTaskMove({
        taskId: message.data.taskId,
        sourceListId: message.data.sourceListId,
        targetListId: message.data.targetListId,
        sourcePosition: message.data.sourcePosition,
        targetPosition: message.data.targetPosition,
        userId: message.userId || '',
      });
    }
  }

  /**
   * Handle task update event
   */
  private async handleTaskUpdate(
    boardId: string,
    message: WebSocketMessage
  ): Promise<void> {
    const room = this.boardRooms.get(boardId);
    if (room) {
      await room.handleTaskUpdate({
        taskId: message.data.taskId,
        updates: message.data.updates,
        userId: message.userId || '',
      });
    }
  }

  /**
   * Handle disconnect
   */
  private handleDisconnect(connectionId: string): void {
    const context = this.connections.get(connectionId);
    if (context) {
      if (context.boardId) {
        this.handleLeaveBoard(connectionId, context);
      }
      this.connections.delete(connectionId);
      console.log(`[WebSocket] Connection closed: ${connectionId}`);
    }
  }

  /**
   * Send error message to client
   */
  private sendError(context: ConnectionContext, message: string): void {
    try {
      context.socket.send(
        JSON.stringify({
          type: 'error',
          message,
        })
      );
    } catch (error) {
      console.error('[WebSocket] Error sending error message:', error);
    }
  }

  /**
   * Send pong response
   */
  private sendPong(context: ConnectionContext): void {
    try {
      context.socket.send(JSON.stringify({ type: 'pong' }));
    } catch (error) {
      console.error('[WebSocket] Error sending pong:', error);
    }
  }

  /**
   * Start heartbeat to detect dead connections
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      for (const context of this.connections.values()) {
        try {
          context.socket.send(JSON.stringify({ type: 'ping' }));
        } catch (error) {
          console.error(`[WebSocket] Heartbeat failed for ${context.id}`);
        }
      }
    }, 30000); // Every 30 seconds
  }

  /**
   * Get board statistics
   */
  public getBoardStats(boardId: string): any {
    const room = this.boardRooms.get(boardId);
    return {
      boardId,
      activeUsers: room?.getActiveUsersCount() || 0,
      totalConnections: this.connections.size,
      totalRooms: this.boardRooms.size,
    };
  }

  /**
   * Graceful shutdown
   */
  public async shutdown(): Promise<void> {
    console.log('[WebSocket] Shutting down...');

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    for (const context of this.connections.values()) {
      try {
        context.socket.close();
      } catch (error) {
        console.error(`[WebSocket] Error closing connection:`, error);
      }
    }

    await this.prisma.$disconnect();
    console.log('[WebSocket] Shutdown complete');
  }
}

// Export singleton instance
export const wsServer = new WebSocketServer();
