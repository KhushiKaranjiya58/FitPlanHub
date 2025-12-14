
# FitPlanHub - Trainers & Users Platform

A full-stack fitness platform where certified trainers create fitness plans and users can purchase and follow these plans.

## Features

✅ **User & Trainer Authentication**
- Signup and login for both trainers and regular users
- Password hashing with bcrypt
- JWT token-based authentication

✅ **Trainer Dashboard**
- Create fitness plans with title, description, price, and duration
- Edit your own fitness plans
- Delete your own fitness plans
- View all your created plans

✅ **Beautiful & Modern UI**
- Clean, responsive design with Tailwind CSS
- Easy to use and understand interface
- Attractive gradient backgrounds and smooth transitions

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend
- **React** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls

## Project Structure

```
FitnessPlanHub/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── FitnessPlan.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── plans.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fitplanhub
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

4. Make sure MongoDB is running on your system (or update MONGODB_URI to your MongoDB Atlas connection string)

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user or trainer
- `POST /api/auth/login` - Login user/trainer
- `GET /api/auth/me` - Get current user (protected)

### Fitness Plans
- `GET /api/plans` - Get all fitness plans (public)
- `GET /api/plans/:id` - Get a single fitness plan (public)
- `POST /api/plans` - Create a fitness plan (trainer only)
- `PUT /api/plans/:id` - Update a fitness plan (trainer, own plans only)
- `DELETE /api/plans/:id` - Delete a fitness plan (trainer, own plans only)
- `GET /api/plans/trainer/my-plans` - Get trainer's own plans (trainer only)

## Usage

1. **Sign Up**: Create an account as either a regular user or a trainer
2. **Login**: Sign in with your credentials
3. **Trainer Dashboard**: If you're a trainer, navigate to the dashboard to create, edit, or delete fitness plans
4. **View Plans**: All users can view available fitness plans on the home page

## Next Steps

The following features are ready to be implemented:
- User subscription/purchase functionality
- Payment integration
- User dashboard to view purchased plans
- Plan details page with exercises/workouts
- User progress tracking

## License

ISC


# FitPlanHub - Trainers & Users Platform

A full-stack fitness platform where certified trainers create fitness plans and users can purchase and follow these plans.

## Features

✅ **User & Trainer Authentication**
- Signup and login for both trainers and regular users
- Password hashing with bcrypt
- JWT token-based authentication

✅ **Trainer Dashboard**
- Create fitness plans with title, description, price, and duration
- Edit your own fitness plans
- Delete your own fitness plans
- View all your created plans

✅ **Beautiful & Modern UI**
- Clean, responsive design with Tailwind CSS
- Easy to use and understand interface
- Attractive gradient backgrounds and smooth transitions

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend
- **React** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls

## Project Structure

```
FitnessPlanHub/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── FitnessPlan.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── plans.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fitplanhub
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

4. Make sure MongoDB is running on your system (or update MONGODB_URI to your MongoDB Atlas connection string)

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user or trainer
- `POST /api/auth/login` - Login user/trainer
- `GET /api/auth/me` - Get current user (protected)

### Fitness Plans
- `GET /api/plans` - Get all fitness plans (public)
- `GET /api/plans/:id` - Get a single fitness plan (public)
- `POST /api/plans` - Create a fitness plan (trainer only)
- `PUT /api/plans/:id` - Update a fitness plan (trainer, own plans only)
- `DELETE /api/plans/:id` - Delete a fitness plan (trainer, own plans only)
- `GET /api/plans/trainer/my-plans` - Get trainer's own plans (trainer only)

## Usage

1. **Sign Up**: Create an account as either a regular user or a trainer
2. **Login**: Sign in with your credentials
3. **Trainer Dashboard**: If you're a trainer, navigate to the dashboard to create, edit, or delete fitness plans
4. **View Plans**: All users can view available fitness plans on the home page

## Next Steps

The following features are ready to be implemented:
- User subscription/purchase functionality
- Payment integration
- User dashboard to view purchased plans
- Plan details page with exercises/workouts
- User progress tracking

## License

ISC

