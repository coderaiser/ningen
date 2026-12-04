#!/usr/bin/env node

import {readFileSync, writeFileSync} from 'node:fs';
import process from 'node:process';
import {run} from './run.js';

const {argv, exit} = process;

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
});

exit(code);

function createIO() {
    return {
        readFile: (path) => readFileSync(path, 'utf8'),
        writeFile: (path, source) => writeFileSync(path, source),
    };
}

function parseArgs(args) {
    const paths = [];
    let fix = false;
    let format;
    
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        
        if (arg === '--fix') {
            fix = true;
            continue;
        }
        
        if (arg === '-f' || arg === '--format') {
            format = args[i + 1];
            i++;
            continue;
        }
        
        if (arg.startsWith('--format=')) {
            format = arg.slice('--format='.length);
            continue;
        }
        
        if (arg.startsWith('-'))
            continue;
        
        paths.push(arg);
    }
    
    return {
        fix,
        format,
        paths,
    };
}
