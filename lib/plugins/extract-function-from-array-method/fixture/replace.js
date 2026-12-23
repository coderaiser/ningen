const loud = text.replace(/a/g, (found) => found.toUpperCase());
const quiet = text.replaceAll('A', (found) => found.toLowerCase());
