import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { auth } from '@/auth';

export async function GET(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const speakers = await query('SELECT * FROM speaker ORDER BY name ASC');
    return NextResponse.json(speakers);
  } catch (error) {
    console.error('Error fetching speakers:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, bio } = body;

    const result = await query(
      'INSERT INTO speaker (name, bio) VALUES (?, ?)',
      [name, bio || null]
    );

    return NextResponse.json({ success: true, speakerId: result.insertId });
  } catch (error) {
    console.error('Error creating speaker:', error);
    return NextResponse.json({ error: 'Failed to create speaker' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { speaker_id, name, bio } = body;

    await query(
      'UPDATE speaker SET name = ?, bio = ? WHERE speaker_id = ?',
      [name, bio || null, speaker_id]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating speaker:', error);
    return NextResponse.json({ error: 'Failed to update speaker' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const speakerId = searchParams.get('id');

    if (!speakerId) {
      return NextResponse.json({ error: 'Speaker ID required' }, { status: 400 });
    }

    await query('DELETE FROM speaker WHERE speaker_id = ?', [speakerId]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting speaker:', error);
    return NextResponse.json({ error: 'Failed to delete speaker' }, { status: 500 });
  }
}
