import {test} from 'supertape';
import {
    collectExamples,
    pickExamples,
    buildExamplesPrompt,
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

test('ningen: style: collect: exported arrow with no method', (t) => {
    const [{method}] = collectExamples('export const getA = ({a}) => a;\n');
    
    t.notOk(method);
    t.end();
});

test('ningen: style: collect: typescript', (t) => {
    const [{name}] = collectExamples('const getA = (a: string) => a;\n', {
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
    ].join('\n');
    
    const result = collectExamples(source);
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

const example = (name, arrow, method) => ({
    name,
    arrow,
    method,
});

const EXAMPLES = [
    example('getA', '(a) => a.a', 'map'),
    example('getB', '(a) => a.b', 'map'),
    example('isC', '(path) => path.isProgram()', 'filter'),
];

test('ningen: style: pick: the closest one is the last', (t) => {
    const picked = pickExamples(EXAMPLES, {
        arrowSource: '(path) => path.isFunction()',
        method: 'filter',
    });
    
    t.equal(picked.at(-1).name, 'isC');
    t.end();
});

test('ningen: style: pick: no more than six', (t) => {
    const many = Array.from({
        length: 10,
    }, () => EXAMPLES[0]);
    
    const picked = pickExamples(many, {
        arrowSource: 'a => a',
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

test('ningen: style: prompt ends with the arrow to name', (t) => {
    const prompt = buildExamplesPrompt({
        examples: EXAMPLES.slice(0, 1),
        arrowSource: '(a) =>\n    a.c',
    });
    
    const expected = 'Function: (a) => a.a\nName: getA\nFunction: (a) => a.c\nName:';
    const result = prompt.endsWith(expected);
    
    t.ok(result);
    t.end();
});

test('ningen: style: prompt: rejected names', (t) => {
    const prompt = buildExamplesPrompt({
        examples: EXAMPLES,
        arrowSource: 'a => a',
        rejected: ['getA'],
    });
    
    const result = prompt.startsWith('Do not answer: getA.\n');
    
    t.ok(result);
    t.end();
});
