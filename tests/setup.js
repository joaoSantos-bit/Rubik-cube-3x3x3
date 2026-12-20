import { vi } from "vitest";

if (!window.requestAnimationFrame) {
  window.requestAnimationFrame = vi.fn(() => 1);
}

class Vector3 {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  setFromMatrixColumn(matrix, column) {
    if (column === 0) return this.set(1, 0, 0);
    if (column === 1) return this.set(0, 1, 0);
    return this;
  }

  clone() {
    return new Vector3(this.x, this.y, this.z);
  }

  addScaledVector(vector, scalar) {
    this.x += vector.x * scalar;
    this.y += vector.y * scalar;
    this.z += vector.z * scalar;
    return this;
  }

  dot(vector) {
    return this.x * vector.x + this.y * vector.y + this.z * vector.z;
  }

  normalize() {
    const length = this.length();
    if (length > 0) {
      this.x /= length;
      this.y /= length;
      this.z /= length;
    }
    return this;
  }

  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }

  crossVectors(a, b) {
    this.x = a.y * b.z - a.z * b.y;
    this.y = a.z * b.x - a.x * b.z;
    this.z = a.x * b.y - a.y * b.x;
    return this;
  }

  transformDirection() {
    return this;
  }
}

class Position {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.z = 0;
  }

  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
}

class Group {
  constructor() {
    this.rotation = new Position();
  }

  add(...objects) {
    this.children = [...(this.children || []), ...objects];
  }

  set(x, y, z) {
    this.rotation.set(x, y, z);
  }
}

class Scene {
  constructor() {
    this.children = [];
  }

  add(object) {
    this.children.push(object);
  }

  remove(object) {
    this.children = this.children.filter((child) => child !== object);
  }

  attach(object) {
    this.children.push(object);
  }
}

class Mesh {
  constructor(geometry, materials) {
    this.geometry = geometry;
    this.material = materials;
    this.position = new Position();
    this.matrixWorld = {};
    this.children = [];
  }

  add(object) {
    this.children.push(object);
  }
}

globalThis.THREE = {
  Vector3,
  Group,
  Scene,
  Mesh,
  BoxGeometry: class {
    constructor(width, height, depth) {
      this.width = width;
      this.height = height;
      this.depth = depth;
    }
  },
  MeshBasicMaterial: class {
    constructor(options = {}) {
      Object.assign(this, options);
    }
  },
  EdgesGeometry: class {
    constructor() {}
  },
  LineBasicMaterial: class {
    constructor(options = {}) {
      Object.assign(this, options);
    }
  },
  LineSegments: class {
    constructor(geometry, material) {
      this.geometry = geometry;
      this.material = material;
      this.renderOrder = 0;
    }
  },
  Raycaster: class {
    constructor() {
      this.setFromCamera = vi.fn();
      this.intersectObjects = vi.fn(() => []);
    }
  },
  WebGLRenderer: class {
    constructor() {
      this.domElement = document.createElement("canvas");
    }

    setPixelRatio = vi.fn();
    setSize = vi.fn();
    setClearColor = vi.fn();
    render = vi.fn();
  },
  PerspectiveCamera: class {
    constructor(fov, aspect, near, far) {
      this.fov = fov;
      this.aspect = aspect;
      this.near = near;
      this.far = far;
      this.position = new Position();
      this.matrixWorld = {};
    }

    updateProjectionMatrix = vi.fn();
  },
  TrackballControls: class {
    constructor(camera, domElement) {
      this.camera = camera;
      this.domElement = domElement;
      this.enabled = true;
      this.minDistance = 0;
      this.maxDistance = 0;
      this.target = new Position();
      this.update = vi.fn();
    }
  },
};
