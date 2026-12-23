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

const buildWithAvoid = (avoid) => buildPrompt({
    contextLines: 'const kept = items.filter((x) => x > 0);',
    arrowSource: '(x) => x > 0',
    method: 'filter',
    avoid,
});

test('extract-function-from-array-method: prompt: lists already taken names to avoid a repeat', (t) => {
    t.match(buildWithAvoid(['isPositive']), 'already taken');
    t.end();
});

test('extract-function-from-array-method: prompt: names the taken name to avoid', (t) => {
    t.match(buildWithAvoid(['isPositive']), 'isPositive');
    t.end();
});

test('extract-function-from-array-method: prompt: omits the avoid line when nothing is taken yet', (t) => {
    t.notMatch(build('filter'), 'already taken');
    t.end();
});

test('extract-function-from-array-method: prompt: reduce is guided as a combination', (t) => {
    t.match(build('reduce'), 'combines');
    t.end();
});

test('extract-function-from-array-method: prompt: sort is guided as a comparison', (t) => {
    t.match(build('sort'), 'compareByAge');
    t.end();
});

test('extract-function-from-array-method: prompt: toSorted is guided as a comparison', (t) => {
    t.match(build('toSorted'), 'compareByAge');
    t.end();
});

test('extract-function-from-array-method: prompt: replace is guided as a replacement', (t) => {
    t.match(build('replace'), 'replaces a match');
    t.end();
});

test('extract-function-from-array-method: prompt: replaceAll is guided as a replacement', (t) => {
    t.match(build('replaceAll'), 'replaces a match');
    t.end();
});
