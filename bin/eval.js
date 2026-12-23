import process from 'node:process';
import {createGenerateOnce} from '#cli-run';
import {getNamingSession} from '#session';
import {CASES} from '../lib/eval/cases.js';
import {evaluate, formatResults} from '../lib/eval/eval.js';

const generateOnce = createGenerateOnce({
    loadSession: getNamingSession,
});

const results = await evaluate(CASES, {
    generateOnce,
});

process.stdout.write(formatResults(results));
