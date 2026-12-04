import {test} from 'supertape';
import {parseArgs} from './parse-args.js';

test('lib/cli/parse-args: no flags, only paths', (t) => {
    const result = parseArgs(['src', 'bin']);
    const expected = {
        fix: false,
        format: undefined,
        paths: ['src', 'bin'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/parse-args: --fix', (t) => {
    const result = parseArgs(['src', '--fix']);
    const expected = {
        fix: true,
        format: undefined,
        paths: ['src'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/parse-args: -f', (t) => {
    const result = parseArgs(['src', '-f', 'progress-bar']);
    const expected = {
        fix: false,
        format: 'progress-bar',
        paths: ['src'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/parse-args: --format', (t) => {
    const result = parseArgs(['src', '--format', 'codeframe']);
    const expected = {
        fix: false,
        format: 'codeframe',
        paths: ['src'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/parse-args: --format=', (t) => {
    const result = parseArgs(['src', '--format=json']);
    const expected = {
        fix: false,
        format: 'json',
        paths: ['src'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/parse-args: when -f is passed more than once, the last one wins', (t) => {
    const result = parseArgs([
        'src',
        '-f',
        'dump',
        '-f',
        'json',
    ]);
    
    const expected = {
        fix: false,
        format: 'json',
        paths: ['src'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/parse-args: paths can come after the flags', (t) => {
    const result = parseArgs([
        '--fix',
        '-f',
        'dump',
        'src',
        'bin',
    ]);
    
    const expected = {
        fix: true,
        format: 'dump',
        paths: ['src', 'bin'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});
