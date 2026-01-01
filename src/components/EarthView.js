/**
 * Vue terrienne - Rendu 3D immersif avec Three.js
 * Vue première personne du ciel avec contrôles de rotation horizontale
 */
import * as THREE from 'three';
import {
  calculateSolarDeclination,
  calculateHourAngle,
  calculateSunPosition
} from '../core/AstronomicalCalculator.js';

// Constantes de couleurs
const COLORS = {
  // Ciel
  skyZenith: 0x87CEEB,      // Bleu ciel
  skyHorizon: 0xE8F4F8,     // Blanc-bleu pâle

  // Sol
  ground: 0x8B7355,         // Brun terre
  horizonLine: 0x333333,    // Gris foncé

  // Trajectoire
  trajectoryVisible: 0xFDB813,   // Jaune doré
  trajectoryHidden: 0xD0D0D0,    // Gris clair

  // Soleil
  sun: 0xFF6B00,            // Orange
  sunGlow: 0xFFED4E,        // Jaune
};

/**
 * Contrôles de caméra horizontaux personnalisés
 * Permet rotation horizontale (azimut) et verticale limitée (pitch)
 */
class HorizontalCameraControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    // État de rotation
    this.rotation = 0;  // Rotation horizontale (radians)
    this.pitch = Math.PI / 6;  // Inclinaison verticale (commence à regarder légèrement vers le haut)

    // Limites
    this.minPitch = -Math.PI / 6;  // -30° (ne pas trop regarder vers le bas)
    this.maxPitch = Math.PI / 2.5;   // +72° (regarder vers le haut)

    // Paramètres
    this.sensitivity = 0.003;
    this.isDragging = false;
    this.previousPointer = { x: 0, y: 0 };

    this.bindEvents();
    this.updateCamera();
  }

  bindEvents() {
    // Mouse events
    this.onMouseDown = this.handlePointerDown.bind(this);
    this.onMouseMove = this.handlePointerMove.bind(this);
    this.onMouseUp = this.handlePointerUp.bind(this);

    this.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);

    // Touch events
    this.onTouchStart = this.handleTouchStart.bind(this);
    this.onTouchMove = this.handleTouchMove.bind(this);
    this.onTouchEnd = this.handleTouchEnd.bind(this);

    this.domElement.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.domElement.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.domElement.addEventListener('touchend', this.onTouchEnd);
  }

  handlePointerDown(event) {
    this.isDragging = true;
    this.previousPointer = { x: event.clientX, y: event.clientY };
  }

  handlePointerMove(event) {
    if (!this.isDragging) return;

    const deltaX = event.clientX - this.previousPointer.x;
    const deltaY = event.clientY - this.previousPointer.y;

    this.updateRotation(deltaX, deltaY);

    this.previousPointer = { x: event.clientX, y: event.clientY };
  }

  handlePointerUp() {
    this.isDragging = false;
  }

  handleTouchStart(event) {
    if (event.touches.length === 1) {
      event.preventDefault();
      this.isDragging = true;
      this.previousPointer = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY
      };
    }
  }

  handleTouchMove(event) {
    if (!this.isDragging || event.touches.length !== 1) return;

    event.preventDefault();

    const deltaX = event.touches[0].clientX - this.previousPointer.x;
    const deltaY = event.touches[0].clientY - this.previousPointer.y;

    this.updateRotation(deltaX, deltaY);

    this.previousPointer = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  }

  handleTouchEnd() {
    this.isDragging = false;
  }

  updateRotation(deltaX, deltaY) {
    // Rotation horizontale (sans limites)
    this.rotation -= deltaX * this.sensitivity;

    // Pitch vertical (avec limites)
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + deltaY * this.sensitivity,
      this.minPitch,
      this.maxPitch
    );

    this.updateCamera();
  }

  updateCamera() {
    // Calculer la direction de vue à partir de rotation et pitch
    const direction = new THREE.Vector3(
      Math.sin(this.rotation),
      Math.sin(this.pitch),
      -Math.cos(this.rotation)
    ).normalize();

    // Mettre à jour la direction de la caméra
    const lookAt = this.camera.position.clone().add(direction.multiplyScalar(100));
    this.camera.lookAt(lookAt);
  }

  dispose() {
    this.domElement.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);

    this.domElement.removeEventListener('touchstart', this.onTouchStart);
    this.domElement.removeEventListener('touchmove', this.onTouchMove);
    this.domElement.removeEventListener('touchend', this.onTouchEnd);
  }
}

export class EarthView {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas with id "${canvasId}" not found`);
    }

    // Three.js core
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    // Scene objects
    this.skyDome = null;
    this.groundPlane = null;
    this.trajectoryGroup = null;
    this.sunGroup = null;

    // Cache (système de cache de trajectoire)
    this.cachedTrajectory = null;
    this.lastTrajectoryParams = null;
    this.currentState = null;

    // Animation
    this.animationId = null;

    // Initialiser
    this.initThreeJS();
    this.createScene();
    this.setupCameraControls();
    this.resize();
    this.animate();
  }

  /**
   * Initialiser Three.js (scène, caméra, renderer)
   */
  initThreeJS() {
    // Scène
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLORS.skyZenith);

    // Caméra (première personne)
    this.camera = new THREE.PerspectiveCamera(
      75,    // FOV large pour vue immersive
      1,     // Aspect ratio (mis à jour dans resize)
      0.1,   // Near plane
      1000   // Far plane
    );
    this.camera.position.set(0, 1.7, 0);  // Hauteur des yeux (~1.7m)

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  /**
   * Créer les objets de la scène (dôme, sol, etc.)
   */
  createScene() {
    this.createSkyDome();
    this.createGroundPlane();
  }

  /**
   * Créer le dôme céleste avec gradient
   */
  createSkyDome() {
    const skyGeometry = new THREE.SphereGeometry(500, 64, 32);
    skyGeometry.scale(-1, 1, 1);  // Inverser les normales pour vue intérieure

    // Shader avec gradient bleu→blanc
    const skyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        zenithColor: { value: new THREE.Color(COLORS.skyZenith) },
        horizonColor: { value: new THREE.Color(COLORS.skyHorizon) }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 zenithColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float height = normalize(vWorldPosition).y;
          float heightFactor = max(0.0, height);
          float mixFactor = pow(heightFactor, 0.6);
          vec3 color = mix(horizonColor, zenithColor, mixFactor);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.BackSide
    });

    this.skyDome = new THREE.Mesh(skyGeometry, skyMaterial);
    this.scene.add(this.skyDome);
  }

  /**
   * Créer le plan au sol
   */
  createGroundPlane() {
    const groundGeometry = new THREE.CircleGeometry(600, 64);
    groundGeometry.rotateX(-Math.PI / 2);  // Horizontal (plan XZ)

    const groundMaterial = new THREE.MeshBasicMaterial({
      color: COLORS.ground,
      side: THREE.FrontSide
    });

    this.groundPlane = new THREE.Mesh(groundGeometry, groundMaterial);
    this.scene.add(this.groundPlane);
  }

  /**
   * Configurer les contrôles de caméra
   */
  setupCameraControls() {
    this.controls = new HorizontalCameraControls(this.camera, this.canvas);
  }

  /**
   * Transformer coordonnées astronomiques (altitude, azimuth) en position 3D
   *
   * @param {number} altitude - Altitude en degrés (0° = horizon, 90° = zénith)
   * @param {number} azimuth - Azimuth en degrés (0° = Nord, 90° = Est, 180° = Sud, 270° = Ouest)
   * @param {number} radius - Distance depuis l'observateur
   * @returns {THREE.Vector3} Position 3D
   */
  altAzToPosition(altitude, azimuth, radius = 490) {
    const altRad = altitude * Math.PI / 180;
    const azRad = azimuth * Math.PI / 180;

    // Conversion sphérique → Cartésien
    const x = radius * Math.cos(altRad) * Math.sin(azRad);
    const y = radius * Math.sin(altRad);
    const z = radius * Math.cos(altRad) * Math.cos(azRad);

    return new THREE.Vector3(x, y, z);
  }

  /**
   * Vérifier si la trajectoire doit être recalculée
   */
  shouldRecalculateTrajectory(state) {
    if (!this.lastTrajectoryParams) return true;

    const { dayOfYear } = state.time;
    const { latitude, longitude } = state.location;

    return (
      dayOfYear !== this.lastTrajectoryParams.dayOfYear ||
      Math.abs(latitude - this.lastTrajectoryParams.latitude) > 0.1 ||
      Math.abs(longitude - this.lastTrajectoryParams.longitude) > 0.1
    );
  }

  /**
   * Calculer la trajectoire quotidienne du soleil
   */
  calculateDailyTrajectory(state) {
    const { dayOfYear } = state.time;
    const { latitude, longitude } = state.location;

    const points = [];
    const samples = 48;  // Échantillonnage toutes les 30 minutes

    for (let i = 0; i <= samples; i++) {
      const hour = (i / samples) * 24;

      const declination = calculateSolarDeclination(dayOfYear);
      const hourAngle = calculateHourAngle(hour, longitude);
      const position = calculateSunPosition(latitude, declination, hourAngle);

      points.push({
        hour,
        altitude: position.altitude,
        azimuth: position.azimuth
      });
    }

    // Mettre à jour le cache
    this.lastTrajectoryParams = { dayOfYear, latitude, longitude };

    return points;
  }

  /**
   * Séparer la trajectoire en segments visibles/cachés
   */
  segmentTrajectory(points) {
    const segments = [];
    let currentSegment = { points: [], isVisible: points[0].altitude > 0 };

    points.forEach(point => {
      const isVisible = point.altitude > 0;

      if (isVisible !== currentSegment.isVisible && currentSegment.points.length > 0) {
        segments.push(currentSegment);
        currentSegment = { points: [point], isVisible };
      } else {
        currentSegment.points.push(point);
      }
    });

    if (currentSegment.points.length > 0) {
      segments.push(currentSegment);
    }

    return segments;
  }

  /**
   * Dessiner la trajectoire du soleil en 3D
   */
  drawSunTrajectory(points) {
    // Supprimer l'ancienne trajectoire
    if (this.trajectoryGroup) {
      this.trajectoryGroup.children.forEach(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      this.scene.remove(this.trajectoryGroup);
    }

    this.trajectoryGroup = new THREE.Group();

    // Séparer en segments visibles/cachés
    const segments = this.segmentTrajectory(points);

    segments.forEach(segment => {
      if (segment.points.length < 2) return;

      const positions = [];
      segment.points.forEach(point => {
        const pos = this.altAzToPosition(point.altitude, point.azimuth, 490);
        positions.push(pos.x, pos.y, pos.z);
      });

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position',
        new THREE.Float32BufferAttribute(positions, 3));

      let line;

      if (segment.isVisible) {
        // Segment visible : ligne continue jaune
        const material = new THREE.LineBasicMaterial({
          color: COLORS.trajectoryVisible,
          linewidth: 2
        });
        line = new THREE.Line(geometry, material);
      } else {
        // Segment caché : ligne pointillée grise
        const material = new THREE.LineDashedMaterial({
          color: COLORS.trajectoryHidden,
          linewidth: 2,
          dashSize: 5,
          gapSize: 3
        });
        line = new THREE.Line(geometry, material);
        line.computeLineDistances();  // Requis pour les pointillés
      }

      this.trajectoryGroup.add(line);
    });

    this.scene.add(this.trajectoryGroup);
  }

  /**
   * Dessiner le soleil à sa position actuelle
   */
  drawCurrentSun(altitude, azimuth, isDaytime) {
    // Supprimer l'ancien soleil
    if (this.sunGroup) {
      this.sunGroup.children.forEach(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      this.scene.remove(this.sunGroup);
    }

    this.sunGroup = new THREE.Group();
    const sunPos = this.altAzToPosition(altitude, azimuth, 480);

    if (isDaytime) {
      // Halo (sphère avec shader de gradient radial)
      const glowGeometry = new THREE.SphereGeometry(15, 32, 32);
      const glowMaterial = new THREE.ShaderMaterial({
        uniforms: {
          color: { value: new THREE.Color(COLORS.sunGlow) }
        },
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 color;
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            gl_FragColor = vec4(color, 1.0) * intensity;
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.copy(sunPos);

      // Sphère du soleil
      const sunGeometry = new THREE.SphereGeometry(8, 32, 32);
      const sunMaterial = new THREE.MeshBasicMaterial({
        color: COLORS.sun,
        emissive: COLORS.sun,
        emissiveIntensity: 1.0
      });
      const sun = new THREE.Mesh(sunGeometry, sunMaterial);
      sun.position.copy(sunPos);

      this.sunGroup.add(glow);
      this.sunGroup.add(sun);
    } else {
      // Soleil sous l'horizon : sphère wireframe transparente
      const sunGeometry = new THREE.SphereGeometry(6, 32, 32);
      const sunMaterial = new THREE.MeshBasicMaterial({
        color: 0x999999,
        transparent: true,
        opacity: 0.3,
        wireframe: true
      });
      const sun = new THREE.Mesh(sunGeometry, sunMaterial);
      sun.position.copy(sunPos);
      this.sunGroup.add(sun);
    }

    this.scene.add(this.sunGroup);
  }

  /**
   * Boucle d'animation
   */
  animate() {
    this.animationId = requestAnimationFrame(() => this.animate());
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
  update(state) {
    this.currentState = state;

    // Recalculer la trajectoire si nécessaire
    if (this.shouldRecalculateTrajectory(state)) {
      this.cachedTrajectory = this.calculateDailyTrajectory(state);
      this.drawSunTrajectory(this.cachedTrajectory);
    }

    // Toujours mettre à jour la position actuelle du soleil
    const { sunAltitude, sunAzimuth, isDaytime } = state.astronomical;
    this.drawCurrentSun(sunAltitude, sunAzimuth, isDaytime);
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
   * Nettoyer les ressources
   */
  dispose() {
    // Annuler l'animation
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    // Nettoyer les contrôles
    if (this.controls) {
      this.controls.dispose();
    }

    // Nettoyer les objets de scène
    [this.skyDome, this.groundPlane, this.trajectoryGroup, this.sunGroup].forEach(obj => {
      if (obj) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
        if (obj.children) {
          obj.children.forEach(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
          });
        }
        this.scene.remove(obj);
      }
    });

    // Nettoyer le renderer
    this.renderer.dispose();

    // Réinitialiser le cache
    this.currentState = null;
    this.cachedTrajectory = null;
    this.lastTrajectoryParams = null;
  }
}
