import {test, stub} from 'supertape';
import {ensureModelPath} from './ensure-model.js';

test('ensure-model: returns the cached path without downloading', async (t) => {
    const resolve = stub().returns('/cache/model.gguf');
    const download = stub();
    
    const modelPath = await ensureModelPath({
        resolve,
        download,
    });
    
    t.equal(modelPath, '/cache/model.gguf');
    t.end();
});

test('ensure-model: never calls download when the file is cached', async (t) => {
    const resolve = stub().returns('/cache/model.gguf');
    const download = stub();
    
    await ensureModelPath({
        resolve,
        download,
    });
    
    t.notCalled(download);
    t.end();
});

test(`ensure-model: downloads the plan's own model URI when nothing is cached`, async (t) => {
    const resolve = stub().returns(null);
    const downloader = {
        download: stub().returns('/cache/model.gguf'),
    };
    
    const download = stub().returns(downloader);
    const report = stub();
    
    report.done = stub();
    
    await ensureModelPath({
        resolve,
        download,
        report,
    });
    
    t.equal(download.args[0][0].modelUri, 'hf:bartowski/Qwen2.5-Coder-1.5B-Instruct-GGUF:Q4_K_M');
    t.end();
});

test('ensure-model: returns the downloaded path when nothing is cached', async (t) => {
    const resolve = stub().returns(null);
    const downloader = {
        download: stub().returns('/cache/model.gguf'),
    };
    
    const download = stub().returns(downloader);
    const report = stub();
    
    report.done = stub();
    
    const modelPath = await ensureModelPath({
        resolve,
        download,
        report,
    });
    
    t.equal(modelPath, '/cache/model.gguf');
    t.end();
});

test('ensure-model: forwards downloader progress to the reporter', async (t) => {
    const resolve = stub().returns(null);
    const downloader = {
        download: stub().returns('/cache/model.gguf'),
    };
    
    const download = stub().returns(downloader);
    const report = stub();
    
    report.done = stub();
    
    await ensureModelPath({
        resolve,
        download,
        report,
    });
    const {onProgress} = download.args[0][0];
    
    onProgress({
        downloadedSize: 50,
        totalSize: 100,
    });
    
    t.calledWith(report, [50, 100]);
    t.end();
});

test('ensure-model: calls report.done once the download finishes', async (t) => {
    const resolve = stub().returns(null);
    const downloader = {
        download: stub().returns('/cache/model.gguf'),
    };
    
    const download = stub().returns(downloader);
    const report = stub();
    
    report.done = stub();
    
    await ensureModelPath({
        resolve,
        download,
        report,
    });
    
    t.calledCount(report.done, 1);
    t.end();
});
