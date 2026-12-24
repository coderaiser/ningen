const oneLine = (code) => code.replace(/\s+/g, ' ');
const toShot = ({arrow, name}) => `Function: ${arrow}\nName: ${name}`;

export const buildShots = ({examples, arrowSource}) => [
    'Name the last function the way the other functions of this project are named. Reply with the name only.',
    ...examples.map(toShot),
    `Function: ${oneLine(arrowSource)}\nName:`,
];
