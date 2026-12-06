#!/usr/bin/env node

import {readFileSync, writeFileSync} from 'node:fs';
import process from 'node:process';
import {run} from '#cli-run';
import {parseArgs} from '#cli-parse-args';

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
} = parseArgs(args);

const {readFile, writeFile} = createIO();

const code = await run(paths, {
    fix,
    format,
    readFile,
    writeFile,
    log: write,
});

exit(code);

function createIO() {
    return {
        readFile: (path) => readFileSync(path, 'utf8'),
        writeFile: (path, source) => writeFileSync(path, source),
    };
}
