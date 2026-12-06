import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/lib/languages";
import { messages as ar } from "@/lib/messages/ar";
import { messages as en } from "@/lib/messages/en";
import { messages as es } from "@/lib/messages/es";
import { messages as fr } from "@/lib/messages/fr";
import { messages as hi } from "@/lib/messages/hi";
import { messages as ja } from "@/lib/messages/ja";
import { messages as pt } from "@/lib/messages/pt";
import { messages as ru } from "@/lib/messages/ru";
import { messages as th } from "@/lib/messages/th";
import { messages as zh } from "@/lib/messages/zh";
import { text } from "@/games/ai-simulator/text";

const site: Record<string, Record<string, string>> = { ar, en, es, fr, hi, ja, pt, ru, th, zh };

describe("10-language copy has no missing keys", () => {
  it("site messages: every language has exactly the English keys, none empty", () => {
    const keys = Object.keys(en).sort();
    for (const { id } of LANGUAGES) {
      const table = site[id]!;
      expect(Object.keys(table).sort(), id).toEqual(keys);
      const empty = keys.filter((k) => !table[k]?.trim());
      expect(empty, `${id} empty`).toEqual([]);
    }
  });

  it("game copy (incl. the 3D arena): every key is a non-empty string in every language", () => {
    const keys = Object.keys(text("en")).sort();
    expect(keys).toContain("arenaTitle");
    for (const { id } of LANGUAGES) {
      const copy = text(id) as Record<string, unknown>;
      expect(Object.keys(copy).sort(), id).toEqual(keys);
      const bad = keys.filter((k) => typeof copy[k] !== "string" || !(copy[k] as string).trim());
      expect(bad, `${id} missing/empty`).toEqual([]);
    }
  });
});
