# Admin CRUD Operations - Implementation Summary

## Overview
This document describes the complete CRUD (Create, Read, Update, Delete) functionality implemented for the admin panel.

## Implemented Features

### 1. Venues Management (`/admin/venues`)
**Location**: `/app/admin/venues/page.js`

**Features**:
- ✅ Create new venues
- ✅ View all venues in a grid layout
- ✅ Edit existing venues (inline editing)
- ✅ Delete venues with confirmation
- ✅ Form validation

**API Endpoints**:
- `POST /api/admin/venues` - Create venue
- `GET /api/admin/venues` - List all venues
- `PUT /api/admin/venues?id={venue_id}` - Update venue
- `DELETE /api/admin/venues?id={venue_id}` - Delete venue

**UI Features**:
- Edit button (FiEdit2 icon) - Loads venue data into form
- Delete button (FiTrash2 icon) - Shows confirmation dialog
- Cancel button appears when editing
- Form dynamically switches between "Create" and "Update" mode

---

### 2. Speakers Management (`/admin/speakers`)
**Location**: `/app/admin/speakers/page.js`

**Features**:
- ✅ Create new speakers
- ✅ View all speakers in a grid layout
- ✅ Edit existing speakers (inline editing)
- ✅ Delete speakers with confirmation
- ✅ Form validation

**API Endpoints**:
- `POST /api/admin/speakers` - Create speaker
- `GET /api/admin/speakers` - List all speakers
- `PUT /api/admin/speakers?id={speaker_id}` - Update speaker
- `DELETE /api/admin/speakers?id={speaker_id}` - Delete speaker

**UI Features**:
- Same pattern as venues
- Edit/delete buttons on each speaker card
- Inline form editing with cancel functionality

---

### 3. Events Management (`/admin/events`)
**Location**: 
- List View: `/app/admin/events/page.js`
- Create: `/app/admin/events/create/page.js`
- Edit: `/app/admin/events/edit/[id]/page.js`

**Features**:
- ✅ Create new events with speakers and tickets
- ✅ View all events in a list layout
- ✅ Edit existing events (dedicated edit page)
- ✅ Delete events with cascade warning
- ✅ Complex form validation

**API Endpoints**:
- `POST /api/admin/events` - Create event (with speakers & tickets)
- `GET /api/events` - List all events
- `GET /api/events/{event_id}` - Get single event details
- `PUT /api/admin/events?id={event_id}` - Update event
- `DELETE /api/admin/events?id={event_id}` - Delete event (cascades to tickets)

**UI Features**:
- Separate list and edit pages (due to complexity)
- Edit button navigates to `/admin/events/edit/{id}`
- Delete button with cascade warning
- Multi-step form with venue selection, speaker checkboxes, and dynamic ticket types
- Warning message about modifying tickets affecting bookings

---

## Common Patterns

### State Management
```javascript
const [editingItem, setEditingItem] = useState(null); // For inline editing
const [formData, setFormData] = useState({ ... });
```

### Edit Function
```javascript
const handleEdit = (item) => {
  setEditingItem(item);
  setFormData({ ...item });
};
```

### Delete Function
```javascript
const handleDelete = async (id) => {
  if (!confirm('Are you sure?')) return;
  
  const res = await fetch(`/api/admin/{resource}?id=${id}`, {
    method: 'DELETE'
  });
  
  if (res.ok) {
    // Remove from state
    setItems(items.filter(i => i.id !== id));
  }
};
```

### Submit Function (Create/Update)
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  
  const method = editingItem ? 'PUT' : 'POST';
  const url = editingItem 
    ? `/api/admin/{resource}?id=${editingItem.id}`
    : `/api/admin/{resource}`;
  
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
  
  if (res.ok) {
    fetchItems(); // Refresh list
    resetForm();
  }
};
```

---

## Database Cascade Behavior

### Venue Deletion
- Cascades to: Events, Tickets, Bookings
- Warning shown to admin before deletion

### Speaker Deletion
- Removes speaker associations from events
- Does NOT delete events themselves
- Handled via `event_speaker` junction table with CASCADE

### Event Deletion
- Cascades to: Tickets, Bookings, Speaker associations
- Warning shown to admin before deletion

---

## Admin Dashboard Navigation

**Quick Actions** (Updated):
1. Create New Event → `/admin/events/create`
2. **Manage Events** → `/admin/events` (NEW)
3. Manage Venues → `/admin/venues`
4. Manage Speakers → `/admin/speakers`

---

## Testing Checklist

### Venues
- [ ] Create a new venue
- [ ] Edit venue name and address
- [ ] Delete venue (check cascade effects)
- [ ] Form validation (required fields)
- [ ] Cancel editing

### Speakers
- [ ] Create a new speaker
- [ ] Edit speaker name and bio
- [ ] Delete speaker
- [ ] Form validation
- [ ] Cancel editing

### Events
- [ ] Create event with venue, speakers, and tickets
- [ ] Edit existing event
- [ ] Modify speakers on an event
- [ ] Add/remove ticket types
- [ ] Delete event (verify cascade)
- [ ] Form validation
- [ ] Navigate between list and edit pages

---

## Security Considerations

1. **Authentication**: All admin routes check for admin role via NextAuth session
2. **Authorization**: API routes verify admin user type before allowing modifications
3. **SQL Injection**: Using parameterized queries via mysql2
4. **CSRF Protection**: NextAuth provides CSRF tokens
5. **Input Validation**: Both client-side (HTML5) and server-side validation

---

## Files Modified/Created

### New Files
- `/app/admin/events/page.js` - Events list view
- `/app/admin/events/edit/[id]/page.js` - Event edit page

### Modified Files
- `/app/admin/venues/page.js` - Added edit/delete UI
- `/app/admin/speakers/page.js` - Added edit/delete UI
- `/app/admin/page.js` - Added "Manage Events" button
- `/app/api/admin/venues/route.js` - Added PUT/DELETE methods
- `/app/api/admin/speakers/route.js` - Added PUT/DELETE methods
- `/app/api/admin/events/route.js` - Added PUT/DELETE methods

---

## Known Limitations

1. **Event Tickets**: Modifying tickets on existing events doesn't update booked tickets (by design to preserve bookings)
2. **Soft Deletes**: System uses hard deletes with CASCADE (could implement soft deletes for audit trail)
3. **Permissions**: Only two-tier system (Admin/Customer), no granular permissions
4. **Concurrent Edits**: No locking mechanism for simultaneous edits

---

## Future Enhancements

1. Add image upload for venues and speakers
2. Implement soft deletes with audit log
3. Add bulk operations (delete multiple items)
4. Add search and filter functionality
5. Add pagination for large datasets
6. Implement role-based permissions (super-admin, event-admin, etc.)
7. Add activity log for admin actions

---

Last Updated: December 2024
