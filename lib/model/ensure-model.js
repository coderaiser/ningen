import {
    createModelDownloader,
    resolveModelFile,
} from 'node-llama-cpp';
import {createProgressReporter} from './progress-reporter.js';

export const MODEL_URI = 'hf:bartowski/Phi-3.5-mini-instruct-GGUF:Q4_K_M';

export const ensureModelPath = async (overrides = {}) => {
    const {
        resolve = resolveModelFile,
        download = createModelDownloader,
        report = createProgressReporter(),
    } = overrides;
    
    const existingPath = await resolve(MODEL_URI);
    
    if (existingPath)
        return existingPath;
    
    const downloader = await download({
        modelUri: MODEL_URI,
        onProgress: ({downloadedSize, totalSize}) => report(downloadedSize, totalSize),
    });
    
    const modelPath = await downloader.download();
    
    report.done();
    
    return modelPath;
};
