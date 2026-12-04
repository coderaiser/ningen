const createIdPidTuple = ({id, pid}) => [id, pid];
const a = items.map(createIdPidTuple);
const b = otherItems.map(createIdPidTuple);
