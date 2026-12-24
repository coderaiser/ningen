import {test} from 'supertape';
import {simpleNameOf} from '#simple';

test('ningen: simple: map: destructured property as it is', (t) => {
    const result = simpleNameOf('({value}) => value', 'map');
    const expected = 'getValue';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: flatMap: member of a parameter', (t) => {
    const result = simpleNameOf('(a) => a.rule', 'flatMap');
    const expected = 'getRule';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: map: a flag member says nothing', (t) => {
    const result = simpleNameOf('(a) => a.isActive', 'map');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: map: the parameter itself says nothing', (t) => {
    const result = simpleNameOf('(a) => a', 'map');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: map: member of another object says nothing', (t) => {
    const result = simpleNameOf('(a) => b.rule', 'map');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: map: computed member says nothing', (t) => {
    const result = simpleNameOf('(a) => a[key]', 'map');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: greater than zero', (t) => {
    const result = simpleNameOf('(x) => x > 0', 'filter');
    const expected = 'isPositive';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: some: less than zero', (t) => {
    const result = simpleNameOf('x => x < 0', 'some');
    const expected = 'isNegative';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: every: even', (t) => {
    const result = simpleNameOf('(x) => x % 2 === 0', 'every');
    const expected = 'isEven';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: find: odd', (t) => {
    const result = simpleNameOf('(x) => x % 2 !== 0', 'find');
    const expected = 'isOdd';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: filter: null', (t) => {
    const result = simpleNameOf('(x) => x === null', 'filter');
    const expected = 'isNull';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: createTypeChecker: typeof', (t) => {
    const result = simpleNameOf(`(a) => typeof a === 'string'`, 'createTypeChecker');
    const expected = 'isString';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: filter: typeof of another value', (t) => {
    const result = simpleNameOf(`(a) => typeof b === 'string'`, 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: comparison of two values', (t) => {
    const result = simpleNameOf('(a, b) => a > b', 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: toSorted: compare by a member', (t) => {
    const result = simpleNameOf('(a, b) => a.age - b.age', 'toSorted');
    const expected = 'compareAge';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: sort: compare by different members', (t) => {
    const result = simpleNameOf('(a, b) => a.age - b.size', 'sort');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: reduce: add the next item', (t) => {
    const result = simpleNameOf('(sum, price) => sum + price', 'reduce');
    const expected = 'addPrice';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: reduce: multiply the next item', (t) => {
    const result = simpleNameOf('(all, factor) => all * factor', 'reduce');
    const expected = 'multiplyFactor';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: reduce: short parameter says nothing', (t) => {
    const result = simpleNameOf('(a, b) => a + b', 'reduce');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: replace: unknown method', (t) => {
    const result = simpleNameOf('(a) => a.rule', 'replace');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: every: parity of another number', (t) => {
    const result = simpleNameOf('(x) => x % 3 === 0', 'every');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: sort: a sum is not a comparison', (t) => {
    const result = simpleNameOf('(a, b) => a.age + b.age', 'sort');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: some: between two positions', (t) => {
    const result = simpleNameOf('({node}) => node.start > end && node.start < start', 'some');
    const expected = 'isBetween';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: filter: between, upper bound first', (t) => {
    const result = simpleNameOf('(x) => x <= max && x >= min', 'filter');
    const expected = 'isBetween';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: every: between, value on the right', (t) => {
    const result = simpleNameOf('(x) => min < x && x < max', 'every');
    const expected = 'isBetween';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: simple: filter: two lower bounds', (t) => {
    const result = simpleNameOf('(x) => x > a && x > b', 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: bounds of different values', (t) => {
    const result = simpleNameOf('({a, b}) => a > min && b < max', 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: bounds of an outer value', (t) => {
    const result = simpleNameOf('(x) => y > min && y < max', 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: either side', (t) => {
    const result = simpleNameOf('(x) => x > min || x < max', 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: not a comparison', (t) => {
    const result = simpleNameOf('(x) => x.a && x < max', 'filter');
    
    t.notOk(result);
    t.end();
});

test('ningen: simple: filter: computed items are not one value', (t) => {
    const result = simpleNameOf('(x) => x[0].a > min && x[1].a < max', 'filter');
    
    t.notOk(result);
    t.end();
});
