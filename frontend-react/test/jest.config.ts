import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
    dir: './'
})

const config: Config = {
    clearMocks: true,
    testEnvironment: 'jsdom',
    coverageProvider: 'v8',
    coveragePathIgnorePatterns: ['\\\\node_modules\\\\'],
    moduleFileExtensions: [ 'js', 'jsx', 'ts', 'tsx', 'json', 'node' ],
    moduleDirectories: ['node_modules'],
    modulePaths: ['<rootDir>/app'],
    testMatch: ['<rootDir>app/**/*(*.)@(spec|test).[tj]s?(x)'],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
    },
    rootDir: '../',
    reporters: [
        'default',
        [
            'jest-html-reporters',
            {
                publicPath: '<rootDir>/test/reports/unit',
                filename: 'report.html',
                inlineSource: true,
                append: true
            },
        ],
    ],
    setupFilesAfterEnv: ['<rootDir>/test/jest.setup.ts']
}

export default createJestConfig(config);