# ReturnLoop – Smart Returns Management System

A full-stack MERN application designed to simplify product return management through dedicated Admin, Staff, and Customer dashboards.

## Project Overview

ReturnLoop is a web-based return management platform that helps manage the product return process, from customer return requests to approval, inspection, pickup, tracking, and refund management.

The application provides role-based access for administrators, staff members, and customers.

## Features

### Admin
- Dashboard with return analytics
- Manage customer orders
- Manage return requests
- Approve or reject returns
- Manage inventory
- Monitor return status

### Staff
- View and manage return requests
- Update return inspection details
- Manage pickup and delivery information
- Update return tracking status

### Customer
- Secure login
- Submit product return requests
- View return history
- Track return status
- View pickup and delivery progress

## Technology Stack

**Frontend**
- React.js
- CSS
- Vite
- Lucide React
- Recharts

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Token (JWT)
- bcryptjs

## Project Structure

```text
ReturnLoop/
├── client/
│   ├── public/
│   └── src/
├── public/
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/arya-m-mern/ReturnLoop.git
cd ReturnLoop
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder.

Configure the following variables using your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Use your own database credentials and secret values. Never upload your actual `.env` file.

### 5. Run the backend

From the server folder:

```bash
npm run dev
```

### 6. Run the frontend

From the client folder:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Future Improvements

- Email notifications for return updates
- Enhanced analytics and reporting
- Deployment with a production database
- Improved automated testing

## Author

**Arya**

GitHub: [arya-m-mern](https://github.com/arya-m-mern)

---

Developed as an individual MERN Stack project.
## UI Design Showcase

The following image presents the visual design concept for ReturnLoop.

![ReturnLoop UI Showcase](screenshots/ReturnLoop%20Smart%20Returns%20Showcase%20(1).png)
