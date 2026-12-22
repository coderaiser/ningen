import {test} from 'supertape';
import {tryToCatch} from 'try-to-catch';

test('ningen: dependencies: node-llama-cpp: import', async (t) => {
    const [error] = await tryToCatch(async () => await import('node-llama-cpp'));
    
    t.notOk(error);
    t.end();
});
