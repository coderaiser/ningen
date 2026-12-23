import {test} from 'supertape';
import {buildPrompt} from './prompt.js';

const build = (avoid) => buildPrompt({
    contextLines: 'context line',
    arrowSource: '(a) => a',
    avoid,
});

test('extract-function-from-type-checker: prompt: includes the arrow source', (t) => {
    t.match(build(), 'Arrow: (a) => a');
    t.end();
});

test('extract-function-from-type-checker: prompt: includes the context', (t) => {
    t.match(build(), 'Context: context line');
    t.end();
});

test('extract-function-from-type-checker: prompt: lists taken names', (t) => {
    t.match(build(['isRoot']), 'already taken');
    t.end();
});

test('extract-function-from-type-checker: prompt: omits the taken line', (t) => {
    t.notMatch(build(), 'already taken');
    t.end();
});
