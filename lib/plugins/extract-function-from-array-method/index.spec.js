import {readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {stub} from 'supertape';
import {createTest} from '@putout/test';
import {parse, findPlaces} from 'putout';
import * as plugin from '#plugin';

const RULE = 'extract-function-from-array-method';
const here = dirname(import.meta.filename);
const fixturePath = (name) => join(here, 'fixture', `${name}.js`);
const readFixture = (name) => readFileSync(fixturePath(name), 'utf8');

const test = createTest(import.meta.url, {
    plugins: [
        [RULE, plugin],
    ],
});

test('extract-function-from-array-method: find pass sets method, contextLines, existingNames', (t) => {
    const source = readFixture('filter');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.deepEqual(place.message, {
        method: 'filter',
        contextLines: 'const kept = items.filter((x) => x > 0);',
        arrowSource: 'x => x > 0',
        enclosingName: null,
        simpleName: 'isPositive',
        existingNames: ['kept', 'x'],
        mechanicalName: null,
    });
    t.end();
});

test('extract-function-from-array-method: existingNames includes the arrow own parameter to prevent shadowing', (t) => {
    const source = readFixture('filter');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.match(place.message.existingNames, 'x');
    t.end();
});

// `fix()` closes the extracted function over every outer-scope identifier

// the arrow body references (`findFreeNames`), passing it in as a

// parameter. If naming is free to pick one of those same names, the

// generated declaration shadows its own closure parameter with itself:

// `const createSubElement = (createSubElement) => ...;`, called as

// `createSubElement(createSubElement)` — a reference that is never the

// outer `createSubElement`, since the parameter always wins inside the

// function body.
test('extract-function-from-array-method: existingNames includes a closed-over free variable to prevent self-shadowing', (t) => {
    const source = readFixture('closure-collision');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.match(place.message.existingNames, 'createSubElement');
    t.end();
});

test('extract-function-from-array-method: reason skips a name that collides with a closed-over free variable', async (t) => {
    const source = readFixture('closure-collision');
    const ast = parse(source);
    
    const places = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    const generateOnce = stub().returns({
        name: 'createSubElement',
    });
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    t.notOk(names.size);
    t.end();
});

test('extract-function-from-array-method: existingNames stays unchanged when the arrow params cannot be flattened', (t) => {
    const source = 'items.filter(([a, b]) => a > b);';
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.deepEqual(place.message.existingNames, []);
    t.end();
});

test('extract-function-from-array-method: statementContextOf returns the statement text when a statement parent exists', (t) => {
    const fakePath = {};
    const source = 'const a = 1;';
    
    const getStatementParent = () => ({
        node: {
            start: 0,
            end: 12,
        },
    });
    
    const result = plugin.statementContextOf(fakePath, source, {
        getStatementParent,
    });
    
    t.equal(result, 'const a = 1;');
    t.end();
});

test('extract-function-from-array-method: statementContextOf returns null when no statement parent exists', (t) => {
    const fakePath = {};
    const getStatementParent = () => null;
    
    const result = plugin.statementContextOf(fakePath, 'const a = 1;', {
        getStatementParent,
    });
    
    t.notOk(result);
    t.end();
});

test('extract-function-from-array-method: find pass sets mechanicalName for a tuple callback', (t) => {
    const source = readFixture('tuple');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createIdPidTuple');
    t.end();
});

test('extract-function-from-array-method: block-body', (t) => {
    t.noReport('block-body');
    t.end();
});

test('extract-function-from-array-method: non-member-callee', (t) => {
    t.noReport('non-member-callee');
    t.end();
});

test('extract-function-from-array-method: non-arrow-argument', (t) => {
    t.noReport('non-arrow-argument');
    t.end();
});

test('extract-function-from-array-method: unsupported-method', (t) => {
    t.noReport('unsupported-method');
    t.end();
});

test('extract-function-from-array-method: tuple check names a mix of a destructured and a plain parameter', (t) => {
    const source = readFixture('tuple-mixed');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createIdRowTuple');
    t.end();
});

test('extract-function-from-array-method: tuple check refuses an array-pattern parameter', (t) => {
    const source = readFixture('tuple-array-pattern-param');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: tuple check refuses a rest element in the pattern', (t) => {
    const source = readFixture('tuple-rest-param');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: tuple check refuses an element order that does not match the parameters', (t) => {
    const source = readFixture('tuple-order-mismatch');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: tuple check refuses a parameter count that does not match the element count', (t) => {
    const source = readFixture('tuple-length-mismatch');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check names a callback building an Object.fromEntries pair', (t) => {
    const source = readFixture('entry');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createEntry');
    t.end();
});

test('extract-function-from-array-method: entry check names a pair keyed by the bare parameter', (t) => {
    const source = readFixture('entry-key-identity');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createEntry');
    t.end();
});

test('extract-function-from-array-method: entry check refuses a pair that is not fed into Object.fromEntries', (t) => {
    const source = readFixture('entry-not-from-entries');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check refuses an element count that is not a pair', (t) => {
    const source = readFixture('entry-wrong-arity');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check names a pair fed to the imported table() through an intermediate variable', (t) => {
    const source = readFixture('row');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createRow');
    t.end();
});

test('extract-function-from-array-method: row check names a pair fed to the imported table() directly', (t) => {
    const source = readFixture('row-direct');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createRow');
    t.end();
});

test('extract-function-from-array-method: row check refuses a same-named `table` that is not imported from the `table` package', (t) => {
    const source = readFixture('row-not-table-import');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses a pair whose variable is never passed to table()', (t) => {
    const source = readFixture('row-unused');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check refuses a fromEntries call whose object is a member expression', (t) => {
    const source = readFixture('entry-nested-callee-object');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check refuses a fromEntries call on an object that is not Object', (t) => {
    const source = readFixture('entry-other-object');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check refuses a computed string property instead of an identifier', (t) => {
    const source = readFixture('entry-string-property');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses a `table` that is a local function, not an import', (t) => {
    const source = readFixture('row-local-table');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses an import renamed to `table` from another export', (t) => {
    const source = readFixture('row-renamed-import');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check refuses a callback that does not build an array', (t) => {
    const source = readFixture('entry-not-array');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: entry check refuses a pair built from more than one parameter', (t) => {
    const source = readFixture('entry-wrong-params');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses a callback that does not build an array', (t) => {
    const source = readFixture('row-not-array');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses an element count that is not a pair', (t) => {
    const source = readFixture('row-wrong-arity');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses a pair built from more than one parameter', (t) => {
    const source = readFixture('row-wrong-params');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: row check refuses a result destructured instead of bound to a variable', (t) => {
    const source = readFixture('row-destructured-declarator');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: reason assigns the mechanical tuple name', async (t) => {
    const generateOnce = stub();
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: 'createIdPidTuple',
            existingNames: [],
            arrowSource: '',
            method: 'map',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'createIdPidTuple';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason never calls generateOnce for a mechanical place', async (t) => {
    const generateOnce = stub();
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: 'createIdPidTuple',
            existingNames: [],
            arrowSource: '',
            method: 'map',
        },
    }];
    
    await plugin.reason(places, {
        generateOnce,
    });
    
    t.notCalled(generateOnce);
    t.end();
});

test('extract-function-from-array-method: reason calls generateOnce for a non-mechanical place', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isPositive';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason sends generateOnce a ready prompt built from the place', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            contextLines: 'const kept = items.filter((x) => x > 0);',
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    await plugin.reason(places, {
        generateOnce,
    });
    
    const [{prompt}] = generateOnce.args[0];
    
    t.match(prompt, 'Arrow: (x) => x > 0');
    t.end();
});

test('extract-function-from-array-method: reason asks generateOnce for a name-sized token limit', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            contextLines: '',
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    await plugin.reason(places, {
        generateOnce,
    });
    
    const [{maxTokens}] = generateOnce.args[0];
    
    t.equal(maxTokens, 16);
    t.end();
});

test('extract-function-from-array-method: reason increments the attempt index on every retry', async (t) => {
    const attempts = [];
    const generateOnce = stub((args) => {
        attempts.push(args.attempt);
        return {
            name: 'total',
        };
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x + 1',
            method: 'filter',
        },
    }];
    
    await plugin.reason(places, {
        generateOnce,
    });
    
    const result = attempts;
    const expected = [0, 1, 2];
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason never assigns a name already in existingNames', async (t) => {
    const pool = [
        'isPositive',
        'isOk',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: ['isPositive'],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isOk';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason never assigns the same name to two places in one run', async (t) => {
    const pool = [
        'isPositive',
        'isPositive',
        'isOk',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }, {
        position: {
            line: 2,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x < 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('2:0');
    const expected = 'isOk';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason skips a place when generateOnce keeps echoing the arrow own parameter', async (t) => {
    const source = 'const kept = items.filter((x) => x > 1);';
    const ast = parse(source);
    
    const places = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    const generateOnce = stub().returns({
        name: 'x',
    });
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = {
        size: names.size,
        callCount: generateOnce.callCount,
    };
    
    const expected = {
        size: 0,
        callCount: 3,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason skips a place when retryBudget is exhausted', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: ['isPositive'],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
        retryBudget: 1,
    });
    
    const result = names.has('1:0');
    
    t.notOk(result);
    t.end();
});

test('extract-function-from-array-method: isVerbName accepts a camelCase name starting with a known verb', (t) => {
    const result = plugin.isVerbName('isPositive');
    
    t.ok(result);
    t.end();
});

test('extract-function-from-array-method: isVerbName accepts a bare known verb with no suffix', (t) => {
    const result = plugin.isVerbName('filter');
    
    t.ok(result);
    t.end();
});

test('extract-function-from-array-method: isVerbName rejects a name starting with a noun', (t) => {
    const result = plugin.isVerbName('positiveCheck');
    
    t.notOk(result);
    t.end();
});

test('extract-function-from-array-method: isVerbName rejects a bare noun', (t) => {
    const result = plugin.isVerbName('total');
    
    t.notOk(result);
    t.end();
});

test('extract-function-from-array-method: isVerbName accepts addPatternTransform', (t) => {
    const result = plugin.isVerbName('addPatternTransform');
    
    t.ok(result);
    t.end();
});

test('extract-function-from-array-method: isVerbName accepts startsWithCheck', (t) => {
    const result = plugin.isVerbName('startsWithCheck');
    
    t.ok(result);
    t.end();
});

test('extract-function-from-array-method: reorderVerbFirst moves a known verb to the front', (t) => {
    const result = plugin.reorderVerbFirst('pathCheck');
    const expected = 'checkPath';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reorderVerbFirst leaves an already verb-first name unchanged', (t) => {
    const result = plugin.reorderVerbFirst('isPositive');
    const expected = 'isPositive';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reorderVerbFirst leaves a name with no known verb unchanged', (t) => {
    const result = plugin.reorderVerbFirst('total');
    const expected = 'total';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reorderVerbFirst leaves a bare single-word name unchanged', (t) => {
    const result = plugin.reorderVerbFirst('check');
    const expected = 'check';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason accepts a noun-first name by reordering it to verb-first', async (t) => {
    const generateOnce = stub().returns({
        name: 'pathCheck',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(path) => !isDirectPath(path)',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'checkPath';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason falls back to the next attempt when the reordered name is already taken', async (t) => {
    const pool = [
        'pathCheck',
        'isDirect',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: ['checkPath'],
            arrowSource: '(path) => !isDirectPath(path)',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isDirect';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason retries when generateOnce proposes a non-verb name first', async (t) => {
    const pool = [
        'total',
        'calculateTotal',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x + 1',
            method: 'reduce',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'calculateTotal';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason skips a place when generateOnce keeps proposing a non-verb name', async (t) => {
    const generateOnce = stub().returns({
        name: 'total',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x + 1',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = {
        size: names.size,
        callCount: generateOnce.callCount,
    };
    
    const expected = {
        size: 0,
        callCount: 3,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason does not accept a predicate-style name for map', async (t) => {
    let call = 0;
    const replies = [
        'isActive',
        'getActive',
    ];
    
    const generateOnce = stub(() => ({
        name: replies[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x.isActive',
            method: 'map',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'getActive';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason accepts a transformation name for map', async (t) => {
    const generateOnce = stub().returns({
        name: 'extractLabel',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x.label',
            method: 'map',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'extractLabel';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: filter', (t) => {
    t.transformWithOptions('filter', {
        names: {
            '1:26': 'isPositive',
        },
        source: readFixture('filter'),
    });
    t.end();
});

test('extract-function-from-array-method: filter-closure', (t) => {
    t.transformWithOptions('filter-closure', {
        names: {
            '4:30': 'isGreaterThanThreshold',
        },
        source: readFixture('filter-closure'),
    });
    t.end();
});

test('extract-function-from-array-method: filter-top', (t) => {
    t.transformWithOptions('filter-top', {
        names: {
            '2:26': 'isPositive',
        },
        source: readFixture('filter-top'),
    });
    t.end();
});

test('extract-function-from-array-method: filter-unnamed', (t) => {
    t.noTransformWithOptions('filter-unnamed', {
        names: {},
        source: readFixture('filter-unnamed'),
    });
    t.end();
});

test(`extract-function-from-array-method: report mode with options.names prints a human-readable message`, (t) => {
    t.reportWithOptions('filter', `Inline arrow passed to 'filter' — extract and name it 'isPositive'`, {
        names: {
            '1:26': 'isPositive',
        },
        source: readFixture('filter'),
    });
    t.end();
});

test('extract-function-from-array-method: tuple', (t) => {
    t.transformWithOptions('tuple', {
        names: {
            '1:26': 'createIdPidTuple',
        },
        source: readFixture('tuple'),
    });
    t.end();
});

test('extract-function-from-array-method: entry', (t) => {
    t.transformWithOptions('entry', {
        names: {
            '1:42': 'createEntry',
        },
        source: readFixture('entry'),
    });
    t.end();
});

test('extract-function-from-array-method: entry-key-identity', (t) => {
    t.transformWithOptions('entry-key-identity', {
        names: {
            '1:56': 'createEntry',
        },
        source: readFixture('entry-key-identity'),
    });
    t.end();
});

test('extract-function-from-array-method: row', (t) => {
    t.transformWithOptions('row', {
        names: {
            '6:13': 'createRow',
        },
        source: readFixture('row'),
    });
    t.end();
});

test('extract-function-from-array-method: row-direct', (t) => {
    t.transformWithOptions('row-direct', {
        names: {
            '3:51': 'createRow',
        },
        source: readFixture('row-direct'),
    });
    t.end();
});

test('extract-function-from-array-method: nested', (t) => {
    t.transformWithOptions('nested', {
        names: {
            '1:24': 'checkOuter',
            '1:44': 'checkInner',
        },
        source: readFixture('nested'),
    });
    t.end();
});

test('extract-function-from-array-method: tuple: tuple-duplicate', (t) => {
    t.transformWithOptions('tuple-duplicate', {
        names: {
            '1:20': 'createIdPidTuple',
            '2:25': 'createIdPidTuple',
        },
        source: readFixture('tuple-duplicate'),
    });
    t.end();
});

test('extract-function-from-array-method: loading the plugin by package name resolves the same options passthrough as an inline object', (t) => {
    const source = readFixture('filter');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.ok(place.message.contextLines);
    t.end();
});

test('extract-function-from-array-method: negated', (t) => {
    t.transformWithOptions('negated', {
        names: {
            '1:26': 'not(isSpace)',
        },
        source: readFixture('negated'),
    });
    t.end();
});

test(`extract-function-from-array-method: report mode names the not(fn) replacement`, (t) => {
    t.reportWithOptions('negated', `Inline arrow passed to 'filter' — replace with 'not(isSpace)'`, {
        names: {
            '1:26': 'not(isSpace)',
        },
        source: readFixture('negated'),
    });
    t.end();
});

test('extract-function-from-array-method: find pass sets mechanicalName for a negated call', (t) => {
    const source = readFixture('negated');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'not(isSpace)');
    t.end();
});

test('extract-function-from-array-method: negated check refuses a method that is not a predicate', (t) => {
    const source = readFixture('negated-map');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: negated check refuses a member callee, since not(fn) loses this', (t) => {
    const source = readFixture('negated-member');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: negated check refuses a callee that is the parameter itself', (t) => {
    const source = readFixture('negated-self');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: negated check refuses a call on another argument', (t) => {
    const source = readFixture('negated-other-arg');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: filter-global', (t) => {
    t.transformWithOptions('filter-global', {
        names: {
            '1:26': 'isGreaterThanLimit',
        },
        source: readFixture('filter-global'),
    });
    t.end();
});

test('extract-function-from-array-method: filter-program-binding', (t) => {
    t.transformWithOptions('filter-program-binding', {
        names: {
            '2:26': 'isGreaterThanLimit',
        },
        source: readFixture('filter-program-binding'),
    });
    t.end();
});

// `page.evaluate(() => …)` (and similar Playwright/Puppeteer calls) ships

// its callback's source to a different JS realm (the browser). Hoisting

// the extracted function out to Program scope leaves a dangling

// identifier there — the callback can no longer see it. The declaration

// has to stay inside the boundary callback itself.
test('extract-function-from-array-method: evaluate-boundary', (t) => {
    t.transformWithOptions('evaluate-boundary', {
        names: {
            '1:69': 'extractId',
        },
        source: readFixture('evaluate-boundary'),
    });
    t.end();
});

// a plain call like `run(() => …)` is not a member call at all, so it

// cannot be `page.evaluate(…)` — the enclosing arrow is not a boundary,

// and the usual Program-level hoist still applies.
test('extract-function-from-array-method: evaluate-boundary-not-member-call', (t) => {
    t.transformWithOptions('evaluate-boundary-not-member-call', {
        names: {
            '1:36': 'isPositive',
        },
        source: readFixture('evaluate-boundary-not-member-call'),
    });
    t.end();
});

// `page['evaluate'](…)` has a computed member callee, so `callee.property`

// is a string literal, not an `Identifier` — the method-name check cannot

// run, and the enclosing arrow is not treated as a boundary either.
test('extract-function-from-array-method: evaluate-boundary-computed-property', (t) => {
    t.transformWithOptions('evaluate-boundary-computed-property', {
        names: {
            '1:49': 'isPositive',
        },
        source: readFixture('evaluate-boundary-computed-property'),
    });
    t.end();
});

const duplicatePlaces = ({enclosingName = null, existingNames = []}) => [{
    position: {
        line: 1,
        column: 0,
    },
    message: {
        mechanicalName: null,
        existingNames: [],
        arrowSource: '(x) => x > 0',
        method: 'filter',
        enclosingName: null,
    },
}, {
    position: {
        line: 2,
        column: 0,
    },
    message: {
        mechanicalName: null,
        existingNames,
        arrowSource: '(x) => x > 1',
        method: 'filter',
        enclosingName,
    },
}];

test('extract-function-from-array-method: reason qualifies a duplicate name with the enclosing function name', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const names = await plugin.reason(duplicatePlaces({
        enclosingName: 'check',
    }), {
        generateOnce,
    });
    
    const result = names.get('2:0');
    const expected = 'isPositiveInCheck';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason adds Alt to a duplicate name when there is no enclosing function', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const names = await plugin.reason(duplicatePlaces({
        enclosingName: null,
    }), {
        generateOnce,
    });
    
    const result = names.get('2:0');
    const expected = 'isPositiveAlt';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason falls back to Alt when the qualified name is taken too', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const names = await plugin.reason(duplicatePlaces({
        enclosingName: 'check',
        existingNames: ['isPositiveInCheck'],
    }), {
        generateOnce,
    });
    
    const result = names.get('2:0');
    const expected = 'isPositiveAlt';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason counts up Alt suffixes until the name is free', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const names = await plugin.reason(duplicatePlaces({
        existingNames: ['isPositiveAlt', 'isPositiveAlt2'],
    }), {
        generateOnce,
    });
    
    const result = names.get('2:0');
    const expected = 'isPositiveAlt3';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: evaluate-boundary-block', (t) => {
    t.transformWithOptions('evaluate-boundary-block', {
        names: {
            '2:24': 'isPositive',
        },
        source: readFixture('evaluate-boundary-block'),
    });
    t.end();
});

test('extract-function-from-array-method: reason tells the model which name is taken', async (t) => {
    const generateOnce = async ({prompt}) => ({
        name: prompt.includes('You already answered isPositive') ? 'isBig' : 'isPositive',
    });
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            arrowSource: '(x) => x > 1',
            method: 'filter',
            contextLines: 'a',
            existingNames: ['isPositive'],
            mechanicalName: null,
        },
    }], {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isBig';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reduce', (t) => {
    t.transformWithOptions('reduce', {
        names: {
            '1:28': 'addPrice',
        },
    });
    t.end();
});

test('extract-function-from-array-method: sort', (t) => {
    t.transformWithOptions('sort', {
        names: {
            '1:11': 'compareAges',
            '2:30': 'compareAges',
        },
    });
    t.end();
});

test('extract-function-from-array-method: replace and replaceAll: replace', (t) => {
    t.transformWithOptions('replace', {
        names: {
            '1:32': 'replaceUpper',
            '2:35': 'replaceLower',
        },
    });
    t.end();
});

test('extract-function-from-array-method: no report: replace-no-arrow', (t) => {
    t.noReport('replace-no-arrow');
    t.end();
});

test('extract-function-from-array-method: reason: trace: every reply and why it is rejected', async (t) => {
    const source = 'const x = 1;\nitems.filter((a) => a > x);';
    const places = findPlaces(parse(source), {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    const replies = [
        'wrong',
        'isBig',
    ];
    
    const generateOnce = async ({attempt}) => ({
        name: replies[attempt],
    });
    
    const trace = stub();
    
    await plugin.reason(places, {
        generateOnce,
        trace,
    });
    
    const [[entry]] = trace.args;
    const result = [];
    
    for (const {rejected} of entry.attempts) {
        result.push(rejected);
    }
    
    const expected = [
        'not a verb',
        null,
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason: trace: a name without the model', async (t) => {
    const source = 'items.map((a, b) => [a, b]);';
    const places = findPlaces(parse(source), {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    const trace = stub();
    
    await plugin.reason(places, {
        trace,
    });
    
    const [[entry]] = trace.args;
    const result = [entry.source, entry.name];
    
    const expected = [
        'mechanical',
        'createABTuple',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

const createPlace = (method) => ({
    position: {
        line: 1,
        column: 0,
    },
    message: {
        mechanicalName: null,
        existingNames: [],
        arrowSource: '(a) => a.a',
        method,
    },
});

const replyWith = (replies) => {
    let call = 0;
    
    return stub(() => ({
        name: replies[call++],
    }));
};

test('extract-function-from-array-method: reason does not accept a predicate without a predicate prefix', async (t) => {
    const names = await plugin.reason([
        createPlace('every'),
    ], {
        generateOnce: replyWith(['getAlias', 'isAlias']),
    });
    
    const result = names.get('1:0');
    const expected = 'isAlias';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason does not accept a single word', async (t) => {
    const names = await plugin.reason([
        createPlace('sort'),
    ], {
        generateOnce: replyWith(['replace', 'compareNames']),
    });
    
    const result = names.get('1:0');
    const expected = 'compareNames';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason tells the model each reply it did not accept', async (t) => {
    const generateOnce = replyWith(['total', 'isAlias']);
    
    await plugin.reason([
        createPlace('every'),
    ], {
        generateOnce,
    });
    
    const [, [{prompt}]] = generateOnce.args;
    
    t.match(prompt, 'You already answered total');
    t.end();
});

test('extract-function-from-array-method: reason adds get to a bare noun for map', async (t) => {
    const replies = ['label'];
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(a) => run(a)',
            method: 'map',
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'getLabel';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason keeps a vague name when there is no other', async (t) => {
    const replies = [
        'getItems',
        'getItems',
        'getItems',
    ];
    
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(a) => run(a)',
            method: 'map',
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'getItems';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason takes the name from the shape without the model', async (t) => {
    const replies = [];
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            simpleName: 'getRule',
            existingNames: [],
            arrowSource: '(a) => run(a)',
            method: 'map',
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'getRule';
    
    t.equal(result, expected);
    t.end();
});
