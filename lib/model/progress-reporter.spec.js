import {test, stub} from 'supertape';
import {createProgressReporter} from './progress-reporter.js';

test('progress-reporter: prints 0 percent on first call', (t) => {
    const write = stub();
    const report = createProgressReporter(write);
    
    report(0, 100);
    
    t.calledWith(write, ['\rningen: downloading model... 0%']);
    t.end();
});

test('progress-reporter: prints 50 percent at the half-way point', (t) => {
    const write = stub();
    const report = createProgressReporter(write);
    
    report(50, 100);
    
    t.calledWith(write, ['\rningen: downloading model... 50%']);
    t.end();
});

test('progress-reporter: does not print again for the same whole percent', (t) => {
    const write = stub();
    const report = createProgressReporter(write);
    
    report(500, 1000);
    report(501, 1000);
    
    t.calledCount(write, 1);
    t.end();
});

test('progress-reporter: prints again once the percent changes', (t) => {
    const write = stub();
    const report = createProgressReporter(write);
    
    report(50, 100);
    report(60, 100);
    
    t.calledCount(write, 2);
    t.end();
});

test('progress-reporter: done() always prints 100 percent', (t) => {
    const write = stub();
    const report = createProgressReporter(write);
    
    report.done();
    
    t.calledWith(write, ['\rningen: downloading model... 100%\n']);
    t.end();
});
