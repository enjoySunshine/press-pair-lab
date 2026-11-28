import { expect, test, describe } from "vitest";

import { blendInt, srcOverBytes } from "./index.js";

const hex = (c: { r: number; g: number; b: number; a: number }) =>
  [c.r, c.g, c.b, c.a]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");

describe("blendInt (integer fixed-point formula)", () => {
  test("orange over blue", () => {
    expect(
      hex(
        blendInt(
          { r: 0xff, g: 0x88, b: 0x00, a: 0xc0 },
          { r: 0x33, g: 0x66, b: 0x99, a: 0x80 }
        )
      )
    ).toBe("cc8026ff");
  });

  test("red over blue", () => {
    expect(
      hex(
        blendInt(
          { r: 0xff, g: 0x00, b: 0x00, a: 0x80 },
          { r: 0x00, g: 0x00, b: 0xff, a: 0x80 }
        )
      )
    ).toBe("80007fff");
  });

  test("opaque source replaces the destination", () => {
    expect(
      hex(
        blendInt(
          { r: 0xff, g: 0x88, b: 0x00, a: 0xff },
          { r: 0x11, g: 0x22, b: 0x33, a: 0xff }
        )
      )
    ).toBe("ff8800ff");
  });

  test("fully transparent source leaves the destination untouched", () => {
    expect(
      hex(
        blendInt(
          { r: 0x00, g: 0x00, b: 0x00, a: 0x00 },
          { r: 0x11, g: 0x22, b: 0x33, a: 0xff }
        )
      )
    ).toBe("112233ff");
  });
});

describe("srcOverBytes (premultiplied source-over formula)", () => {
  test("orange over blue", () => {
    expect(
      hex(
        srcOverBytes(
          { r: 0xff, g: 0x88, b: 0x00, a: 0xc0 },
          { r: 0x33, g: 0x66, b: 0x99, a: 0x80 }
        )
      )
    ).toBe("e28315df");
  });

  test("red over blue", () => {
    expect(
      hex(
        srcOverBytes(
          { r: 0xff, g: 0x00, b: 0x00, a: 0x80 },
          { r: 0x00, g: 0x00, b: 0xff, a: 0x80 }
        )
      )
    ).toBe("aa0054bf");
  });

  test("opaque source replaces the destination", () => {
    expect(
      hex(
        srcOverBytes(
          { r: 0xff, g: 0x88, b: 0x00, a: 0xff },
          { r: 0x11, g: 0x22, b: 0x33, a: 0xff }
        )
      )
    ).toBe("ff8800ff");
  });

  test("fully transparent source leaves the destination untouched", () => {
    expect(
      hex(
        srcOverBytes(
          { r: 0x00, g: 0x00, b: 0x00, a: 0x00 },
          { r: 0x11, g: 0x22, b: 0x33, a: 0xff }
        )
      )
    ).toBe("112233ff");
  });

  test("translucent green dot used by the cropped blit case", () => {
    expect(
      hex(
        srcOverBytes(
          { r: 0x00, g: 0xff, b: 0x00, a: 0xc0 },
          { r: 0x11, g: 0x22, b: 0x33, a: 0xff }
        )
      )
    ).toBe("04c80cff");
  });
});
