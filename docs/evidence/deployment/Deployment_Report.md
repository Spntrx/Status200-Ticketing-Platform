
# Status 200 - Production Deployment Report

## Issue #31 - Render Deployment

**Deployment Date:** December 2, 2026

**Live Application:**
https://status200-ticketing-platform-dchr.onrender.com/

## Deployment Configuration

- Hosting Provider: Render
- Instance Type: Free
- Region: Ohio (US East)
- Deployment Branch: main
- Runtime: Node.js 24
- Frontend: React and Vite
- Backend: Node.js and Express
- Database: MongoDB Atlas
- Database Name: status200
- Health Check: /api/health

### Build Command

npm ci --omit=dev && npm ci --prefix client --include=dev && npm run build --prefix client

### Start Command

npm start

## Environment Variables

- MONGO_URI
- JWT_SECRET
- NODE_ENV
- NODE_VERSION

Sensitive environment variable values are stored
in Render and excluded from the repository.

## Deployment Issues and Resolutions

### MongoDB Atlas Connectivity

The initial deployment failed because Render could
not establish a connection to MongoDB Atlas.

The issue was resolved by authorizing Render's
outbound IP ranges in the Atlas IP access list.

### React Frontend Build

The backend deployed successfully, but the frontend
initially failed to load because client/dist/index.html
had not been generated.

The Render build command was updated to install
frontend dependencies and execute the Vite
production build.

No frontend source code modifications were required.

## Deployment Results

- Deployment Status: Successful
- Deployment Duration: 30.7 seconds
- MongoDB Atlas Connection: Successful
- Express Server Port: 10000
- Public HTTPS Access: Successful

## Live Functionality Verification

- [x] React frontend loads successfully.
- [x] Backend API responds successfully.
- [x] MongoDB Atlas connectivity established.
- [x] Authenticated ticket dashboard accessible.
- [x] Ticket creation successful.
- [x] Ticket retrieval successful.
- [x] Ticket status update successful.
- [x] Comment creation successful.
- [x] Ticket deletion demonstrated.
- [x] Swagger documentation accessible.
- [x] OpenAPI JSON specification accessible.
- [x] API health endpoint operational.

## Public Endpoints

- Application: /
- API Health: /api/health
- Swagger Documentation: /api/docs/
- OpenAPI Specification: /api/docs.json

## Supporting Evidence

All nine deployment verification screenshots
are included in this directory.

## Known Limitations and Recommendations

- Render's free instance may experience cold starts.
- Three moderate production dependency
  vulnerabilities were reported during installation.
- A non-fatal Mongoose deprecation warning was
  observed in the runtime logs.
- Previously exposed database credentials should
  be rotated in coordination with the team.
- Automatic deployment verification is covered
  separately under Issue #32.

## Conclusion

The Status 200 Ticketing Platform was successfully
deployed to Render with MongoDB Atlas integration.

The live React application, Express backend,
database operations and API documentation were
verified through production deployment testing.
