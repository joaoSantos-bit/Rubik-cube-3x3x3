import { describe, expect, it } from "vitest";
import Cube from "../../js/src/cube.js";

describe("Cube", () => {
  it("creates a named mesh at the requested position", () => {
    const cube = new Cube({ x: 1, y: 2, z: 3 }, 3, 0.05, 7);
    const mesh = cube.getCube();

    expect(mesh.position).toMatchObject({ x: 1, y: 2, z: 3 });
    expect(mesh.name).toBe(7);
    expect(mesh.children).toHaveLength(1);
  });

  it("updates the mesh position", () => {
    const cube = new Cube({ x: 0, y: 0, z: 0 }, 3, 0.05, 0);

    cube.setUpdateCubePosition({ x: -1.05, y: 0.5, z: 1.05 });

    expect(cube.getCube().position).toMatchObject({
      x: -1.05,
      y: 0.5,
      z: 1.05,
    });
  });

  it("assigns the six face colors to an outer corner", () => {
    const spacing = 0.05;
    const maxPosition = (1 + spacing);
    const cube = new Cube(
      { x: maxPosition, y: maxPosition, z: maxPosition },
      3,
      spacing,
      0
    );

    expect(cube.getCube().material.map((material) => material.color)).toEqual([
      0x0045ad,
      0x1c1c1c,
      0xffd500,
      0x1c1c1c,
      0xb90000,
      0x1c1c1c,
    ]);
  });

  it("builds all black faces for an interior cube", () => {
    const cube = new Cube({ x: 0, y: 0, z: 0 }, 3, 0.05, 13);

    expect(cube.getCube().material.map((material) => material.color)).toEqual([
      0x1c1c1c,
      0x1c1c1c,
      0x1c1c1c,
      0x1c1c1c,
      0x1c1c1c,
      0x1c1c1c,
    ]);
  });
});
