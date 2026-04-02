class ControlsManager {
  constructor(rubikManager, sceneManager) {
    this.rubikManager = rubikManager;
    this.sceneManager = sceneManager;

    this.raycaster = new THREE.Raycaster();
    this.isDragging = false;
    this.dragStart = null;
    this.hitInfo = null;

    this._setupButtons();
    this._setupDragControls();
  }

  get scene() {
    return this.sceneManager.scene;
  }

  get camera() {
    return this.sceneManager.camera;
  }

  get trackball() {
    return this.sceneManager.controls;
  }

  _setupButtons() {
    document
      .getElementById("shuffle-button")
      ?.addEventListener("click", () => this.rubikManager.shuffle());
    document
      .getElementById("solve-button")
      ?.addEventListener("click", () => this.rubikManager.solve());
    document
      .getElementById("undo-button")
      ?.addEventListener("click", () => this.rubikManager.undo(this.scene));
    document
      .getElementById("reset-button")
      ?.addEventListener("click", () => this.rubikManager.reset(this.scene));
    document
      .getElementById("reset-camera-button")
      ?.addEventListener("click", () => this.sceneManager.resetCamera());
  }

  _setupDragControls() {
    const canvas = this.sceneManager.renderer.domElement;

    // Use capture phase to intercept before TrackballControls
    canvas.addEventListener("mousedown", (e) => this._onMouseDown(e), {
      capture: true,
    });
    window.addEventListener("mousemove", (e) => this._onMouseMove(e));
    window.addEventListener("mouseup", () => this._onMouseUp());

    // Touch support
    canvas.addEventListener("touchstart", (e) => this._onTouchStart(e), {
      capture: true,
      passive: false,
    });
    window.addEventListener("touchmove", (e) => this._onTouchMove(e), {
      passive: false,
    });
    window.addEventListener("touchend", () => this._onTouchEnd());
  }

  _getNDC(clientX, clientY) {
    const canvas = this.sceneManager.renderer.domElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1,
    };
  }

  _raycast(ndcX, ndcY) {
    this.raycaster.setFromCamera({ x: ndcX, y: ndcY }, this.camera);
    const cubes = this.rubikManager.rubik.getRubik();
    const intersects = this.raycaster.intersectObjects(cubes, false);
    return intersects.length > 0 ? intersects[0] : null;
  }

  _onMouseDown(event) {
    if (event.button !== 0) return;
    const ndc = this._getNDC(event.clientX, event.clientY);
    const hit = this._raycast(ndc.x, ndc.y);

    if (hit) {
      // Prevent TrackballControls from starting a rotation drag
      event.stopImmediatePropagation();
      this.isDragging = true;
      this.dragStart = { x: event.clientX, y: event.clientY };
      this.hitInfo = {
        cube: hit.object,
        faceNormal: hit.face.normal
          .clone()
          .transformDirection(hit.object.matrixWorld),
      };
      this.trackball.enabled = false;
    }
  }

  _onMouseMove(event) {
    if (!this.isDragging || !this.dragStart || !this.hitInfo) return;
    const dx = event.clientX - this.dragStart.x;
    const dy = event.clientY - this.dragStart.y;
    if (Math.sqrt(dx * dx + dy * dy) > 8) {
      this._executeDragMove(dx, dy);
      this._resetDrag();
    }
  }

  _onMouseUp() {
    this._resetDrag();
    this.trackball.enabled = true;
  }

  _onTouchStart(event) {
    if (event.touches.length !== 1) return;
    event.preventDefault();
    const touch = event.touches[0];
    const ndc = this._getNDC(touch.clientX, touch.clientY);
    const hit = this._raycast(ndc.x, ndc.y);

    if (hit) {
      event.stopImmediatePropagation();
      this.isDragging = true;
      this.dragStart = { x: touch.clientX, y: touch.clientY };
      this.hitInfo = {
        cube: hit.object,
        faceNormal: hit.face.normal
          .clone()
          .transformDirection(hit.object.matrixWorld),
      };
      this.trackball.enabled = false;
    }
  }

  _onTouchMove(event) {
    if (!this.isDragging || event.touches.length !== 1) return;
    event.preventDefault();
    const touch = event.touches[0];
    const dx = touch.clientX - this.dragStart.x;
    const dy = touch.clientY - this.dragStart.y;
    if (Math.sqrt(dx * dx + dy * dy) > 8) {
      this._executeDragMove(dx, dy);
      this._resetDrag();
    }
  }

  _onTouchEnd() {
    this._resetDrag();
    this.trackball.enabled = true;
  }

  _resetDrag() {
    this.isDragging = false;
    this.dragStart = null;
    this.hitInfo = null;
  }

  _executeDragMove(dx, dy) {
    if (!this.hitInfo || !this.rubikManager.newMoveAvailable) return;

    const { cube, faceNormal } = this.hitInfo;

    // Get camera's right and up vectors in world space
    const cameraRight = new THREE.Vector3().setFromMatrixColumn(
      this.camera.matrixWorld,
      0
    );
    const cameraUp = new THREE.Vector3().setFromMatrixColumn(
      this.camera.matrixWorld,
      1
    );

    // Map screen drag (dx right, dy down) to world-space direction
    // dy > 0 means dragging down on screen = -cameraUp in world
    const worldDrag = new THREE.Vector3()
      .addScaledVector(cameraRight, dx)
      .addScaledVector(cameraUp, -dy);

    // Remove the component along the face normal (project onto face plane)
    worldDrag.addScaledVector(faceNormal, -worldDrag.dot(faceNormal));

    if (worldDrag.length() < 0.001) return;
    worldDrag.normalize();

    // Rotation axis = cross(faceNormal, projectedDrag)
    // Positive rotation around this axis moves pieces in the drag direction
    const rotAxis = new THREE.Vector3().crossVectors(faceNormal, worldDrag);

    // Snap to nearest world axis (X, Y or Z)
    const ax = Math.abs(rotAxis.x);
    const ay = Math.abs(rotAxis.y);
    const az = Math.abs(rotAxis.z);

    let axis, clockWise;
    if (ax >= ay && ax >= az) {
      axis = "x";
      clockWise = rotAxis.x > 0;
    } else if (ay >= ax && ay >= az) {
      axis = "y";
      clockWise = rotAxis.y > 0;
    } else {
      axis = "z";
      clockWise = rotAxis.z > 0;
    }

    // The layer to rotate is the one containing the hit cube
    const offsetPosition = parseFloat(cube.position[axis].toFixed(3));

    this.rubikManager.executeLayerMove(axis, offsetPosition, clockWise);
  }
}

export default ControlsManager;
