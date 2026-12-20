# iCubeMax

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E.svg)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Three.js](https://img.shields.io/badge/Three.js-r113-000000.svg)](https://threejs.org/)

An interactive 3D Rubik's Cube experience for the browser, created to demonstrate linear algebra, spatial geometry, and space-transformation concepts.

<div align="center">
  <img src="cubomagico.gif" alt="Interactive iCubeMax demonstration" width="720">
</div>

## Table of Contents

- [Features](#features)
- [How It Works](#how-it-works)
- [Technologies](#technologies)
- [Prerequisites](#prerequisites)
- [Installation and Usage](#installation-and-usage)
- [Controls](#controls)
- [Unit Testing](#unit-testing)
- [Known Limitations](#known-limitations)
- [License](#license)
- [Author](#author)

## Features

- 2×2, 3×3, 4×4, and 5×5 cubes
- 3D rendering with Three.js
- Mouse and touch face rotation
- Free camera rotation
- Random layer shuffling
- Undo for previous moves
- Solution by reversing the move history
- Cube and camera reset controls
- Responsive interface

## How It Works

The project represents every piece as a 3D object positioned on the X, Y, or Z axis. When a face is dragged, the application identifies the selected piece, calculates the interaction direction, and determines the corresponding axis and layer.

The selected layer is temporarily grouped in a `THREE.Group`. The application rotates that group by 90 degrees and, after the animation finishes, updates the piece positions in the scene. The move history allows the user to undo actions or reverse the executed sequence.

## Technologies

- **HTML5** — Application structure
- **CSS3** — Interface layout and components
- **JavaScript ES6+** — Cube and control logic
- **Three.js r113** — WebGL rendering and scene composition
- **TrackballControls** — Camera controls
- **Node.js** — Local static HTTP server

### What is r113?

`r113` is the Three.js revision number used by the library bundled in `js/lib/three.module.js`. In older Three.js releases, Three.js identified versions with values such as `r113` instead of semantic versions such as `1.0.0`. The `REVISION` constant in the bundled library confirms that this project uses revision 113.

## Prerequisites

- Node.js 14 or later
- npm
- A modern browser with WebGL support

Three.js and TrackballControls are included in `js/lib/`. Install development dependencies before running tests.

## Installation and Usage

```bash
# 1. Clone the repository
git clone https://github.com/joaoSantos-bit/Rubik-cube-3x3x3.git

# 2. Enter the project directory
cd Rubik-cube-3x3x3

# 3. Install development dependencies
npm install

# 4. Start the local server
node server.js
```

Open <http://localhost:3000> in your browser.

To stop the server, press `Ctrl+C` in the terminal.

> You can also open the project with a static-server extension in VS Code. Running it through the included server is recommended for consistent behavior.

## Controls

| Action | Control |
|---|---|
| Rotate a layer | Drag a face with the mouse or touch the screen |
| Rotate the camera | Drag the scene background |
| Shuffle the cube | Click **Shuffle** |
| Reverse the move history | Click **Solve** |
| Undo a move | Click **Undo** |
| Reset the cube | Click **Reset** |
| Reset the camera | Click **Reset Camera** |
| Change the cube size | Select 2×2, 3×3, 4×4, or 5×5 |

## Unit Testing

The project uses Vitest and jsdom for isolated unit tests. Three.js is mocked in the test setup, so tests do not start WebGL or open a browser.

```bash
npm test
npm run test:watch
npm run test:coverage
```

Coverage reports are generated in `coverage/` when the coverage command is used.

Tests are located in `tests/unit/`, with shared browser mocks in `tests/setup.js`.

## Known Limitations

- The **Solve** button reverses the sequence recorded in the move history. It does not implement an algorithm that calculates a solution from an arbitrary cube state.
- Automated coverage is currently limited to isolated unit tests; end-to-end and integration tests are not included.
- The application requires WebGL and may perform poorly on older mobile devices or devices with limited graphics hardware.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

Developed by [João Santos](https://github.com/joaoSantos-bit).
