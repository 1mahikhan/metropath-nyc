import { describe, expect, it } from "vitest";
import { MAX_NAME_LENGTH, parseCommuteInput } from "./commuteInput";

describe("parseCommuteInput", () => {
  it("accepts a named trip and trims the text", () => {
    expect(parseCommuteInput({ name: "  Home to work ", fromId: " 127", toId: "120 " })).toEqual({
      ok: true,
      input: { name: "Home to work", fromId: "127", toId: "120" },
    });
  });

  it("allows the name to be left out", () => {
    expect(parseCommuteInput({ fromId: "127", toId: "120" })).toEqual({
      ok: true,
      input: { name: "", fromId: "127", toId: "120" },
    });
  });

  it("rejects a body that is not an object", () => {
    expect(parseCommuteInput(null).ok).toBe(false);
    expect(parseCommuteInput("127 to 120").ok).toBe(false);
  });

  it("rejects missing or non-text station ids", () => {
    expect(parseCommuteInput({ toId: "120" })).toEqual({ ok: false, error: "Starting station not set" });
    expect(parseCommuteInput({ fromId: "127", toId: 120 })).toEqual({ ok: false, error: "Destination station not set" });
  });

  it("rejects a trip to the same station", () => {
    expect(parseCommuteInput({ fromId: "127", toId: "127" }).ok).toBe(false);
  });

  it("rejects a name that is too long", () => {
    const name = "x".repeat(MAX_NAME_LENGTH + 1);
    expect(parseCommuteInput({ name, fromId: "127", toId: "120" }).ok).toBe(false);
  });
});
