/**
 * Gestionnaire d'état central de l'application
 * Implémente le pattern Observer pour notifier les vues des changements d'état
 */
import { calculateAll } from './AstronomicalCalculator.js';

export class StateManager {
  constructor() {
    // Liste des observateurs (callbacks)
    this.observers = [];

    // État initial (valeurs par défaut identiques à Controls.js)
    this.state = {
      time: {
        dayOfYear: 0,
        hour: 12
      },
      location: {
        latitude: 48.8,  // Paris par défaut
        longitude: 2.3
      },
      astronomical: {
        solarDeclination: 0,
        hourAngle: 0,
        sunAltitude: 0,
        sunAzimuth: 0,
        earthToSunVector: { x: 0, y: 0, z: 0 },
        earthOrientation: {
          axis: { x: 0, y: 0, z: 1 },
          angle: 0
        },
        isDaytime: false
      }
    };

    // Calculer l'état astronomique initial
    this._recalculateAstronomicalState();
  }

  /**
   * Mettre à jour le temps (jour et heure)
   * @param {number} dayOfYear - Jour de l'année (0-365)
   * @param {number} hour - Heure de la journée (0-24)
   */
  updateTime(dayOfYear, hour) {
    this.state.time.dayOfYear = dayOfYear;
    this.state.time.hour = hour;
    this._recalculateAstronomicalState();
    this._notifyObservers();
  }

  /**
   * Mettre à jour la position géographique
   * @param {number} latitude - Latitude (-90 à +90)
   * @param {number} longitude - Longitude (-180 à +180)
   */
  updateLocation(latitude, longitude) {
    this.state.location.latitude = latitude;
    this.state.location.longitude = longitude;
    this._recalculateAstronomicalState();
    this._notifyObservers();
  }

  /**
   * Obtenir l'état complet actuel
   * @returns {Object} État complet (copie profonde)
   */
  getState() {
    return JSON.parse(JSON.stringify(this.state));
  }

  /**
   * S'abonner aux changements d'état
   * @param {Function} callback - Fonction à appeler lors des changements
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Le callback doit être une fonction');
    }
    this.observers.push(callback);

    // Appeler immédiatement le callback avec l'état actuel
    callback(this.state);
  }

  /**
   * Se désabonner des changements d'état
   * @param {Function} callback - Fonction à retirer
   */
  unsubscribe(callback) {
    this.observers = this.observers.filter(cb => cb !== callback);
  }

  /**
   * Recalculer l'état astronomique à partir des valeurs actuelles
   * @private
   */
  _recalculateAstronomicalState() {
    const { dayOfYear, hour } = this.state.time;
    const { latitude, longitude } = this.state.location;

    // Calculer toutes les données astronomiques
    const astronomical = calculateAll(dayOfYear, hour, latitude, longitude);

    // Mettre à jour l'état astronomique
    this.state.astronomical = astronomical;
  }

  /**
   * Notifier tous les observateurs du changement d'état
   * @private
   */
  _notifyObservers() {
    this.observers.forEach(callback => {
      try {
        callback(this.state);
      } catch (error) {
        console.error('Erreur lors de la notification d\'un observateur:', error);
      }
    });
  }

  /**
   * Nettoyer les ressources
   */
  dispose() {
    this.observers = [];
  }
}
