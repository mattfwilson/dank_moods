// @vitest-environment node
import { describe, it, expect } from "vitest";
import { encodeThemeUrl, decodeThemeUrl } from "@/lib/export/url-sharing";
import { slate } from "@/lib/themes";

const fixtureTokens = slate;

describe("encodeThemeUrl", () => {
  it("returns a base64-encoded string", () => {
    const result = encodeThemeUrl(fixtureTokens);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("roundtrip", () => {
  it("decodeThemeUrl(encodeThemeUrl(tokens)) deep-equals original tokens", () => {
    const encoded = encodeThemeUrl(fixtureTokens);
    const decoded = decodeThemeUrl(encoded);
    expect(decoded).toEqual(fixtureTokens);
  });
});

describe("decodeThemeUrl error handling", () => {
  it("returns null for invalid base64", () => {
    expect(decodeThemeUrl("not-valid-base64!!!")).toBeNull();
  });

  it("returns null for valid base64 of invalid schema", () => {
    expect(decodeThemeUrl(btoa('{"invalid": true}'))).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(decodeThemeUrl("")).toBeNull();
  });
});
