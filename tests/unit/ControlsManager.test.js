import { beforeEach, describe, expect, it, vi } from "vitest";
import ControlsManager from "../../js/src/managers/ControlsManager.module.js";

function createSceneManager() {
  const canvas = document.createElement("canvas");
  canvas.getBoundingClientRect = () => ({
    left: 10,
    top: 20,
    width: 500,
    height: 400,
  });

  return {
    scene: new THREE.Scene(),
    camera: {
      matrixWorld: {},
    },
    controls: {
      enabled: true,
    },
    renderer: {
      domElement: canvas,
    },
    adjustCamera: vi.fn(),
    resetCamera: vi.fn(),
  };
}

function createRubikManager() {
  return {
    rubik: {
      getRubik: vi.fn(() => []),
    },
    newMoveAvailable: true,
    shuffle: vi.fn(),
    solve: vi.fn(),
    undo: vi.fn(),
    reset: vi.fn(),
    executeLayerMove: vi.fn(),
  };
}

describe("ControlsManager", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button id="shuffle-button"></button>
      <button id="solve-button"></button>
      <button id="undo-button"></button>
      <button id="reset-button"></button>
      <button id="reset-camera-button"></button>
    `;
  });

  it("converts pointer coordinates to normalized device coordinates", () => {
    const manager = new ControlsManager(createRubikManager(), createSceneManager());

    expect(manager._getNDC(260, 220)).toEqual({
      x: 0,
      y: 0,
    });
  });

  it("wires button actions to the correct manager methods", () => {
    const rubikManager = createRubikManager();
    const sceneManager = createSceneManager();
    new ControlsManager(rubikManager, sceneManager);

    document.getElementById("shuffle-button").click();
    document.getElementById("solve-button").click();
    document.getElementById("undo-button").click();
    document.getElementById("reset-button").click();
    document.getElementById("reset-camera-button").click();

    expect(rubikManager.shuffle).toHaveBeenCalledOnce();
    expect(rubikManager.solve).toHaveBeenCalledOnce();
    expect(rubikManager.undo).toHaveBeenCalledOnce();
    expect(rubikManager.reset).toHaveBeenCalledOnce();
    expect(sceneManager.resetCamera).toHaveBeenCalledOnce();
  });

  it("ignores a mouse drag started with a non-left button", () => {
    const sceneManager = createSceneManager();
    const manager = new ControlsManager(createRubikManager(), sceneManager);

    manager._onMouseDown({ button: 2, clientX: 100, clientY: 100 });

    expect(manager.isDragging).toBe(false);
  });

  it("disables trackball controls after a face is clicked", () => {
    const rubikManager = createRubikManager();
    const sceneManager = createSceneManager();
    const manager = new ControlsManager(rubikManager, sceneManager);
    const cube = {
      position: { x: 1.05, y: 0, z: 0 },
      matrixWorld: {},
    };

    vi.spyOn(manager, "_raycast").mockReturnValue({
      object: cube,
      face: { normal: new THREE.Vector3(1, 0, 0) },
    });

    manager._onMouseDown({
      button: 0,
      clientX: 100,
      clientY: 100,
      stopImmediatePropagation: vi.fn(),
    });

    expect(manager.isDragging).toBe(true);
    expect(sceneManager.controls.enabled).toBe(false);
  });

  it("executes a move after a mouse drag crosses the threshold", () => {
    const rubikManager = createRubikManager();
    const sceneManager = createSceneManager();
    const manager = new ControlsManager(rubikManager, sceneManager);
    const cube = {
      position: { x: 1.05, y: 0, z: 0 },
      matrixWorld: {},
    };

    vi.spyOn(manager, "_raycast").mockReturnValue({
      object: cube,
      face: { normal: new THREE.Vector3(0, 0, 1) },
    });
    manager._onMouseDown({
      button: 0,
      clientX: 100,
      clientY: 100,
      stopImmediatePropagation: vi.fn(),
    });

    manager._onMouseMove({ clientX: 120, clientY: 100 });

    expect(rubikManager.executeLayerMove).toHaveBeenCalledWith("y", 0, true);
  });

  it("re-enables trackball controls after mouse release", () => {
    const sceneManager = createSceneManager();
    const manager = new ControlsManager(createRubikManager(), sceneManager);
    manager.isDragging = true;

    manager._onMouseUp();

    expect(manager.isDragging).toBe(false);
    expect(sceneManager.controls.enabled).toBe(true);
  });

  it("executes a touch move when one finger crosses the threshold", () => {
    const rubikManager = createRubikManager();
    const sceneManager = createSceneManager();
    const manager = new ControlsManager(rubikManager, sceneManager);
    const cube = {
      position: { x: 0, y: 1.05, z: 0 },
      matrixWorld: {},
    };

    vi.spyOn(manager, "_raycast").mockReturnValue({
      object: cube,
      face: { normal: new THREE.Vector3(0, 0, 1) },
    });
    manager._onTouchStart({
      touches: [{ clientX: 100, clientY: 100 }],
      preventDefault: vi.fn(),
      stopImmediatePropagation: vi.fn(),
    });

    manager._onTouchMove({
      touches: [{ clientX: 100, clientY: 120 }],
      preventDefault: vi.fn(),
    });

    expect(rubikManager.executeLayerMove).toHaveBeenCalled();
  });
});
