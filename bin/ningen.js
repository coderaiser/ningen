#!/usr/bin/env node

import {readFileSync, writeFileSync} from 'node:fs';
import process from 'node:process';
import {run} from './run.js';

const {argv, exit} = process;

const args = argv.slice(2);
const fix = args.includes('--fix');
const startsWithCheck = (a) => !a.startsWith('--');
const paths = args.filter(startsWithCheck);

const {readFile, writeFile} = createIO();

const code = await run(paths, {
    fix,
    readFile,
    writeFile,
});

exit(code);

function createIO() {
    return {
        readFile: (path) => readFileSync(path, 'utf8'),
        writeFile: (path, source) => writeFileSync(path, source),
    };
}
