import {test, stub} from 'supertape';
import {collectProjectExamples} from './collect.js';

test('ningen: eval: collect: examples of a project with their files', async (t) => {
    const walk = stub().resolves(['packages/a/index.js']);
    const readFile = stub().returns('const isA = (a) => a.a;\nlist.filter(isA);\n');
    
    const [{file}] = await collectProjectExamples('packages', {
        walk,
        readFile,
    });
    
    t.equal(file, 'a/index.js');
    t.end();
});

test('ningen: eval: collect: skips a file that cannot be parsed', async (t) => {
    const walk = stub().resolves(['packages/a.js']);
    const readFile = stub().returns('const = ;');
    
    const result = await collectProjectExamples('packages', {
        walk,
        readFile,
    });
    
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: eval: collect: reads the files of a directory', async (t) => {
    const dir = new URL('.', import.meta.url).pathname;
    const result = await collectProjectExamples(dir);
    
    t.ok(Array.isArray(result));
    t.end();
});
