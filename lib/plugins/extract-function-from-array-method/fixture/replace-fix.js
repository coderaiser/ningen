const replaceLower = (found) => found.toLowerCase();
const replaceUpper = (found) => found.toUpperCase();
const loud = text.replace(/a/g, replaceUpper);
const quiet = text.replaceAll('A', replaceLower);
