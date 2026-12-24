import {readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {stub} from 'supertape';
import {createTest} from '@putout/test';
import {parse, findPlaces} from 'putout';
import * as plugin from '#chain-plugin';

const RULE = 'extract-chain-from-template-literal';
const here = dirname(import.meta.filename);
const fixturePath = (name) => join(here, 'fixture', `${name}.js`);
const readFixture = (name) => readFileSync(fixturePath(name), 'utf8');

const test = createTest(import.meta.url, {
    plugins: [
        [RULE, plugin],
    ],
});

const findPlacesIn = (source) => findPlaces(parse(source), {
    plugins: [
        [RULE, plugin],
    ],
    rules: {
        [RULE]: ['on', {
            source,
        }],
    },
});

test('extract-chain-from-template-literal: find pass sets contextLines, chainSource, lastMethod, existingNames', (t) => {
    const source = readFixture('chain');
    const [place] = findPlacesIn(source);
    
    t.deepEqual(place.message, {
        contextLines: 'const parentPath = `/${segments\n    .slice(0, -1)\n    .join(\'/\')}`;',
        chainSource: `segments.slice(0, -1).join('/')`,
        lastMethod: 'join',
        existingNames: ['parentPath'],
    });
    t.end();
});

test('extract-chain-from-template-literal: existingNames includes free names from an enclosing function', (t) => {
    const source = readFixture('closure');
    const [place] = findPlacesIn(source);
    
    t.deepEqual(place.message.existingNames, ['parentOf', 'segments']);
    t.end();
});

test('extract-chain-from-template-literal: too-shallow', (t) => {
    t.noReport('too-shallow');
    t.end();
});

test('extract-chain-from-template-literal: not-a-call', (t) => {
    t.noReport('not-a-call');
    t.end();
});

test('extract-chain-from-template-literal: multiple-expressions', (t) => {
    t.noReport('multiple-expressions');
    t.end();
});

test('extract-chain-from-template-literal: no-expression', (t) => {
    t.noReport('no-expression');
    t.end();
});

test('extract-chain-from-template-literal: chain', (t) => {
    t.transformWithOptions('chain', {
        names: {
            '1:23': 'dir',
        },
        source: readFixture('chain'),
    });
    t.end();
});

test('extract-chain-from-template-literal: closure', (t) => {
    t.transformWithOptions('closure', {
        names: {
            '3:15': 'dir',
        },
        source: readFixture('closure'),
    });
    t.end();
});

test('extract-chain-from-template-literal: arrow: expression body becomes a block, so the declaration stays in scope', (t) => {
    t.transformWithOptions('arrow', {
        names: {
            '1:39': 'encodedString',
        },
        source: readFixture('arrow'),
    });
    t.end();
});

test('extract-chain-from-template-literal: arrow-block: block body already has statements, so the declaration is inserted before the statement', (t) => {
    t.transformWithOptions('arrow-block', {
        names: {
            '2:15': 'dir',
        },
        source: readFixture('arrow-block'),
    });
    t.end();
});

test('extract-chain-from-template-literal: arrow-default: chain in a parameter default is not in the body, so it is hoisted before the statement', (t) => {
    t.transformWithOptions('arrow-default', {
        names: {
            '1:25': 'dir',
        },
        source: readFixture('arrow-default'),
    });
    t.end();
});

test('extract-chain-from-template-literal: unnamed', (t) => {
    t.noTransformWithOptions('unnamed', {
        names: {},
        source: readFixture('unnamed'),
    });
    t.end();
});

test(`extract-chain-from-template-literal: report mode with options.names prints a human-readable message`, (t) => {
    t.reportWithOptions('chain', `Inline chained expression in template literal — extract and name it 'dir'`, {
        names: {
            '1:23': 'dir',
        },
        source: readFixture('chain'),
    });
    t.end();
});

test('extract-chain-from-template-literal: reason picks the model name when it is free', async (t) => {
    const generateOnce = stub().returns({
        name: 'dir',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 21,
        },
        message: {
            chainSource: `segments.slice(0, -1).join('/')`,
            lastMethod: 'join',
            contextLines: 'const parentPath = `/${segments.slice(0, -1).join(\'/\')}`;',
            existingNames: ['parentPath'],
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:21');
    const expected = 'dir';
    
    t.equal(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason retries when the model proposes a taken name', async (t) => {
    const pool = [
        'parentPath',
        'dir',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 21,
        },
        message: {
            chainSource: `segments.slice(0, -1).join('/')`,
            lastMethod: 'join',
            contextLines: 'const parentPath = `/${segments.slice(0, -1).join(\'/\')}`;',
            existingNames: ['parentPath'],
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = {
        name: names.get('1:21'),
        callCount: generateOnce.callCount,
    };
    
    const expected = {
        name: 'dir',
        callCount: 2,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason gives up a place after exhausting the retry budget', async (t) => {
    const generateOnce = stub().returns({
        name: 'parentPath',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 21,
        },
        message: {
            chainSource: `segments.slice(0, -1).join('/')`,
            lastMethod: 'join',
            contextLines: 'const parentPath = `/${segments.slice(0, -1).join(\'/\')}`;',
            existingNames: ['parentPath'],
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
        retryBudget: 2,
    });
    
    const result = {
        has: names.has('1:21'),
        callCount: generateOnce.callCount,
    };
    
    const expected = {
        has: false,
        callCount: 2,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason avoids a name already chosen earlier in the same run', async (t) => {
    const generateOnce = stub().returns({
        name: 'dir',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            chainSource: `a.slice(0, -1).join('/')`,
            lastMethod: 'join',
            contextLines: 'line one',
            existingNames: [],
        },
    }, {
        position: {
            line: 2,
            column: 0,
        },
        message: {
            chainSource: `b.slice(0, -1).join('/')`,
            lastMethod: 'join',
            contextLines: 'line two',
            existingNames: [],
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
        retryBudget: 1,
    });
    
    const result = {
        first: names.get('1:0'),
        second: names.has('2:0'),
    };
    
    const expected = {
        first: 'dir',
        second: false,
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason tells the model which name is taken', async (t) => {
    const generateOnce = async ({prompt}) => ({
        name: prompt.includes('You already answered dir') ? 'parentDir' : 'dir',
    });
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            chainSource: 'a.b().c()',
            lastMethod: 'c',
            contextLines: 'a',
            existingNames: ['dir'],
        },
    }], {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'parentDir';
    
    t.equal(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason: trace: every reply and why it is rejected', async (t) => {
    const source = 'const url = 1;\nconst a = `${b.trim().toLowerCase()}`;';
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
    
    const replies = ['', 'url', 'name'];
    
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
        'empty',
        'taken',
        null,
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason does not accept a padded name', async (t) => {
    const replies = [
        'dirValue',
        'parent',
    ];
    
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            chainSource: 'a.b().c()',
            lastMethod: 'c',
            contextLines: '',
            existingNames: ['dir'],
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'parent';
    
    t.equal(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason asks again for a vague name', async (t) => {
    const replies = [
        'value',
        'parent',
    ];
    
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            chainSource: 'a.b().c()',
            lastMethod: 'c',
            contextLines: '',
            existingNames: ['dir'],
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'parent';
    
    t.equal(result, expected);
    t.end();
});

test('extract-chain-from-template-literal: reason keeps a vague name when there is no other', async (t) => {
    const replies = [
        'value',
        'value',
        'value',
    ];
    
    let call = 0;
    
    const names = await plugin.reason([{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            chainSource: 'a.b().c()',
            lastMethod: 'c',
            contextLines: '',
            existingNames: ['dir'],
        },
    }], {
        generateOnce: () => ({
            name: replies[call++],
        }),
    });
    
    const result = names.get('1:0');
    const expected = 'value';
    
    t.equal(result, expected);
    t.end();
});
