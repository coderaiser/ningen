import {test} from 'supertape';
import {checkName, isVague} from '#kind';

test('ningen: kind: a flag name is not a transformation', (t) => {
    const result = checkName('isActive', {
        method: 'map',
        arrowSource: 'a => a.x',
        taken: new Set([]),
    });
    
    const expected = 'wrong kind';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: kind: padded name', (t) => {
    const result = checkName('getPathValue', {
        method: 'map',
        arrowSource: 'a => a.x',
        taken: new Set(['getPath']),
    });
    
    const expected = 'padded';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: kind: a suffix is fine when the stem is free', (t) => {
    const result = checkName('getPathValue', {
        method: 'map',
        arrowSource: 'a => a.x',
        taken: new Set([]),
    });
    
    t.notOk(result);
    t.end();
});

test('ningen: kind: a negated predicate has no not', (t) => {
    const result = checkName('isNotRemoved', {
        method: 'filter',
        arrowSource: 'a => !a.x',
        taken: new Set([]),
    });
    
    const expected = 'negated';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: kind: a predicate that is not negated can have not', (t) => {
    const result = checkName('isNotRemoved', {
        method: 'filter',
        arrowSource: 'a => a.x',
        taken: new Set([]),
    });
    
    t.notOk(result);
    t.end();
});

test('ningen: kind: taken name', (t) => {
    const result = checkName('getPath', {
        method: 'map',
        arrowSource: 'a => a.x',
        taken: new Set(['getPath']),
    });
    
    const expected = 'taken';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: kind: vague name', (t) => {
    const result = checkName('getItems', {
        method: 'map',
        arrowSource: 'a => a.x',
        taken: new Set([]),
    });
    
    const expected = 'vague';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: kind: vague variable name', (t) => {
    const result = isVague(['value']);
    
    t.ok(result);
    t.end();
});
