import process from 'node:process';
import {createGenerateOnce} from '#cli-run';
import {getNamingSession} from '#session';
import {EXAMPLES} from './examples.js';
import {collectProjectExamples} from './collect.js';
import {CASES} from './cases.js';
import {PUTOUT} from './putout.js';
import {HOLDOUT} from './holdout.js';
import {evaluate, formatResults} from './eval.js';

const generateOnce = createGenerateOnce({
    loadSession: getNamingSession,
});

const [dir] = process.argv.slice(2);
const examples = dir ? await collectProjectExamples(dir) : EXAMPLES;

for (const cases of [CASES, PUTOUT, HOLDOUT]) {
    const results = await evaluate(cases, {
        generateOnce,
        examples,
    });
    
    process.stdout.write(formatResults(results));
}
