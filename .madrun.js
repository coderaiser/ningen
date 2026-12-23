import {run, cutEnv} from 'madrun';
import info from './package.json' with {
    type: 'json',
};

const env = {
    PUTOUT_INSTRUMENT: 1,
};

const parseVersion = (a) => a
    .split('.')
    .at(0);

export default {
    'eval': () => 'node lib/eval/main.js',
    'lint': () => 'putout .',
    'fresh:lint': () => run('lint', '--fresh'),
    'lint:fresh': () => run('lint', '--fresh'),
    'fix:lint': () => run('lint', '--fix'),
    'lint:ai': () => 'node bin/ningen .',
    'fix:lint:ai': () => run('lint:ai', '--fix'),
    'test': () => [env, `tape '{lib,bin}/**/*.spec.*'`],
    'watch:test': async () => [env, await run('watcher', `"${await cutEnv('test')}"`)],
    'watch:tape': () => 'nodemon -w lib -w bin --exec tape',
    'watch:lint': async () => await run('watcher', await run('lint')),
    'watcher': () => 'nodemon -w lib -w bin --exec',
    'coverage': async () => [env, `c8 ${await cutEnv('test')}`],
    'report': () => 'c8 report --reporter=lcov',
    'wisdom:done': () => {
        const version = parseVersion(info.version);
        return `git tag -f v${version} && git push origin v${version} -f`;
    },
};
