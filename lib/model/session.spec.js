import {test, stub} from 'supertape';
import {tryToCatch} from 'try-to-catch';
import {LlamaLogLevel} from 'node-llama-cpp';
import {createSessionFactory} from '#session';

const createDeps = () => {
    const context = {
        getSequence: stub().returns('sequence'),
    };
    
    const model = {
        createContext: stub().returns(context),
    };
    
    const llama = {
        loadModel: stub().returns(model),
    };
    
    return {
        ensurePath: stub().returns('/cache/model.gguf'),
        loadLlama: stub().returns(llama),
        createSession: stub().returns('session'),
    };
};

test('session: resolves a session on the first call', async (t) => {
    const getNamingSession = createSessionFactory(createDeps());
    
    const session = await getNamingSession();
    
    t.ok(session);
    t.end();
});

test('session: two concurrent calls resolve the same instance', async (t) => {
    const getNamingSession = createSessionFactory(createDeps());
    
    const [first, second] = await Promise.all([
        getNamingSession(),
        getNamingSession(),
    ]);
    
    t.equal(first, second);
    t.end();
});

test('session: ensurePath runs once across two concurrent calls', async (t) => {
    const deps = createDeps();
    const getNamingSession = createSessionFactory(deps);
    
    await Promise.all([
        getNamingSession(),
        getNamingSession(),
    ]);
    
    t.calledCount(deps.ensurePath, 1);
    t.end();
});

test('session: loadLlama runs once across two concurrent calls', async (t) => {
    const deps = createDeps();
    const getNamingSession = createSessionFactory(deps);
    
    await Promise.all([
        getNamingSession(),
        getNamingSession(),
    ]);
    
    t.calledCount(deps.loadLlama, 1);
    t.end();
});

test('session: loadLlama runs quiet: only errors, no progress logs about the binary', async (t) => {
    const deps = createDeps();
    const getNamingSession = createSessionFactory(deps);
    
    await getNamingSession();
    const args = [{
        logLevel: LlamaLogLevel.error,
        progressLogs: false,
    }];
    
    t.calledWith(deps.loadLlama, args);
    t.end();
});

test('session: createContext is called with a bounded context size', async (t) => {
    const createContext = stub().returns({
        getSequence: stub().returns('sequence'),
    });
    
    const model = {
        createContext,
    };
    
    const llama = {
        loadModel: stub().returns(model),
    };
    
    const getNamingSession = createSessionFactory({
        ensurePath: stub().returns('/cache/model.gguf'),
        loadLlama: stub().returns(llama),
        createSession: stub().returns('session'),
    });
    
    await getNamingSession();
    const args = [{
        contextSize: 4096,
    }];
    
    t.calledWith(createContext, args);
    t.end();
});

test('session: a call after the first still returns the already-settled instance', async (t) => {
    const getNamingSession = createSessionFactory(createDeps());
    
    const first = await getNamingSession();
    const second = await getNamingSession();
    
    t.equal(first, second);
    t.end();
});

class StubSession {
    constructor(options) {
        this.options = options;
    }
}

test('session: the default createSession builds an instance of Session', async (t) => {
    const deps = createDeps();
    
    delete deps.createSession;
    
    const getNamingSession = createSessionFactory({
        ...deps,
        Session: StubSession,
    });
    
    const session = await getNamingSession();
    
    t.ok(session instanceof StubSession);
    t.end();
});

const createFlakyEnsurePath = () => {
    let callCount = 0;
    
    const ensurePath = async () => {
        ++callCount;
        
        if (callCount === 1)
            throw Error('offline');
        
        return '/cache/model.gguf';
    };
    
    return {
        ensurePath,
        getCallCount: () => callCount,
    };
};

test('session: a failed load is not cached, the next call still resolves', async (t) => {
    const deps = createDeps();
    const {ensurePath} = createFlakyEnsurePath();
    
    deps.ensurePath = ensurePath;
    
    const getNamingSession = createSessionFactory(deps);
    
    await tryToCatch(getNamingSession);
    
    const session = await getNamingSession();
    
    t.ok(session);
    t.end();
});

test('session: a failed load is not cached, the next call retries ensurePath', async (t) => {
    const deps = createDeps();
    const {ensurePath, getCallCount} = createFlakyEnsurePath();
    
    deps.ensurePath = ensurePath;
    
    const getNamingSession = createSessionFactory(deps);
    
    await tryToCatch(getNamingSession);
    await getNamingSession();
    const result = getCallCount();
    const expected = 2;
    
    t.equal(result, expected);
    t.end();
});

test('session: the default createSession passes the context sequence to Session', async (t) => {
    const deps = createDeps();
    
    delete deps.createSession;
    
    const getNamingSession = createSessionFactory({
        ...deps,
        Session: StubSession,
    });
    
    const session = await getNamingSession();
    
    t.deepEqual(session.options, {
        contextSequence: 'sequence',
    });
    t.end();
});
