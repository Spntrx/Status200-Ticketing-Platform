import { readFileSync, readdirSync } from 'node:fs';
import { load } from 'js-yaml';

// Load and merge YAML documentation files
function loadYamlFiles(directory, extract = data => data) {
  const folder = new URL(directory, import.meta.url);

  const files = readdirSync(folder)
    .filter(file => file.endsWith('.yaml'))
    .sort();

  return files.reduce((result, file) => {
    const content = readFileSync(
      new URL(file, folder),
      'utf8'
    );

    const data = load(content);

    return {
      ...result,
      ...extract(data)
    };
  }, {});
}

// Load API endpoints
const paths = loadYamlFiles(
  '../documentation/paths/'
);

// Load reusable schemas
const schemas = loadYamlFiles(
  '../documentation/schemas/',
  data => data.components.schemas
);

// OpenAPI specification
const swaggerSpec = {
  openapi: '3.0.0',

  info: {
    title: 'Status200 Ticketing API',
    version: '1.0.0',
    description:
      'REST API for ticket management with role-based access control.'
  },

  servers: [
    { url: '/' }
  ],

  tags: [
    { name: 'Authentication' },
    { name: 'Tickets' },
    { name: 'Comments' },
    { name: 'Users' },
    { name: 'Health' }
  ],

  paths,

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },

    schemas
  }
};

console.log('Swagger paths:', Object.keys(paths));
console.log('Total paths:', Object.keys(paths).length);
console.log('Total schemas:', Object.keys(schemas).length);

export default swaggerSpec;