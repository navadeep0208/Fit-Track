# 💪 FitTrack - Scalable Fitness Platform

A full-stack MERN application for fitness tracking, wearable device sync, personalized plans, and community features.

## ✅ All Features Implemented

### User Features
- ✅ Registration & login (user / coach roles)
- ✅ Profile setup — fitness goals, preferences, device connections
- ✅ Workout logging (type, duration, calories, distance, date, notes)
- ✅ Performance metrics (heart rate, cadence, steps, volume)
- ✅ Wearable device sync (simulated — smartwatch, fitness band)
- ✅ AI-generated personalized workout plans
- ✅ Custom workout plan creation
- ✅ Analytics dashboard with charts
- ✅ Heart rate zone analysis

### Community Features
- ✅ Create and join public groups
- ✅ Create and participate in challenges (steps, calories, duration, distance)
- ✅ Live leaderboard with point rankings

### Coach Features
- ✅ Search and assign users as clients
- ✅ View client workout history
- ✅ View client performance metrics with charts
- ✅ Create and assign custom training plans
- ✅ Coach-only dashboard and route protection

## 🏗️ Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Axios, React Router v6
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, bcryptjs

## 📁 Project Structure
```
fitness-platform/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js       ← register, login, profile CRUD
│   │   ├── workoutController.js    ← log, stats, device sync
│   │   ├── metricsController.js    ← heart rate, cadence, zones
│   │   ├── planController.js       ← AI plan generation + CRUD
│   │   ├── communityController.js  ← groups + challenges + leaderboard
│   │   └── coachController.js      ← client management + plan assignment
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Profile.js
│   │   ├── Workout.js
│   │   ├── Metrics.js
│   │   ├── Plan.js
│   │   ├── Group.js
│   │   ├── Challenge.js
│   │   └── Assignment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── workoutRoutes.js
│   │   ├── metricsRoutes.js
│   │   ├── planRoutes.js
│   │   ├── communityRoutes.js
│   │   └── coachRoutes.js
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/AuthContext.jsx
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Workouts.jsx
    │   │   ├── Metrics.jsx
    │   │   ├── Plans.jsx
    │   │   ├── Community.jsx
    │   │   ├── CoachDashboard.jsx
    │   │   └── Profile.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   └── index.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)

### 1. Backend Setup
```bash
cd backend
npm install
```

Edit `.env`:
```
MONGODB_URI=mongodb://localhost:27017/fitness_platform
JWT_SECRET=change_this_to_a_long_random_string
PORT=5000
```

Start the backend:
```bash
npm run dev      # development (nodemon)
# or
node server.js   # production
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user/coach |
| POST | /api/auth/login | Login |
| GET  | /api/auth/me | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/profile | Get profile |
| PUT | /api/users/profile | Update profile |

### Workouts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/workouts | List workouts |
| POST | /api/workouts | Log workout |
| GET | /api/workouts/stats | Workout statistics |
| DELETE | /api/workouts/:id | Delete workout |
| POST | /api/workouts/sync-device | Simulate device sync |

### Metrics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/metrics | Get metrics history |
| GET | /api/metrics/summary | Summary + heart rate zones |

### Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/plans | List user plans |
| POST | /api/plans | Create plan |
| POST | /api/plans/generate | AI generate plan |
| PUT | /api/plans/:id | Update plan |
| DELETE | /api/plans/:id | Delete plan |

### Community
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/community/groups | All public groups |
| POST | /api/community/groups | Create group |
| POST | /api/community/groups/:id/join | Join group |
| POST | /api/community/groups/:id/leave | Leave group |
| GET | /api/community/challenges | All challenges |
| POST | /api/community/challenges | Create challenge |
| POST | /api/community/challenges/:id/join | Join challenge |
| PUT | /api/community/challenges/:id/progress | Update progress |

### Coach (requires coach role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/coach/clients | Get all clients |
| POST | /api/coach/assign | Assign client |
| POST | /api/coach/plans | Create plan for client |
| GET | /api/coach/users?q=name | Search users |
| GET | /api/coach/clients/:userId/workouts | Client workouts |
| GET | /api/coach/clients/:userId/metrics | Client metrics |

## 🔐 Testing Credentials
Register two accounts to test everything:
1. **User account** — role: user (to test workout logging, plans, community)
2. **Coach account** — role: coach (to test coach dashboard, client management)

Then from the coach account, search and assign the user account as a client.
