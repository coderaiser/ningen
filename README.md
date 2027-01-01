# Ningen[![License][LicenseIMGURL]][LicenseURL] [![NPM version][NPMIMGURL]][NPMURL] [![Build Status][BuildStatusIMGURL]][BuildStatusURL] [![Coverage Status][CoverageIMGURL]][CoverageURL]

[NPMURL]: https://npmjs.org/package/ningen "npm"
[NPMIMGURL]: https://img.shields.io/npm/v/ningen.svg?style=flat
[BuildStatusURL]: https://github.com/coderaiser/ningen/actions?query=workflow%3A%22Node+CI%22 "Build Status"
[BuildStatusIMGURL]: https://github.com/coderaiser/ningen/workflows/Node%20CI/badge.svg
[LicenseURL]: https://tldrlegal.com/license/mit-license "MIT License"
[LicenseIMGURL]: https://img.shields.io/badge/license-MIT-317BF9.svg?style=flat
[CoverageURL]: https://coveralls.io/github/coderaiser/ningen?branch=master
[CoverageIMGURL]: https://coveralls.io/repos/coderaiser/ningen/badge.svg?branch=master&service=github

**Ningen** (人間, *Japanese “human”*) is 🐊[**Putout**](https://github.com/coderaiser/putout)-based AI-powered reasoning linter. It runs a set of independent rules, each looking for its own kind of inline expression — an arrow function passed to an array method, a chained call inlined in a template literal — asks a local LLM to name what it finds, and extracts it into a named `const`. It runs on your own computer and sends no code to a remote server.

## Install

```
npm i ningen -g
```

The first run downloads a local model (`Phi-4-mini-instruct`, about 2.5 GB) into `~/.node-llama-cpp/models`. Later runs reuse it. The model loads with a context window of 4096 tokens.

## Use

```
ningen src
ningen src --fix
```

Report mode prints every place `ningen` finds and changes no file. Fix mode rewrites files in place.

`--trace` writes `.ningen-trace.jsonl`: a JSON line for every name, with the code, the prompts, the replies and
why a reply is rejected.

Pass files or directories: `ningen` walks every `.js`, `.jsx`, `.ts`, and `.tsx` file. Report mode prints through a [putout formatter](https://github.com/coderaiser/putout/tree/master/packages): `progress-bar` by default, or any installed `@putout/formatter-*` with `-f`.

## Ignore

To exclude files and directories, add `.ningen.json` to the project or to any directory inside it.
Patterns are relative to the directory of the config and work the same way as in `.gitignore`:

```json
{
    "ignore": [
        "lib/legacy",
        "*.spec.ts"
    ]
}
```

## GitHub Action

Run `ningen` in CI without installing it yourself:

```yml
- name: Lint AI
  uses: coderaiser/ningen@v1
```

The action installs [Bun](https://bun.sh), caches the downloaded model under `~/.node-llama-cpp/models` so it is not re-fetched on every run, then runs `ningen`.

| Input | Default | Meaning |
|---|---|---|
| `run` | `1` | set to `0`/empty to skip running `ningen` |
| `fix` | `1` | fix is on by default; set to `0` to only report, not rewrite files |
| `paths` | `.` | files or directories to lint |

```yml
- name: Lint AI
  uses: coderaiser/ningen@v1
  with:
    paths: src
    fix: "0"
```

`v1` always points at the latest `1.x.x` release.

## Rules

### Extract function from array method

#### 📛 Example of incorrect code

```js
const kept = items.filter((x) => x > 0);
```

#### 🍏 Example of correct code

```js
const isPositive = (x) => x > 0;
const kept = items.filter(isPositive);
```

The local model names the function. Some shapes give the name with no call to the model:

| Arrow | Name |
|---|---|
| `map(({value}) => value)` | `getValue` |
| `map((a) => a.rule)` | `getRule` |
| `filter((x) => x > 0)` | `isPositive` |
| `some((x) => x > min && x < max)` | `isBetween` |
| `filter((a) => typeof a === 'string')` | `isString` |
| `sort((a, b) => a.age - b.age)` | `compareAge` |
| `reduce((sum, price) => sum + price)` | `addPrice` |

```js
// 📛 before
const total = prices.reduce((sum, price) => sum + price, 0);
users.sort((a, b) => a.age - b.age);

// 🍏 after
const addPrice = (sum, price) => sum + price;
const compareAge = (a, b) => a.age - b.age;
const total = prices.reduce(addPrice, 0);
users.sort(compareAge);
```

In TypeScript files an arrow stays in place when a parameter has no type, or when the arrow reads a local variable: a named function cannot infer these types.

### Extract tuple from array method

#### 📛 Example of incorrect code

```js
const matches = items.map(({id, pid}) => [id, pid]);
```

#### 🍏 Example of correct code

```js
const createIdPidTuple = ({id, pid}) => [id, pid];
const matches = items.map(createIdPidTuple);
```

`ningen` builds the name from the parameters, with no call to the model.

### Convert negated call to `not`

#### 📛 Example of incorrect code

```js
const [previous] = prev.filter((a) => !isSpace(a));
```

#### 🍏 Example of correct code

```js
const [previous] = prev.filter(not(isSpace));
```

No call to the model. Works for `filter`, `find`, `findIndex`, `some`, and `every`, with a plain function name. `isSpace` also receives the index and the array, as with `filter(isSpace)`. [`@putout/plugin-declare`](https://github.com/coderaiser/putout/tree/master/packages/plugin-declare) declares `not`.

### Extract chain from template literal

#### 📛 Example of incorrect code

```js
const parentPath = `/${segments
    .slice(0, -1)
    .join('/')}`;
```

#### 🍏 Example of correct code

```js
const dir = segments
    .slice(0, -1)
    .join('/');
const parentPath = `/${dir}`;
```

Triggers on a template literal with exactly one `${}` expression, when that expression is a chain of two or more calls (`a.b().c()`). The local model names the extracted value; a short, concrete noun works best (`dir`, `baseName`, `query`), never a predicate.

```js
// 📛 before
const url = `${base.trim().toLowerCase()}/api`;

// 🍏 after
const normalizedBase = base
    .trim()
    .toLowerCase();
const url = `${normalizedBase}/api`;
```

A single `.method()` call is left alone — only a chain of two or more is extracted:

```js
// not touched, the chain is too shallow
const label = `${name.trim()}`;
```

This rule runs independently of the other rules above: it has its own extraction, its own prompt, and its own name bookkeeping, so it never reuses or collides with a name chosen for an extracted array-method callback in the same file.

### Extract function from type checker

#### 📛 Example of incorrect code

```js
const isMethod = createTypeChecker([
    '-: -> !CallExpression',
    ['+: node.callee.property', ({name}) => METHODS.has(name)],
]);
```

#### 🍏 Example of correct code

```js
const isKnownMethod = ({name}) => METHODS.has(name);
const isMethod = createTypeChecker([
    '-: -> !CallExpression',
    ['+: node.callee.property', isKnownMethod],
]);
```

Every arrow written inside a [`createTypeChecker`](https://github.com/coderaiser/putout/tree/master/packages/operator-type-checker) or [`createChecker`](https://github.com/coderaiser/happy-checker#readme) ([`happy-checker`](https://github.com/coderaiser/happy-checker)) list moves to a `const` placed before the statement, so it keeps access to outer variables. The local model names it like a predicate.

## Supported methods

Methods supported by the array-method rules above: `filter`, `map`, `find`, `findIndex`, `some`, `every`, `flatMap`, `forEach`, `reduce`, `sort`, `toSorted`, `replace`, `replaceAll`.

For `replace` and `replaceAll` the function is the second argument.

## How ningen names an arrow

`ningen` tries the two mechanical rules first. For every other arrow it sends the call's context and the arrow's source to the model. The prompt tells the model what the method returns: a predicate-style name (`is`, `has`, `can`) for `filter`, `find`, `findIndex`, `some`, and `every`; a transformation name for `map` and `flatMap`; an action name for `forEach`; a name of the combination for `reduce`; `compare…` for `sort` and `toSorted`; a name of the replacement for `replace` and `replaceAll`.

A name must start with a verb, differ from every name in scope, and differ from the arrow's parameters. `ningen` swaps a noun-first name (`pathCheck`) to verb-first (`checkPath`). When a name is rejected, `ningen` asks again with a higher temperature and a clean chat history, up to ten times, then skips that place. When the name is taken, the next prompt says which one.

## Names in the style of the project

`ningen` collects short named arrows like `const isString = (a) => typeof a === 'string'` from all files it lints. When there are at least three of them, the most similar ones are shown to the model, so it answers with names in the same style.

## How ningen names a chain

For the template-literal chain rule, `ningen` sends the enclosing statement and the chain's source to the model, and asks for a short noun describing the resulting value, never a predicate. A name that collides with a binding already in scope, or with a name chosen earlier in the same run, is rejected and retried up to the retry budget; a place that keeps losing is left inlined rather than forced into a name.

## Eval

Run the real model on code of `ningen` and `putout` and count the names that are accepted:

```sh
bun run eval
```

With examples of names taken from `putout` (never from the file of the case) the model is asked the same way as on a real project.

The cases are in [`lib/eval/cases.js`](lib/eval/cases.js) and [`lib/eval/putout.js`](lib/eval/putout.js), each one has a fixture with one inline arrow and a list of accepted names.

## Exit code

- `0`: fix mode always. Report mode when it finds nothing.
- `1`: report mode found at least one place.

## License

MIT
