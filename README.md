# Cethos Outreach

Email outreach application for managing contacts, lists, templates, and sending campaigns.

## Project Structure

```
cethos-outreach/
├── apps/
│   └── api/                 # Hono API server
│       └── src/
│           ├── index.js     # Main entry point
│           └── routes/      # API routes
├── packages/
│   ├── database/            # Prisma schema and client
│   └── shared/              # Shared utilities
├── package.json             # Root package.json
├── railway.json             # Railway config
└── .env.example             # Environment template
```

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Set up environment:
```bash
cp .env.example .env
# Edit .env with your database URL
```

3. Generate Prisma client and push schema:
```bash
npm run db:generate
npm run db:push
```

4. Start development server:
```bash
npm run dev
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/health | GET | Health check |
| /api/health/db | GET | Database check |
| /api/contacts | GET, POST | List/create contacts |
| /api/contacts/:id | GET, PUT, DELETE | Single contact |
| /api/contacts/import | POST | Import CSV |
| /api/contacts/export/csv | GET | Export CSV |
| /api/lists | GET, POST | List/create lists |
| /api/lists/:id | GET, PUT, DELETE | Single list |
| /api/lists/:id/contacts | GET, POST, DELETE | Manage list contacts |
| /api/templates | GET, POST | List/create templates |
| /api/templates/:id | GET, PUT, DELETE | Single template |
| /api/domains | GET, POST | List/create domains |
| /api/domains/:id | GET, PUT, DELETE | Single domain |

## Deployment

Deploy to Railway:
```bash
railway login
railway init
railway add  # Add PostgreSQL
railway up
railway domain
```
