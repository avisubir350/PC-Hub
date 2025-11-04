# PC Repair Hub API Documentation

## Base URL
```
http://localhost:8080/api
```

## Endpoints

### Dashboard Statistics
**GET** `/dashboard/stats`

Returns key metrics for the dashboard.

**Response:**
```json
{
  "total_open_orders": 15,
  "ready_for_delivery": 3,
  "in_progress": 8,
  "pending_diagnostic": 4,
  "total_revenue": 2450.00,
  "completed_today": 2
}
```

### Orders

#### Get All Orders
**GET** `/orders`

Query Parameters:
- `status` (optional): Filter by order status

**Response:**
```json
[
  {
    "id": 1,
    "customer_id": 1,
    "customer_name": "John Smith",
    "device_type": "Laptop",
    "device_model": "Dell XPS 13",
    "issue": "Screen flickering and random shutdowns",
    "services": "Screen replacement, thermal paste application",
    "status": "in_progress",
    "priority": "high",
    "estimated_cost": 250.00,
    "actual_cost": 0.00,
    "estimated_time": "2-3 days",
    "technician_notes": "",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T14:20:00Z"
  }
]
```

#### Create Order
**POST** `/orders`

**Request Body:**
```json
{
  "customer_id": 1,
  "device_type": "Laptop",
  "device_model": "MacBook Pro",
  "issue": "Battery not charging",
  "services": "Battery replacement",
  "priority": "medium",
  "estimated_cost": 180.00,
  "estimated_time": "1-2 days"
}
```

#### Update Order
**PUT** `/orders/{id}`

**Request Body:**
```json
{
  "status": "completed",
  "priority": "medium",
  "estimated_cost": 180.00,
  "actual_cost": 175.00,
  "estimated_time": "1-2 days",
  "technician_notes": "Battery replaced successfully"
}
```

#### Delete Order
**DELETE** `/orders/{id}`

### Customers

#### Get All Customers
**GET** `/customers`

**Response:**
```json
[
  {
    "id": 1,
    "name": "John Smith",
    "email": "john.smith@email.com",
    "phone": "555-0101",
    "address": "123 Main St, City, State 12345",
    "created_at": "2024-01-10T09:00:00Z",
    "updated_at": "2024-01-10T09:00:00Z"
  }
]
```

#### Create Customer
**POST** `/customers`

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane.doe@email.com",
  "phone": "555-0105",
  "address": "456 Oak St, City, State 12345"
}
```

## Status Values

### Order Status
- `pending_diagnostic` - Order received, awaiting diagnostic
- `diagnosed` - Issue identified, waiting for approval
- `waiting_parts` - Parts ordered, waiting for delivery
- `in_progress` - Repair work in progress
- `ready_for_delivery` - Repair completed, ready for pickup
- `completed` - Order completed and delivered
- `cancelled` - Order cancelled

### Priority Levels
- `low` - Standard priority
- `medium` - Normal priority (default)
- `high` - High priority
- `urgent` - Urgent priority

## Error Responses

All endpoints return appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error

Error response format:
```json
{
  "error": "Error message description"
}
```