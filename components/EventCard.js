import Link from 'next/link';
import { FiCalendar, FiMapPin, FiClock, FiArrowRight } from 'react-icons/fi';
import { formatDate, formatTime, formatCurrency } from '@/lib/utils';

export default function EventCard({ event }) {
  return (
    <Link href={`/events/${event.event_id}`}>
      <div className="bg-gray-800 rounded-lg overflow-hidden hover:ring-2 hover:ring-blue-500 transition-all duration-300 cursor-pointer h-full flex flex-col">
        <div className="h-48 bg-linear-to-br from-blue-600 to-purple-700 flex items-center justify-center">
          <FiCalendar className="h-20 w-20 text-white opacity-50" />
        </div>
        
        <div className="p-6 flex-1 flex flex-col">
          <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
            {event.name}
          </h3>
          
          <p className="text-gray-400 text-sm mb-4 line-clamp-3 flex-1">
            {event.description || 'No description available'}
          </p>
          
          <div className="space-y-2 mb-4">
            <div className="flex items-center text-gray-300 text-sm">
              <FiCalendar className="mr-2 text-blue-500" />
              {formatDate(event.event_date)}
            </div>
            
            <div className="flex items-center text-gray-300 text-sm">
              <FiClock className="mr-2 text-blue-500" />
              {formatTime(event.event_time)}
            </div>
            
            {event.venue_name && (
              <div className="flex items-center text-gray-300 text-sm">
                <FiMapPin className="mr-2 text-blue-500" />
                {event.venue_name}
              </div>
            )}
          </div>
          
          {event.min_price && (
            <div className="text-lg font-semibold text-blue-500 mb-4">
              Starting from {formatCurrency(event.min_price)}
            </div>
          )}
          
          <div className="flex items-center justify-between pt-4 border-t border-gray-700">
            <span className="text-blue-500 font-medium">View Details</span>
            <FiArrowRight className="text-blue-500" />
          </div>
        </div>
      </div>
    </Link>
  );
}
