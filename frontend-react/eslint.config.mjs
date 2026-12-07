import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import unicornPlugin from 'eslint-plugin-unicorn';

import globals from "globals";

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    globalIgnores([
        ".next/**",
        "out/**",
        "build/**",
        "next-env.d.ts",
    ]),
    {
        files: [
            "**/*.tsx",
            "**/*.ts"
        ],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            }
        },
        plugins: {
            unicorn: unicornPlugin
        },
        rules: {
            'no-console': 'warn',
            'no-self-compare': 'warn',
            'no-underscore-dangle': 'off',
            'eqeqeq': ['error', 'always'],
            'no-param-reassign': 'error',
            'prefer-const': 'error',
            'import/no-commonjs': 'off',
            'import/no-cycle': 'error',
            'import/no-duplicates': 'error',
            'unicorn/prefer-module': 'off',
            'unicorn/prefer-node-protocol': 'error',
            'unicorn/throw-new-error': 'error',
            '@typescript-eslint/return-await': 'error',
            '@typescript-eslint/no-extraneous-class': 'off',
            '@typescript-eslint/no-empty-function': 'off',
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/consistent-type-imports': 'off',
            '@typescript-eslint/no-floating-promises': 'error',
            '@typescript-eslint/await-thenable': 'error',
            '@typescript-eslint/no-misused-promises': 'error',
            '@typescript-eslint/no-unnecessary-condition': 'warn',
            '@typescript-eslint/prefer-nullish-coalescing': 'warn',
            '@typescript-eslint/prefer-optional-chain': 'warn',
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
        }
    },
    {
        files: [
            "**/__tests__/**/*.[jt]s?(x)",
            "**/?(*.)+(spec|test).[jt]s?(x)"
        ],
        languageOptions: {
            globals: {
                ...globals.jest,
            },
        },
    },
]);

export default eslintConfig;