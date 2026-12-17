#!/usr/bin/env node
import assert from "node:assert/strict";
import { rotateTexture180 } from "../src/game/uis-render.mjs";
import { talladegaNightPhotoDynamic, talladegaNightPhotoEntries } from "../src/game/uis-run.mjs";

const db = { tables: new Map([["TRCK", { rows: [
  { TRID: 8, TRNM: "Talladega Superspeedway", TNIT: 0, TAID: 10 },
  { TRID: 9, TRNM: "Talladega Superspeedway", TNIT: 1, TAID: 10 },
  { TRID: 11, TRNM: "Bristol Motor Speedway", TNIT: 1, TAID: 11 },
  { TRID: 65, TRNM: "Talladega Custom", TNIT: 1, TAID: 12 },
]}]]) };

assert.deepEqual([...talladegaNightPhotoEntries(db)].sort((a, b) => a - b), [46, 82]);

const tex = { width: 2, height: 2, rgba: Uint8Array.from([
  1, 0, 0, 255, 2, 0, 0, 255,
  3, 0, 0, 255, 4, 0, 0, 255,
]) };
assert.deepEqual([...rotateTexture180(tex).rgba], [
  4, 0, 0, 255, 3, 0, 0, 255,
  2, 0, 0, 255, 1, 0, 0, 255,
]);

const mmap = Buffer.alloc(0x90);
mmap.write("MMAP", 0);
mmap.writeUInt32LE(0x40, 0x20);
mmap.writeUInt16LE(2, 0x28);
mmap.writeUInt16LE(2, 0x2a);
mmap.writeUInt32LE(0x06, 0x2c);
mmap.writeUInt32LE(0, 0x34);
mmap.write("test", 0x40);
mmap.set(Uint8Array.from([
  0, 0, 1, 255, 0, 0, 2, 255,
  0, 0, 3, 255, 0, 0, 4, 255,
]), 0x80);
const assets = {
  groupName: group => group === 8 ? "uis_trpc" : "uis_unknown",
  override: () => null,
  bundle: () => ({ entry: () => mmap }),
};
const dynamic = talladegaNightPhotoDynamic(assets, db);
assert.deepEqual([...dynamic(8, 46).rgba], [
  4, 0, 0, 255, 3, 0, 0, 255,
  2, 0, 0, 255, 1, 0, 0, 255,
]);
assert.equal(dynamic(8, 10), undefined);
assert.equal(dynamic(9, 46), undefined);
console.log("UI track photo correction tests passed");
