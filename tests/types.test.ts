/**
 * Tests for the runtime pieces of the @browsercore/compression domain types.
 *
 * `src/types.ts` re-exports the canonical `CompressionProvider` contract and
 * declares the `ContentEncoding` literal union (verified at compile time). The
 * one runtime surface is `SUPPORTED_ENCODINGS` — the array of content-encoding
 * tokens the package knows how to decode, used for exhaustiveness and runtime
 * checks.
 */

import { describe, expect, it } from "vitest";

import type { CompressionProvider as ContractsCompressionProvider } from "@browsercore/contracts";

import { SUPPORTED_ENCODINGS, type CompressionProvider, type ContentEncoding } from "../src/index.js";

/**
 * Exact type identity: true only when the two types are structurally the same,
 * not merely in a subtype relationship in one direction.
 */
type Exactly<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

describe("CompressionProvider", () => {
    it("re-exports the canonical contracts type, not a structural copy", () => {
        const identical: Exactly<CompressionProvider, ContractsCompressionProvider> = true;
        expect(identical).toBe(true);
    });
});

describe("SUPPORTED_ENCODINGS", () => {
    it("lists every content-encoding token the package decodes", () => {
        expect([...SUPPORTED_ENCODINGS]).toEqual(["gzip", "deflate", "br", "identity"]);
    });

    it("contains identity for exhaustiveness (no-op decoding)", () => {
        expect(SUPPORTED_ENCODINGS).toContain("identity");
    });

    it("each entry satisfies the ContentEncoding union", () => {
        const encodings: ContentEncoding[] = [...SUPPORTED_ENCODINGS];
        expect(encodings).toHaveLength(4);
    });
});
