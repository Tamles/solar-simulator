/**
 * Point d'entrée de l'application
 */
import { EarthView } from './components/EarthView.js';
import { SpaceView } from './components/SpaceView.js';
import { Controls } from './components/Controls.js';
import { StateManager } from './core/StateManager.js';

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

      // Créer le gestionnaire d'état
      this.stateManager = new StateManager();

      // Abonner les vues aux changements d'état
      this.stateManager.subscribe((state) => {
        this.earthView.update(state);  // EarthView a besoin du state complet
        this.spaceView.update(state.astronomical);
      });

      // Connecter les contrôles au gestionnaire d'état
      this.controls.onChange((values) => {
        this.stateManager.updateTime(values.dayOfYear, values.hour);
        this.stateManager.updateLocation(values.latitude, values.longitude);
      });

      // Gérer le redimensionnement de la fenêtre
      window.addEventListener('resize', () => this.handleResize());

      console.log('Application initialisée avec succès');
      console.log('État initial:', this.stateManager.getState());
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
   * Nettoyer les ressources
   */
  dispose() {
    window.removeEventListener('resize', () => this.handleResize());
    this.stateManager.dispose();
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
