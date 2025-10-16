# Andøya - Maritime Surveillance Platform

An integrated maritime surveillance platform combining Sentinel-1 SAR imagery, AIS data, and automated threat detection to provide actionable intelligence for offshore asset protection.

**Hackathon Project:** This application was developed for the [Space Hackathon 25](https://www.tekna.no/en/events/space-hackathon-25-50444/StartPage) at [Andøya Space](https://andoyaspace.no/news-articles/hackathon-at-andoya-space/) (October 14-16, 2025). The challenge was to create innovative digital solutions using satellite data to address real-world challenges in the Arctic, with a focus on improving life and industry in remote, climate-impacted areas.

**Team 4:**
- Miguel Hernandez - [m.hernandezb@alumni.ipade.mx](mailto:m.hernandezb@alumni.ipade.mx)
- Farouk Shoukry - [farouk.shoukry@aalto.fi](mailto:farouk.shoukry@aalto.fi)
- Dongjie Shao - [mystery205cn@gmail.com](mailto:mystery205cn@gmail.com)
- Jayabharath Jayanthi Baskaran - [jayabhaj@uio.no](mailto:jayabhaj@uio.no)
- Lars Moastuen - [lars@moastuen.com](mailto:lars@moastuen.com)

## Features

- 🛰️ **SAR Ship Detection**: Automatic dark/ghost ship detection using Sentinel-1 imagery
- 🚢 **Vessel Tracking**: Real-time AIS integration with historical and projected paths
- 🎯 **Threat Detection**: AI-powered anomaly detection for unusual vessel behavior
- 📊 **Daily Reports**: Automated operational briefs with risk assessment
- 🗺️ **Interactive Maps**: Dark-themed maritime visualization centered on Johan Castberg FPSO
- ⚠️ **Smart Alerts**: Priority-ranked notifications for vessels near restricted zones
- 📈 **Path Prediction**: 3, 6, 12, and 24-hour vessel trajectory projections
- 🔍 **Investigation-First**: Focus on analyzing threats, not finding them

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

3. Configure environment variables:

Create `backend/.env` with your credentials:
```bash
# Copernicus Data Space Ecosystem OAuth2 (Required for SAR imagery)
COPERNICUS_CLIENT_ID=your_client_id_here
COPERNICUS_CLIENT_SECRET=your_client_secret_here

# Optional: AIS ship tracking (currently disabled)
AISSTREAM_API_KEY=your_api_key_here
```

**How to get Copernicus credentials:**
1. Register at https://dataspace.copernicus.eu/ (free account)
2. Go to https://sh.dataspace.copernicus.eu/dashboard/
3. Navigate to "User Settings" → "OAuth clients" → "Create"
4. Copy the `client_id` and `client_secret`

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
# Build backend
cd backend && yarn build

# Build frontend
cd frontend && yarn build
```

#### Hosting

**Backend (Node.js API):**
- Port: 3001 (default)
- Requires: Node.js 18+
- Environment: Set `COPERNICUS_CLIENT_ID` and `COPERNICUS_CLIENT_SECRET`
- Deploy to: Railway, Heroku, AWS ECS, Google Cloud Run, or any Node.js host
- Start command: `cd backend && yarn dev` (dev) or `node dist/index.js` (production after build)

**Frontend (React SPA):**
- Port: 3000 (default in development)
- Build output: `frontend/build/` directory
- Deploy to: Vercel, Netlify, AWS S3 + CloudFront, or any static host
- Proxy: Configure `/api` requests to backend URL in production
- Build command: `cd frontend && yarn build`
- Serve: Any static file server (nginx, serve, etc.)

**Environment Variables for Production:**

Backend `.env`:
```bash
PORT=3001
COPERNICUS_CLIENT_ID=<your_client_id>
COPERNICUS_CLIENT_SECRET=<your_client_secret>
NODE_ENV=production
```

Frontend (configure in build/deploy settings):
```bash
VITE_API_URL=https://your-backend-url.com
```

**Quick Deploy Options:**

Railway:
```bash
# Backend: Connect repo, set env vars, deploy
# Frontend: Connect repo, build command: cd frontend && yarn build
```

Vercel (frontend):
```bash
vercel --prod
# Set root directory to "frontend"
# Build command: yarn build
# Output directory: build
```

### API Endpoints

#### Backend API (http://localhost:3001)

**Health & Status:**
- `GET /api/health` - Health check endpoint

**Satellite Imagery:**
- `GET /api/satellite/search` - Search satellite imagery
  - Query: `bbox`, `date` (or `startDate`/`endDate`), `cloudCover`, `mission`
- `GET /api/satellite/missions` - List available missions
- `GET /api/satellite/sentinel1/:z/:x/:y.png` - Sentinel-1 SAR tiles (XYZ format)
- `GET /api/satellite/detections` - SAR ship detections (vector points)
- `GET /api/satellite/thumbnail/:productId` - Authenticated thumbnail proxy

**AIS (disabled by default):**
- `GET /api/ais/vessels` - Get vessels in bounding box
- `GET /api/ais/ship-types` - List ship types
- `GET /api/ais/health` - AIS service health check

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

## Data Sources & APIs

**Copernicus Data Space Ecosystem** (Satellite Imagery):
- **Sentinel-1 SAR**: All-weather ship detection, maritime surveillance
- **Sentinel Hub Processing API**: On-demand tile generation with OAuth2
- **OData Catalogue**: Product metadata and search
- Learn more: https://dataspace.copernicus.eu/

**AIS Data** (Ship Tracking - Optional):
- Currently configured for AISStream (disabled by default)
- MarineTraffic API integration present but non-functioning
- Extensible provider interface for switching services
- Real-time vessel positions and metadata

## Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────────┐
│  React Frontend │────────▶│  Express Backend │────────▶│  Copernicus API     │
│  (Port 3000)    │         │  (Port 3001)     │         │  (OAuth2)           │
│                 │         │                  │         │                     │
│  - Leaflet Map  │         │  - Auth Service  │         │  - Sentinel-1 SAR   │
│  - Dark Theme   │         │  - SAR Detection │         │  - Ship Detection   │
│  - Vessel Track │         │  - Tile Proxy    │         │  - Processing API   │
│  - Daily Report │         │  - AIS Service   │         │                     │
└─────────────────┘         └──────────────────┘         └─────────────────────┘
```

## Key Features Explained

### SAR Ship Detection
- Uses Sentinel-1 VH polarization with -17dB threshold
- Automatic land masking using water mask data
- Small pixel clusters (< 50px) identified as ships
- Interactive markers with confidence levels

### Vessel Tracking
- 6 mock tracked vessels with real-time positions
- Historical path visualization (gray dashed lines)
- Projected paths: 3h (green), 6h (yellow), 12h (orange), 24h (red)
- Click vessels to toggle path display

### Pipeline Monitoring
- Johan Castberg FPSO to shore landing point
- Smooth Catmull-Rom spline routing
- Proximity alerts for vessels near pipeline corridor

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Ensure linting passes
5. Create a pull request (as draft if work in progress)

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Copernicus Data Space Ecosystem for satellite imagery
- OpenStreetMap contributors for base map data
- Leaflet for the mapping library

