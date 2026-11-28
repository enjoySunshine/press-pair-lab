import { expect, test, describe } from "vitest";
import { createJimp } from "@jimp/core";
import jpeg from "@jimp/js-jpeg";
import png from "@jimp/js-png";

import * as blit from "./index.js";

const Jimp = createJimp({ formats: [jpeg, png], plugins: [blit.methods] });

function makeImage(hex: number, width = 1, height = 1) {
  return new Jimp({ width, height, color: hex });
}

function pixelHex(image: ReturnType<typeof makeImage>) {
  return image
    .getPixelColor(0, 0)
    .toString(16)
    .padStart(8, "0");
}

describe("blit formula swap (stamp path)", function () {
  test("semi-transparent orange over semi-transparent blue gives e28315df", () => {
    const card = makeImage(0x33669980, 2, 2);
    const stamp = makeImage(0xff8800c0, 2, 2);

    card.blit({ src: stamp });

    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        expect(
          card
            .getPixelColor(x, y)
            .toString(16)
            .padStart(8, "0")
        ).toBe("e28315df");
      }
    }
  });

  test("semi-transparent red over semi-transparent blue gives aa0054bf", () => {
    const card = makeImage(0x0000ff80);
    const stamp = makeImage(0xff000080);

    card.blit({ src: stamp });

    expect(pixelHex(card)).toBe("aa0054bf");
  });

  test("opaque orange still covers the card completely", () => {
    const card = makeImage(0x112233ff);
    const stamp = makeImage(0xff8800ff);

    card.blit({ src: stamp });

    expect(pixelHex(card)).toBe("ff8800ff");
  });

  test("fully transparent stamp leaves the card untouched", () => {
    const card = makeImage(0x112233ff);
    const stamp = makeImage(0x00000000);

    card.blit({ src: stamp });

    expect(pixelHex(card)).toBe("112233ff");
  });

  test("cropped source region keeps its position and uses the swapped formula", () => {
    // 2x1 card, stamp is 2x1 wide: left dot opaque red, right dot translucent green
    const card = makeImage(0x112233ff, 2, 1);
    const stamp = Jimp.fromBitmap({
      width: 2,
      height: 1,
      data: [0xff0000ff, 0x00ff00c0],
    });

    // take only the right dot of the stamp and place it on the left card pixel
    card.blit({ src: stamp, x: 0, y: 0, srcX: 1, srcY: 0, srcW: 1, srcH: 1 });

    expect(
      card
        .getPixelColor(0, 0)
        .toString(16)
        .padStart(8, "0")
    ).toBe("04c80cff");
    expect(
      card
        .getPixelColor(1, 0)
        .toString(16)
        .padStart(8, "0")
    ).toBe("112233ff");
  });
});
