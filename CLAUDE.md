# État du projet - Simulateur Solaire

## Contexte

Application web pédagogique de visualisation de la position Terre-Soleil, avec deux vues synchronisées :
- Vue terrienne (2D Canvas) : trajectoire du soleil dans le ciel
- Vue espace (3D Three.js) : géométrie orbitale globale

Mobile prioritaire, 100% client-side.

## Itération actuelle : Gestion d'état et calculs astronomiques

### Structure créée

```
/
├── index.html
├── package.json         # Vite + Three.js
├── .gitignore
└── src/
    ├── main.js          # Orchestration et connexion des modules
    ├── styles/
    │   └── main.css     # Layout responsive
    ├── core/
    │   ├── StateManager.js          # Gestion d'état centralisée
    │   └── AstronomicalCalculator.js # Calculs astronomiques purs
    └── components/
        ├── EarthView.js    # Canvas 2D, fond blanc
        ├── SpaceView.js    # Three.js, fond noir
        └── Controls.js     # 4 sliders UI connectés
```

### Fonctionnalités implémentées

**Layout**
- Split screen 50/50 horizontal sur desktop
- Stack vertical (Terrienne/Espace) sur mobile
- Panel de contrôles fixe en bas
- Gestion du redimensionnement

**Vue terrienne** (src/components/EarthView.js)
- Canvas 2D initialisé avec fond blanc
- Texte temporaire affiché
- Méthode `resize()` fonctionnelle
- Méthode `update()` définie (vide pour l'instant)

**Vue espace** (src/components/SpaceView.js)
- Scène Three.js avec fond noir
- Camera perspective configurée
- Renderer WebGL avec antialiasing
- Cube temporaire animé pour validation
- Loop d'animation active

**Contrôles** (src/components/Controls.js)
- 4 sliders HTML5 avec labels :
  - Jour de l'année (0-365) avec repères saisonniers
  - Heure (0-24) affichée en HH:MM
  - Latitude (-90° à +90°)
  - Longitude (-180° à +180°)
- Valeurs affichées dynamiquement
- Callback connecté au StateManager

**Calculs astronomiques** (src/core/AstronomicalCalculator.js)
- Module de calculs purs en vanilla JavaScript
- Déclinaison solaire en fonction du jour de l'année
- Angle horaire basé sur l'heure et la longitude
- Position du soleil (altitude et azimut) pour l'observateur
- Vecteur Terre → Soleil (position orbitale)
- Orientation terrestre (axe incliné 23.44° + rotation)
- Fonction `calculateAll()` centralisant tous les calculs

**Gestion d'état** (src/core/StateManager.js)
- Pattern observer vanilla (~100 lignes)
- État structuré : `time`, `location`, `astronomical`
- Méthodes `updateTime()` et `updateLocation()`
- Recalcul automatique des données astronomiques
- Notification automatique des vues abonnées

**Point d'entrée** (src/main.js)
- Classe App pour l'orchestration
- Initialisation StateManager + vues + contrôles
- Flux de données connecté : Sliders → StateManager → Vues
- Event listener pour le resize window
- Gestion basique des erreurs

### Technologies

- Vanilla JavaScript (ES6 modules)
- Three.js 0.170.0 (rendu 3D)
- Vite 5.0 (dev server & build)
- Aucun framework UI

### État actuel

L'application démarre avec :
- Deux vues côte à côte (desktop) ou empilées (mobile)
- 4 sliders connectés au système d'état
- Gestion d'état centralisée fonctionnelle
- Calculs astronomiques opérationnels
- Flux de données complet : sliders → state → calculs → vues
- Les vues reçoivent les données astronomiques calculées (rendu visuel non implémenté)

### Commandes

```bash
npm install          # Installer les dépendances
npm run dev          # Lancer le dev server (http://localhost:5173)
npm run build        # Build de production
```
