import {test, stub} from 'supertape';
import {run} from './run.js';

const SOURCES = {
    'a.js': 'const kept = items.filter((x) => x > 0);\n',
};

const createIO = (sources) => ({
    readFile: stub((file) => sources[file]),
    writeFile: stub(),
});

test('bin/run: report mode exits 1 when a place was found', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const code = await run(['a.js'], {
        fix: false,
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    t.equal(code, 1);
    t.end();
});

test('bin/run: report mode never writes a file', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    await run(['a.js'], {
        fix: false,
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    t.notCalled(writeFile);
    t.end();
});

test('bin/run: fix mode writes the fixed source back to the file', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    t.calledWith(writeFile, [
        'a.js',
        'const isPositive = (x) => x > 0;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('bin/run: fix mode exits 0 even when places were fixed', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const code = await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    t.equal(code, 0);
    t.end();
});

test('bin/run: exits 0 when no file has a place to report', async (t) => {
    const clean = {
        'a.js': 'const a = 1;\n',
    };
    
    const {readFile, writeFile} = createIO(clean);
    const generateOnce = stub();
    
    const code = await run(['a.js'], {
        fix: false,
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    t.equal(code, 0);
    t.end();
});

test('bin/run: the default generateOnce prompts the loaded session and returns its reply as the name', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const prompt = stub().returns('isPositive');
    
    const loadSession = stub().returns({
        prompt,
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    t.calledWith(writeFile, [
        'a.js',
        'const isPositive = (x) => x > 0;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('bin/run: parses a .ts file as TypeScript', async (t) => {
    const sources = {
        'b.ts': 'const kept = items.filter((x: number) => x > 0);\n',
    };
    
    const {readFile, writeFile} = createIO(sources);
    
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    await run(['b.ts'], {
        fix: true,
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    t.calledWith(writeFile, [
        'b.ts',
        'const isPositive = (x: number) => x > 0;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('bin/run: report mode logs the codeframe formatter output for a found place', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    
    await run(['a.js'], {
        fix: false,
        readFile,
        writeFile,
        generateOnce,
        log,
    });
    
    t.calledCount(log, 1);
    t.end();
});
