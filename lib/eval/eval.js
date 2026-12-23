import {readFileSync} from 'node:fs';
import {RETRY_BUDGET} from '#cli-run';
import {ningen} from '#ningen';

const readCaseFixture = (id) => readFileSync(new URL(`fixture/${id}.js`, import.meta.url), 'utf8');

const firstWordOf = (name) => name?.split(/(?=[A-Z])/).at(0);

export const evaluate = async (cases, overrides = {}) => {
    const {
        generateOnce,
        readFixture = readCaseFixture,
    } = overrides;
    
    const results = [];
    
    for (const [id, accepted] of cases) {
        const names = [];
        const trace = ({name}) => names.push(name);
        
        await ningen(readFixture(id), {
            generateOnce,
            trace,
            retryBudget: RETRY_BUDGET,
        });
        
        const [name = null] = names;
        
        results.push({
            id,
            name,
            ok: accepted.includes(name),
            sameVerb: accepted
                .map(firstWordOf)
                .includes(firstWordOf(name)),
        });
    }
    
    return results;
};

const formatResult = ({id, name, ok}) => `${ok ? '✅' : '❌'} ${id}: ${name}`;
const isPassed = ({ok}) => ok;
const isSameVerb = ({sameVerb}) => sameVerb;

export const formatResults = (results) => [
    ...results.map(formatResult),
    `${results.filter(isPassed).length}/${results.length}`,
    `same first word: ${results.filter(isSameVerb).length}/${results.length}`,
    '',
].join('\n');
