import {items} from './data.js';

const makeKeeper = (threshold) => {
    const kept = items.filter((x) => x > threshold);
    return kept;
};
