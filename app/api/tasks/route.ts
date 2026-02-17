import { NextRequest, NextResponse } from 'next/server';

// Mock data storage - in production, this would be a database
let tasks = [
  {
    id: 1,
    title: 'Design new landing page',
    description: 'Create modern landing page design',
    status: 'todo',
    priority: 'high',
    assignee: { id: 1, name: 'Alice' },
    dueDate: '2024-02-20',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Implement authentication',
    description: 'Add user login and signup',
    status: 'inProgress',
    priority: 'high',
    assignee: { id: 2, name: 'Bob' },
    dueDate: '2024-02-19',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');

    let filteredTasks = tasks;

    if (status) {
      filteredTasks = filteredTasks.filter((t) => t.status === status);
    }

    if (priority) {
      filteredTasks = filteredTasks.filter((t) => t.priority === priority);
    }

    return NextResponse.json({
      success: true,
      data: filteredTasks,
      count: filteredTasks.length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const newTask = {
      id: Math.max(...tasks.map((t) => t.id), 0) + 1,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    tasks.push(newTask);

    return NextResponse.json(
      {
        success: true,
        data: newTask,
        message: 'Task created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create task' },
      { status: 400 }
    );
  }
}
