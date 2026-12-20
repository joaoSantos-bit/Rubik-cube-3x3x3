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
    const isActive = parseInt(btn.dataset.dim) === dim;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

document.querySelectorAll(".dim-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchDimension(parseInt(btn.dataset.dim)));
});

function setupButtonTooltips() {
  document.querySelectorAll(".game-button").forEach((button) => {
    const tooltipId = button.getAttribute("aria-describedby");
    const tooltip = tooltipId ? document.getElementById(tooltipId) : null;
    if (!tooltip) return;

    const showTooltip = () => {
      const buttonRect = button.getBoundingClientRect();
      tooltip.classList.add("visible");

      const tooltipRect = tooltip.getBoundingClientRect();
      const left = buttonRect.left + (buttonRect.width - tooltipRect.width) / 2;
      const top = buttonRect.bottom + 8;

      tooltip.classList.remove("tooltip-on-left");

      tooltip.style.left = `${Math.max(8, Math.min(left, window.innerWidth - tooltipRect.width - 8))}px`;
      tooltip.style.top = `${Math.max(8, top)}px`;
    };

    const hideTooltip = () => tooltip.classList.remove("visible");

    button.addEventListener("mouseenter", showTooltip);
    button.addEventListener("mouseleave", hideTooltip);
    button.addEventListener("focus", showTooltip);
    button.addEventListener("blur", hideTooltip);
  });
}

setupButtonTooltips();
