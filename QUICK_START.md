# Quick Start Guide

## 🚀 Start Development

```bash
# Install dependencies
yarn install

# Start backend (Terminal 1)
cd backend && yarn dev

# Start frontend (Terminal 2)
cd frontend && yarn dev

# Access application
# Frontend: http://localhost:3000
# Backend:  http://localhost:3001
```

## 🧪 Run Tests

```bash
# All tests
yarn test

# Specific package
yarn workspace backend test
yarn workspace frontend test
```

## 🔍 Check Code Quality

```bash
# Lint
yarn lint

# Fix linting issues
yarn lint:fix
```

## 🛑 Stop Servers

```bash
# Kill processes on ports 3000 and 3001
lsof -ti:3000 -ti:3001 | xargs kill -9
```

## 📚 Documentation

- `README.md` - Project overview
- `SETUP.md` - Detailed setup guide
- `IMPLEMENTATION_SUMMARY.md` - Complete implementation details
- `.cursorrules` - Development guidelines

## ⚠️ Known Issue

The `/api/satellite/search` endpoint returns 500 due to OData query syntax.
This is a query format issue, not an authentication problem.

**To fix:** Adjust the OData filter syntax in `backend/src/services/copernicus.ts`

## 🎯 What Works

✅ Frontend UI with map and controls
✅ Backend health endpoints
✅ Satellite missions endpoint
✅ Error handling and display
✅ All interactive features
✅ Tests passing

## 📦 Project Structure

```
andoya/
├── backend/          # Node.js + Express API
│   └── src/
│       ├── routes/   # API endpoints
│       ├── services/ # Business logic
│       └── types/    # TypeScript types
├── frontend/         # React application
│   └── src/
│       ├── components/ # React components
│       ├── services/   # API client
│       └── types/      # TypeScript types
└── package.json      # Workspace config
```

## 🔧 Common Commands

```bash
# Verify setup
./verify-setup.sh

# Build for production
yarn build

# Clean install
rm -rf node_modules backend/node_modules frontend/node_modules
yarn install

# Check TypeScript
cd backend && npx tsc --noEmit
cd frontend && npx tsc --noEmit
```

