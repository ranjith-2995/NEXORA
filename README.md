# NEXORA -- Full-Stack Service Booking And Management Platform

A full-stack service booking and management platform that connects
customers, service providers, and administrators in one place.

NEXORA provides a customer-facing service discovery and booking
experience, provider-side job management, and an admin dashboard for
managing the platform.

## Features

### Customer

-   Sign up and log in
-   Browse available services
-   Book services and choose an available time slot
-   View booking history and booking status
-   Track booking progress through its lifecycle
-   Request booking reschedules or cancellations
-   Submit reviews and ratings
-   Receive booking-related notifications
-   Manage customer profile

### Service Provider

-   Dedicated provider login
-   View assigned bookings and job details
-   Manage assigned jobs through their workflow
-   Update job status, including starting and completing work
-   Receive relevant booking notifications

### Administrator

-   Admin dashboard
-   Manage customers and service providers
-   Create and manage provider accounts
-   View and manage bookings
-   Assign providers to bookings
-   Review platform activity and analytics
-   Manage reviews and platform settings

## 🛠️ Tech Stack

<div align="center">

### 🎨 Frontend
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

### ⚙️ Backend
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)

### 🗄️ Database & Authentication
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

### 🔧 Tools
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

</div>

## Project Structure

``` text
NEXORA/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── data/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

*The exact folders may evolve as the application is developed.*

## Prerequisites

Install the following before running the project:

-   Node.js (LTS recommended)
-   npm
-   MongoDB database (local MongoDB or MongoDB Atlas)
-   Git

## Getting Started

### 1. Clone the repository

``` bash
git clone https://github.com/ranjith-2995/NEXORA.git
cd NEXORA
```

### 2. Configure the backend

``` bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

``` env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret

EMAIL_HOST=your_email_smtp_host
EMAIL_PORT=your_email_smtp_port
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
ADMIN_EMAIL=your_admin_email
FRONTEND_URL=http://localhost:5173
```

Replace the example values with your own configuration. Never commit
`.env` files or publish credentials.

Start the backend:

``` bash
npm start
```

The backend runs on `http://localhost:5000` by default.

### 3. Configure the frontend

Open a second terminal:

``` bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

``` env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

``` bash
npm run dev
```

Vite will print the local frontend URL in the terminal (commonly
`http://localhost:5173`).

### 4. Create a production build

From the `frontend` directory:

``` bash
npm run build
```

The production-ready files are generated in the `dist/` directory.

## Environment Variables

### Backend

  Variable         Purpose
  ---------------- -----------------------------------
  `PORT`           Backend server port
  `MONGO_URI`      MongoDB connection string
  `JWT_SECRET`     Secret used to sign JWTs
  `EMAIL_HOST`     SMTP host for email delivery
  `EMAIL_PORT`     SMTP port
  `EMAIL_USER`     SMTP account username/address
  `EMAIL_PASS`     SMTP password or app password
  `ADMIN_EMAIL`    Administrator email configuration
  `FRONTEND_URL`   Allowed frontend origin for CORS

### Frontend

  Variable         Purpose
  ---------------- ---------------------------------------
  `VITE_API_URL`   Backend base URL used by the frontend

For deployment, set `VITE_API_URL` to the deployed backend's base URL
and set `FRONTEND_URL` to the deployed frontend's exact origin.

## API

The backend exposes REST API routes under `/api`. The frontend uses the
configured `VITE_API_URL` as its API base URL.

Refer to the backend route files for the current endpoint list and
request/response details.

## Security Notes

-   Keep all `.env` files out of version control.
-   Use strong, unique values for `JWT_SECRET`.
-   Do not expose SMTP credentials or database connection strings.
-   Configure MongoDB network access and production CORS origins
    carefully.
-   Use HTTPS for deployed environments.

## Deployment

NEXORA can be deployed with separate frontend and backend hosting:

-   **Backend:** Node.js hosting platform (for example, Render)
-   **Frontend:** Static hosting platform (for example, Vercel)
-   **Database:** MongoDB Atlas

Configure the environment variables in the hosting provider dashboards.
Do not put production secrets in frontend code or in this README.

## Current Project Status

The application source code is maintained in this repository. Local
backend startup, MongoDB connectivity, frontend build, and GitHub push
have been completed during development. Production deployment and
live-environment verification are separate steps.

## Contributing

1.  Fork the repository.
2.  Create a feature branch.
3.  Make and test your changes.
4.  Commit your changes with a clear message.
5.  Open a pull request describing the update.

## License

No license has been specified yet. All rights are reserved by the
repository owner unless a license is added to this project.
