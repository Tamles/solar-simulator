/**
 * Point d'entrée de l'application
 */
import { EarthView } from './components/EarthView.js';
import { SpaceView } from './components/SpaceView.js';
import { Controls } from './components/Controls.js';

class App {
  constructor() {
    this.init();
  }

  /**
   * Initialiser l'application
   */
  init() {
    try {
      // Créer les vues
      this.earthView = new EarthView('earth-view');
      this.spaceView = new SpaceView('space-view');
      this.controls = new Controls('controls');

      // Gérer le redimensionnement de la fenêtre
      window.addEventListener('resize', () => this.handleResize());

      console.log('Application initialisée avec succès');
      console.log('Valeurs initiales:', this.controls.getValues());
    } catch (error) {
      console.error('Erreur lors de l\'initialisation:', error);
    }
  }

  /**
   * Gérer le redimensionnement
   */
  handleResize() {
    this.earthView.resize();
    this.spaceView.resize();
  }

  /**
   * Mettre à jour les vues (sera utilisé plus tard)
   */
  update() {
    // TODO: Calculer l'état astronomique à partir des valeurs des contrôles
    // TODO: Mettre à jour les vues avec cet état
  }

  /**
   * Nettoyer les ressources
   */
  dispose() {
    window.removeEventListener('resize', () => this.handleResize());
    this.earthView.dispose();
    this.spaceView.dispose();
    this.controls.dispose();
  }
}

// Démarrer l'application quand le DOM est prêt
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new App());
} else {
  new App();
}
