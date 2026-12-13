import assert from "node:assert/strict";
import { test } from "node:test";
import {
  matchesCategoryLevel,
  sortCategoriesByHierarchy,
} from "../services/admin/categoryHierarchy";

test("hierarchy ordering places children beneath their parent and keeps siblings sorted", () => {
  const categories = [
    { _id: "xbox-child", name: "Xbox", level: 1, parent: { _id: "games", name: "Games" } },
    { _id: "sports", name: "Sports", level: 0, parent: null },
    { _id: "games", name: "Games", level: 0, parent: null },
    { _id: "pc-child", name: "PC", level: 1, parent: { _id: "games", name: "Games" } },
  ];

  assert.deepEqual(
    sortCategoriesByHierarchy(categories).map((category) => category._id),
    ["games", "pc-child", "xbox-child", "sports"],
  );
});

test("hierarchy level filters accept numeric API values and use parent relationships", () => {
  assert.equal(matchesCategoryLevel({ level: "0" as unknown as number, parent: null }, "0"), true);
  assert.equal(
    matchesCategoryLevel(
      { level: Number.NaN, parent: { _id: "root", name: "Games" } },
      "1",
    ),
    true,
  );
  assert.equal(matchesCategoryLevel({ level: 0, parent: null }, "1"), false);
});
