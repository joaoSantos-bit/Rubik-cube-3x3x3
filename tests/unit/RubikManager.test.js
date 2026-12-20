import { describe, expect, it, vi, afterEach } from "vitest";
import RubikManager from "../../js/src/managers/RubikManager.module.js";

describe("RubikManager", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [2, 8],
    [3, 27],
    [4, 64],
    [5, 125],
  ])("creates a %i cube with %i pieces", (dimensions, pieceCount) => {
    const manager = new RubikManager(dimensions);

    expect(manager.rubik.getRubik()).toHaveLength(pieceCount);
  });

  it("returns valid offsets for a 3×3 cube", () => {
    const manager = new RubikManager(3);

    expect(manager.getLayerOffsets()).toEqual([-1.05, 0, 1.05]);
  });

  it("adds all cubes to a scene", () => {
    const manager = new RubikManager(2);
    const scene = new THREE.Scene();

    manager.addToScene(scene);

    expect(scene.children).toHaveLength(8);
  });

  it("queues and records an executed layer move", () => {
    const manager = new RubikManager(3);

    manager.executeLayerMove("x", 1.05, true);

    expect(manager.movementsQueue).toEqual([
      { axis: "x", offsetPosition: 1.05, clockWise: true },
    ]);
    expect(manager.movementsStack).toEqual(manager.movementsQueue);
  });

  it("queues the reverse move when undoing", () => {
    const manager = new RubikManager(3);
    const scene = new THREE.Scene();
    manager.executeLayerMove("y", 0, true);

    const setMove = vi.spyOn(manager, "setMove");

    manager.undo(scene);

    expect(manager.movementsStack).toEqual([]);
    expect(setMove).toHaveBeenCalledWith(
      { axis: "y", offsetPosition: 0, clockWise: false },
      scene
    );
  });

  it("does not undo when no move is available", () => {
    const manager = new RubikManager(3);
    const scene = new THREE.Scene();

    manager.undo(scene);

    expect(manager.movementsQueue).toEqual([]);
  });

  it("shuffles only valid axes and offsets", () => {
    const manager = new RubikManager(3);
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    manager.shuffle(10);

    expect(manager.movementsQueue).toHaveLength(10);
    manager.movementsQueue.forEach((move) => {
      expect(["x", "y", "z"]).toContain(move.axis);
      expect([-1.05, 0, 1.05]).toContain(move.offsetPosition);
      expect(typeof move.clockWise).toBe("boolean");
    });
  });

  it("solve queues reversed moves", () => {
    const manager = new RubikManager(3);
    manager.executeLayerMove("x", 1.05, true);
    manager.executeLayerMove("z", -1.05, false);

    manager.solve();

    expect(manager.movementsQueue).toEqual([
      { axis: "x", offsetPosition: 1.05, clockWise: true },
      { axis: "z", offsetPosition: -1.05, clockWise: false },
      { axis: "z", offsetPosition: -1.05, clockWise: true },
      { axis: "x", offsetPosition: 1.05, clockWise: false },
    ]);
  });

  it("starts a layer move and adds the layer group to the scene", () => {
    const manager = new RubikManager(3);
    const scene = new THREE.Scene();

    manager.setMove({ axis: "x", offsetPosition: 1.05, clockWise: true }, scene);

    expect(manager.isAnimating).toBe(true);
    expect(manager.currentMove).toBe("clockWisex");
    expect(manager.newMoveAvailable).toBe(false);
    expect(scene.children).toContain(manager.layerGroup);
  });

  it("ignores a move for an empty layer", () => {
    const manager = new RubikManager(3);

    manager.setMove({ axis: "x", offsetPosition: 5, clockWise: true }, new THREE.Scene());

    expect(manager.isAnimating).toBe(false);
  });

  it("animates clockwise to a quarter turn", () => {
    const manager = new RubikManager(3);
    const scene = new THREE.Scene();
    manager.setMove({ axis: "z", offsetPosition: 1.05, clockWise: true }, scene);

    manager.animate(scene);

    expect(manager.layerGroup.rotation.z).toBeCloseTo(0.1);
  });

  it("finishes counterclockwise animation and restores pieces", () => {
    const manager = new RubikManager(3);
    const scene = new THREE.Scene();
    manager.setMove({ axis: "y", offsetPosition: -1.05, clockWise: false }, scene);

    for (let index = 0; index < 20; index += 1) {
      manager.animate(scene);
    }

    expect(manager.isAnimating).toBe(false);
    expect(manager.layerGroup.rotation.y).toBeCloseTo(-Math.PI / 2);
    expect(manager.newMoveAvailable).toBe(true);
  });

  it("reset restores state and creates a new cube", () => {
    const manager = new RubikManager(2);
    const scene = new THREE.Scene();
    manager.executeLayerMove("x", 0.5, true);

    manager.reset(scene);

    expect(manager.rubik.getRubik()).toHaveLength(8);
    expect(manager.movementsQueue).toEqual([]);
    expect(manager.movementsStack).toEqual([]);
    expect(manager.isAnimating).toBe(false);
    expect(manager.newMoveAvailable).toBe(true);
  });
});
