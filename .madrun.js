import {run} from 'madrun';

export default {
    'lint': () => 'putout .',
    'post:lint': () => run('lint:ai'),
    'fresh:lint': () => run('lint', '--fresh'),
    'lint:fresh': () => run('lint', '--fresh'),
    'fix:lint': () => run('lint', '--fix'),
    'postfix:lint': () => run('fix:lint:ai'),
    'lint:ai': () => 'node bin/ningen .',
    'fix:lint:ai': () => run('lint:ai', '--fix'),
    'test': () => `tape '{lib,bin}/**/*.spec.*'`,
    'watch:test': async () => await run('watcher', `"${await run('test')}"`),
    'watch:tape': () => 'nodemon -w lib -w bin --exec tape',
    'watch:lint': async () => await run('watcher', await run('lint')),
    'watcher': () => 'nodemon -w lib -w bin --exec',
    'coverage': async () => `c8 ${await run('test')}`,
    'report': () => 'c8 report --reporter=lcov',
};
