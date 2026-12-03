import process from 'node:process';

export const createProgressReporter = (write = process.stdout.write.bind(process.stdout)) => {
    let lastPercent = -1;
    
    const report = (done, total) => {
        const percent = Math.floor(done / total * 100);
        
        if (percent === lastPercent)
            return;
        
        lastPercent = percent;
        write(`\rningen: downloading model... ${percent}%`);
    };
    
    report.done = () => {
        write('\rningen: downloading model... 100%\n');
    };
    
    return report;
};
