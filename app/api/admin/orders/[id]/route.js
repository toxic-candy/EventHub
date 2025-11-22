import { auth } from '@/auth';
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(request, { params }) {
  try {
    const session = await auth();

    // Check if user is admin
    if (!session || session.user?.role !== 'Admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const { id: orderId } = await params;

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Check if order exists
    const existingOrder = await query(
      'SELECT order_id, user_id FROM orders WHERE order_id = ?',
      [orderId]
    );

    if (!existingOrder || existingOrder.length === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Delete order_ticket entries first (foreign key constraint)
    await query(
      'DELETE FROM order_ticket WHERE order_id = ?',
      [orderId]
    );

    // Delete the order
    await query(
      'DELETE FROM orders WHERE order_id = ?',
      [orderId]
    );

    return NextResponse.json({
      success: true,
      message: 'Order deleted successfully',
      deletedOrderId: orderId
    });

  } catch (error) {
    console.error('Error deleting order:', error);
    return NextResponse.json(
      { error: 'Failed to delete order', details: error.message },
      { status: 500 }
    );
  }
}
