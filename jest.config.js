export default {
  testEnvironment: 'node',
  transform: {},
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  clearMocks: true,
  testPathIgnorePatterns: [
    '/node_modules/',
    '/tests/auth\\.test\\.js$'
  ],
};