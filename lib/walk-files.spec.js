import {test} from 'supertape';
import {walkFiles} from './walk-files.js';

test('walk-files: finds every supported file under a directory', async (t) => {
    const result = await walkFiles(['lib/walk-files-fixture']);
    const expected = [
        'lib/walk-files-fixture/a.js',
        'lib/walk-files-fixture/a.spec.js',
        'lib/walk-files-fixture/e.d.ts',
        'lib/walk-files-fixture/sub/b.ts',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('walk-files: includes a .spec. file, same as any other source file', async (t) => {
    const files = await walkFiles(['lib/walk-files-fixture']);
    const result = files.includes('lib/walk-files-fixture/a.spec.js');
    
    t.ok(result);
    t.end();
});

test('walk-files: includes a .d.ts file, same as any other source file', async (t) => {
    const files = await walkFiles(['lib/walk-files-fixture']);
    const result = files.includes('lib/walk-files-fixture/e.d.ts');
    
    t.ok(result);
    t.end();
});

test('walk-files: excludes a file inside a fixture directory', async (t) => {
    const files = await walkFiles(['lib/walk-files-fixture']);
    const result = files.includes('lib/walk-files-fixture/sub/fixture/c.js');
    
    t.notOk(result);
    t.end();
});

test('walk-files: excludes a file inside node_modules', async (t) => {
    const files = await walkFiles(['lib/walk-files-fixture']);
    const result = files.includes('lib/walk-files-fixture/node_modules/d.js');
    
    t.notOk(result);
    t.end();
});

test('walk-files: accepts a direct file path with no directory pattern involved', async (t) => {
    const result = await walkFiles(['lib/walk-files-fixture/a.js']);
    const expected = ['lib/walk-files-fixture/a.js'];
    
    t.deepEqual(result, expected);
    t.end();
});
