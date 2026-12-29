# Setup Nativescript Action
![Build & Test](https://github.com/hrueger/setup-nativescript/workflows/Build%20&%20Test/badge.svg)

This is a GitHub Action to setup the NativeScript development environment on Windows, Linux and macOS.

## Supports
|                   | Windows           | Ubuntu            | MacOSX            |
|-------------------|-------------------|-------------------|-------------------|
| Android           |:heavy_check_mark: |:heavy_check_mark: |:heavy_check_mark: |
| iOS               | 1)                | 1)                |:heavy_check_mark: |

> 1: `iOS` builds are only supported on OSX.


## How to use

Put this in your workflow file:
```yml
- uses: hrueger/setup-nativescript@v1.1.0
```

You can specify the NativeScript CLI version like so:
```yml
- uses: hrueger/setup-nativescript@v1.1.0
  with:
    nativescript-version: '7.0.10'
```

### Cache CLI downloads

Set `cache: true` to reuse npm downloads across workflow runs. Use a revision
that includes this input. The older tags above predate it.

```yml
- uses: actions/setup-node@v4
  with:
    node-version: '22'
- uses: hrueger/setup-nativescript@master
  with:
    cache: true
```

The action uses Node and npm on the runner's PATH. [actions/cache](https://github.com/actions/cache)
saves only the dedicated npm download cache for the CLI, keyed by runner OS,
architecture and requested NativeScript version. No project lockfile is needed.
The global install still runs on a cache hit, so npm can resolve `latest` and
install the CLI for the current Node version. A cache miss or cache service
error falls back to a normal install.

Caching is off by default. Enabling it leaves the npm cache used by other
workflow steps unchanged. It does not cache the Android SDK or iOS tools.

## License
MIT
