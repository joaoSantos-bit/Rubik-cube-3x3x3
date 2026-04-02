import SceneManager from "./managers/SceneManager.module.js";
import RubikManager from "./managers/RubikManager.module.js";
import ControlsManager from "./managers/ControlsManager.module.js";

const sceneManager = new SceneManager("#canvas");

// Use an object so the render loop always reads the current rubikManager
const state = { rubikManager: new RubikManager(3) };
state.rubikManager.addToScene(sceneManager.scene);

const controlsManager = new ControlsManager(state.rubikManager, sceneManager);

// The callback closes over `state`, so it always uses the up-to-date manager
sceneManager.render(() => state.rubikManager.update(sceneManager.scene));

function switchDimension(dim) {
  // Tear down old cube
  const old = state.rubikManager;
  old.rubik.getRubik().forEach((c) => sceneManager.scene.remove(c));
  sceneManager.scene.remove(old.layerGroup);

  // Build new cube
  state.rubikManager = new RubikManager(dim);
  state.rubikManager.addToScene(sceneManager.scene);
  controlsManager.rubikManager = state.rubikManager;

  // Move camera back to a good distance for this size
  sceneManager.adjustCamera(dim);

  // Update toggle button styles
  document.querySelectorAll(".dim-btn").forEach((btn) => {
    btn.classList.toggle("active", parseInt(btn.dataset.dim) === dim);
  });
}

document.querySelectorAll(".dim-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchDimension(parseInt(btn.dataset.dim)));
});
