# Support System Setup Guide

## PocketBase Collection Setup

To use the support system, you need to create a collection in your PocketBase admin panel.

### 1. Access PocketBase Admin Panel
- Go to: `https://vin254.pockethost.io/_/`
- Login with your admin credentials

### 2. Create the Collection
1. Click on "Collections" in the left sidebar
2. Click "New collection"
3. Set the collection name to: `support_messages`
4. Set the collection type to: `Base`

### 3. Add Fields
Add the following fields to the collection:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| `sender` | Relation | Yes | Collection: `users`, Type: `Single relation` |
| `subject` | Text | Yes | Min: 3, Max: 200 |
| `message` | Text | Yes | Min: 10, Max: 2000 |
| `status` | Select | Yes | Options: `pending`, `replied` |
| `adminReply` | Text | No | Max: 2000 |

### 4. Set Permissions
Set the following permissions for the collection:

**List records:**
- Authenticated users can list their own records
- Filter: `sender = @request.auth.id`

**View single record:**
- Authenticated users can view their own records
- Filter: `sender = @request.auth.id`

**Create records:**
- Authenticated users can create records

**Update records:**
- Only admins can update records

**Delete records:**
- Only admins can delete records

### 5. Save and Test
1. Save the collection
2. Go back to your application
3. Navigate to `/dashboard/support`
4. The support system should now work properly

## Troubleshooting

If you still see errors:
1. Make sure the collection name is exactly `support_messages`
2. Verify all field names match exactly
3. Check that permissions are set correctly
4. Ensure you're logged in as an authenticated user

## Features

Once set up, the support system provides:
- Real-time messaging with admins
- Message history
- Status tracking (pending/replied)
- Admin response notifications
- Mobile-responsive design 