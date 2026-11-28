import { expect, test, describe } from "vitest";

import { Jimp, BlendMode } from "./index.js";

function makeImage(hex: number, width = 1, height = 1) {
  return new Jimp({ width, height, color: hex });
}

function pixelHex(image: ReturnType<typeof makeImage>) {
  return image
    .getPixelColor(0, 0)
    .toString(16)
    .padStart(8, "0");
}

describe("composite formula swap (blend path)", () => {
  test("semi-transparent orange over semi-transparent blue gives cc8026ff", () => {
    const card = makeImage(0x33669980, 2, 2);
    const stamp = makeImage(0xff8800c0, 2, 2);

    card.composite(stamp, 0, 0);

    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        expect(
          card
            .getPixelColor(x, y)
            .toString(16)
            .padStart(8, "0")
        ).toBe("cc8026ff");
      }
    }
  });

  test("semi-transparent red over semi-transparent blue gives 80007fff", () => {
    const card = makeImage(0x0000ff80);
    const stamp = makeImage(0xff000080);

    card.composite(stamp, 0, 0);

    expect(pixelHex(card)).toBe("80007fff");
  });

  test("opaque orange still covers the card completely", () => {
    const card = makeImage(0x112233ff);
    const stamp = makeImage(0xff8800ff);

    card.composite(stamp, 0, 0);

    expect(pixelHex(card)).toBe("ff8800ff");
  });

  test("fully transparent stamp leaves the card untouched", () => {
    const card = makeImage(0x112233ff);
    const stamp = makeImage(0x00000000);

    card.composite(stamp, 0, 0);

    expect(pixelHex(card)).toBe("112233ff");
  });

  test("multiply mode is not carried onto the swapped formulas", () => {
    const card = makeImage(0x808080ff);
    const stamp = makeImage(0xff0000ff);

    card.composite(stamp, 0, 0, { mode: BlendMode.MULTIPLY });

    expect(pixelHex(card)).toBe("800000ff");
  });

  test("screen mode is not carried onto the swapped formulas", () => {
    const card = makeImage(0x808080ff);
    const stamp = makeImage(0xff0000ff);

    card.composite(stamp, 0, 0, { mode: BlendMode.SCREEN });

    expect(pixelHex(card)).toBe("ff8080ff");
  });
});
