import assert from "node:assert/strict";
import { refineDetectedBodyColor } from "../lib/body-color";

assert.equal(refineDetectedBodyColor("silver", "#F4F1EA"), "pearl white");
assert.equal(refineDetectedBodyColor("gray", "#EEEAE3"), "pearl white");
assert.equal(refineDetectedBodyColor("pearl white", "#A8A8A8"), "silver");
assert.equal(refineDetectedBodyColor("blue", "#F4F1EA"), "blue");
assert.equal(refineDetectedBodyColor("black", "#111111"), "black");

console.log("ok: body-color refinements passed");
