/**
 * Module de calculs astronomiques
 * Tous les calculs sont basés sur des hypothèses simplifiées (orbite circulaire, pas de précession, etc.)
 * Les angles sont en degrés en entrée/sortie, convertis en radians pour les calculs trigonométriques
 */

// Constantes
export const EARTH_AXIAL_TILT = 23.44; // degrés
export const DEGREES_PER_HOUR = 15; // 360° / 24h
export const DAYS_PER_YEAR = 365;

/**
 * Convertir degrés en radians
 */
function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

/**
 * Convertir radians en degrés
 */
function toDegrees(radians) {
  return radians * 180 / Math.PI;
}

/**
 * Normaliser un angle entre -180 et +180 degrés
 */
function normalizeAngle(degrees) {
  let normalized = degrees % 360;
  if (normalized > 180) normalized -= 360;
  if (normalized < -180) normalized += 360;
  return normalized;
}

/**
 * Calculer la déclinaison solaire en fonction du jour de l'année
 * La déclinaison varie entre -23.44° (solstice d'hiver) et +23.44° (solstice d'été)
 *
 * @param {number} dayOfYear - Jour de l'année (0-365)
 * @returns {number} Déclinaison en degrés
 */
export function calculateSolarDeclination(dayOfYear) {
  // Formule simplifiée : δ = -23.44° × cos(360/365 × (jour + 10))
  // Le +10 ajuste pour que le solstice d'hiver soit vers le jour 355 (21 décembre)
  const angle = 2 * Math.PI * (dayOfYear + 10) / DAYS_PER_YEAR;
  return -EARTH_AXIAL_TILT * Math.cos(angle);
}

/**
 * Calculer l'angle horaire du Soleil
 * L'angle horaire mesure la rotation de la Terre depuis le midi solaire
 *
 * @param {number} hour - Heure de la journée (0-24)
 * @param {number} longitude - Longitude de l'observateur (-180 à +180)
 * @returns {number} Angle horaire en degrés
 */
export function calculateHourAngle(hour, longitude) {
  // À midi (12h), l'angle horaire est 0
  // Chaque heure représente 15° de rotation
  // La longitude ajuste l'heure locale
  return DEGREES_PER_HOUR * (hour - 12) + longitude;
}

/**
 * Calculer la position du Soleil (altitude et azimut) pour un observateur
 *
 * @param {number} latitude - Latitude de l'observateur (-90 à +90)
 * @param {number} solarDeclination - Déclinaison solaire en degrés
 * @param {number} hourAngle - Angle horaire en degrés
 * @returns {{altitude: number, azimuth: number}} Position en degrés
 */
export function calculateSunPosition(latitude, solarDeclination, hourAngle) {
  const latRad = toRadians(latitude);
  const decRad = toRadians(solarDeclination);
  const haRad = toRadians(hourAngle);

  // Calcul de l'altitude (hauteur au-dessus de l'horizon)
  // sin(h) = sin(lat) × sin(δ) + cos(lat) × cos(δ) × cos(HA)
  const sinAltitude = Math.sin(latRad) * Math.sin(decRad) +
                      Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altitude = toDegrees(Math.asin(sinAltitude));

  // Calcul de l'azimut (angle depuis le nord, dans le sens horaire)
  // cos(Az) = (sin(δ) - sin(h) × sin(lat)) / (cos(h) × cos(lat))
  // sin(Az) = -cos(δ) × sin(HA) / cos(h)
  const cosAltitude = Math.cos(toRadians(altitude));

  let azimuth = 0;
  if (Math.abs(cosAltitude) > 0.001) { // Éviter division par zéro
    const cosAzimuth = (Math.sin(decRad) - sinAltitude * Math.sin(latRad)) /
                       (cosAltitude * Math.cos(latRad));
    const sinAzimuth = -Math.cos(decRad) * Math.sin(haRad) / cosAltitude;

    azimuth = toDegrees(Math.atan2(sinAzimuth, cosAzimuth));
  }

  return {
    altitude,
    azimuth: normalizeAngle(azimuth)
  };
}

/**
 * Calculer le vecteur position Terre → Soleil
 * La Terre suit une orbite circulaire dans le plan XY
 *
 * @param {number} dayOfYear - Jour de l'année (0-365)
 * @returns {{x: number, y: number, z: number}} Vecteur normalisé
 */
export function calculateEarthToSunVector(dayOfYear) {
  // Position orbitale de la Terre (orbite circulaire)
  // Jour 0 (1er janvier) : la Terre est à une certaine position
  // Le vecteur Terre→Soleil pointe vers le centre (le Soleil)
  const angle = 2 * Math.PI * dayOfYear / DAYS_PER_YEAR;

  // Position de la Terre sur son orbite (dans le plan XY)
  const earthX = Math.cos(angle);
  const earthY = Math.sin(angle);

  // Le vecteur Terre→Soleil pointe vers l'origine (où est le Soleil)
  return {
    x: -earthX,
    y: -earthY,
    z: 0
  };
}

/**
 * Calculer l'orientation de la Terre (axe de rotation et angle)
 * L'axe de la Terre est incliné de 23.44° et pointe toujours dans la même direction
 * La rotation dépend de l'heure
 *
 * @param {number} hour - Heure de la journée (0-24)
 * @param {number} dayOfYear - Jour de l'année (0-365)
 * @returns {{axis: {x: number, y: number, z: number}, angle: number}}
 */
export function calculateEarthOrientation(hour, dayOfYear) {
  // L'axe de rotation terrestre est incliné de 23.44° par rapport à la perpendiculaire du plan orbital
  // L'axe pointe toujours dans la même direction (vers l'étoile polaire)
  // mais son orientation par rapport au Soleil change avec la position orbitale

  // Position orbitale pour déterminer l'orientation de l'axe
  const orbitalAngle = 2 * Math.PI * dayOfYear / DAYS_PER_YEAR;

  // L'axe de rotation est incliné dans le plan XZ
  // Au solstice d'été (jour ~172), l'axe pointe vers le Soleil
  // Au solstice d'hiver (jour ~355), l'axe pointe à l'opposé
  const tiltAngle = toRadians(EARTH_AXIAL_TILT);

  // Direction de l'axe (fixe dans l'espace, mais change relativement à l'orbite)
  const axis = {
    x: Math.sin(tiltAngle) * Math.cos(orbitalAngle),
    y: Math.sin(tiltAngle) * Math.sin(orbitalAngle),
    z: Math.cos(tiltAngle)
  };

  // Angle de rotation autour de cet axe (dépend de l'heure)
  // 0h = 0°, 24h = 360°
  const rotationAngle = (hour / 24) * 360;

  return {
    axis,
    angle: rotationAngle
  };
}

/**
 * Calculer toutes les données astronomiques en une seule fois
 *
 * @param {number} dayOfYear - Jour de l'année (0-365)
 * @param {number} hour - Heure de la journée (0-24)
 * @param {number} latitude - Latitude de l'observateur (-90 à +90)
 * @param {number} longitude - Longitude de l'observateur (-180 à +180)
 * @returns {Object} État astronomique complet
 */
export function calculateAll(dayOfYear, hour, latitude, longitude) {
  // Calculs intermédiaires
  const solarDeclination = calculateSolarDeclination(dayOfYear);
  const hourAngle = calculateHourAngle(hour, longitude);
  const sunPosition = calculateSunPosition(latitude, solarDeclination, hourAngle);
  const earthToSunVector = calculateEarthToSunVector(dayOfYear);
  const earthOrientation = calculateEarthOrientation(hour, dayOfYear);

  // Déterminer si c'est le jour ou la nuit (altitude > 0 = jour)
  const isDaytime = sunPosition.altitude > 0;

  return {
    solarDeclination,
    hourAngle,
    sunAltitude: sunPosition.altitude,
    sunAzimuth: sunPosition.azimuth,
    earthToSunVector,
    earthOrientation,
    isDaytime
  };
}
