import { NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();
    
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const userId = await createUser(name, email, password);
    
    return NextResponse.json(
      { success: true, userId },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to create user. Email may already exist.' },
      { status: 500 }
    );
  }
}
