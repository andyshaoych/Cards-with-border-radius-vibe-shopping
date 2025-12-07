# ThreeJS Journey Lv 1 - Cards with Border Radius (Dockerized)

> This project is a recreation of the **Cards with Border Radius** example from ThreeJS Journey, originally built with React Three Fiber. It has been enhanced with a `Dockerfile` to be ready for deployment to cloud platforms like **Google Cloud Run** via continuous deployment from GitHub.

*   **Original Inspiration**: [https://cydstumpel.nl/](https://cydstumpel.nl/)
*   **React Three Fiber Examples**: [https://r3f.docs.pmnd.rs/getting-started/examples](https://r3f.docs.pmnd.rs/getting-started/examples)
*   **Original CodeSandbox Source**: [https://codesandbox.io/p/sandbox/9s2wd9](https://codesandbox.io/p/sandbox/9s2wd9)

---

## 🧐 Analysis & Architecture

This application demonstrates a high-performance 3D image carousel controlled by scroll interactions. It transforms standard HTML navigation patterns into an immersive spatial experience using a custom rigged camera system and bent plane geometries.

### 🛠 Tech Stack

*   **Core**: [React](https://reactjs.org/) (JavaScript)
*   **3D Engine**: [Three.js](https://threejs.org/)
*   **Renderer**: [React Three Fiber (R3F)](https://docs.pmnd.rs/react-three-fiber)
*   **Helpers**: [@react-three/drei](https://github.com/pmndrs/drei) (Utilities like `Image`, `ScrollControls`, `useScroll`, `Environment`)
*   **Animation**: `maath` (For smooth damping and interpolation)
*   **Bundler**: Create React App (React Scripts)
    *   *Note: This project uses standard CRA. While **Vite** is currently the recommended tool for React Three Fiber, this repository retains the CRA structure to match the original source code and avoid the need to rename all `.js` files to `.jsx`.*
*   **Containerization**: Docker (Multi-stage build)

### 🏗 Architecture

The project essentially maps user scroll input to 3D rotation, creating a seamless browsing experience.

1.  **Entry Point (`src/index.js`)**:
    *   Bootstraps the React application into the DOM.

2.  **Main Application (`src/App.js`)**:
    *   **Logic Chain**:
        *   **Spatial Layout**: The `Carousel` component places images in a circle using polar coordinates (sin/cos).
        *   **3D Transformation**: The `Card` component renders images as `bentPlaneGeometry` meshes, allowing them to exist in 3D space with a stylized curvature.
        *   **Interaction**: `ScrollControls` hijacks the native browser scrollbar. The `Rig` component listens to `useScroll` offsets and maps the 0-1 scroll value to the rotation of the entire carousel group.
    *   **Components**:
        *   `Rig`: A wrapper that handles camera movement and scene rotation based on scroll position and mouse pointer.
        *   `Carousel`: Generates the ring of 8 cards.
        *   `Card`: Individual image components with hover effects (scaling, zooming, lighting changes).
        *   `Banner`: A background cylindrical mesh with a scrolling texture effect.

### 🚀 Features

*   **Scroll-Driven Animation**: The entire scene rotation is perfectly synced with the scrollbar.
*   **Curved Cards**: Uses a custom `bentPlaneGeometry` to give images a premium, physical feel.
*   **Interactive Hover States**: Cards react to mouse hover by scaling up and brightening.
*   **Smooth Damping**: Uses `maath/easing` to smooth out camera movements and hover transitions, removing any jitter.
*   **Responsive Atmosphere**: Includes fog and environment maps (`Environment preset="dawn"`) for a cohesive look.

---

## 💻 How to Run

### Local Development

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start Dev Server**:
    ```bash
    npm start
    ```
    Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Docker (Local)

1.  **Build the Image**:
    ```bash
    docker build -t radius-cards-app .
    ```

2.  **Run the Container**:
    ```bash
    docker run -p 8080:8080 radius-cards-app
    ```
    Open [http://localhost:8080](http://localhost:8080).

### Cloud Deployment (Google Cloud Run)

This repository is configured for **Continuous Deployment**:

1.  Push this code to a GitHub repository.
2.  Go to **Google Cloud Run** in the GCP Console.
3.  Click **Create Service**.
4.  Select **"Continuously deploy new revisions from a source repository"**.
5.  Connect your GitHub repo.
6.  Cloud Run will detect the `Dockerfile` and automatically build/deploy.

---

## 🤖 Reconstruction Prompt

If you wish to recreate a similar project using an AI coding assistant, you can use the following prompt:

```text
Create a scroll-driven 3D image carousel using React Three Fiber and Drei.
Use 'ScrollControls' to map the vertical scrollbar to the Y-rotation of a group containing images.
Arrange the images (using the 'Image' component from Drei) in a circle using trigonometry (sin/cos).
Apply a 'bentPlaneGeometry' to the images to curve them slightly.
Implement a 'Rig' component that smoothly damps the camera position based on the mouse pointer using 'maath'.
Add hover effects to the images so they scale up when the mouse is over them.
Ensure the project uses a standard Create React App or Vite setup and includes a Dockerfile for production deployment.
```
