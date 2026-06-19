# EDC Data Exchange Flow - Full Stack Implementation

A complete Java/Gradle backend + React/TypeScript frontend for orchestrating data exchange between EDC connectors.

## 📋 Architecture

```
┌─────────────────────────────────────┐
│   React Frontend (Port 5173)        │
│  - Configuration UI                 │
│  - Catalog Discovery                │
│  - Contract Negotiation             │
│  - Data Transfer Management         │
└──────────────┬──────────────────────┘
               │ HTTP REST API
               ▼
┌─────────────────────────────────────┐
│  Spring Boot Backend (Port 8080)    │
│  - EdcCatalogClient                 │
│  - EdcNegotiationClient             │
│  - EdcTransferClient                │
│  - EdcOrchestrationService          │
└──────────────┬──────────────────────┘
               │ HTTP Calls
        ┌──────┴───────┐
        ▼              ▼
   ┌─────────┐    ┌──────────┐
   │Consumer │    │ Provider │
   │  EDC    │    │   EDC    │
   │9191     │    │   8181   │
   └─────────┘    └──────────┘
```

## 🚀 Quick Start

### Prerequisites
- Java 21+
- Node.js 18+
- npm 9+

### Backend Setup

```bash
cd backend

# Build with Gradle wrapper
./gradlew build
# Windows PowerShell: .\\gradlew.bat build

# Run the application
./gradlew bootRun
# Windows PowerShell: .\\gradlew.bat bootRun
```

Backend will be available at: `http://localhost:8080/backend`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Run dev server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## 📍 Endpoints

### Health Check
```
GET /backend/api/v1/edc/health
```

### Catalog Discovery
```
POST /backend/api/v1/edc/catalog
Content-Type: application/json>podman machine stop; podman machine set --user-mode-networking=true; podman machine start; podman pull nginx:alpine
> podman pull quay.io/libpod/alpine
> podman pull quay.io/library/nginx:latest
{
  "provider-edc-url": "http://provider:8181"
}
```

### Contract Negotiation - Initiate
```
POST /backend/api/v1/edc/negotiate
Content-Type: application/json

{
  "asset-id": "urn:asset:123",
  "policy-id": "urn:policy:456",
  "provider-edc-url": "http://provider:8181",
  "consumer-connector-url": "http://consumer:9191"
}
```

### Contract Negotiation - Status
```
GET /backend/api/v1/edc/negotiate/{negotiationId}?consumerConnectorUrl=http://consumer:9191
```

### Data Transfer - Initiate
```
POST /backend/api/v1/edc/transfer
Content-Type: application/json

{
  "asset-id": "urn:asset:123",
  "contract-id": "urn:contract:789",
  "provider-edc-url": "http://provider:8181",
  "consumer-connector-url": "http://consumer:9191",
  "destination-path": "http://localhost:8000/data"
}
```

### Data Transfer - Status
```
GET /backend/api/v1/edc/transfer/{transferId}?consumerConnectorUrl=http://consumer:9191
```

## 📁 Project Structure

### Backend (`/backend`)
```
src/main/java/com/example/edcflow/
├── client/                    # EDC HTTP clients
│   ├── EdcCatalogClient
│   ├── EdcNegotiationClient
│   └── EdcTransferClient
├── controller/                # REST API endpoints
│   └── EdcFlowController
├── dto/                       # Data Transfer Objects
│   ├── CatalogRequestDto
│   ├── NegotiationRequestDto
│   └── TransferRequestDto
├── model/                     # Domain models
│   ├── CatalogItem
│   ├── NegotiationRequest
│   └── TransferProcess
├── service/                   # Business logic
│   └── EdcOrchestrationService
├── config/                    # Configuration
│   └── RestTemplateConfig
└── EdcFlowBackendApplication  # Entry point
```

### Frontend (`/frontend`)
```
src/
├── api/
│   ├── client.ts              # Axios HTTP client
│   └── edcApi.ts              # API endpoints wrapper
├── components/
│   ├── ConfigurationStep.tsx  # Step 1: Configure URLs
│   ├── CatalogDiscoveryStep.tsx
│   ├── NegotiationStep.tsx    # Step 2: Negotiate contract
│   ├── DataTransferStep.tsx   # Step 3: Transfer data
│   └── CompletionStep.tsx     # Summary screen
├── store/
│   └── edcStore.ts            # Zustand state management
├── App.tsx                    # Main app with routing
└── index.css                  # Tailwind CSS
```

## 🎨 UI Features

- **Multi-step wizard** with progress tracking
- **Real-time status polling** for async operations
- **Beautiful gradient design** with Tailwind CSS
- **Responsive layout** (mobile & desktop)
- **Open source icons** from Lucide React
- **Form validation** and error handling
- **State persistence** with Zustand

## 🔧 Configuration

### Backend Properties (`application.properties`)
```properties
spring.application.name=edc-flow-backend
server.port=8080
server.servlet.context-path=/backend
logging.level.com.example.edcflow=DEBUG
```

### Frontend Environment
Create `.env` if needed (uses hardcoded defaults):
- Backend URL: `http://localhost:8080/backend/api/v1/edc`

## 📦 Dependencies

### Backend
- Spring Boot 3.5.0
- Spring Web MVC
- Spring WebFlux
- Lombok
- Jackson (JSON)
- Apache HttpClient 5

### Frontend
- React 19.2.6
- React DOM 19.2.6
- TypeScript 6.0.2
- Axios 1.7.7
- Zustand 4.4.7
- React Query 3.39.3
- Lucide React (icons)
- Tailwind CSS 3.4.1

## 🔄 Data Flow

### 1. Configuration
User enters Provider EDC URL and Consumer Connector URL

### 2. Catalog Discovery
Frontend → Backend → Provider EDC: GET `/api/v1/catalog/datasets`

### 3. Negotiation
- Frontend selects asset from catalog
- Backend initiates contract negotiation with Provider
- Status is polled until AGREED state achieved

### 4. Transfer
- Backend initiates data transfer process
- Consumer EDC pulls data from Provider
- Status is polled until COMPLETED state

### 5. Completion
Summary with all IDs and transaction history displayed

## 🛠️ Build & Run

### Development Mode
```bash
# Terminal 1: Backend
cd backend
./gradlew bootRun
# Windows PowerShell: .\\gradlew.bat bootRun

# Terminal 2: Frontend
cd frontend
npm run dev
```

### Production Build
```bash
# Backend
cd backend
./gradlew build
# Windows PowerShell: .\\gradlew.bat build
java -jar build/libs/*.jar

# Frontend
cd frontend
npm run build
npm run preview
```

## 📝 Notes

- Spring Boot uses Gradle wrapper (no need to install Gradle separately)
- Frontend uses Vite for fast development and optimized builds
- All HTTP communication includes proper error handling and logging
- State management with Zustand for simplified Redux-like functionality
- CORS enabled on backend for local development

## 🤝 Contributing

Feel free to extend this with:
- Authentication (OAuth2/JWT)
- Persistent data storage
- Multi-tenant support
- Advanced error recovery
- Analytics and monitoring

## 📄 License

MIT - Use freely for learning and development
