import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculatePrice,
  apartments,
  floors,
  paymentOptions,
  blocks,
  threeRoomAreas,
} from "../src/lib/project.ts";
test("promotional prices and cash flow match supplied terms for both apartment sizes", () => {
  const cases = [
    {
      area: 43.43,
      totals: [
        199778000, 186749000, 182406000, 178063000, 178063000, 173720000,
      ],
    },
    {
      area: 61.75,
      totals: [
        284050000, 265525000, 259350000, 253175000, 253175000, 247000000,
      ],
    },
  ];
  for (const { area, totals } of cases)
    paymentOptions.forEach((percent, i) => {
      const actual = calculatePrice(area, percent);
      assert.equal(actual.total, totals[i]);
      assert.equal(actual.down, Math.round((totals[i] * percent) / 100));
      assert.equal(actual.remaining + actual.down, actual.total);
    });
});
test("master plan preserves eight supplied apartment codes, areas, and orientations", () => {
  assert.deepEqual(
    apartments.filter((a) => a.direction === "Хойд").map((a) => a.code),
    ["A2", "A3"],
  );
  assert.deepEqual(
    apartments.filter((a) => a.direction === "Урд").map((a) => a.code),
    ["A1", "A4"],
  );
  assert.deepEqual(
    apartments.filter((a) => a.direction === "Баруун").map((a) => a.code),
    ["B1", "B2"],
  );
  assert.deepEqual(
    apartments.filter((a) => a.direction === "Зүүн").map((a) => a.code),
    ["B3", "B4"],
  );
  assert.equal(new Set(apartments.map((a) => a.code)).size, 8);
  for (const apt of apartments) {
    assert.equal(apt.area, apt.rooms === 3 ? 61.75 : 43.43);
    assert.equal(apt.image, apt.code.toLowerCase());
  }
  assert.equal(
    threeRoomAreas.reduce((n, r) => n + r[1], 0).toFixed(2),
    "61.75",
  );
  assert.deepEqual(floors, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  assert.equal(blocks.A.available, false);
  assert.equal(blocks.B.available, true);
});
