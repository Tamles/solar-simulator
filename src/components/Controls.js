/**
 * Contrôles UI - Sliders pour jour, heure, latitude, longitude
 */
export class Controls {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }

    this.values = {
      dayOfYear: 0,      // 0-365
      hour: 12,          // 0-24
      latitude: 48.8,    // -90 à +90 (Paris par défaut)
      longitude: 2.3     // -180 à +180 (Paris par défaut)
    };

    this.createControls();
  }

  /**
   * Créer les contrôles HTML
   */
  createControls() {
    this.container.innerHTML = '';

    // Jour de l'année
    this.addSlider('dayOfYear', 'Jour de l\'année', 0, 365, 1, (value) => {
      return this.getDayLabel(value);
    });

    // Heure
    this.addSlider('hour', 'Heure', 0, 24, 0.1, (value) => {
      const hours = Math.floor(value);
      const minutes = Math.round((value - hours) * 60);
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    });

    // Latitude
    this.addSlider('latitude', 'Latitude', -90, 90, 0.1, (value) => {
      return `${value.toFixed(1)}°`;
    });

    // Longitude
    this.addSlider('longitude', 'Longitude', -180, 180, 0.1, (value) => {
      return `${value.toFixed(1)}°`;
    });
  }

  /**
   * Ajouter un slider au container
   */
  addSlider(key, label, min, max, step, formatValue) {
    const controlGroup = document.createElement('div');
    controlGroup.className = 'control-group';

    const labelElement = document.createElement('label');
    labelElement.innerHTML = `
      <span class="control-name">${label}</span>
      <span class="control-value" data-control="${key}">${formatValue(this.values[key])}</span>
    `;

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = min;
    slider.max = max;
    slider.step = step;
    slider.value = this.values[key];
    slider.dataset.control = key;

    // Event listener (pour l'instant juste console.log)
    slider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      this.values[key] = value;

      // Mettre à jour l'affichage de la valeur
      const valueDisplay = labelElement.querySelector(`[data-control="${key}"]`);
      if (valueDisplay) {
        valueDisplay.textContent = formatValue(value);
      }

      // Pour l'instant, juste un log
      console.log(`${label}: ${formatValue(value)}`);

      // TODO: Appeler une callback pour mettre à jour les vues
    });

    controlGroup.appendChild(labelElement);
    controlGroup.appendChild(slider);
    this.container.appendChild(controlGroup);
  }

  /**
   * Obtenir le label pour un jour de l'année (avec repères saisonniers)
   */
  getDayLabel(day) {
    const roundedDay = Math.round(day);

    // Repères approximatifs (simplifiés)
    if (roundedDay === 0) return 'Jour 0 (1er janv.)';
    if (roundedDay === 79) return 'Jour 79 (Équinoxe printemps)';
    if (roundedDay === 172) return 'Jour 172 (Solstice été)';
    if (roundedDay === 265) return 'Jour 265 (Équinoxe automne)';
    if (roundedDay === 355) return 'Jour 355 (Solstice hiver)';
    if (roundedDay === 365) return 'Jour 365 (31 déc.)';

    return `Jour ${roundedDay}`;
  }

  /**
   * Obtenir les valeurs actuelles
   */
  getValues() {
    return { ...this.values };
  }

  /**
   * Définir un callback pour les changements de valeurs
   */
  onChange(callback) {
    this.callback = callback;
    // TODO: Intégrer ce callback dans les event listeners
  }

  /**
   * Nettoyer les ressources
   */
  dispose() {
    this.container.innerHTML = '';
  }
}
