import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SceneManager from "../../js/src/managers/SceneManager.module.js";

describe("SceneManager", () => {
  let canvas;

  beforeEach(() => {
    document.body.innerHTML = '<div id="canvas"></div>';
    canvas = document.getElementById("canvas");
    vi.spyOn(window, "addEventListener");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a scene, camera, renderer, and trackball controls", () => {
    const manager = new SceneManager("#canvas", "#111111");

    expect(manager.scene).toBeInstanceOf(THREE.Scene);
    expect(manager.camera.position).toMatchObject({ x: 2, y: 3, z: 5 });
    expect(manager.renderer).toBeInstanceOf(THREE.WebGLRenderer);
    expect(manager.controls).toBeInstanceOf(THREE.TrackballControls);
  });

  it("adjusts the camera scale for larger cubes", () => {
    const manager = new SceneManager("#canvas");

    manager.adjustCamera(5);

    expect(manager.camera.position).toMatchObject({
      x: 10 / 3,
      y: 5,
      z: 25 / 3,
    });
    expect(manager.controls.minDistance).toBe(25 / 3);
    expect(manager.controls.maxDistance).toBe(20);
  });

  it("resets the camera to the current default position", () => {
    const manager = new SceneManager("#canvas");
    manager.adjustCamera(4);

    manager.resetCamera();

    expect(manager.camera.position.x).toBeCloseTo(8 / 3);
    expect(manager.camera.position.y).toBe(4);
    expect(manager.camera.position.z).toBeCloseTo(20 / 3);
  });

  it("updates projection and renderer size on resize", () => {
    const manager = new SceneManager("#canvas");
    Object.defineProperty(canvas, "clientWidth", { value: 800, configurable: true });
    Object.defineProperty(canvas, "clientHeight", { value: 600, configurable: true });

    manager._onResize();

    expect(manager.camera.aspect).toBeCloseTo(800 / 600);
    expect(manager.camera.updateProjectionMatrix).toHaveBeenCalledOnce();
    expect(manager.renderer.setSize).toHaveBeenCalledWith(800, 600);
  });

  it("registers a window resize listener", () => {
    new SceneManager("#canvas");

    expect(window.addEventListener).toHaveBeenCalledWith("resize", expect.any(Function));
  });

  it("starts a render loop and renders each frame", () => {
    const manager = new SceneManager("#canvas");
    const callback = vi.fn();
    const requestAnimationFrame = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);

    manager.render(callback);

    expect(requestAnimationFrame).toHaveBeenCalled();
    expect(callback).toHaveBeenCalledOnce();
    expect(manager.controls.update).toHaveBeenCalledOnce();
    expect(manager.renderer.render).toHaveBeenCalledWith(manager.scene, manager.camera);
  });
});
