import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Küçükçekmece", "kucukcekmece"],
    ["Eyüpsultan", "eyupsultan"],
    ["Şişli", "sisli"],
    ["Ümraniye", "umraniye"],
    ["Çatalca", "catalca"],
    ["İstanbul", "istanbul"],
    ["Ağaçlı", "agacli"],
    ["19 Mayıs", "19-mayis"],
    ["Hacı Ahmet Bey  ", "haci-ahmet-bey"],
    ["Fatih Sultan Mehmet (Merkez)", "fatih-sultan-mehmet-merkez"],
  ])("%s → %s", (input, out) => {
    expect(slugify(input)).toBe(out);
  });
});
