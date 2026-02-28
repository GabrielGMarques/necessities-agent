# RAG Client Matching Agent

An agentic RAG system that extracts IT service capabilities from company documents and matches them with potential client needs, powered by Claude AI.

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   Angular Dashboard                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │Dashboard │  │Capabilities│ │ Clients  │  │ Matches  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
└────────────────────────┬─────────────────────────────────┘
                         │ REST API
┌────────────────────────┴─────────────────────────────────┐
│                   Node.js Backend                         │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │                   Orchestrator                       │ │
│  └──────┬──────────────┬──────────────────┬────────────┘ │
│         │              │                  │               │
│  ┌──────┴─────┐ ┌──────┴──────┐ ┌────────┴─────────┐   │
│  │ Capability │ │   Client    │ │    Matching       │   │
│  │ Extractor  │ │  Extractor  │ │     Agent         │   │
│  │  (Claude)  │ │  (Claude)   │ │    (Claude)       │   │
│  └──────┬─────┘ └──────┬──────┘ └────────┬─────────┘   │
│         │              │                  │               │
│  ┌──────┴──────────────┴──────────────────┴────────┐    │
│  │              Ingestion Layer                     │    │
│  │  PDF │ Word │ Excel │ SharePoint │ URL Scraper   │    │
│  └─────────────────────────────────────────────────┘    │
│                                                           │
│  ┌──────────────────┐  ┌──────────────────────────┐     │
│  │    MongoDB        │  │     ChromaDB (Vectors)   │     │
│  └──────────────────┘  └──────────────────────────┘     │
└──────────────────────────────────────────────────────────┘
```

## Components

### 3 AI Agents (Claude-powered)

| Agent | Purpose |
|-------|---------|
| **Capability Extractor** | Analyzes company docs to extract services, products, technologies, and solutions |
| **Client Extractor** | Analyzes client data sources to identify organizations and their IT needs |
| **Matching Agent** | Uses RAG to match capabilities with client needs, scoring and ranking opportunities |

### Data Sources Supported

- **PDF** files (proposals, brochures, reports)
- **Word** documents (.doc, .docx)
- **Excel** spreadsheets (.xlsx, .xls)
- **SharePoint** sites (via Microsoft Graph API)
- **URLs** (company websites, industry reports)

### Dashboard (Angular)

- **Dashboard** — Overview stats: capabilities, clients, needs, matches
- **Capabilities** — Browse, search, and ingest company capabilities
- **Clients** — Browse potential clients and their identified needs
- **Matches** — View scored matches, update status, assign to sales reps, add notes

## Setup

### Prerequisites

- Node.js 20+
- MongoDB 7+
- ChromaDB
- Anthropic API key

### Quick Start with Docker

```bash
# 1. Copy environment file
cp backend/.env.example backend/.env
# Edit backend/.env and add your ANTHROPIC_API_KEY

# 2. Start all services
docker compose up -d

# 3. Seed demo data
cd backend && npm run seed
```

### Manual Setup

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your configuration
npm install
npm run dev

# Frontend (separate terminal)
cd frontend
npm install
npm start
# Opens at http://localhost:4200
```

### Seed Demo Data

```bash
cd backend
npm run seed
```

This creates sample capabilities, clients, and matches for demonstration.

## API Endpoints

### Capabilities
- `GET /api/capabilities` — List capabilities (query: `category`, `search`, `page`, `limit`)
- `GET /api/capabilities/stats` — Capability statistics
- `POST /api/capabilities/ingest/file` — Upload and ingest a file
- `POST /api/capabilities/ingest/url` — Ingest from URL

### Clients
- `GET /api/clients` — List clients (query: `industry`, `search`, `page`, `limit`)
- `GET /api/clients/stats` — Client statistics
- `POST /api/clients/ingest/file` — Upload and ingest a file
- `POST /api/clients/ingest/url` — Ingest from URL

### Matches
- `GET /api/matches` — List matches (query: `status`, `minScore`, `page`, `limit`)
- `GET /api/matches/stats` — Match statistics
- `PATCH /api/matches/:id` — Update status, assignment, notes
- `POST /api/matches/run` — Run matching for a specific client
- `POST /api/matches/run-all` — Run matching for all clients

### Pipeline
- `POST /api/pipeline` — Run full ingestion + matching pipeline

## CLI Ingestion

```bash
# Ingest a capability source
npm run ingest -- --type capability --source ./docs/services.pdf --company "Acme IT"

# Ingest a client source
npm run ingest -- --type client --source https://potential-client.com

# Ingest a SharePoint site
npm run ingest -- --type capability --source https://company.sharepoint.com/sites/docs --company "Acme IT"
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Claude API key |
| `MONGODB_URI` | MongoDB connection string |
| `CHROMA_URL` | ChromaDB server URL |
| `SHAREPOINT_TENANT_ID` | Azure AD tenant ID (for SharePoint) |
| `SHAREPOINT_CLIENT_ID` | Azure AD app client ID |
| `SHAREPOINT_CLIENT_SECRET` | Azure AD app client secret |
| `PORT` | Server port (default: 3000) |
| `MAX_CHUNK_SIZE` | Text chunk size for processing (default: 1000) |
| `CHUNK_OVERLAP` | Overlap between chunks (default: 200) |
