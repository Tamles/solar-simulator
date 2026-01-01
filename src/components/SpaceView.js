/**
 * Vue espace - Rendu 3D avec Three.js
 */
import * as THREE from 'three';

export class SpaceView {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas with id "${canvasId}" not found`);
    }

    this.initThreeJS();
    this.resize();
    this.animate();
  }

  /**
   * Initialiser la scène Three.js
   */
  initThreeJS() {
    // Scène
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000); // Fond noir

    // Caméra
    this.camera = new THREE.PerspectiveCamera(
      45, // FOV
      1,  // Aspect ratio (sera mis à jour dans resize)
      0.1, // Near plane
      1000 // Far plane
    );
    this.camera.position.set(0, 5, 10);
    this.camera.lookAt(0, 0, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);

    // Lumière ambiante (pour voir les objets)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    // Pour l'instant, on ajoute juste un petit cube temporaire pour voir que ça fonctionne
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: 0x4444ff });
    this.tempCube = new THREE.Mesh(geometry, material);
    this.scene.add(this.tempCube);
  }

  /**
   * Redimensionner le renderer
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.renderer.setSize(rect.width, rect.height, false);
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Boucle d'animation
   */
  animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    // Rotation temporaire du cube pour voir que l'animation fonctionne
    if (this.tempCube) {
      this.tempCube.rotation.x += 0.01;
      this.tempCube.rotation.y += 0.01;
    }

    this.render();
  }

  /**
   * Rendu de la scène
   */
  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Mettre à jour la vue avec les nouvelles données
   */
  update(/* astronomicalState */) {
    // TODO: Implémenter la logique de rendu
  }

  /**
   * Nettoyer les ressources
   */
  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    // Nettoyer la géométrie temporaire
    if (this.tempCube) {
      this.tempCube.geometry.dispose();
      this.tempCube.material.dispose();
      this.scene.remove(this.tempCube);
    }

    this.renderer.dispose();
  }
}
