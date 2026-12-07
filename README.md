# Ningen[![License][LicenseIMGURL]][LicenseURL] [![NPM version][NPMIMGURL]][NPMURL] [![Build Status][BuildStatusIMGURL]][BuildStatusURL] [![Coverage Status][CoverageIMGURL]][CoverageURL]

[NPMURL]: https://npmjs.org/package/ningen "npm"
[NPMIMGURL]: https://img.shields.io/npm/v/ningen.svg?style=flat
[BuildStatusURL]: https://github.com/coderaiser/ningen/actions?query=workflow%3A%22Node+CI%22 "Build Status"
[BuildStatusIMGURL]: https://github.com/coderaiser/ningen/workflows/Node%20CI/badge.svg
[LicenseURL]: https://tldrlegal.com/license/mit-license "MIT License"
[LicenseIMGURL]: https://img.shields.io/badge/license-MIT-317BF9.svg?style=flat
[CoverageURL]: https://coveralls.io/github/coderaiser/ningen?branch=master
[CoverageIMGURL]: https://coveralls.io/repos/coderaiser/ningen/badge.svg?branch=master&service=github

**Ningen** (人間, *Japanese “human”*) is🐊[**Putout**](https://github.com/coderaiser/putout)-based AI-powered reasoning linter, it
finds an inline arrow function passed to an array method, asks a local LLM to name it, and extracts it into a named `const`. It runs on your own computer and sends no code to a remote server.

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

Pass files or directories: `ningen` walks every `.js`, `.jsx`, `.ts`, and `.tsx` file. Report mode prints through a [putout formatter](https://github.com/coderaiser/putout/tree/master/packages): `progress-bar` by default, or any installed `@putout/formatter-*` with `-f`.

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

The local model names the function.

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

## Supported methods

`filter`, `map`, `find`, `findIndex`, `some`, `every`, `flatMap`, `forEach`.

## How ningen names an arrow

`ningen` tries the two mechanical rules first. For every other arrow it sends the call's context and the arrow's source to the model. The prompt tells the model what the method returns: a predicate-style name (`is`, `has`, `can`) for `filter`, `find`, `findIndex`, `some`, and `every`; a transformation name for `map` and `flatMap`; an action name for `forEach`.

A name must start with a verb, differ from every name in scope, and differ from the arrow's parameters. `ningen` swaps a noun-first name (`pathCheck`) to verb-first (`checkPath`). When a name is rejected, `ningen` asks again with a higher temperature and a clean chat history, up to ten times, then skips that place.

## Exit code

- `0`: fix mode always. Report mode when it finds nothing.
- `1`: report mode found at least one place.

## License

MIT
