class SceneManager {
  constructor(canvasSelector, backgroundColor = "#090b10") {
    this.scene = new THREE.Scene();
    this.canvas = document.querySelector(canvasSelector);

    this.canvasWidth = this.canvas.clientWidth || window.innerWidth * 0.65;
    this.canvasHeight =
      this.canvas.clientHeight || window.innerHeight - 80;

    this.camera = new THREE.PerspectiveCamera(
      60,
      this.canvasWidth / this.canvasHeight,
      0.1,
      1000
    );
    this._defaultPosition = { x: 2, y: 3, z: 5 };
    this.camera.position.set(2, 3, 5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(this.canvasWidth, this.canvasHeight);
    this.renderer.setClearColor(backgroundColor);
    this.canvas.appendChild(this.renderer.domElement);

    this.controls = new THREE.TrackballControls(
      this.camera,
      this.renderer.domElement
    );
    this.controls.minDistance = 5;
    this.controls.maxDistance = 12;

    window.addEventListener("resize", () => this._onResize());
  }

  // Adjust camera distance limits when switching cube size
  adjustCamera(dimensions) {
    const scale = dimensions / 3;
    this._defaultPosition = { x: 2 * scale, y: 3 * scale, z: 5 * scale };
    this.camera.position.set(2 * scale, 3 * scale, 5 * scale);
    this.controls.minDistance = 5 * scale;
    this.controls.maxDistance = 12 * scale;
    this.controls.target.set(0, 0, 0);
  }

  resetCamera() {
    const p = this._defaultPosition;
    this.camera.position.set(p.x, p.y, p.z);
    this.controls.target.set(0, 0, 0);
  }

  _onResize() {
    this.canvasWidth = this.canvas.clientWidth;
    this.canvasHeight = this.canvas.clientHeight;
    this.camera.aspect = this.canvasWidth / this.canvasHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.canvasWidth, this.canvasHeight);
  }

  render(callback) {
    const animate = () => {
      requestAnimationFrame(animate);
      callback();
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }
}

export default SceneManager;
