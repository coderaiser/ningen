import {test, stub} from 'supertape';
import {tryCatch} from 'try-catch';
import {readConfig} from '#cli-read-config';

const {stringify} = JSON;

test('lib/cli/read-config: ignore', (t) => {
    const readFile = stub().returns(stringify({
        ignore: ['lib/legacy'],
    }));
    
    const result = readConfig('/project', {
        readFile,
    });
    
    const expected = {
        ignore: ['lib/legacy'],
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/read-config: no file', (t) => {
    const readFile = stub().throws(Object.assign(Error('not found'), {
        code: 'ENOENT',
    }));
    
    const result = readConfig('/project', {
        readFile,
    });
    
    const expected = {};
    
    t.deepEqual(result, expected);
    t.end();
});

test('lib/cli/read-config: invalid JSON', (t) => {
    const readFile = stub().returns('{');
    
    const [error] = tryCatch(readConfig, '/project', {
        readFile,
    });
    
    t.match(error.message, '.ningen.json');
    t.end();
});

test('lib/cli/read-config: read error', (t) => {
    const readFile = stub().throws(Object.assign(Error('denied'), {
        code: 'EACCES',
    }));
    
    const [error] = tryCatch(readConfig, '/project', {
        readFile,
    });
    
    t.equal(error.message, 'denied');
    t.end();
});

test('lib/cli/read-config: default reader', (t) => {
    const result = readConfig(import.meta.dirname);
    const expected = {};
    
    t.deepEqual(result, expected);
    t.end();
});
