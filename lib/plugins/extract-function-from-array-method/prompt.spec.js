import {test} from 'supertape';
import {buildPrompt} from './prompt.js';

const build = (method) => buildPrompt({
    contextLines: 'const kept = items.filter((x) => x > 0);',
    arrowSource: '(x) => x > 0',
    method,
});

test('extract-function-from-array-method: prompt: names the method', (t) => {
    t.match(build('filter'), `passed to 'filter'`);
    t.end();
});

test('extract-function-from-array-method: prompt: includes the context lines', (t) => {
    t.match(build('filter'), 'Context: const kept = items.filter((x) => x > 0);');
    t.end();
});

test('extract-function-from-array-method: prompt: includes the arrow source', (t) => {
    t.match(build('filter'), 'Arrow: (x) => x > 0');
    t.end();
});

test('extract-function-from-array-method: prompt: filter is guided as a predicate', (t) => {
    t.match(build('filter'), 'predicate');
    t.end();
});

test('extract-function-from-array-method: prompt: map is guided as not a predicate', (t) => {
    t.match(build('map'), 'not a predicate');
    t.end();
});

test('extract-function-from-array-method: prompt: verb always comes first', (t) => {
    t.match(build('filter'), 'The verb always comes first');
    t.end();
});
