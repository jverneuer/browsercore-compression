/**
 * Domain types for @browsercore/compression.
 *
 * A clean abstraction covering compression primitives. HTTP layers — never
 * a specific backend directly — call these methods so the implementation is
 * replaceable by any *synchronous* backend (the node:zlib adapter in
 * browsersmith, a wasm build with sync exports, a test double). The contract
 * is sync by design, so async-native APIs (CompressionStream /
 * DecompressionStream) cannot implement it — see the design-decisions note
 * in @browsercore/contracts >= 0.2.6.
 *
 * The Node-backed implementation (NodeZlibCompressionProvider) lives in
 * `browsersmith/src/platform/compression/node/` — this package exports
 * only pure types, errors, and utilities with zero `node:*` imports.
 *
 * The `ContentEncoding` union is the set of content-encoding tokens this
 * package knows how to decode. It is intentionally a literal union, never a
 * bare `string`, so exhaustiveness can be checked at compile time.
 */

/** Options for {@link CompressionError} and its subclasses. */
export interface CompressionErrorOptions {
    readonly cause?: Error;
}

/** Content-encoding tokens we can decode — literal union, never bare `string`. */
export type ContentEncoding = "gzip" | "deflate" | "br" | "identity";

/**
 * The set of content-encoding tokens we can decode, as a runtime array.
 * `identity` is included for exhaustiveness but is a no-op (no decompression).
 */
export const SUPPORTED_ENCODINGS: readonly ContentEncoding[] = [
    "gzip",
    "deflate",
    "br",
    "identity",
];

/**
 * Pure compression primitive abstraction HTTP layers depend on — the
 * canonical definition, re-exported from `@browsercore/contracts` so this
 * package's surface IS that type: a member added to the contracts interface
 * appears here without a local structural copy drifting out of sync.
 *
 * Every method takes and returns `Uint8Array` — never Node `Buffer`. All
 * operations are synchronous and I/O-free, which keeps them unit-testable —
 * and restricts implementations to sync backends. Async-native streaming
 * APIs (WebCompressionStream — CompressionStream/DecompressionStream)
 * cannot implement this interface. Canonical rationale:
 * @browsercore/contracts >= 0.2.6 (docs/design-decisions.md).
 *
 * `decompress()` selects the decoder from a {@link ContentEncoding} token:
 *   - `gzip` → gunzip
 *   - `deflate` → zlib-wrapped inflate first, raw inflate as fallback
 *     (servers disagree on framing; browsers tolerate both)
 *   - `br` → brotli decompress
 *   - `identity` → no-op
 *
 * The parameter is the literal union by design: callers pass a token, not a
 * raw header. An implementation may still accept a free-form
 * `content-encoding` value and normalize it before dispatch — the browsersmith
 * `node:zlib` adapter maps `x-gzip` to `gzip` and an empty value to `identity`
 * — but that tolerance belongs to the implementation, not to this contract.
 */
export type { CompressionProvider } from "@browsercore/contracts";
