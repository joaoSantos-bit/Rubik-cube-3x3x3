import Rubik from "../rubik.js";
import Cube from "../cube.js";

class RubikManager {
  constructor(dimensions) {
    this.dimensions = dimensions;
    this.spacing = 0.05;
    this.rubik = this._createRubik();
    this.layerGroup = new THREE.Group();
    this.rotationSpeed = 0.1;

    this.isAnimating = false;
    this.newMoveAvailable = true;
    this.currentMove = null;

    this.movementsQueue = [];
    this.movementsStack = [];
  }

  // Returns all valid layer offsets for a given axis
  getLayerOffsets() {
    const D = 1 + this.spacing;
    const offsets = [];
    for (let i = 0; i < this.dimensions; i++) {
      const pos = (i - (this.dimensions - 1) / 2) * D;
      offsets.push(parseFloat(pos.toFixed(6)));
    }
    return offsets;
  }

  _createRubik() {
    const rubik = new Rubik();
    const D = 1 + this.spacing;
    const offset = (this.dimensions - 1) / 2;
    let count = 0;

    for (let i = 0; i < this.dimensions; i++) {
      for (let j = 0; j < this.dimensions; j++) {
        for (let k = 0; k < this.dimensions; k++) {
          rubik.setCube(
            new Cube(
              {
                x: parseFloat(((i - offset) * D).toFixed(6)),
                y: parseFloat(((j - offset) * D).toFixed(6)),
                z: parseFloat(((k - offset) * D).toFixed(6)),
              },
              this.dimensions,
              this.spacing,
              count
            ).getCube()
          );
          count++;
        }
      }
    }

    return rubik;
  }

  addToScene(scene) {
    this.rubik.getRubik().forEach((cube) => scene.add(cube));
  }

  reset(scene) {
    this.rubik.getRubik().forEach((cube) => scene.remove(cube));
    scene.remove(this.layerGroup);
    this.rubik.deleteRubik();
    this.layerGroup = new THREE.Group();
    this.rubik = this._createRubik();
    this.addToScene(scene);
    this.movementsStack = [];
    this.movementsQueue = [];
    this.isAnimating = false;
    this.newMoveAvailable = true;
    this.currentMove = null;
  }

  // Execute an arbitrary layer move by axis, offset position and direction
  executeLayerMove(axis, offsetPosition, clockWise) {
    const move = { axis, offsetPosition, clockWise };
    this.movementsQueue.push(move);
    this.movementsStack.push(move);
  }

  undo(scene) {
    if (this.newMoveAvailable && this.movementsStack.length > 0) {
      const lastMove = this.movementsStack.pop();
      const reverseMove = { ...lastMove, clockWise: !lastMove.clockWise };
      this.setMove(reverseMove, scene);
      this.newMoveAvailable = false;
    }
  }

  shuffle(count = 12) {
    const axes = ["x", "y", "z"];
    const offsets = this.getLayerOffsets();
    for (let i = 0; i < count; i++) {
      const axis = axes[Math.floor(Math.random() * 3)];
      const offsetPosition =
        offsets[Math.floor(Math.random() * offsets.length)];
      const clockWise = Math.random() > 0.5;
      this.executeLayerMove(axis, offsetPosition, clockWise);
    }
  }

  solve() {
    while (this.movementsStack.length > 0) {
      const lastMove = this.movementsStack.pop();
      this.movementsQueue.push({ ...lastMove, clockWise: !lastMove.clockWise });
    }
  }

  setMove(move, scene) {
    const layer = this.rubik.getLayer(move.axis, move.offsetPosition);
    if (layer.length === 0) return;
    this.isAnimating = true;
    this.layerGroup.add(...layer);
    this.currentMove =
      (move.clockWise ? "clockWise" : "counterClockWise") + move.axis;
    scene.add(this.layerGroup);
    this.layerGroup.rotation.set(0, 0, 0);
    this.newMoveAvailable = false;
  }

  animate(scene) {
    if (!this.isAnimating) return;

    const rotation = this.layerGroup.rotation;
    const axis = this.currentMove.slice(-1);
    const isClockwise = this.currentMove.startsWith("clockWise");

    const limit = isClockwise ? Math.PI / 2 : -Math.PI / 2;
    const step = isClockwise ? this.rotationSpeed : -this.rotationSpeed;

    rotation[axis] += step;

    if (
      (isClockwise && rotation[axis] >= limit) ||
      (!isClockwise && rotation[axis] <= limit)
    ) {
      rotation[axis] = limit;
      this.isAnimating = false;
      this.rubik.getRubik().forEach((cube) => scene.attach(cube));
      this.newMoveAvailable = true;
    }
  }

  update(scene) {
    this.animate(scene);
    if (this.newMoveAvailable && this.movementsQueue.length > 0) {
      this.setMove(this.movementsQueue.shift(), scene);
    }
  }
}

export default RubikManager;
