# EDC Flow Implementation Guide

## Project Overview

**Complete stack for orchestrating secure data exchange between EDC connectors:**

- ✅ **Backend:** Java 21 + Spring Boot 3.5 + Gradle 
- ✅ **Frontend:** React 19 + TypeScript 6 + Tailwind CSS
- ✅ **State Management:** Zustand
- ✅ **HTTP Client:** Axios
- ✅ **UI Components:** Lucide React icons
- ✅ **Containerization:** Docker & Docker Compose

## What's Included

### Backend (`/backend`)
```
Spring Boot Application with 3-layer architecture:
├── Controllers (REST API endpoints)
│   └── EdcFlowController - 5 endpoints
│       • GET  /health          → System status
│       • POST /catalog         → Fetch provider catalog
│       • POST /negotiate       → Initiate negotiation
│       • GET  /negotiate/{id}  → Poll negotiation status
│       • POST /transfer        → Initiate data transfer
│       • GET  /transfer/{id}   → Poll transfer status
│
├── Services (Business logic)
│   └── EdcOrchestrationService - Orchestrates 3-step flow
│
├── Clients (EDC API integration)
│   ├── EdcCatalogClient        → Discovers datasets
│   ├── EdcNegotiationClient    → Manages contracts
│   └── EdcTransferClient       → Handles data transfers
│
├── Models (Domain entities)
│   ├── CatalogItem
│   ├── NegotiationRequest
│   └── TransferProcess
│
├── DTOs (Request/Response objects)
│   ├── CatalogRequestDto
│   ├── NegotiationRequestDto
│   └── TransferRequestDto
│
└── Configuration
    └── RestTemplateConfig     → HTTP client setup
```

### Frontend (`/frontend`)
```
React + TypeScript SPA with multi-step wizard:
├── Pages/Components (5-step wizard)
│   ├── ConfigurationStep   → Configure connector URLs
│   ├── CatalogDiscoveryStep → Choose assets
│   ├── NegotiationStep      → Agree on contracts
│   ├── DataTransferStep     → Download data
│   └── CompletionStep       → View summary
│
├── API Layer
│   ├── client.ts            → Axios instance with interceptors
│   └── edcApi.ts            → Type-safe API methods
│
├── State Management
│   └── edcStore.ts          → Zustand store with global state
│
├── Styling
│   ├── index.css            → Tailwind directives
│   ├── tailwind.config.ts   → Tailwind configuration
│   └── postcss.config.js    → PostCSS setup
│
└── Entry Point
    └── App.tsx              → Main component with routing
```

## 📊 Data Flow Diagram

```
User Interface (React)
        ↓
    API Client (Axios)
        ↓
Backend REST API (Spring Boot)
        ↓
    EDC Clients
        ↓
    ┌───────────────────┐
    │                   │
Provider EDC ← → Consumer EDC
(8181)           (9191)
```

##  Quick Start

### Prerequisites Check
```powershell
# Windows command
java -version          # Need Java 21+
node -v && npm -v      # Need Node 18+
```

### Build & Run (5 minutes)

**Terminal 1 - Backend:**
```bash
cd backend
./gradlew.bat bootRun
# or: ./gradlew bootRun (Linux/Mac)

# Server will start on: http://localhost:8080/backend
# Health check: http://localhost:8080/backend/api/v1/edc/health
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev

# Open: http://localhost:5173
```

### First Run Experience

1. **Configuration Screen**
   - Enter Provider EDC URL: `http://localhost:8181`
   - Enter Consumer Connector URL: `http://localhost:9191`

2. **Catalog Discovery**
   - Click "Discover Catalog"
   - Select an asset

3. **Contract Negotiation**
   - Click "Initiate Negotiation"
   - Wait for AGREED state (polls every 2 seconds)

4. **Data Transfer**
   - Configure destination path
   - Click "Initiate Transfer"
   - Wait for COMPLETED state

5. **Summary**
   - View all transaction IDs
   - Start new transfer

## 🔌 API Endpoints

### Base URL
```
http://localhost:8080/backend/api/v1/edc
```

### 1. Health Check
```bash
GET /health

Response: { "status": "UP" }
```

### 2. Catalog Discovery
```bash
POST /catalog
Content-Type: application/json

{
  "provider-edc-url": "http://provider-edc:8181"
}

Response:
{
  "items": [
    {
      "id": "urn:asset:1",
      "name": "Weather Data",
      "description": "...",
      "policyId": "urn:policy:1"
    }
  ]
}
```

### 3. Initiate Negotiation
```bash
POST /negotiate
Content-Type: application/json

{
  "asset-id": "urn:asset:1",
  "policy-id": "urn:policy:1",
  "provider-edc-url": "http://provider-edc:8181",
  "consumer-connector-url": "http://consumer-edc:9191"
}

Response:
{
  "negotiation-id": "urn:negotiation:abc123"
}
```

### 4. Get Negotiation Status
```bash
GET /negotiate/{negotiationId}?consumerConnectorUrl=http://consumer:9191

Response:
{
  "id": "urn:negotiation:abc123",
  "state": "AGREED",
  "contractAgreement": {
    "id": "urn:agreement:xyz789"
  }
}
```

### 5. Initiate Transfer
```bash
POST /transfer
Content-Type: application/json

{
  "asset-id": "urn:asset:1",
  "contract-id": "urn:agreement:xyz789",
  "provider-edc-url": "http://provider-edc:8181",
  "consumer-connector-url": "http://consumer-edc:9191",
  "destination-path": "http://localhost:8000/data"
}

Response:
{
  "transfer-id": "urn:transfer:def456"
}
```

### 6. Get Transfer Status
```bash
GET /transfer/{transferId}?consumerConnectorUrl=http://consumer:9191

Response:
{
  "id": "urn:transfer:def456",
  "state": "COMPLETED",
  "assetId": "urn:asset:1"
}
```

## 🐳 Docker Deployment

### Build Images
```bash
docker build -f Dockerfile.backend -t edc-flow-backend .
docker build -f Dockerfile.frontend -t edc-flow-frontend .
```

### Run with Docker Compose
```bash
docker-compose up -d
```

This starts:
- **Backend** on port 8080
- **Frontend** on port 3000
- **Mock Provider EDC** on port 8181
- **Mock Consumer EDC** on port 9191

## 📁 Essential Files

| File | Purpose |
|------|---------|
| `README.md` | Project documentation |
| `SETUP.md` | Detailed setup instructions |
| `.gitignore` | Git ignore patterns |
| `build.sh` / `build.bat` | Build verification scripts |
| `docker-compose.yml` | Multi-container orchestration |
| `tailwind.config.js` | Tailwind CSS theme |
| `vite.config.ts` | Vite build config |
| `gradle.build` (backend) | Gradle dependencies |
| `package.json` (frontend) | npm dependencies |

## 🔧 Customization

###  Change API URL (Frontend)
**File:** `frontend/src/api/client.ts`
```typescript
export const API_BASE_URL = 'http://your-backend:port/path';
```

### Change Backend Port
**File:** `backend/src/main/resources/application.properties`
```properties
server.port=YOUR_PORT
```

### Add Authentication
Extend `EdcFlowController` with Spring Security:
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig { ... }
```

### Connect to Real EDCs
Update connector URLs in Frontend Configuration step - no code changes needed!

## 🧪 Testing

### Unit Tests (Backend)
```bash
cd backend
./gradlew test
```

### Integration Tests
Use Postman/Insomnia with exported API collection

### Frontend Tests
```bash
cd frontend
npm run lint
```

## 📊 State Management (Zustand Store)

```typescript
// Access state globally
const { 
  providerEdcUrl,      // Input URLs
  catalogItems,        // Discovered assets
  negotiationId,       // Current negotiation
  transferId,          // Current transfer
  currentStep,         // UI step tracker
  error,              // Error messages
} = useEdcStore();

// Update state
setProviderEdcUrl('http://...');
setCatalogItems([...]);
setCurrentStep('negotiate');
```

## 🎨 UI Components

- **ConfigurationStep** → URL input with validation
- **CatalogDiscoveryStep** → Item list with selection
- **NegotiationStep** → Status polling with visual feedback
- **DataTransferStep** → Progress tracking with error handling
- **CompletionStep** → Transaction summary

All components use:
- Tailwind CSS for styling
- Lucide React for icons
- clsx for conditional classes

## 📚 Best Practices Implemented

✅ **Backend:**
-  Separation of concerns (Controllers → Services → Clients)
- Dependency injection
- Async polling for long-running operations
- Error handling with meaningful messages
- Logging at each layer

✅ **Frontend:**
- Component-based architecture
- Global state management
- Type-safe API calls with TypeScript
- Responsive design (mobile/desktop)
- Progressive disclosure (5-step wizard)
- Real-time status updates via polling

## 🚀 Advanced Features

### Add Contract Policy Validation
Extend `EdcNegotiationClient` to parse complex policies

### Support Batch Operations
Modify `EdcFlowController` to handle multiple assets

### Add Persistence
Integrate with database (PostgreSQL/MongoDB)

### Enable Real-time Updates
Replace polling with WebSockets

### Add Audit Logging
Extend all endpoints with audit trail

## 📞 Support & Debugging

### Backend Logs
```
Located in: Console output when running `./gradlew bootRun`
Log level configurable in: `application.properties`
```

### Frontend DevTools
```
F12 in browser → Network tab for API calls
Console tab for React errors
```

### Common Issues

| Issue | Solution |
|-------|----------|
| `Cannot connect to backend` | Ensure backend is running on 8080 |
| `CORS errors` | CORS is enabled globally in controller |
| `Negotiation status stuck` | Check Consumer EDC is accessible |
| `TypeScript errors` | Run `npm install --legacy-peer-deps` |

## 📄 License

MIT - Free for development, learning, and commercial use.

---

**Ready to orchestrate your data exchange flows!** 🎉
