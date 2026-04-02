# Finance Dashboard — Backend

A role-based financial records management system built with Node.js, Express and MongoDB.

---

## Tech Stack

| Layer        | Technology               |
|--------------|--------------------------|
| Runtime      | Node.js                  |
| Framework    | Express.js               |
| Database     | MongoDB(mongoose)        |
| Auth         | JWT (jsonwebtoken)       |
| Passwords    | bcryptjs                 |
| Validation   | express-validator        |

---

## Project Structure

```
finance-dashboard/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   ├── User.js               # User schema + roles
│   │   └── Record.js             # Financial record schema
│   ├── middleware/
│   │   ├── auth.js               # JWT authenticate + role authorize
│   │   ├── validators.js         # express-validator rule sets
│   │   └── errorHandler.js       # Central error + 404 handler
│   ├── controllers/
│   │   ├── authController.js     # register, login, me
│   │   ├── userController.js     # CRUD for users (admin)
│   │   ├── recordController.js   # CRUD for financial records
│   │   └── dashboardController.js# Summary & trend analytics
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── records.js
│   │   └── dashboard.js
│   ├── utils/
│   │   └── seed.js               # Database seeder
│   ├── app.js                    # Express app config
│   └── server.js                 # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. Start the server
```bash
npm start
```

Server runs on `http://localhost:8001` by default.

---

## Roles & Permissions

| Action                        | Viewer | Analyst | Admin |
|-------------------------------|--------|---------|-------|
| Login / Register              | ✅     | ✅      | ✅    |
| View financial records        | ✅     | ✅      | ✅    |
| Filter financial records      | ✅     | ✅      | ✅    |
| Create financial records      | ❌     | ❌      | ✅    |
| Update financial records      | ❌     | ❌      | ✅    |
| Delete financial records      | ❌     | ❌      | ✅    |
| View dashboard summary        | ❌     | ✅      | ✅    |
| View trends                   | ❌     | ✅      | ✅    |
| Manage users                  | ❌     | ❌      | ✅    |

---

## API Reference

All protected routes require the header:
```
Authorization: Bearer <token>
```

---

### Auth — `/api/auth`

#### POST `/api/auth/register`
Create a new user account.

**Body:**
```json
{
  "name": "Argha Maity",
  "email": "argha@gmail.com",
  "password": "12345678",
  "role": "viewer"
}
```
`role` is optional and defaults to `viewer`. Valid values: `viewer`, `analyst`, `admin`.

**Response `201`:**
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "user": { "_id": "...", "name": "Argha Maity", "email": "argha@gmail.com", "role": "viewer", "status": "active" },
    "token": "<jwt>"
  }
}
```

---

#### POST `/api/auth/login`
Authenticate and receive a JWT token.

**Body:**
```json
{
  "email": "argha@gmail.com",
  "password": "12345678"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": { "user": { ... }, "token": "<jwt>" }
}
```

---

#### GET `/api/auth/me` 
Returns the currently authenticated user.

---

### Users — `/api/users` Admin only

#### GET `/api/users`
List all users.

#### GET `/api/users/:id`
Get a single user by ID.

---

#### PATCH `/api/users/:id`
Update a user's name, role, or status.

**Body (all optional):**
```json
{
  "name": "New Name",
  "role": "analyst",
  "status": "inactive"
}
```

---

#### DELETE `/api/users/:id`
Permanently delete a user.

---

### Financial Records — `/api/records` 🔒

#### GET `/api/records` — Viewer, Analyst, Admin
List records with optional filters and pagination.

**Query params:**
| Param     | Example          | Description             |
|-----------|------------------|-------------------------|
| type      | income / expense | Filter by type          |
| category  | food             | Filter by category      |
| startDate | 2024-01-01       | Filter from date (ISO)  |
| endDate   | 2024-12-31       | Filter to date (ISO)    |
| page      | 1                | Page number             |
| limit     | 20               | Results per page (max 100) |

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "records": [ { ... } ],
    "pagination": { "total": 120, "page": 1, "limit": 20, "totalPages": 6 }
  }
}
```

---

#### GET `/api/records/:id` — Viewer, Analyst, Admin
Get a single record by ID.

---

#### POST `/api/records` — Admin only
Create a new financial record.

**Body:**
```json
{
  "amount": 2500.00,
  "type": "income",
  "category": "salary",
  "date": "2024-06-01",
  "description": "Monthly salary payment"
}
```

Valid categories: `salary`, `freelance`, `investment`, `rent`, `utilities`, `food`, `transport`, `healthcare`, `entertainment`, `education`, `shopping`, `other`

---

#### PATCH `/api/records/:id` — Admin only
Update any field of an existing record. All fields optional.

---

#### DELETE `/api/records/:id` — Admin only
Soft-deletes the record (sets `isDeleted: true`). Deleted records are excluded from all queries automatically.

---

### Dashboard — `/api/dashboard` 🔒 Analyst, Admin

#### GET `/api/dashboard/summary`
Returns aggregated financial data.

**Query params (optional):**
| Param     | Example    | Description          |
|-----------|------------|----------------------|
| startDate | 2024-01-01 | Filter from date     |
| endDate   | 2024-12-31 | Filter to date       |

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalIncome": 45000.00,
      "totalExpenses": 18000.00,
      "netBalance": 27000.00,
      "totalRecords": 85,
      "incomeRecords": 30,
      "expenseRecords": 55
    },
    "categoryBreakdown": [
      {
        "_id": "salary",
        "categoryTotal": 36000,
        "breakdown": [
          { "type": "income", "total": 36000, "count": 12 }
        ]
      }
    ],
    "recentActivity": [ { ... } ]
  }
}
```

---

#### GET `/api/dashboard/trends`
Returns income vs expense trends over a year.

**Query params:**
| Param  | Values          | Default  | Description               |
|--------|-----------------|----------|---------------------------|
| period | monthly/weekly  | monthly  | Aggregation granularity   |
| year   | e.g. 2024       | current  | Year to analyze           |

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "period": "monthly",
    "year": 2024,
    "trends": [
      { "period": "2024-01", "income": 8000, "expense": 3200, "net": 4800 },
      { "period": "2024-02", "income": 7500, "expense": 2900, "net": 4600 }
    ]
  }
}
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Human-readable error description."
}
```

| Status | Meaning                                   |
|--------|-------------------------------------------|
| 400    | Bad request / invalid operation           |
| 401    | Missing or invalid JWT token              |
| 403    | Authenticated but not authorized for action |
| 404    | Resource not found                        |
| 409    | Conflict (e.g. duplicate email)           |
| 422    | Validation failed (field-level errors)    |
| 500    | Internal server error                     |

Validation errors include a field-level breakdown:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "amount", "message": "Amount must be a positive number" },
    { "field": "category", "message": "Category must be one of: salary, food, ..." }
  ]
}
```

---

## Seed Accounts

After running `npm run seed`:

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@finance.com      | admin123   |
| Analyst | analyst@finance.com    | analyst123 |
| Viewer  | viewer@finance.com     | viewer123  |

---

## Design Decisions

- **Soft deletes** — Records are never permanently removed. The `isDeleted` flag is applied via a Mongoose `pre-find` hook so no query ever returns deleted data accidentally.
- **Role enforcement in routes** — The `authorize(...roles)` middleware is applied at the route level, making permissions explicit and easy to audit.
- **Parallel aggregations** — Dashboard endpoints use `Promise.all` to run multiple MongoDB aggregation pipelines concurrently, keeping response times low.
- **Centralized error handling** — A single `errorHandler` middleware normalises Mongoose errors, JWT errors, and custom errors into a consistent API response shape.
- **Validation layer** — All inputs are validated with `express-validator` before hitting controllers, keeping controller code clean.
