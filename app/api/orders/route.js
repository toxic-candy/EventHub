import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { auth } from '@/auth';

export async function POST(request) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { ticketId, quantity, name, email, phone, paymentMethod } = body;

    // Validate input
    if (!ticketId || !quantity || !name || !email || !phone || !paymentMethod) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get ticket details
    const tickets = await query(
      'SELECT * FROM ticket WHERE ticket_id = ?',
      [ticketId]
    );

    if (tickets.length === 0) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    const ticket = tickets[0];
    // Don't calculate total here - let the trigger handle it
    // const totalPrice = parseFloat(ticket.price) * parseInt(quantity);

    // Create order with initial total_price = 0 (trigger will update it)
    const orderResult = await query(
      `INSERT INTO orders (user_id, order_date, total_price) 
       VALUES (?, NOW(), 0)`,
      [session.user.id]
    );

    const orderId = orderResult.insertId;

    // Create order_ticket entries
    for (let i = 0; i < parseInt(quantity); i++) {
      await query(
        'INSERT INTO order_ticket (order_id, ticket_id) VALUES (?, ?)',
        [orderId, ticketId]
      );
    }

    // Generate transaction ID
    const transactionId = `TXN${Date.now()}${orderId}`;

    // Create payment record
    await query(
      `INSERT INTO payment (order_id, transaction_id, payment_method, payment_date)
       VALUES (?, ?, ?, NOW())`,
      [orderId, transactionId, paymentMethod]
    );

    // Get the final total price after trigger has updated it
    const finalOrder = await query(
      'SELECT total_price FROM orders WHERE order_id = ?',
      [orderId]
    );
    const totalPrice = parseFloat(finalOrder[0]?.total_price || 0);

    return NextResponse.json({
      success: true,
      orderId,
      transactionId,
      totalPrice
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's orders
    const orders = await query(
      `SELECT o.*, p.transaction_id, p.payment_method, p.payment_date,
              GROUP_CONCAT(DISTINCT t.type) as ticket_types,
              e.name as event_name, e.event_date
       FROM orders o
       LEFT JOIN payment p ON o.order_id = p.order_id
       LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
       LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
       LEFT JOIN event e ON t.event_id = e.event_id
       WHERE o.user_id = ?
       GROUP BY o.order_id
       ORDER BY o.order_date DESC`,
      [session.user.id]
    );

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
