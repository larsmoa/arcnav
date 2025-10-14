# Setup Guide

## Quick Start

This guide will help you get the satellite mapping application up and running.

### 1. Install Dependencies

From the project root:

```bash
yarn install
```

This will install all dependencies for both backend and frontend packages.

### 2. Start Development Servers

Run both backend and frontend concurrently:

```bash
yarn dev
```

Or start them individually:

**Backend only:**
```bash
yarn workspace backend dev
```

**Frontend only:**
```bash
yarn workspace frontend start
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## Project Structure Overview

```
andoya/
├── backend/                  # Node.js + Express API (Port 3001)
│   ├── src/
│   │   ├── routes/          # API route handlers
│   │   │   ├── health.ts    # Health check endpoints
│   │   │   └── satellite.ts # Satellite search endpoints
│   │   ├── services/        # Business logic
│   │   │   └── copernicus.ts # Copernicus API integration
│   │   ├── types/           # TypeScript type definitions
│   │   └── index.ts         # Express server entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── .eslintrc.js
│   └── vitest.config.ts
│
├── frontend/                 # React Application (Port 3000)
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── MapView.tsx        # Leaflet map container
│   │   │   ├── SearchPanel.tsx    # Search interface
│   │   │   └── LayerControls.tsx  # Layer toggle controls
│   │   ├── services/        # API client
│   │   │   └── api.ts       # Backend API service
│   │   ├── types/           # TypeScript types
│   │   ├── test/            # Test setup
│   │   ├── App.tsx          # Main application component
│   │   ├── main.tsx         # Application entry point
│   │   └── index.css        # Global styles
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   └── .eslintrc.js
│
├── package.json             # Root workspace configuration
├── .cursorrules             # Development guidelines
├── .prettierrc              # Code formatting rules
├── .gitignore
└── README.md

```

## Available Scripts

### Root Level (run from project root)

- `yarn dev` - Start both backend and frontend in development mode
- `yarn build` - Build both packages for production
- `yarn test` - Run all tests
- `yarn lint` - Lint all packages
- `yarn lint:fix` - Auto-fix linting issues

### Backend (run from backend/ or use workspace commands)

- `yarn workspace backend dev` - Start backend dev server
- `yarn workspace backend build` - Build backend
- `yarn workspace backend start` - Start production backend
- `yarn workspace backend test` - Run backend tests
- `yarn workspace backend test:coverage` - Run tests with coverage
- `yarn workspace backend lint` - Lint backend code

### Frontend (run from frontend/ or use workspace commands)

- `yarn workspace frontend start` - Start frontend dev server
- `yarn workspace frontend build` - Build frontend
- `yarn workspace frontend preview` - Preview production build
- `yarn workspace frontend test` - Run frontend tests
- `yarn workspace frontend test:coverage` - Run tests with coverage
- `yarn workspace frontend lint` - Lint frontend code

## Configuration Files

### TypeScript Configuration

Both packages have strict TypeScript configurations with:
- `noImplicitAny: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `exactOptionalPropertyTypes: true`
- `strict: true`

### ESLint Configuration

Enforces:
- No `any` types (use `unknown` or proper types)
- Explicit function return types
- No unused variables (except prefixed with `_`)
- Use `===` instead of `==`
- No `var`, prefer `const`

### Prettier Configuration

- Single quotes
- Semicolons
- 2 space indentation
- 100 character line width
- Trailing commas (ES5)

## Testing

### Backend Tests

Located in `backend/src/**/*.spec.ts`:
- `health.spec.ts` - Health endpoint tests
- `copernicus.spec.ts` - Copernicus service tests

Run with:
```bash
yarn workspace backend test
```

### Frontend Tests

Located in `frontend/src/**/*.spec.tsx`:
- `SearchPanel.spec.tsx` - Search panel component tests
- `LayerControls.spec.tsx` - Layer controls component tests
- `api.spec.ts` - API service tests

Run with:
```bash
yarn workspace frontend test
```

### Test Coverage

Generate coverage reports:
```bash
yarn workspace backend test:coverage
yarn workspace frontend test:coverage
```

## API Endpoints

### Health Check
- `GET /api/health` - Service health status
- `GET /api/health/ready` - Service readiness

### Satellite Imagery
- `GET /api/satellite/search` - Search satellite images
  - Query params: `bbox`, `startDate`, `endDate`, `cloudCover`, `mission`
- `GET /api/satellite/missions` - List available missions

## Environment Variables

Currently no environment variables are required for local development. The application uses default configurations:

- Backend port: 3001
- Frontend port: 3000
- Copernicus API: https://catalogue.dataspace.copernicus.eu/odata/v1

To customize, create `.env` files in backend and frontend directories.

## Development Workflow

1. **Make changes** to backend or frontend code
2. **Hot reload** is enabled - changes will automatically reflect
3. **Run tests** to ensure functionality
4. **Lint code** before committing
5. **Create PR** as draft if work in progress

## Troubleshooting

### Port Already in Use

If ports 3000 or 3001 are already in use:

**Backend:**
```bash
PORT=3002 yarn workspace backend dev
```

**Frontend:**
Update `vite.config.ts` to change the port and proxy target.

### Module Not Found

If you encounter module not found errors:
```bash
# Clean and reinstall
rm -rf node_modules backend/node_modules frontend/node_modules
yarn install
```

### TypeScript Errors

Ensure TypeScript is compiling correctly:
```bash
# Backend
cd backend && npx tsc --noEmit

# Frontend
cd frontend && npx tsc --noEmit
```

## Next Steps

1. **Explore the code** - Start with `backend/src/index.ts` and `frontend/src/App.tsx`
2. **Try the search** - Use the search panel to query satellite imagery
3. **Read the guidelines** - Check `.cursorrules` for development best practices
4. **Write tests** - Add tests for new features following existing patterns
5. **Customize** - Adapt the application to your specific needs

## Resources

- [Copernicus Data Space](https://dataspace.copernicus.eu/)
- [Leaflet Documentation](https://leafletjs.com/)
- [React-Leaflet](https://react-leaflet.js.org/)
- [Vitest](https://vitest.dev/)
- [Express.js](https://expressjs.com/)

## Support

For issues or questions, refer to:
- `README.md` - General project information
- `.cursorrules` - Detailed development guidelines
- Test files - Examples of proper patterns and usage

