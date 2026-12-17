# QLess

QLess is a full-stack doctor appointment and queue management app. I built it to explore a common problem at clinics: patients often have to wait without knowing when their turn will come. With QLess, patients can book an appointment, get a digital token and follow the queue from their dashboard.

## Features

**Patient dashboard**
- Register and log in as a patient.
- View doctors and their current availability.
- Book an appointment and receive a queue token.
- Track the token being served, the number of patients ahead and appointment status in real time.
- View previous appointments.

**Doctor dashboard**
- Register and log in as a doctor.
- View waiting patients and call the next patient in token order.
- Complete or skip the current appointment.
- Go online or offline to enable or disable new bookings without cancelling existing appointments.

**Backend**
- JWT authentication, hashed passwords and role-based route protection.
- Separate queues and token sequences for each doctor.
- MongoDB persistence and duplicate active-booking checks.
- Socket.IO events that refresh connected dashboards after queue or availability changes.

## Tech stack

- Frontend: React, Vite, Axios, CSS
- Backend: Node.js, Express, Socket.IO
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs

## Run locally

You'll need Node.js, npm and a running MongoDB instance.

### 1. Set up the backend

From the project root:

```bash
cd server
npm install
```

Create a `.env` file inside `server`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/qless
JWT_SECRET=replace_with_your_own_secret
```

Generate a random JWT secret and replace the placeholder with the output:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start the backend:

```bash
npx nodemon server.js
```

### 2. Set up the frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

## Try the queue demo

1. Register a doctor and a patient account.
2. Log in to the doctor account in one browser tab and the patient account in another, using separately opened tabs.
3. Keep the doctor online and book an appointment from the patient dashboard.
4. Call the next patient from the doctor dashboard and watch the patient's status update without a page refresh.
5. Complete or skip the appointment. Try going offline and confirm that new bookings are blocked.

## Project structure

```text
qless/
├── client/           # React frontend
├── server/
│   ├── controllers/  # Request handling and queue logic
│   ├── middleware/   # Authentication and authorization
│   ├── models/       # MongoDB schemas
│   ├── routes/       # REST API endpoints
│   └── server.js     # Express and Socket.IO setup
├── .gitignore
└── README.md
```

## Scope

This is a learning project and a working MVP, not a production clinic system. It uses a continuous queue per doctor rather than calendar-based time slots. Doctor accounts are self-registered for demonstration, and payments, notifications and advanced scheduling are outside the current scope.
