const getTopUID = (a) => a.find((a) => isFunction(a) || isProgram(a)).scope.uid;
