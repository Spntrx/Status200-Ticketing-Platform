
import 'dotenv/config';
import { defineConfig } from 'cypress';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import User from './models/User.js';

const localUri = 'mongodb://127.0.0.1:27017/status200_test';

function requireLocalTestDatabase() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (uri !== localUri) {
    throw new Error(
      'Admin test fixtures require the exact local status200_test MongoDB URI.'
    );
  }
}

export default defineConfig({
  video: true,
  screenshotOnRunFailure: true,
  viewportWidth: 1280,
  viewportHeight: 900,

  e2e: {
    baseUrl: 'http://localhost:5000',
    specPattern: 'cypress/e2e/**/*.cy.js',

    setupNodeEvents(on, config) {
      let adminId;

      async function removeAdmin() {
        if (!adminId) return null;

        requireLocalTestDatabase();

        await mongoose.connect(localUri);

        try {
          await User.deleteOne({ _id: adminId });

          adminId = undefined;

          return null;
        } finally {
          await mongoose.disconnect();
        }
      }

      on('task', {
        async createLocalTestAdmin() {
          requireLocalTestDatabase();

          if (config.baseUrl !== 'http://localhost:5000') {
            throw new Error(
              'Admin fixtures require the local backend.'
            );
          }

          await removeAdmin();

          const email =
            `cypress-admin-${randomUUID()}@example.com`;

          const password = randomUUID();

          await mongoose.connect(localUri);

          try {
            const user = await User.create({
              name: 'Temporary Cypress Admin',
              email,
              password,
              role: 'admin'
            });

            adminId = user._id;

            return { email, password };
          } finally {
            await mongoose.disconnect();
          }
        },

        removeLocalTestAdmin: removeAdmin
      });

      on('after:run', removeAdmin);

      return config;
    }
  }
});
