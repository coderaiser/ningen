import {test, stub} from 'supertape';
import {tryToCatch} from 'try-to-catch';
import {ningen} from '#ningen';

const SOURCE = `const kept = items.filter((x) => x > 0);\n`;
const TUPLE_SOURCE = `const matches = items\n  .map(({id, pid}) => [id, pid]);\n`;
const TS_SOURCE = `const items: number[] = [];\nconst kept = items.filter((x: number) => x > 0);\n`;
const CHAIN_SOURCE = `const parentPath = \`/\${segments.slice(0, -1).join('/')}\`;\n`;
const BOTH_SOURCE = `const kept = items.filter((x) => x > 0);\nconst parentPath = \`/\${segments.slice(0, -1).join('/')}\`;\n`;

test('ningen: report mode never changes the source', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const {code} = await ningen(SOURCE, {
        fix: false,
        generateOnce,
    });
    
    t.equal(code, SOURCE);
    t.end();
});

test('ningen: report mode returns one place per inline arrow', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const {places} = await ningen(SOURCE, {
        fix: false,
        generateOnce,
    });
    
    t.equal(places.length, 1);
    t.end();
});

test('ningen: fix mode extracts the arrow and names it from the model', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const {code} = await ningen(SOURCE, {
        fix: true,
        generateOnce,
    });
    
    t.equal(code, `const isPositive = (x) => x > 0;\nconst kept = items.filter(isPositive);\n`);
    t.end();
});

test('ningen: fix mode never calls the model for a mechanical tuple place', async (t) => {
    const generateOnce = stub();
    
    await ningen(TUPLE_SOURCE, {
        fix: true,
        generateOnce,
    });
    
    t.notCalled(generateOnce);
    t.end();
});

test('ningen: fix mode on a multi-line method chain renames the correct arrow', async (t) => {
    const generateOnce = stub();
    const {code} = await ningen(TUPLE_SOURCE, {
        fix: true,
        generateOnce,
    });
    
    t.equal(code, `const createIdPidTuple = ({id, pid}) => [id, pid];\nconst matches = items.map(createIdPidTuple);\n`);
    t.end();
});

test('ningen: throws on a TypeScript-typed source when isTS is not set', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const [error] = await tryToCatch(ningen, TS_SOURCE, {
        fix: false,
        generateOnce,
    });
    
    t.ok(error);
    t.end();
});

test('ningen: parses and finds a place in a TypeScript-typed source when isTS is set', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const {places} = await ningen(TS_SOURCE, {
        fix: false,
        generateOnce,
        isTS: true,
    });
    
    t.equal(places.length, 1);
    t.end();
});

test('ningen: fix mode extracts a typed arrow from a TypeScript source', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const {code} = await ningen(TS_SOURCE, {
        fix: true,
        generateOnce,
        isTS: true,
    });
    
    t.equal(code, `const isPositive = (x: number) => x > 0;\nconst items: number[] = [];\nconst kept = items.filter(isPositive);\n`);
    t.end();
});

test('ningen: fix mode turns a negated call into not(fn) without calling the model', async (t) => {
    const generateOnce = stub();
    
    const {code} = await ningen(`const kept = items.filter((a) => !isSpace(a));\n`, {
        fix: true,
        generateOnce,
    });
    
    const result = {
        code,
        called: generateOnce.called,
    };
    
    const expected = {
        code: `const not = (fn) => (...a) => !fn(...a);\nconst kept = items.filter(not(isSpace));\n`,
        called: false,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: fix mode declares not() only once when a negated call appears twice', async (t) => {
    const generateOnce = stub();
    
    const {code} = await ningen(`const kept = items.filter((a) => !isSpace(a));\nconst left = words.filter((a) => !isSpace(a));\n`, {
        fix: true,
        generateOnce,
    });
    
    t.equal(code, `const not = (fn) => (...a) => !fn(...a);\nconst kept = items.filter(not(isSpace));\nconst left = words.filter(not(isSpace));\n`);
    t.end();
});

test('ningen: fix mode does not declare not() when there is nothing to negate', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const {code} = await ningen(SOURCE, {
        fix: true,
        generateOnce,
    });
    
    t.equal(code, `const isPositive = (x) => x > 0;\nconst kept = items.filter(isPositive);\n`);
    t.end();
});

test('ningen: fix mode extracts every place even when the model proposes the same name twice', async (t) => {
    const generateOnce = stub().returns({
        name: 'matchRule',
    });
    
    const SOURCE_TWO_FINDS = `const [, fn] = RULES.find(([re]) => re.test(value));\nlog(fn);\n\nconst merge = (value) => {\n    const [, fn] = RULES.find(([a, b]) => c);\n    return fn;\n};\n`;
    
    const {code} = await ningen(SOURCE_TWO_FINDS, {
        fix: true,
        generateOnce,
    });
    
    const expected = `const matchRuleInMerge = ([a, b]) => c;\nconst matchRule = ([re]) => re.test(value);\nconst [, fn] = RULES.find(matchRule);\n\nlog(fn);\n\nconst merge = (value) => {\n    const [, fn] = RULES.find(matchRuleInMerge);\n    return fn;\n};\n`;
    
    t.equal(code, expected);
    t.end();
});

test('ningen: fix mode extracts a template-literal chain and names it from the model', async (t) => {
    const generateOnce = stub().returns({
        name: 'dir',
    });
    
    const {code} = await ningen(CHAIN_SOURCE, {
        fix: true,
        generateOnce,
    });
    
    t.equal(code, `const dir = segments\n    .slice(0, -1)\n    .join('/');\nconst parentPath = \`/\${dir}\`;\n`);
    t.end();
});

test('ningen: report mode returns one place for a template-literal chain', async (t) => {
    const generateOnce = stub().returns({
        name: 'dir',
    });
    
    const {places} = await ningen(CHAIN_SOURCE, {
        fix: false,
        generateOnce,
    });
    
    t.equal(places.length, 1);
    t.end();
});

test('ningen: fix mode runs the array-method and template-literal-chain rules independently in one pass', async (t) => {
    const generateOnce = stub((args) => {
        if (args.prompt.includes('template literal'))
            return {
                name: 'dir',
            };
        
        return {
            name: 'isPositive',
        };
    });
    
    const {code} = await ningen(BOTH_SOURCE, {
        fix: true,
        generateOnce,
    });
    
    const expected = `const isPositive = (x) => x > 0;\nconst kept = items.filter(isPositive);\nconst dir = segments\n    .slice(0, -1)\n    .join('/');\nconst parentPath = \`/\${dir}\`;\n`;
    
    t.equal(code, expected);
    t.end();
});

test('ningen: fix mode never gives two rules the same name', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const source = `const kept = items.filter((x) => x > 0);\nconst isTarget = createTypeChecker([\n    ['+', (a) => a],\n]);\n`;
    
    const {code} = await ningen(source, {
        fix: true,
        generateOnce,
    });
    
    const expected = `const isPositive = (x) => x > 0;\nconst kept = items.filter(isPositive);\n\nconst isTarget = createTypeChecker([\n    ['+', (a) => a],\n]);\n`;
    
    t.equal(code, expected);
    t.end();
});

test('ningen: examples are shown to the model for a type checker', async (t) => {
    const generateOnce = stub().returns({
        name: 'isThing',
    });
    
    const example = {
        name: 'isA',
        arrow: '(a) => a.a',
        method: 'createTypeChecker',
    };
    
    await ningen(`const isX = createTypeChecker([['+', (a) => a.x]]);\n`, {
        generateOnce,
        examples: [example, example, example],
    });
    
    const [[{prompt}]] = generateOnce.args;
    
    t.match(prompt, 'Name: isA');
    t.end();
});

const fixTS = async (source) => await ningen(source, {
    fix: true,
    isTS: true,
    generateOnce: stub().returns({
        name: 'getLabel',
    }),
});

test('ningen: typescript: keeps an arrow whose parameter type comes from the call', async (t) => {
    const source = 'const labels = items.map((item) => item.label);\n';
    const {code} = await fixTS(source);
    
    t.equal(code, source);
    t.end();
});

test('ningen: typescript: keeps an arrow that would get untyped outer parameters', async (t) => {
    const source = 'const add = (k: number) => items.map((item: number) => item + k);\n';
    const {code} = await fixTS(source);
    
    t.equal(code, source);
    t.end();
});

test('ningen: typescript: extracts an arrow with typed parameters', async (t) => {
    const {code} = await fixTS('const labels = items.map((item: Item) => item.label);\n');
    const expected = 'const getLabel = (item: Item) => item.label;\nconst labels = items.map(getLabel);\n';
    
    t.equal(code, expected);
    t.end();
});

test('ningen: typescript: extracts an arrow with a typed parameter that has a default', async (t) => {
    const {places} = await fixTS('const labels = items.map((item: Item = first) => item.label);\n');
    
    t.notOk(places.length);
    t.end();
});

test('ningen: typescript: keeps an untyped arrow of a type checker', async (t) => {
    const source = `const isA = createTypeChecker([['+', (node) => node.a]]);\n`;
    const {places} = await fixTS(source);
    
    t.notOk(places.length);
    t.end();
});

test('ningen: typescript: finds a typed arrow of a type checker', async (t) => {
    const source = `const isA = createTypeChecker([['+', (node: Node) => node.a]]);\n`;
    const {places} = await ningen(source, {
        fix: false,
        isTS: true,
        generateOnce: stub().returns({
            name: 'isLabel',
        }),
    });
    
    t.equal(places.length, 1);
    t.end();
});
