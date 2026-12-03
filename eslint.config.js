import {safeAlign} from 'eslint-plugin-putout';
import {defineConfig} from 'eslint/config';

export default defineConfig([
    safeAlign, {
        ignores: [
            '**/fixture',
            '**/*.json',
            'coverage/**',
            'lib/walk-files-tree/**',
        ],
    },
]);
