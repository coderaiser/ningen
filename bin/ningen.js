#!/usr/bin/env node

import {
    appendFileSync,
    readFileSync,
    writeFileSync,
} from 'node:fs';
import process from 'node:process';
import {keypress} from '@putout/cli-keypress';
import {run} from '#cli-run';
import {parseArgs} from '#cli-parse-args';
import {readConfig} from '#cli-read-config';

const {
    argv,
    exit,
    stdout,
} = process;

const write = stdout.write.bind(stdout);

const args = argv.slice(2);
const {
    fix,
    format,
    paths,
    trace,
} = parseArgs(args);

const {readFile, writeFile} = createIO();
const {isStop} = keypress();
const {ignore} = readConfig(process.cwd());

const writeTrace = trace ? createTraceWriter('.ningen-trace.jsonl') : null;

const code = await run(paths, {
    fix,
    format,
    readFile,
    writeFile,
    log: write,
    writeTrace,
    isStop,
    ignore,
});

exit(code);

function createIO() {
    return {
        readFile: (path) => readFileSync(path, 'utf8'),
        writeFile: (path, source) => writeFileSync(path, source),
    };
}

function createTraceWriter(path) {
    writeFileSync(path, '');
    return (entry) => appendFileSync(path, `${JSON.stringify(entry)}\n`);
}
