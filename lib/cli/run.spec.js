import {resolve} from 'node:path';
import {test, stub} from 'supertape';
import {run} from './run.js';

const SOURCES = {
    'a.js': 'const kept = items.filter((x) => x > 1);\n',
};

const createIO = (sources) => ({
    readFile: stub((file) => sources[file]),
    writeFile: stub(),
});

test('lib/cli/run: report mode exits 1 when a place was found', async (t) => {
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

test('lib/cli/run: report mode never writes a file', async (t) => {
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

test('lib/cli/run: fix mode writes the fixed source back to the file', async (t) => {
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
        'const isPositive = (x) => x > 1;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('lib/cli/run: fix mode exits 0 even when places were fixed', async (t) => {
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

test('lib/cli/run: fix mode logs the default progress-bar formatter output for a fixed place', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        generateOnce,
        log,
    });
    
    t.calledCount(log, 1);
    t.end();
});

test('lib/cli/run: fix mode with the dump formatter logs nothing once every place in a file has been fixed', async (t) => {
    const sources = {
        'a.js': 'const kept = items.filter((x) => x > 1);\n',
        'b.js': 'const labels = items.map((x) => toText(x.label));\n',
    };
    
    const {readFile, writeFile} = createIO(sources);
    
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    
    await run(['a.js', 'b.js'], {
        fix: true,
        format: 'dump',
        readFile,
        writeFile,
        generateOnce,
        log,
    });
    
    t.calledCount(log, 0);
    t.end();
});

test('lib/cli/run: fix mode exits through exitProcess when the formatter cannot be found', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    const exitProcess = stub();
    
    await run(['a.js'], {
        fix: true,
        format: 'totally-made-up-formatter',
        readFile,
        writeFile,
        generateOnce,
        log,
        exitProcess,
    });
    
    t.calledWith(exitProcess, [1]);
    t.end();
});

test('lib/cli/run: exits 0 when no file has a place to report', async (t) => {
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

test('lib/cli/run: the default generateOnce prompts the loaded session and returns its reply as the name', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const prompt = stub().returns('isPositive');
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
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
        'const isPositive = (x) => x > 1;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('lib/cli/run: the default generateOnce adds method-specific predicate guidance for filter', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const prompt = stub(() => 'isPositive');
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const [sentPrompt] = prompt.args[0];
    
    t.match(sentPrompt, 'predicate');
    t.end();
});

test('lib/cli/run: the default generateOnce adds different guidance for map than for filter', async (t) => {
    const sources = {
        'a.js': 'const labels = items.map((x) => toText(x.label));\n',
    };
    
    const {readFile, writeFile} = createIO(sources);
    const prompt = stub(() => 'extractLabel');
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const [sentPrompt] = prompt.args[0];
    
    t.match(sentPrompt, 'not a predicate');
    t.end();
});

test('lib/cli/run: the default generateOnce tells the model the verb always comes first', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const prompt = stub(() => 'isPositive');
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const [sentPrompt] = prompt.args[0];
    
    t.match(sentPrompt, 'The verb always comes first');
    t.end();
});

test('lib/cli/run: the default generateOnce passes the token limit chosen by the plugin', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const prompt = stub(() => 'isPositive');
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const [, {maxTokens}] = prompt.args[0];
    
    t.equal(maxTokens, 16);
    t.end();
});

test('lib/cli/run: the default generateOnce raises the temperature on every retry', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const replies = [
        'x',
        'x',
        'isPositive',
    ];
    
    let call = 0;
    
    const prompt = stub(() => replies[call++]);
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const temperatures = [];
    
    for (const [, options] of prompt.args) {
        temperatures.push(options.temperature);
    }
    
    const result = temperatures;
    const expected = [0, 0.3, 0.5];
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/run: the default generateOnce sets a seed on every retry', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const replies = [
        'x',
        'x',
        'isPositive',
    ];
    
    let call = 0;
    
    const prompt = stub(() => replies[call++]);
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory: stub(),
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const seeds = [];
    
    for (const [, options] of prompt.args) {
        seeds.push(options.seed);
    }
    
    const result = seeds;
    const expected = [1, 1, 1];
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/run: the default generateOnce resets the chat history before every prompt call', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const replies = [
        'x',
        'x',
        'isPositive',
    ];
    
    let call = 0;
    
    const prompt = stub(() => replies[call++]);
    const resetChatHistory = stub();
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory,
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const result = resetChatHistory.callCount;
    const expected = prompt.callCount;
    
    t.equal(result, expected);
    t.end();
});

test('lib/cli/run: the default generateOnce resets the chat history before calling prompt, not after', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const order = [];
    
    const prompt = stub(() => {
        order.push('prompt');
        return 'isPositive';
    });
    
    const resetChatHistory = stub(() => {
        order.push('resetChatHistory');
    });
    
    const loadSession = stub().returns({
        prompt,
        resetChatHistory,
    });
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    const result = order;
    
    const expected = [
        'resetChatHistory',
        'prompt',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/run: parses a .ts file as TypeScript', async (t) => {
    const sources = {
        'b.ts': 'const kept = items.filter((x: number) => x > 1);\n',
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
        'const isPositive = (x: number) => x > 1;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('lib/cli/run: report mode logs the default progress-bar formatter output for a found place', async (t) => {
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

test('lib/cli/run: report mode loads the formatter requested with the format option', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    
    await run(['a.js'], {
        fix: false,
        format: 'dump',
        readFile,
        writeFile,
        generateOnce,
        log,
    });
    
    t.calledCount(log, 1);
    t.end();
});

test('lib/cli/run: report mode exits through exitProcess when the formatter cannot be found', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    const exitProcess = stub();
    
    await run(['a.js'], {
        fix: false,
        format: 'totally-made-up-formatter',
        readFile,
        writeFile,
        generateOnce,
        log,
        exitProcess,
    });
    
    t.calledWith(exitProcess, [1]);
    t.end();
});

test('lib/cli/run: trace: an entry for every name, with the file', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const writeTrace = stub();
    
    await run(['a.js'], {
        fix: false,
        readFile,
        writeFile,
        writeTrace,
        generateOnce,
        log: stub(),
    });
    
    const [[entry]] = writeTrace.args;
    const result = [entry.path, entry.name];
    
    const expected = [
        'a.js',
        'isPositive',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/run: trace: in fix mode too', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const writeTrace = stub();
    
    await run(['a.js'], {
        fix: true,
        readFile,
        writeFile,
        writeTrace,
        generateOnce,
        log: stub(),
    });
    
    t.calledOnce(writeTrace);
    t.end();
});

test('lib/cli/run: names of the linted files are examples for the model', async (t) => {
    const {readFile, writeFile} = createIO({
        'a.js': [
            'const isA = (a) => a.a;',
            'const isB = (a) => a.b;',
            'const isC = (a) => a.c;',
            'list.filter(isA).filter(isB).filter(isC);',
            SOURCES['a.js'],
        ].join('\n'),
    });
    
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    await run(['a.js'], {
        readFile,
        writeFile,
        generateOnce,
        log: stub(),
    });
    
    const [[{prompt}]] = generateOnce.args;
    
    t.match(prompt, 'Name: isA');
    t.end();
});

test('lib/cli/run: the default generateOnce takes the first word of a long reply', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const loadSession = stub().returns({
        prompt: stub().returns('isPositive\nFunction: (a) => a'),
        resetChatHistory: stub(),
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
        'const isPositive = (x) => x > 1;\nconst kept = items.filter(isPositive);\n',
    ]);
    t.end();
});

test('lib/cli/run: the default generateOnce: a reply with no word', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const loadSession = stub().returns({
        prompt: stub().returns('...'),
        resetChatHistory: stub(),
    });
    
    const code = await run(['a.js'], {
        readFile,
        writeFile,
        loadSession,
        log: stub(),
    });
    
    t.equal(code, 0);
    t.end();
});

test('lib/cli/run: report mode passes an absolute file name to the formatter', async (t) => {
    const {readFile, writeFile} = createIO(SOURCES);
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const log = stub();
    
    await run(['a.js'], {
        fix: false,
        format: 'dump',
        readFile,
        writeFile,
        generateOnce,
        log,
    });
    
    const [output] = log.args[0];
    
    t.match(output, resolve('a.js'));
    t.end();
});

const STOP_SOURCES = {
    'a.js': 'const kept = items.filter((x) => x > 1);\n',
    'b.js': 'const kept = items.filter((x) => x > 2);\n',
    'c.js': 'const kept = items.filter((x) => x > 3);\n',
};

const runStopped = async (fix) => {
    const {readFile, writeFile} = createIO(STOP_SOURCES);
    const log = stub();
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const code = await run([
        'a.js',
        'b.js',
        'c.js',
    ], {
        fix,
        format: 'dump',
        isStop: () => true,
        readFile,
        writeFile,
        generateOnce,
        log,
    });
    
    return {
        code,
        log,
        writeFile,
    };
};

test('lib/cli/run: report mode: Ctrl+C: exit code', async (t) => {
    const {code} = await runStopped(false);
    
    t.equal(code, 6);
    t.end();
});

test('lib/cli/run: report mode: Ctrl+C: prints what was found', async (t) => {
    const {log} = await runStopped(false);
    const [output] = log.args[0];
    
    t.match(output, resolve('a.js'));
    t.end();
});

test('lib/cli/run: fix mode: Ctrl+C: writes only the current file', async (t) => {
    const {writeFile} = await runStopped(true);
    
    t.calledCount(writeFile, 1);
    t.end();
});
