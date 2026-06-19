## Development Setup Guide

### System Requirements
- Windows/Mac/Linux
- Java 21+ (OpenJDK or Oracle JDK)
- Node.js 18+ (includes npm)
- Git (optional)

### Installation Steps

#### 1. Install Java
Download and install from https://www.oracle.com/java/technologies/downloads/

Verify:
```bash
java -version
```

#### 2. Install Node.js
Download from https://nodejs.org/

Verify:
```bash
node -v
npm -v
```

### Running the Application

#### Start Backend (Terminal 1)
```bash
cd edc-flow-app/backend
./gradlew bootRun  # On Windows: gradlew.bat bootRun
```

Expected output:
```
...
Started EdcFlowBackendApplication in X.XXX seconds
```

Backend runs on: `http://localhost:8080/backend`

#### Start Frontend (Terminal 2)
```bash
cd edc-flow-app/frontend
npm run dev
```

Expected output:
```
...
VITE v8.0.16  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

Frontend opens at: `http://localhost:5173`

### Testing the Flow

1. **Open Frontend**: http://localhost:5173
2. **Configure URLs**:
   - Provider EDC URL: `http://localhost:8181`
   - Consumer Connector URL: `http://localhost:9191`
3. **Click "Next"** to proceed through each step
4. **Discover Catalog** (requires Provider EDC running)
5. **Negotiate Contract** (polls status automatically)
6. **Transfer Data** (downloads to configured destination)
7. **View Summary** of successful transfer

### Troubleshooting

#### Backend fails to start
- Ensure port 8080 is not in use
- Check Java installation: `java -version`
- Try: `./gradlew clean bootRun`

#### Frontend doesn't load
- Ensure port 5173 is not in use
- Check Node.js: `node -v` and `npm -v`
- Try: `npm install --legacy-peer-deps` then `npm run dev`

#### Cannot connect to Provider EDC
- Verify Provider EDC is running on configured URL
- Check firewall settings
- Look at browser console (F12) for details

#### Contract negotiation hangs
- Provider EDC must be responding correctly
- Check backend logs for errors
- Try different policy IDs

### Next Steps

1. **Configure EDC Base URLs** in code:
   - Backend: Modify `application.properties`
   - Frontend: Update API base URL in `src/api/client.ts`

2. **Add Authentication**:
   - Implement OAuth2 flow
   - Add JWT validation
   - Secure your endpoints

3. **Deploy to Production**:
   - Use Docker containers
   - Set up CI/CD pipeline
   - Configure reverse proxy (nginx)

4. **Monitor and Log**:
   - Send logs to centralized service
   - Add performance monitoring
   - Track error rates

### Performance Tips

- Keep browser DevTools closed during testing
- Use production build for benchmarking
- Monitor network tab for slow requests
- Check backend logs for slow queries

### IDE Setup

#### VS Code
1. Install Java Extension Pack
2. Install ES7+ React/Redux/React-Native snippets
3. Install Tailwind CSS IntelliSense
4. Open workspace root in VS Code

#### IntelliJ IDEA
1. Open `/backend` folder as Gradle project
2. Mark `src/main/resources` as resources
3. Enable annotations in Settings > Compiler > Annotation Processors

### Useful Commands

```bash
# Backend
./gradlew clean           # Clean build
./gradlew test            # Run tests
./gradlew build           # Build JAR

# Frontend
npm install               # Install deps
npm run dev              # Dev server
npm run build            # Build for production
npm run lint             # Run ESLint
npm run preview          # Preview production build
```

### Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [EDC Documentation](https://eclipse-edc.github.io/docs/)
