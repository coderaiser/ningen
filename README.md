# ningen (人間)

`ningen` finds an inline arrow function passed to an array method. It asks a local LLM to name the arrow. It then reports the name, or extracts the arrow into a named `const` and fixes the call site.

`ningen` is a [putout](https://github.com/coderaiser/putout) plugin pack. It runs on your own computer. It sends no code to a remote server. The model file stays on your disk after the first run.

## The problem

An inline arrow function inside `filter`, `map`, `find`, and similar calls has no name. A reader must read its body to know what it does.

```js
const kept = items.filter((x) => x > 0);
```

`ningen` extracts the arrow and gives it a name:

```js
const isPositive = (x) => x > 0;
const kept = items.filter(isPositive);
```

## Install

```
npm i ningen -g
```

The first run downloads a small local model (`Phi-3.5-mini-instruct`, about 2.4 GB). The download runs once. `ningen` caches the model file for every later run. `ningen` loads the model with a context window of 4096 tokens. A wider window can use several gigabytes of memory on a machine with no GPU.

## Use

Report mode prints every place `ningen` finds. It changes no file.

```
ningen src
```

Fix mode extracts each arrow and rewrites the file in place.

```
ningen src --fix
```

Pass one file, one directory, or several paths. `ningen` walks a directory for every `.js`, `.jsx`, `.ts`, and `.tsx` file inside it, test files included.

Report mode prints its findings through a [putout](https://github.com/coderaiser/putout) formatter. The default is `progress-bar`, already included.

```
ningen src -f progress-bar
```

Pick any other [`@putout/formatter-*`](https://github.com/coderaiser/putout/tree/master/packages) package, installing it first:

```
npm i @putout/formatter-codeframe -D
ningen src -f codeframe
```

## Supported methods

`ningen` looks inside a call to one of these methods:

- `filter`
- `map`
- `find`
- `findIndex`
- `some`
- `every`
- `flatMap`
- `forEach`

## How ningen names an arrow

`ningen` tries one mechanical rule first. When the arrow returns a tuple built only from its own parameters, in the same order, `ningen` builds the name itself, with no call to the model:

```js
const matches = items.map(({id, pid}) => [id, pid]);
```

becomes:

```js
const createIdPidTuple = ({id, pid}) => [id, pid];
const matches = items.map(createIdPidTuple);
```

For every other arrow, `ningen` sends the call's context and the arrow's own source to the local model, and asks for one name. The prompt names the array method and tells the model what that method's callback returns: `filter`, `find`, `findIndex`, `some`, and `every` each return a boolean, so `ningen` asks for a predicate-style name (`is`, `has`, `can`, `matches`). `map` and `flatMap` can return any value, so `ningen` asks for a transformation name, and tells the model a predicate-style name is also fine when the arrow extracts or computes a boolean. `forEach` returns nothing, so `ningen` asks for an action name.

`ningen` checks the proposed name against every name already in scope, against the arrow's own parameter names, and against the name's own shape: the first word must be a verb. When the model names the noun first (`pathCheck`), `ningen` swaps the verb to the front (`checkPath`) before it checks the name against scope. When a name is taken, or no verb-first form exists, `ningen` asks the model again, with a higher sampling temperature on each attempt, up to three times per arrow, resetting the model's chat history before every attempt. `ningen` gives up on that one place when all three attempts fail.

## Exit code

- `0`: fix mode always exits `0`. Report mode exits `0` when it finds no place to report.
- `1`: report mode exits `1` when it finds at least one place.

## Development

```
bun i
npm test
npm run coverage
npm run lint
```

Scripts run through [madrun](https://github.com/coderaiser/madrun), defined in `.madrun.js`. `npm test` runs the unit tests. `npm run lint` runs `putout`. `npm run coverage` runs the unit tests under `c8` and checks for 100% coverage on statements, branches, functions, and lines.

## License

MIT, see [LICENSE](LICENSE).
