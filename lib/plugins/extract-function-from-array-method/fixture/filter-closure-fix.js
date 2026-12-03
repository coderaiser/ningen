import {items} from './data.js';

const isGreaterThanThreshold = (threshold) => (x) => x > threshold;

const makeKeeper = (threshold) => {
    const kept = items.filter(isGreaterThanThreshold(threshold));
    return kept;
};
