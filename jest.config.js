module.exports = {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  testMatch: ['**/*.test.js'],
  collectCoverageFrom: ['*.js', '!node_modules', '!*.test.js'],
  verbose: true,
  testTimeout: 10000
};
