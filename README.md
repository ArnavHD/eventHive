# EventHive — Event Management API

## Project Overview

EventHive is a RESTful backend application for managing events and ticket bookings. Organizers can create, update, and delete their own events, while authenticated users can book tickets, view their booking history, and cancel bookings.

The application uses a modular architecture, JWT authentication, role-based authorization, and centralized error handling.

## Live Links

- **Live API:** https://event-hive-lake.vercel.app/
- **GitHub Repository:** https://github.com/ArnavHD/eventHive.git

## Technical Interview Videos

- **Video 1:** [Role-Based Authorization (RBAC)](https://drive.google.com/file/d/1LsGysdPUJaDHHlkEiSI1sHyxGCyp6jPu/view)
- **Video 2:** [JWT Authentication Flow](https://drive.google.com/file/d/1tmq2KIUf_hwl5lSVST2UzDLawYTwPV46/view)

## Features

- User registration and login
- JWT-based authentication
- Role-based access control (Organizer and Attendee)
- Event creation, retrieval, updating, and deletion
- Ticket booking and cancellation
- Automatic seat availability management
- Booking history
- Secure password hashing
- Centralized error handling

## Technology Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL (NeonDB)
- **Authentication:** JSON Web Token (JWT)
- **Password Hashing:** bcryptjs
- **Build Tool:** tsup

## Project Structure

```text
EventHive/
├── config/
├── src/
│   ├── db/
│   ├── middleware/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── events/
│   │   └── bookings/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd EventHive
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=8000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d
```

### 4. Run the application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm run build
npm start
```

Local server:

`http://localhost:4000`

## API Documentation

### Authentication

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/auth/refresh-token` | Refresh token |

### Events

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/v1/events` | Organizer |
| GET | `/api/v1/events` | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | Event Owner |
| DELETE | `/api/v1/events/:id` | Event Owner |

### Bookings

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/v1/bookings` | Authenticated User |
| GET | `/api/v1/bookings` | Authenticated User |
| PATCH | `/api/v1/bookings/:id/cancel` | Booking Owner |

## Request Examples

### Register a User

`POST /api/v1/auth/signup`

```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "examplePassword123",
    "role": "organizer"
}
```

The default role is `attendee` if no role is provided.

### Login

`POST /api/v1/auth/login`

```json
{
    "email": "john@example.com",
    "password": "examplePassword123"
}
```

### Create an Event

`POST /api/v1/events`

```json
{
    "title": "TypeScript Workshop",
    "description": "Learn TypeScript fundamentals",
    "category": "Technology",
    "date": "2027-06-20T10:00:00",
    "location": "Regina, Canada",
    "total_seats": 100,
    "price": 50
}
```

### Update an Event

`PATCH /api/v1/events/:id`

```json
{
    "location": "New Event Location",
    "total_seats": 150
}
```

Only the provided fields will be updated.

### Book Tickets

`POST /api/v1/bookings`

```json
{
    "event_id": 1,
    "tickets_booked": 3
}
```

The total price is calculated automatically, and the available
seats are reduced accordingly.

### Cancel a Booking

`PATCH /api/v1/bookings/:id/cancel`

No request body is required. Available seats are restored
after successful cancellation.

## Authentication and Authorization

Protected endpoints require a valid JWT access token.

Both authorization header formats are supported:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

```http
Authorization: YOUR_JWT_TOKEN
```

Organizers can manage their own events. Both organizers and
attendees can book tickets, but organizers cannot book their
own events.

## API Response Format

Successful response:

```json
{
    "success": true,
    "message": "Operation successful",
    "data": {}
}
```

Error response:

```json
{
    "success": false,
    "message": "Appropriate error message"
}
```

## HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Successful operation |
| 201 | Resource created successfully |
| 400 | Invalid request or validation error |
| 401 | Unauthorized access |
| 403 | Forbidden access |
| 404 | Resource not found |
| 409 | Duplicate resource or conflict |
| 500 | Internal server error |

## Database

The application uses PostgreSQL with three main tables:

- **Users:** Stores user information, hashed passwords, and roles.
- **Events:** Stores event details, ticket prices, and seat availability.
- **Bookings:** Stores ticket bookings, total prices, and booking status.

## Current Limitations

- Event search functionality is not currently implemented.
- Booking and seat updates use separate database queries without transactions.

## Author

**Arnav Paul**

Computer Science Student | Software Developer

GitHub: [ArnavHD](https://github.com/ArnavHD)