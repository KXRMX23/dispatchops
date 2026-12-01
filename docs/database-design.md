# DispatchOps - Database Design

## 1. Database
PostgreSQL

## 2. ORM
Prisma

## 3. Database Entities

### Users
Stores customer, administrator and delivery agent information.

Fields:
- id (UUID, Primary Key)
- name
- email (Unique)
- password_hash
- role
- created_at
- updated_at

### Addresses
Stores pickup and delivery addresses.

Fields:
- id (UUID, Primary Key)
- user_id (Foreign Key)
- address_line
- city
- postal_code

### Orders
Stores delivery order information.

Fields:
- id (UUID, Primary Key)
- customer_id (Foreign Key)
- pickup_address_id (Foreign Key)
- delivery_address_id (Foreign Key)
- status
- delivery_fee
- created_at
- updated_at

### Assignments
Stores delivery agent assignments.

Fields:
- id (UUID, Primary Key)
- order_id (Foreign Key)
- agent_id (Foreign Key)
- status
- assigned_at

### Order Status History
Tracks changes to order statuses.

Fields:
- id (UUID, Primary Key)
- order_id (Foreign Key)
- old_status
- new_status
- changed_at

### Notifications
Stores user notifications.

Fields:
- id (UUID, Primary Key)
- user_id (Foreign Key)
- message
- is_read
- created_at

## 4. Relationships
- One user can have multiple addresses.
- One customer can create multiple orders.
- One order can have multiple assignment records over time.
- One order can have multiple status history records.
- One user can receive multiple notifications.

## 5. Database Principles
- Referential integrity
- Unique constraints
- Appropriate indexing
- Transaction management
- Data consistency
- UUID-based identifiers

## 6. Order Statuses
- PENDING
- ASSIGNED
- ACCEPTED
- PICKED_UP
- OUT_FOR_DELIVERY
- DELIVERED
- CANCELLED
- FAILED

