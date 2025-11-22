import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { query } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function PUT(request) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { userId, name, email, currentPassword, newPassword } = await request.json();

    // Verify the user is updating their own profile
    if (parseInt(userId) !== parseInt(session.user.id)) {
      return NextResponse.json(
        { error: 'Unauthorized to update this profile' },
        { status: 403 }
      );
    }

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Check if email is already taken by another user
    const existingUser = await query(
      'SELECT user_id FROM users WHERE email = ? AND user_id != ?',
      [email, userId]
    );

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'Email is already taken' },
        { status: 400 }
      );
    }

    // If password change is requested, verify current password
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: 'Current password is required to change password' },
          { status: 400 }
        );
      }

      // Get current user data
      const [user] = await query(
        'SELECT password FROM users WHERE user_id = ?',
        [userId]
      );

      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Current password is incorrect' },
          { status: 400 }
        );
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update user with new password
      await query(
        'UPDATE users SET name = ?, email = ?, password = ? WHERE user_id = ?',
        [name, email, hashedPassword, userId]
      );

      return NextResponse.json({
        success: true,
        message: 'Profile and password updated successfully! Email change has been logged for security.'
      });
    }

    // Update user without password change
    // The before_user_email_update trigger will automatically log email changes
    await query(
      'UPDATE users SET name = ?, email = ? WHERE user_id = ?',
      [name, email, userId]
    );

    // Check if email was changed by looking at the audit log
    const auditLog = await query(
      'SELECT old_email, new_email FROM user_audit WHERE user_id = ? ORDER BY changed_at DESC LIMIT 1',
      [userId]
    );

    const emailChanged = auditLog.length > 0 && auditLog[0].new_email === email;

    return NextResponse.json({
      success: true,
      message: emailChanged 
        ? 'Profile updated successfully! Email change has been logged for security.'
        : 'Profile updated successfully!'
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile: ' + error.message },
      { status: 500 }
    );
  }
}
