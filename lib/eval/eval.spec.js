import {test, stub} from 'supertape';
import {RETRY_BUDGET} from '#cli-run';
import {CASES} from './cases.js';
import {EXAMPLES} from './examples.js';
import {PUTOUT} from './putout.js';
import {HOLDOUT} from './holdout.js';
import {evaluate, formatResults} from './eval.js';

const getFields = ({name, arrow}) => [name, arrow];
const isBlank = (field) => !field;
const isUnnamed = ({name}) => !name;
const extractId = ({id}) => id;
const SOURCE = `const findCallbacks = (items) => items.filter((path) => path.isArrowFunctionExpression());`;

test('ningen: eval: evaluate: accepted name', async (t) => {
    const readFixture = stub().returns(SOURCE);
    const generateOnce = stub().resolves({
        name: 'isArrow',
    });
    
    const result = await evaluate([
        [
            'arrow',
            ['isArrow'],
        ],
    ], {
        readFixture,
        generateOnce,
    });
    
    const expected = [{
        id: 'arrow',
        name: 'isArrow',
        ok: true,
        sameVerb: true,
    }];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: eval: evaluate: not accepted name', async (t) => {
    const readFixture = stub().returns(SOURCE);
    const generateOnce = stub().resolves({
        name: 'isThing',
    });
    
    const [{ok}] = await evaluate([
        [
            'arrow',
            ['isArrow'],
        ],
    ], {
        readFixture,
        generateOnce,
    });
    
    t.notOk(ok);
    t.end();
});

test('ningen: eval: evaluate: reads the fixture of a case', async (t) => {
    const [result] = await evaluate([
        [
            'arrow',
            ['isArrow'],
        ],
    ], {
        generateOnce: stub().resolves({
            name: 'isArrow',
        }),
    });
    
    t.ok(result.ok);
    t.end();
});

test('ningen: eval: formatResults', (t) => {
    const result = formatResults([{
        id: 'arrow',
        name: 'isArrow',
        ok: true,
        sameVerb: true,
    }, {
        id: 'tuple',
        name: null,
        ok: false,
    }]);
    
    const expected = '✅ arrow: isArrow\n❌ tuple: null\n1/2\nsame first word: 1/2\n';
    
    t.equal(result, expected);
    t.end();
});

test('ningen: eval: evaluate: retries as many times as the cli', async (t) => {
    const generateOnce = stub().resolves({
        name: 'arrowThing',
    });
    
    await evaluate([
        [
            'arrow',
            ['isArrow'],
        ],
    ], {
        generateOnce,
    });
    
    t.equal(generateOnce.callCount, RETRY_BUDGET);
    t.end();
});

test('ningen: eval: every case asks the model for its name', async (t) => {
    const results = await evaluate([...CASES, ...PUTOUT, ...HOLDOUT], {
        generateOnce: stub().resolves({
            name: 'checkAny',
        }),
    });
    
    const result = results
        .filter(isUnnamed)
        .map(extractId);
    
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});

test('ningen: eval: evaluate: no examples from the file of a case', async (t) => {
    const generateOnce = stub().resolves({
        name: 'isArrow',
    });
    
    const own = {
        file: 'a.js',
        name: 'isOwn',
        arrow: '(a) => a',
    };
    
    const other = {
        file: 'b.js',
        name: 'isOther',
        arrow: '(b) => b',
    };
    
    await evaluate([
        [
            'arrow',
            ['isArrow'],
            'a.js',
        ],
    ], {
        generateOnce,
        examples: [
            own,
            other,
            other,
            other,
        ],
    });
    
    const [[{prompt}]] = generateOnce.args;
    
    t.notMatch(prompt, 'isOwn');
    t.end();
});

test('ningen: eval: every example has a name and an arrow', (t) => {
    const result = EXAMPLES
        .flatMap(getFields)
        .filter(isBlank);
    
    const expected = [];
    
    t.deepEqual(result, expected);
    t.end();
});
