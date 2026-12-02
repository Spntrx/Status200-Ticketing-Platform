# API documentation

Install `npm install swagger-jsdoc swagger-ui-express`.
Copy config, documentation and controllers into the RBAC version of the project.
If Swagger is already registered in server.js, no server changes are required.
Otherwise import swaggerUi from 'swagger-ui-express' and swaggerSpec from './config/swagger.js', then register before the 404 handler:

```js
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));
```

Restart the server. Open /api/docs or /api/docs.json. The server URL is relative to the current origin.
For JSON-only operation omit Swagger UI and keep the JSON route.
Login via /api/auth/login, copy token and paste it into Swagger Authorize without the Bearer prefix.
Optional JSDoc: `npm install -D jsdoc`, then `npx jsdoc -r controllers -d docs`.
Documentation covers the 16 application endpoints; documentation endpoints themselves are not included.
YAML and references checked offline; runtime Swagger generation and live API not tested.

