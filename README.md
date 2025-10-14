# Satellite Mapping Application

A modern web application for viewing and analyzing satellite imagery from the Copernicus/Sentinel program, built with TypeScript, Node.js, React, and Leaflet.

## Features

- 🛰️ **Satellite Imagery Integration**: Direct integration with Copernicus Data Space Ecosystem API
- 🗺️ **Interactive Maps**: Powered by OpenStreetMap and Leaflet
- 🔍 **Advanced Search**: Filter by date range, cloud coverage, and bounding box
- 🎯 **Multiple Missions**: Support for Sentinel-1, Sentinel-2, and Sentinel-3
- 📊 **Real-time Visualization**: View satellite imagery footprints on the map
- 🎨 **Modern UI**: Clean, responsive interface with intuitive controls

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type-safe development
- **Axios** - HTTP client for Copernicus API

### Frontend
- **React** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Build tool and dev server
- **Leaflet** - Interactive maps
- **React-Leaflet** - React components for Leaflet

### Development Tools
- **Yarn Workspaces** - Monorepo management
- **Vitest** - Testing framework
- **ESLint** - Code linting
- **Prettier** - Code formatting

## Project Structure

```
andoya/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── routes/       # API endpoints
│   │   ├── services/     # Business logic
│   │   └── types/        # TypeScript definitions
│   └── package.json
├── frontend/             # React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API client
│   │   └── types/        # TypeScript definitions
│   └── package.json
└── package.json          # Root workspace config
```

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- Yarn >= 1.22.0

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd andoya
```

2. Install dependencies:
```bash
yarn install
```

### Running the Application

#### Development Mode

Run both backend and frontend concurrently:
```bash
yarn dev
```

Or run them separately:

Backend (runs on port 3001):
```bash
yarn workspace backend dev
```

Frontend (runs on port 3000):
```bash
yarn workspace frontend start
```

#### Production Build

Build both packages:
```bash
yarn build
```

Run production backend:
```bash
yarn workspace backend start
```

### API Endpoints

#### Backend API (http://localhost:3001)

- `GET /api/health` - Health check endpoint
- `GET /api/health/ready` - Readiness check
- `GET /api/satellite/search` - Search satellite imagery
  - Query parameters:
    - `bbox`: Bounding box (west,south,east,north)
    - `startDate`: Start date (YYYY-MM-DD)
    - `endDate`: End date (YYYY-MM-DD)
    - `cloudCover`: Maximum cloud coverage (0-100)
    - `mission`: Satellite mission (sentinel-1, sentinel-2, sentinel-3)
- `GET /api/satellite/missions` - List available missions

## Testing

Run tests for all packages:
```bash
yarn test
```

Run tests with coverage:
```bash
yarn test:coverage
```

Run tests for specific package:
```bash
yarn workspace backend test
yarn workspace frontend test
```

## Linting

Lint all packages:
```bash
yarn lint
```

Auto-fix linting issues:
```bash
yarn lint:fix
```

## Development Guidelines

Please refer to the `.cursorrules` file for comprehensive development guidelines including:
- Code quality standards
- Testing best practices
- Project structure conventions
- Common patterns and examples

## API Integration

This application integrates with the **Copernicus Data Space Ecosystem** API to access Sentinel satellite imagery:

- **Sentinel-1**: SAR imaging for all-weather conditions
- **Sentinel-2**: High-resolution optical imaging
- **Sentinel-3**: Ocean and land monitoring

Learn more at: https://dataspace.copernicus.eu/

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Ensure linting passes
5. Create a pull request (as draft if work in progress)

## License

[Your License Here]

## Acknowledgments

- Copernicus Data Space Ecosystem for satellite imagery
- OpenStreetMap contributors for base map data
- Leaflet for the mapping library

