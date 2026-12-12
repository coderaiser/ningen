import {test} from 'supertape';
import {buildPrompt} from './prompt.js';

const build = (lastMethod) => buildPrompt({
    contextLines: 'const parentPath = `/${segments.slice(0, -1).join(\'/\')}`;',
    chainSource: `segments.slice(0, -1).join('/')`,
    lastMethod,
});

test('extract-chain-from-template-literal: prompt: includes the context lines', (t) => {
    t.match(build('join'), 'Context: const parentPath');
    t.end();
});

test('extract-chain-from-template-literal: prompt: includes the chain source', (t) => {
    t.match(build('join'), `Expression: segments.slice(0, -1).join('/')`);
    t.end();
});

test('extract-chain-from-template-literal: prompt: names the last method in the chain', (t) => {
    t.match(build('join'), `ends with a call to '.join(...)'`);
    t.end();
});

test('extract-chain-from-template-literal: prompt: omits the last-method line when there is none', (t) => {
    t.notMatch(build(undefined), 'ends with a call to');
    t.end();
});

test('extract-chain-from-template-literal: prompt: warns the result is not a predicate', (t) => {
    t.match(build('join'), 'not a predicate');
    t.end();
});

const buildWithAvoid = (avoid) => buildPrompt({
    contextLines: 'const parentPath = `/${segments.slice(0, -1).join(\'/\')}`;',
    chainSource: `segments.slice(0, -1).join('/')`,
    lastMethod: 'join',
    avoid,
});

test('extract-chain-from-template-literal: prompt: lists already taken names to avoid a repeat', (t) => {
    t.match(buildWithAvoid(['dir']), 'already taken');
    t.end();
});

test('extract-chain-from-template-literal: prompt: names the taken name to avoid', (t) => {
    t.match(buildWithAvoid(['dir']), 'dir');
    t.end();
});

test('extract-chain-from-template-literal: prompt: omits the avoid line when nothing is taken yet', (t) => {
    t.notMatch(build('join'), 'already taken');
    t.end();
});
