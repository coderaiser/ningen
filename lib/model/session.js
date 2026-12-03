import {
    getLlama,
    LlamaChatSession,
} from 'node-llama-cpp';
import {ensureModelPath} from './ensure-model.js';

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
        const llama = await loadLlama();
        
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
    
    return () => {
        if (!sessionPromise)
            sessionPromise = loadSession();
        
        return sessionPromise;
    };
};

export const getNamingSession = createSessionFactory();
