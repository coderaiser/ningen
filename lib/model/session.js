import {
    getLlama,
    LlamaChatSession,
} from 'node-llama-cpp';
import {ensureModelPath} from './ensure-model.js';

export const createSessionFactory = (overrides = {}) => {
    const {
        ensurePath = ensureModelPath,
        loadLlama = getLlama,
        /* c8 ignore next */
        createSession = (options) => new LlamaChatSession(options),
    } = overrides;
    
    let sessionPromise = null;
    
    const loadSession = async () => {
        const modelPath = await ensurePath();
        const llama = await loadLlama();
        
        const model = await llama.loadModel({
            modelPath,
        });
        
        const context = await model.createContext();
        
        return createSession({
            contextSequence: context.getSequence(),
        });
    };
    
    return () => {
        if (!sessionPromise)
            sessionPromise = loadSession();
        
        return sessionPromise;
    };
};

export const getNamingSession = createSessionFactory();
