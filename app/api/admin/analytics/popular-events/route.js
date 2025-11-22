import { auth } from '@/auth';
import { getPopularEvents } from '@/lib/dbFunctions';

export async function GET(request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'Admin') {
      return Response.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    // Get top 10 popular events using stored procedure
    const events = await getPopularEvents(10);

    return Response.json(events);
  } catch (error) {
    console.error('Error fetching popular events:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
