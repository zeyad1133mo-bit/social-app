module.exports = {
    testEnvironment: 'node',
    roots: ['<rootDir>/src/test'],
    testMatch: ['**/*.test.ts'],
    collectCoverageFrom: [
        'src/**/*.ts',
        '!src/**/*.d.ts',
    ],
    coverageDirectory: 'coverage',
    testTimeout: 30000,
    transform: {
        '^.+\\.ts$': ['ts-jest', { isolatedModules: true }],
    },
};
