import {test} from 'supertape';
import {montag} from 'montag';
import {
    collectExamples,
    pickExamples,
} from '#style';

test('ningen: style: collect: named arrow with the method it is passed to', (t) => {
    const source = 'const isA = (a) => a.a;\nlist.filter(isA);\n';
    const result = collectExamples(source);
    
    const expected = [{
        name: 'isA',
        arrow: '(a) => a.a',
        method: 'filter',
    }];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: style: collect: skips an arrow that is not a callback', (t) => {
    const source = montag`
        export const getA = ({a}) => a;
        export const replaceAll = () => ({});
        emitter.on(getA);
    `;
    
    const result = collectExamples(source);
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: style: collect: createTypeChecker callback', (t) => {
    const source = [
        'const isA = (a) => a.a;',
        `createTypeChecker([['+: node', isA]]);`,
    ].join('\n');
    
    const [{method}] = collectExamples(source);
    
    t.equal(method, 'createTypeChecker');
    t.end();
});

test('ningen: style: collect: typescript', (t) => {
    const [{name}] = collectExamples('const getA = (a: string) => a;\nlist.map(getA);\n', {
        isTS: true,
    });
    
    t.equal(name, 'getA');
    t.end();
});

test('ningen: style: collect: skips what is not a short named verb arrow', (t) => {
    const source = [
        'const value = (a) => a;',
        'const getBlock = (a) => { return a; };',
        'const getCurried = (a) => (b) => a + b;',
        'const getNumber = 5;',
        `const getLong = (a) => a + '${'x'.repeat(200)}';`,
        'let getNothing;',
        'function getDeclared() {}',
        'export default 1;',
        'list.map(value).map(getBlock).map(getCurried).map(getNumber).map(getLong);',
        'list.map(getNothing).map(getDeclared);',
    ].join('\n');
    
    const result = collectExamples(source);
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

const getName = ({name}) => name;

const example = (name, arrow, method) => ({
    name,
    arrow,
    method,
});

const EXAMPLES = [
    example('getA', '(a) => a.a', 'map'),
    example('getB', '(a) => a.b', 'map'),
    example('isC', '(path) => path.isProgram()', 'filter'),
    example('isD', '(path) => path.isStatement()', 'some'),
    example('isE', '(path) => path.isClass()', 'createTypeChecker'),
    example('getF', '(a) => a.f', 'map'),
];

test('ningen: style: pick: the closest one is the last', (t) => {
    const picked = pickExamples(EXAMPLES, {
        arrowSource: '(path) => path.isFunction()',
        method: 'filter',
    });
    
    t.equal(picked.at(-1).name, 'isC');
    t.end();
});

test('ningen: style: pick: a predicate place gets only predicate examples', (t) => {
    const picked = pickExamples(EXAMPLES, {
        arrowSource: 'a => a',
        method: 'every',
    });
    
    const result = picked
        .map(getName)
        .toSorted();
    
    const expected = [
        'isC',
        'isD',
        'isE',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: style: pick: no more than six', (t) => {
    const many = Array.from({
        length: 10,
    }, () => EXAMPLES[0]);
    
    const picked = pickExamples(many, {
        arrowSource: 'a => a',
        method: 'map',
    });
    
    t.equal(picked.length, 6);
    t.end();
});

test('ningen: style: pick: too few to show a style', (t) => {
    const result = pickExamples(EXAMPLES.slice(1), {
        arrowSource: 'a => a',
    });
    
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: style: collect: createChecker callback', (t) => {
    const source = [
        'const isA = (a) => a.a;',
        `createChecker([['+: node', isA]]);`,
    ].join('\n');
    
    const [{method}] = collectExamples(source);
    
    t.equal(method, 'createTypeChecker');
    t.end();
});
