import process from 'node:process';
import {createGenerateOnce} from '#cli-run';
import {getNamingSession} from '#session';
import {EXAMPLES} from './examples.js';
import {CASES} from './cases.js';
import {PUTOUT} from './putout.js';
import {evaluate, formatResults} from './eval.js';

const generateOnce = createGenerateOnce({
    loadSession: getNamingSession,
});

for (const cases of [CASES, PUTOUT]) {
    const results = await evaluate(cases, {
        generateOnce,
        examples: EXAMPLES,
    });
    
    process.stdout.write(formatResults(results));
}
