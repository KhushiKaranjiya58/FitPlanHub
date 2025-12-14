
# Quick Setup Guide - Fixing 404/400 Errors

## Common Issues and Solutions

### Issue 1: 404 Errors (API routes not found)

**Symptoms:**
- `Failed to load resource: the server responded with a status of 404`
- Errors for `/api/auth/signup`, `/api/auth/me`, `/api/plans`

**Solutions:**

1. **Make sure the backend server is running:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   You should see: `Server is running on port 5000`

2. **Check if MongoDB is running:**
   - If using local MongoDB: Make sure MongoDB service is running
   - If using MongoDB Atlas: Update `MONGODB_URI` in `.env` file

3. **Create `.env` file in backend directory:**
   ```bash
   cd backend
   # Copy the example file
   cp env.example .env
   ```
   
   Then edit `.env` and set:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/fitplanhub
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

4. **Verify backend is accessible:**
   - Open browser: `http://localhost:5000/api/health`
   - Should return: `{"status":"OK","message":"FitPlanHub API is running"}`

### Issue 2: 400 Errors (Bad Request)

**Symptoms:**
- `Failed to load resource: the server responded with a status of 400`
- Signup/login fails with validation errors

**Solutions:**

1. **Check form data:**
   - Name, email, and password are required
   - Password must be at least 6 characters
   - Email must be valid format

2. **Check backend logs:**
   - Look at the terminal where backend is running
   - Check for specific error messages

3. **Verify MongoDB connection:**
   - Backend should show: `MongoDB Connected: ...`
   - If not, check your `MONGODB_URI` in `.env`

### Issue 3: Frontend can't connect to backend

**Symptoms:**
- 404 errors in browser console
- Network errors

**Solutions:**

1. **Check Vite proxy configuration:**
   - Frontend should proxy `/api` to `http://localhost:5000`
   - Verify `frontend/vite.config.js` has correct proxy settings

2. **Verify both servers are running:**
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:3000`

3. **Check CORS:**
   - Backend should have CORS enabled (already configured)

## Step-by-Step Setup

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from env.example)
# Windows PowerShell:
Copy-Item env.example .env
# Or manually create .env with:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/fitplanhub
# JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
# NODE_ENV=development

# Start backend server
npm run dev
```

### 2. Frontend Setup

```bash
# Open a new terminal
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start frontend server
npm run dev
```

### 3. Verify Everything Works

1. Backend health check: `http://localhost:5000/api/health`
2. Frontend: `http://localhost:3000`
3. Try signing up a new account

## Troubleshooting

### MongoDB Connection Issues

**Local MongoDB:**
- Make sure MongoDB service is running
- Default connection: `mongodb://localhost:27017/fitplanhub`

**MongoDB Atlas:**
- Get connection string from Atlas dashboard
- Update `MONGODB_URI` in `.env`
- Format: `mongodb+srv://username:password@cluster.mongodb.net/fitplanhub`

### Port Already in Use

If port 5000 or 3000 is already in use:
- Change `PORT` in backend `.env`
- Update `target` in `frontend/vite.config.js` proxy

### Still Having Issues?

1. Check browser console for detailed error messages
2. Check backend terminal for server logs
3. Verify all environment variables are set correctly
4. Make sure both servers are running simultaneously


# Quick Setup Guide - Fixing 404/400 Errors

## Common Issues and Solutions

### Issue 1: 404 Errors (API routes not found)

**Symptoms:**
- `Failed to load resource: the server responded with a status of 404`
- Errors for `/api/auth/signup`, `/api/auth/me`, `/api/plans`

**Solutions:**

1. **Make sure the backend server is running:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   You should see: `Server is running on port 5000`

2. **Check if MongoDB is running:**
   - If using local MongoDB: Make sure MongoDB service is running
   - If using MongoDB Atlas: Update `MONGODB_URI` in `.env` file

3. **Create `.env` file in backend directory:**
   ```bash
   cd backend
   # Copy the example file
   cp env.example .env
   ```
   
   Then edit `.env` and set:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/fitplanhub
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

4. **Verify backend is accessible:**
   - Open browser: `http://localhost:5000/api/health`
   - Should return: `{"status":"OK","message":"FitPlanHub API is running"}`

### Issue 2: 400 Errors (Bad Request)

**Symptoms:**
- `Failed to load resource: the server responded with a status of 400`
- Signup/login fails with validation errors

**Solutions:**

1. **Check form data:**
   - Name, email, and password are required
   - Password must be at least 6 characters
   - Email must be valid format

2. **Check backend logs:**
   - Look at the terminal where backend is running
   - Check for specific error messages

3. **Verify MongoDB connection:**
   - Backend should show: `MongoDB Connected: ...`
   - If not, check your `MONGODB_URI` in `.env`

### Issue 3: Frontend can't connect to backend

**Symptoms:**
- 404 errors in browser console
- Network errors

**Solutions:**

1. **Check Vite proxy configuration:**
   - Frontend should proxy `/api` to `http://localhost:5000`
   - Verify `frontend/vite.config.js` has correct proxy settings

2. **Verify both servers are running:**
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:3000`

3. **Check CORS:**
   - Backend should have CORS enabled (already configured)

## Step-by-Step Setup

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from env.example)
# Windows PowerShell:
Copy-Item env.example .env
# Or manually create .env with:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/fitplanhub
# JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
# NODE_ENV=development

# Start backend server
npm run dev
```

### 2. Frontend Setup

```bash
# Open a new terminal
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start frontend server
npm run dev
```

### 3. Verify Everything Works

1. Backend health check: `http://localhost:5000/api/health`
2. Frontend: `http://localhost:3000`
3. Try signing up a new account

## Troubleshooting

### MongoDB Connection Issues

**Local MongoDB:**
- Make sure MongoDB service is running
- Default connection: `mongodb://localhost:27017/fitplanhub`

**MongoDB Atlas:**
- Get connection string from Atlas dashboard
- Update `MONGODB_URI` in `.env`
- Format: `mongodb+srv://username:password@cluster.mongodb.net/fitplanhub`

### Port Already in Use

If port 5000 or 3000 is already in use:
- Change `PORT` in backend `.env`
- Update `target` in `frontend/vite.config.js` proxy

### Still Having Issues?

1. Check browser console for detailed error messages
2. Check backend terminal for server logs
3. Verify all environment variables are set correctly
4. Make sure both servers are running simultaneously


