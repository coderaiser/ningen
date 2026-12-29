import {test, stub} from 'supertape';
import {walkFiles} from '#walk-files';

test('walk-files: returns globbed files sorted', async (t) => {
    const fastGlob = stub().returns(['lib/sub/b.ts', 'lib/a.js']);
    
    const result = await walkFiles(['lib'], {
        fastGlob,
    });
    
    const expected = [
        'lib/a.js',
        'lib/sub/b.ts',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: globs a directory for every supported extension', async (t) => {
    const fastGlob = stub().returns([]);
    
    await walkFiles(['lib'], {
        fastGlob,
    });
    
    const expected = [
        ['lib/**/*.{js,jsx,ts,tsx}'], {
            ignore: [
                '**/node_modules/**',
                '**/.git/**',
                '**/dist/**',
            ],
            onlyFiles: true,
            unique: true,
        },
    ];
    
    t.calledWith(fastGlob, expected);
    t.end();
});

test('walk-files: includes a .spec. file, same as any other source file', async (t) => {
    const fastGlob = stub().returns(['lib/a.spec.js']);
    
    const result = await walkFiles(['lib'], {
        fastGlob,
    });
    
    const expected = ['lib/a.spec.js'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: excludes a file inside a fixture directory', async (t) => {
    const fastGlob = stub().returns([
        'lib/a.js',
        'lib/fixture/c.js',
    ]);
    
    const result = await walkFiles(['lib'], {
        fastGlob,
    });
    
    const expected = ['lib/a.js'];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: accepts a direct file path without calling fastGlob', async (t) => {
    const fastGlob = stub();
    
    await walkFiles(['lib/a.js'], {
        fastGlob,
    });
    
    t.notCalled(fastGlob);
    t.end();
});

test('walk-files: returns a direct file path as is', async (t) => {
    const fastGlob = stub();
    
    const result = await walkFiles(['lib/a.js'], {
        fastGlob,
    });
    
    const expected = ['lib/a.js'];
    
    t.deepEqual(result, expected);
    t.end();
});

const IGNORE_FILES = [
    'lib/a.js',
    'lib/legacy/b.js',
    'lib/c.spec.js',
];

test('walk-files: ignore: directory', async (t) => {
    const fastGlob = stub().returns(IGNORE_FILES);
    
    const result = await walkFiles(['lib'], {
        fastGlob,
        ignore: ['lib/legacy'],
    });
    
    const expected = [
        'lib/a.js',
        'lib/c.spec.js',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: ignore: glob', async (t) => {
    const fastGlob = stub().returns(IGNORE_FILES);
    
    const result = await walkFiles(['lib'], {
        fastGlob,
        ignore: ['*.spec.js'],
    });
    
    const expected = [
        'lib/a.js',
        'lib/legacy/b.js',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: ignore: direct file', async (t) => {
    const result = await walkFiles(['./lib/a.js'], {
        ignore: ['lib/a.js'],
    });
    
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: ignore: file outside of current directory', async (t) => {
    const result = await walkFiles(['../a.js'], {
        ignore: ['lib'],
    });
    
    const expected = ['../a.js'];
    
    t.deepEqual(result, expected);
    t.end();
});

const SERVER_FILES = [
    'packages/server/migrations/snapshots/a/contract.d.ts',
    'packages/server/src/a.ts',
    'packages/web/migrations/snapshots/b.ts',
];

test('walk-files: ignore: config of a nested directory', async (t) => {
    const fastGlob = stub().returns(SERVER_FILES);
    const readConfig = (dir) => dir.endsWith('/packages/server') ? {
        ignore: ['migrations/snapshots/**'],
    } : {};
    
    const result = await walkFiles(['.'], {
        fastGlob,
        readConfig,
    });
    
    const expected = [
        'packages/server/src/a.ts',
        'packages/web/migrations/snapshots/b.ts',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});
