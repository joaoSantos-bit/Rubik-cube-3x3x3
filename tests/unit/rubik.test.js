import { describe, expect, it } from "vitest";
import Rubik from "../../js/src/rubik.js";

function cubeAt(x, y, z) {
  return {
    position: { x, y, z },
  };
}

describe("Rubik", () => {
  it("adds and returns cubes", () => {
    const rubik = new Rubik();
    const cube = cubeAt(0, 0, 0);

    rubik.setCube(cube);

    expect(rubik.getRubik()).toEqual([cube]);
  });

  it("deletes all cubes", () => {
    const rubik = new Rubik();
    rubik.setCube(cubeAt(0, 0, 0));

    rubik.deleteRubik();

    expect(rubik.getRubik()).toEqual([]);
  });

  it("returns only cubes on the requested layer", () => {
    const rubik = new Rubik();
    const first = cubeAt(-1.05, 0, 1.05);
    const second = cubeAt(-1.05, 1.05, -1.05);
    const outside = cubeAt(0, 1.05, 1.05);

    rubik.setCube(first);
    rubik.setCube(second);
    rubik.setCube(outside);

    expect(rubik.getLayer("x", -1.05)).toEqual([first, second]);
  });

  it("uses the configured tolerance for layer offsets", () => {
    const rubik = new Rubik();
    const cube = cubeAt(1.0504, 0, 0);
    rubik.setCube(cube);

    expect(rubik.getLayer("x", 1.05)).toEqual([cube]);
  });

  it("returns an empty array for an unknown axis or offset", () => {
    const rubik = new Rubik();
    rubik.setCube(cubeAt(0, 0, 0));

    expect(rubik.getLayer("x", 5)).toEqual([]);
    expect(rubik.getLayer("unknown", 0)).toEqual([]);
  });
});
