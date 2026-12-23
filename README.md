# Booking App

A full-stack appointment booking app for small local businesses such as salons, clinics, tuition centres and repair shops. Customers book time slots online, and owners manage bookings, payments and income from a dashboard.

Many small businesses still manage appointments with notebooks, phone calls and WhatsApp. This leads to double bookings, forgotten appointments and no clear record of income. This app solves that.

## Features

**Customers**
- Register and log in
- Browse businesses and their services
- Pick a service and date, then see only the available time slots
- Book a slot (double booking is prevented by the server)
- View and cancel their own bookings
- Get an email reminder before the appointment

**Business owners**
- Create a business profile with working hours
- Add services with price and duration
- See all bookings for their business
- Confirm or cancel bookings
- Mark bookings as paid or unpaid (cash or UPI at the shop)
- Dashboard stats: pending bookings, confirmed bookings and paid income

**System**
- JWT authentication with role-based access (customer and owner)
- Passwords hashed with bcrypt
- Slot calculation based on business hours and service duration
- Background job (node-cron) that sends reminder emails (Nodemailer)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Jobs and email | node-cron, Nodemailer |

## Project Structure

```
booking-app/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── components/     # Navbar
│       ├── context/        # AuthContext (login state)
│       ├── pages/          # Login, Register, Home, BusinessPage, MyBookings, Dashboard
│       └── api.js          # API helper
└── server/                 # Express API
    ├── config/             # Database connection
    ├── controllers/        # Request handling logic
    ├── jobs/               # Email reminder cron job
    ├── middleware/         # JWT check and role check
    ├── models/             # User, Business, Service, Booking
    ├── routes/             # API routes
    ├── utils/              # Mailer
    └── server.js
```

## How Slot Booking Works

1. The owner sets opening and closing time for the business, and a duration for each service.
2. For a chosen service and date, the server generates slots every 30 minutes within working hours.
3. Any slot that overlaps an existing booking (pending or confirmed) is removed from the list.
4. When a booking is created, the server checks for overlap again, so two customers cannot book the same time.
5. Cancelled bookings free the slot again.

## Getting Started

### Prerequisites
- Node.js 18 or later
- A free MongoDB Atlas cluster

### 1. Clone the repository
```
git clone https://github.com/JoTech17/booking-app.git
cd booking-app
```

### 2. Set up the server
```
cd server
npm install
```
Create a `.env` file in the `server` folder (see `.env.example`):
```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
```
Start the server:
```
npm run dev
```

### 3. Set up the client
Open a new terminal:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173 in your browser.

### 4. Try it out
- Register one account as a **Business Owner** and create a business with a few services.
- Register another account as a **Customer** and book a slot.
- Log in as the owner to confirm the booking and mark it as paid.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default 5000) |
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | Secret used to sign login tokens |
| `REMINDER_HOURS` | No | Send reminders for bookings starting within this many hours (default 24) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | No | Real SMTP settings. If not set, the app uses an Ethereal test inbox and prints a preview link in the server console |

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in and receive a token |
| GET | `/api/businesses` | Public | List businesses |
| GET | `/api/businesses/:id` | Public | Business details |
| GET | `/api/businesses/mine` | Owner | The owner's business |
| POST | `/api/businesses` | Owner | Create a business |
| POST | `/api/services` | Owner | Add a service |
| GET | `/api/services/business/:businessId` | Public | List services of a business |
| GET | `/api/bookings/slots` | Public | Available slots (`businessId`, `serviceId`, `date`) |
| POST | `/api/bookings` | Logged in | Create a booking |
| GET | `/api/bookings/my` | Logged in | The user's bookings |
| GET | `/api/bookings/business` | Owner | All bookings of the owner's business |
| PATCH | `/api/bookings/:id/status` | Logged in | Cancel (customer) or confirm/cancel (owner) |
| PATCH | `/api/bookings/:id/payment` | Owner | Mark a booking paid or unpaid |

## Email Reminders

A cron job runs every minute, finds bookings that start within the reminder window and have not been reminded yet, and sends an email. Each booking gets one reminder. In development, emails go to an Ethereal test inbox, and the console prints a preview link.

## Future Improvements

- Online payments (for example Razorpay) with webhook handling
- SMS or WhatsApp reminders
- Deployment with Docker and a CI pipeline
- Automated tests
- Edit and delete services, multiple staff per business
- Refunds and a booking history export