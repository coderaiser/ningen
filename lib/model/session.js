import {
    getLlama,
    LlamaChatSession,
    LlamaLogLevel,
} from 'node-llama-cpp';
import {tryToCatch} from 'try-to-catch';
import {ensureModelPath} from '#ensure-model';

const CONTEXT_SIZE = 4096;

export const createSessionFactory = (overrides = {}) => {
    const {
        ensurePath = ensureModelPath,
        loadLlama = getLlama,
        Session = LlamaChatSession,
        createSession = (options) => new Session(options),
    } = overrides;
    
    let sessionPromise = null;
    
    const loadSession = async () => {
        const modelPath = await ensurePath();
        const llama = await loadLlama({
            logLevel: LlamaLogLevel.error,
            progressLogs: false,
        });
        
        const model = await llama.loadModel({
            modelPath,
        });
        
        const context = await model.createContext({
            contextSize: CONTEXT_SIZE,
        });
        
        return createSession({
            contextSequence: context.getSequence(),
        });
    };
    
    return async () => {
        if (!sessionPromise)
            sessionPromise = loadSession();
        
        const [error, session] = await tryToCatch(() => sessionPromise);
        
        if (error) {
            sessionPromise = null;
            throw error;
        }
        
        return session;
    };
};

export const getNamingSession = createSessionFactory();
