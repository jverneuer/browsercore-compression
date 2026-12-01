# @browsercore/compression

[![npm version](https://img.shields.io/npm/v/@browsercore/compression)](https://www.npmjs.com/package/@browsercore/compression)
[![CI](https://img.shields.io/github/actions/workflow/status/jverneuer/browsercore-compression/ci.yml?label=ci)](https://github.com/jverneuer/browsercore-compression/actions/workflows/ci.yml)

The synchronous `CompressionProvider` contract for the browsercore stack:
gzip, deflate (zlib-wrapped), and brotli in both directions, plus typed
errors and the `content-encoding` token set. HTTP layers never import
`node:zlib` directly, they call through this interface.

The interface is synchronous by design. Any *synchronous* backend can
implement it: the `node:zlib` adapter wired in
[browsersmith](https://github.com/jverneuer/browsersmith)
(`src/platform/compression/node/`), a wasm build with sync exports, or a test
double. Async-native streaming APIs (`CompressionStream` /
`DecompressionStream`, a.k.a. WebCompressionStream) cannot implement it,
because a Promise-based streaming API cannot be served from a sync method
signature. Why sync? Because a Promise per compressed record would wreck the
per-packet math. The rationale lives in the design-decisions note shipped with
[`@browsercore/contracts` ≥ 0.2.6](https://github.com/jverneuer/browsercore-contracts/blob/main/docs/design-decisions.md).

This package exports only the contract, tokens, typed errors, and utilities.
Zero `node:*` imports. The concrete `NodeZlibCompressionProvider` is wired in
the browsersmith adapter.

## Install

```sh
npm install @browsercore/compression
```

## Responsibility

The `CompressionProvider` interface covers compression primitives (gzip,
deflate zlib-wrapped, and brotli) in both directions, plus raw-deflate
decompression (`inflateRaw`) and a `decompress()` method that maps a
`content-encoding` header token to the right decoder. All operations are
synchronous and I/O-free, which keeps implementations unit-testable.

`decompress()` specifies browser-tolerant `deflate` decoding: try the
RFC-mandated zlib-wrapped form first and fall back to raw inflate, because
servers disagree on framing and browsers tolerate both. Its parameter is a
`ContentEncoding` token; an implementation that accepts a raw
`content-encoding` header value may normalize `x-gzip` and an empty value
before dispatch.

Higher layers compose exclusively through the `CompressionProvider` interface;
the production HTTP implementations never call `node:zlib` directly,
browsersmith injects the adapter.

## Public API

```ts
import type { CompressionProvider } from "@browsercore/compression";

// Implement the sync contract with any SYNC backend, e.g. browsersmith's
// node:zlib adapter, a wasm build with sync exports, or a test double.
// Async-native CompressionStream/DecompressionStream cannot implement it:
const provider: CompressionProvider = mySyncProvider;
const compressed = provider.gzip(body);
const plain = provider.decompress(body, "gzip");
```

## Types

| Export | Kind | Purpose |
| --- | --- | --- |
| `CompressionProvider` | interface | Synchronous compression-primitive abstraction higher layers depend on; async-native streaming APIs cannot implement it. Re-exported from `@browsercore/contracts`, which owns the canonical definition |
| `ContentEncoding` | literal union | `gzip \| deflate \| br \| identity` |
| `SUPPORTED_ENCODINGS` | const array | Runtime list of supported tokens (includes the no-op `identity`) |
| `CompressionErrorOptions` | interface | Options for the typed errors; carries an optional `cause` |
| `CompressionError` | class | Base typed error; provides `cause` |
| `UnsupportedEncodingError` | class | Unrecognized `content-encoding` token |
| `DecompressionError` | class | Corrupt / truncated / wrongly-framed stream |
| `ensureCompressionError()` | function | Wrap a thrown value as a typed error (passes through existing ones) |
| `assertNever()` | function | Exhaustiveness check for discriminated unions |

## Dependency graph

```
@browsercore/compression
  (@browsercore/contracts — type-only; zero node:* imports)
```

The `node:zlib` implementation (`NodeZlibCompressionProvider`) lives in the
browsersmith adapter, not in this package.

## Position in BrowserCore

```
   @browsercore/http1 / @browsercore/http2 / @browsercore/http3
      │
   @browsercore/compression   (contract, sync, I/O-free)
      ▲
   browsersmith adapter ── node:zlib
```

Every higher networking layer communicates with the network exclusively through the layers below it.


## Contributing

Contributions are welcome: bug reports, reproductions, docs and code alike. Start with [CONTRIBUTING.md](CONTRIBUTING.md); the full guide lives in the [browsersmith repo](https://github.com/jverneuer/browsersmith/blob/main/CONTRIBUTING.md). First timer? Check the [`good first issue`](https://github.com/jverneuer/browsercore-compression/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) label. Security issues: [SECURITY.md](SECURITY.md), never a public issue.

## License

MIT
