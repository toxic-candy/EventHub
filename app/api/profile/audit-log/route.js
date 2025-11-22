import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    // Regular users can only view their own audit log
    // Admins can view any user's audit log
    if (session.user.user_type !== 'Admin') {
      if (!userId || parseInt(userId) !== parseInt(session.user.id)) {
        return NextResponse.json(
          { error: 'Unauthorized to view this audit log' },
          { status: 403 }
        );
      }
    }

    // Get email change audit log
    let auditLog;
    if (userId) {
      auditLog = await query(
        `SELECT 
          ua.audit_id,
          ua.user_id,
          ua.old_email,
          ua.new_email,
          ua.changed_at,
          u.name as user_name
        FROM user_audit ua
        LEFT JOIN users u ON ua.user_id = u.user_id
        WHERE ua.user_id = ?
        ORDER BY ua.changed_at DESC
        LIMIT 50`,
        [userId]
      );
    } else {
      // Admins can view all email changes
      if (session.user.user_type !== 'Admin') {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 403 }
        );
      }
      
      auditLog = await query(
        `SELECT 
          ua.audit_id,
          ua.user_id,
          ua.old_email,
          ua.new_email,
          ua.changed_at,
          u.name as user_name
        FROM user_audit ua
        LEFT JOIN users u ON ua.user_id = u.user_id
        ORDER BY ua.changed_at DESC
        LIMIT 100`
      );
    }

    return NextResponse.json({
      success: true,
      auditLog: auditLog || []
    });

  } catch (error) {
    console.error('Audit log error:', error);
    
    // If table doesn't exist yet, return empty array
    if (error.message.includes("doesn't exist")) {
      return NextResponse.json({
        success: true,
        auditLog: [],
        note: 'No email changes have been logged yet'
      });
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch audit log: ' + error.message },
      { status: 500 }
    );
  }
}
