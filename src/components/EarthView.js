/**
 * Vue terrienne - Rendu 2D de la trajectoire du soleil dans le ciel
 */
export class EarthView {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas with id "${canvasId}" not found`);
    }

    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.render();
  }

  /**
   * Redimensionne le canvas pour correspondre à la taille de son container
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio;
    this.canvas.height = rect.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    this.width = rect.width;
    this.height = rect.height;

    this.render();
  }

  /**
   * Rendu de la vue terrienne
   */
  render() {
    // Effacer le canvas
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Fond blanc (déjà défini en CSS, mais on s'assure)
    this.ctx.fillStyle = 'white';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Texte temporaire
    this.ctx.fillStyle = '#333';
    this.ctx.font = '16px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('Vue Terrienne', this.width / 2, this.height / 2);
    this.ctx.fillText('(Canvas 2D)', this.width / 2, this.height / 2 + 24);
  }

  /**
   * Mettre à jour la vue avec les nouvelles données
   * (Pour l'instant, ne fait rien)
   */
  update(/* astronomicalState */) {
    // TODO: Implémenter la logique de rendu
    this.render();
  }

  /**
   * Nettoyer les ressources
   */
  dispose() {
    // Rien à nettoyer pour l'instant
  }
}
