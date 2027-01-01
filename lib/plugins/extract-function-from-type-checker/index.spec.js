import {readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {stub} from 'supertape';
import {createTest} from '@putout/test';
import {parse, findPlaces} from 'putout';
import * as plugin from '#type-checker-plugin';

const RULE = 'extract-function-from-type-checker';
const here = dirname(import.meta.filename);
const readFixture = (name) => readFileSync(join(here, 'fixture', `${name}.js`), 'utf8');

const getRejected = ({rejected}) => rejected;

const test = createTest(import.meta.url, {
    plugins: [
        [RULE, plugin],
    ],
});

const transformNamed = (t, fixture, names) => t.transformWithOptions(fixture, {
    names,
    source: readFixture(fixture),
});

const createPlace = (overrides = {}) => {
    const {
        line = 1,
        existingNames = [],
    } = overrides;
    
    return {
        position: {
            line,
            column: 0,
        },
        message: {
            arrowSource: '(a) => a',
            contextLines: 'context',
            existingNames,
        },
    };
};

test(`${RULE}: find pass sets contextLines, arrowSource, existingNames`, (t) => {
    const source = readFixture('checker');
    const [place] = findPlaces(parse(source), {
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
        checker: 'createTypeChecker',
        contextLines: source.trim(),
        arrowSource: '({\n  name\n}) => METHODS.has(name)',
        simpleName: null,
        existingNames: ['name', 'isMethod'],
    });
    t.end();
});

test(`${RULE}: report: checker`, (t) => {
    t.reportWithOptions('checker', `Inline arrow passed to 'createTypeChecker' — extract and name it 'isKnownMethod'`, {
        names: {
            '3:32': 'isKnownMethod',
        },
        source: readFixture('checker'),
    });
    t.end();
});

test(`${RULE}: transform: checker`, (t) => {
    transformNamed(t, 'checker', {
        '3:32': 'isKnownMethod',
    });
    t.end();
});

test(`${RULE}: transform: many`, (t) => {
    transformNamed(t, 'many', {
        '2:10': 'isNotCall',
        '3:33': 'isRun',
    });
    t.end();
});

test(`${RULE}: transform: export`, (t) => {
    transformNamed(t, 'export', {
        '2:10': 'isRoot',
    });
    t.end();
});

test(`${RULE}: transform: closure`, (t) => {
    transformNamed(t, 'closure', {
        '3:25': 'isKnown',
    });
    t.end();
});

test(`${RULE}: transform: expression-body`, (t) => {
    transformNamed(t, 'expression-body', {
        '2:21': 'isKnown',
    });
    t.end();
});

test(`${RULE}: no transform without a name`, (t) => {
    t.noTransformWithOptions('export', {
        names: {},
        source: readFixture('export'),
    });
    t.end();
});

test(`${RULE}: no report: named`, (t) => {
    t.noReport('named');
    t.end();
});

test(`${RULE}: no report: other-call`, (t) => {
    t.noReport('other-call');
    t.end();
});

test(`${RULE}: no report: not-array`, (t) => {
    t.noReport('not-array');
    t.end();
});

test(`${RULE}: reason: picks a free verb name`, async (t) => {
    const generateOnce = stub().returns({
        name: 'isRoot',
    });
    
    const names = await plugin.reason([
        createPlace(),
    ], {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isRoot';
    
    t.equal(result, expected);
    t.end();
});

test(`${RULE}: reason: puts the verb first`, async (t) => {
    const generateOnce = stub().returns({
        name: 'pathCheck',
    });
    
    const names = await plugin.reason([
        createPlace(),
    ], {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'checkPath';
    
    t.equal(result, expected);
    t.end();
});

test(`${RULE}: reason: gives up on a noun`, async (t) => {
    const generateOnce = stub().returns({
        name: 'root',
    });
    
    const names = await plugin.reason([
        createPlace(),
    ], {
        generateOnce,
    });
    
    t.notOk(names.size);
    t.end();
});

test(`${RULE}: reason: skips a name already in scope`, async (t) => {
    const generateOnce = stub().returns({
        name: 'isRoot',
    });
    
    const names = await plugin.reason([
        createPlace({
            existingNames: ['isRoot'],
        }),
    ], {
        generateOnce,
        retryBudget: 2,
    });
    
    t.notOk(names.size);
    t.end();
});

test(`${RULE}: reason: skips a name taken by another rule`, async (t) => {
    const generateOnce = stub().returns({
        name: 'isRoot',
    });
    
    const names = await plugin.reason([
        createPlace(),
    ], {
        generateOnce,
        taken: ['isRoot'],
    });
    
    t.notOk(names.size);
    t.end();
});

test(`${RULE}: reason: does not reuse a name from the same run`, async (t) => {
    const generateOnce = stub().returns({
        name: 'isRoot',
    });
    
    const names = await plugin.reason([
        createPlace(),
        createPlace({
            line: 2,
        }),
    ], {
        generateOnce,
    });
    
    t.equal(names.size, 1);
    t.end();
});

test('extract-function-from-type-checker: reason tells the model which name is taken', async (t) => {
    const generateOnce = async ({prompt}) => ({
        name: prompt.includes('You already answered hasName') ? 'hasNodeName' : 'hasName',
    });
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            arrowSource: '(x) => x.name',
            contextLines: 'a',
            existingNames: ['hasName'],
        },
    }], {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'hasNodeName';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-type-checker: reason: trace: every reply and why it is rejected', async (t) => {
    const source = `const isRoot = 1;\ncreateTypeChecker([['+', (path) => !path.parentPath]]);`;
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
        'isRoot',
        'isTop',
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
    const result = entry.attempts.map(getRejected);
    
    const expected = [
        'not a verb',
        'taken',
        null,
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-function-from-type-checker: reason does not accept a name that is not a predicate', async (t) => {
    const replies = [
        'getValue',
        'isName',
    ];
    
    let call = 0;
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            existingNames: [],
            contextLines: '',
            arrowSource: '({value}) => value',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'isName';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-type-checker: reason does not report an empty reply to the model', async (t) => {
    const replies = ['', 'isName'];
    const prompts = [];
    let call = 0;
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            existingNames: [],
            contextLines: '',
            arrowSource: '({value}) => value',
        },
    }];
    
    await plugin.reason(places, {
        generateOnce: ({prompt}) => {
            prompts.push(prompt);
            
            return {
                name: replies[call++],
            };
        },
    });
    
    const result = prompts
        .at(1)
        .includes('You already answered');
    
    t.notOk(result);
    t.end();
});

test('extract-function-from-type-checker: reason does not accept a single word', async (t) => {
    const replies = [
        'match',
        'isName',
    ];
    
    let call = 0;
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            existingNames: [],
            contextLines: '',
            arrowSource: '({value}) => value',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'isName';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-type-checker: reason takes the name from the shape without the model', async (t) => {
    const replies = [];
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            existingNames: [],
            contextLines: '',
            arrowSource: 'a => a > 0',
            simpleName: 'isPositive',
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'isPositive';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-type-checker: reason keeps a vague name when there is no other', async (t) => {
    const replies = [
        'isValue',
        'isValue',
        'isValue',
    ];
    
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            existingNames: [],
            contextLines: '',
            arrowSource: 'a => a > 0',
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'isValue';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-type-checker: reason traces a name taken from the shape', async (t) => {
    const trace = stub();
    
    await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            existingNames: [],
            contextLines: '',
            arrowSource: 'a => a > 0',
            simpleName: 'isPositive',
        },
    }], {
        trace,
    });
    
    const [[{source}]] = trace.args;
    const expected = 'mechanical';
    
    t.equal(source, expected);
    t.end();
});

test(`${RULE}: report: happy-checker`, (t) => {
    t.reportWithOptions('happy-checker', `Inline arrow passed to 'createChecker' — extract and name it 'isKnownMethod'`, {
        names: {
            '3:32': 'isKnownMethod',
        },
        source: readFixture('happy-checker'),
    });
    t.end();
});

test(`${RULE}: transform: happy-checker`, (t) => {
    transformNamed(t, 'happy-checker', {
        '3:32': 'isKnownMethod',
    });
    t.end();
});

test(`${RULE}: reason: prompt mentions createChecker`, async (t) => {
    const source = readFixture('happy-checker').replace('METHODS.has(name)', 'name');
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
    
    const generateOnce = stub().returns({
        name: 'isKnownMethod',
    });
    
    await plugin.reason(places, {
        generateOnce,
    });
    
    const [[{prompt}]] = generateOnce.args;
    const result = prompt
        .split('\n')
        .at(0);
    
    const expected = `Name the inline arrow passed to 'createChecker' below.`;
    
    t.equal(result, expected);
    t.end();
});
