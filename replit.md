# Bot Connection Monitor

## Overview

A real-time WebSocket bot monitoring dashboard that tracks connection status, metrics, and analytics for multiple bot instances. The application displays live connection data in a data-intensive table interface with search, filtering, and sorting capabilities. Built with a React frontend using shadcn/ui components and an Express backend connected to a MySQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Wouter for client-side routing (lightweight alternative to React Router)

**UI Component System**
- shadcn/ui component library (Radix UI primitives with Tailwind styling)
- "New York" style variant configured for professional aesthetic
- Carbon Design System principles for data-intensive enterprise applications
- IBM Plex Sans and IBM Plex Mono fonts for consistent typography
- Custom Tailwind configuration with extended color system and design tokens

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management
- Centralized query client with custom fetch wrapper (`apiRequest`)
- Query invalidation strategy for real-time data updates
- Disabled automatic refetching (manual refresh pattern)

**Key UI Patterns**
- Dashboard layout with statistics cards (total bots, connected count, connection metrics, error rate)
- Sortable data table with client-side sorting functionality
- Search and filter controls (club name, bot UID, IP address, status)
- Status visualization using color-coded badges (connected/disconnected/error states)
- Theme toggle for light/dark mode with localStorage persistence

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routes
- Node.js with ES modules (type: "module" in package.json)
- Custom middleware for request logging and JSON response capture
- Development/production environment separation

**Database Layer**
- Direct MySQL 2 connection pool (not using Drizzle ORM despite configuration presence)
- Custom query wrapper with error handling and performance logging
- Connection pooling (20 max connections, unlimited queue)
- Database abstraction through `IStorage` interface pattern

**API Design**
- RESTful endpoints for bot connection data
- GET `/api/bot-connections` - List all connections with optional search/filter query params
- GET `/api/bot-connections/:id` - Retrieve single connection by ID
- Server-side search across club name, bot UID, and IP address fields
- Status filtering (all/connected/disconnected)

**Data Model**
The application tracks bot connections with the following attributes:
- Identity: bot UID, club code, club name
- Connection state: status, message, IP address
- Timestamps: last connected, last disconnected, created/updated
- Metrics: connection count, disconnection count, error count

**Development Tools**
- Vite plugins for Replit integration (cartographer, dev banner, runtime error overlay)
- TypeScript strict mode with path aliases
- Hot module replacement for client code
- esbuild for production server bundling

### Data Storage

**MySQL Database**
- Table: `socket_status` (maps to BotConnection type)
- Snake_case column names converted to camelCase in application layer
- Environment-based configuration (host, port, user, password, database name)
- Connection testing on server startup with health check query

**Schema Design** (from storage layer queries)
```
socket_status table:
- id (primary key)
- bot_uid, club_code, club_name
- status, message, ip_address
- last_connected, last_disconnected, last_error
- created_at, updated_at
- connection_count, disconnection_count, error_count
- access_token, duid, idfa, token_name, snuid, email, device_token (ID token credentials)
- is_active (boolean, default true)
```

**ID Token Credentials Feature**
- Users can store ID token credentials (AT, duid, idfa, name, snuid, email, DT) per club
- Click the key icon in the "ID TOKEN" column to open the credentials dialog
- Paste JSON data and click "Parse JSON" to extract fields automatically
- Filled key icon indicates credentials are stored for that club
- Database columns are auto-created on startup via migration

**Active/Inactive Toggle Feature**
- Each bot has an "Active" toggle switch in the table
- Toggle the switch to enable/disable a bot (saves to `is_active` database column)
- Enabled bots show a blue toggle, disabled bots show a gray toggle
- The `is_active` column is auto-created on startup via migration

**Note on Drizzle Configuration**
While Drizzle ORM is configured in the project (drizzle.config.ts with PostgreSQL dialect), the actual runtime implementation uses MySQL 2 directly. The schema definition in `shared/schema.ts` defines PostgreSQL tables but these are not actively used. This suggests potential future migration or partial implementation.

## External Dependencies

**UI & Component Libraries**
- Radix UI primitives (20+ component packages for accessible headless components)
- shadcn/ui configuration for styled component variants
- Tailwind CSS for utility-first styling with PostCSS processing
- Lucide React for icon system
- IBM Plex fonts from Google Fonts CDN

**Data & State Management**
- TanStack Query v5 for server state and caching
- React Hook Form with Zod resolvers for form validation (configured but not visibly used)
- date-fns for timestamp formatting

**Backend Services**
- MySQL 2 with promise interface for database connections
- No authentication system currently implemented (session packages installed but unused)

**Development Environment**
- Replit-specific plugins for enhanced development experience
- TypeScript compiler with strict mode
- Vite for fast development builds and HMR

**Potential Database Migration Path**
- Drizzle Kit configured for PostgreSQL migrations
- @neondatabase/serverless package installed (suggesting planned Neon/Vercel Postgres integration)
- Migration would require adapting from current MySQL implementation