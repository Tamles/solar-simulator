# État du projet - Simulateur Solaire

## Contexte

Application web pédagogique de visualisation de la position Terre-Soleil, avec deux vues synchronisées :
- Vue terrienne (2D Canvas) : trajectoire du soleil dans le ciel
- Vue espace (3D Three.js) : géométrie orbitale globale

Mobile prioritaire, 100% client-side.

## Itération actuelle : Squelette UI de base

### Structure créée

```
/
├── index.html
├── package.json         # Vite + Three.js
├── .gitignore
└── src/
    ├── main.js          # Orchestration
    ├── styles/
    │   └── main.css     # Layout responsive
    └── components/
        ├── EarthView.js    # Canvas 2D, fond blanc
        ├── SpaceView.js    # Three.js, fond noir
        └── Controls.js     # 4 sliders UI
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
- Console.log sur changement (pas de callback connecté)

**Point d'entrée** (src/main.js)
- Classe App pour l'orchestration
- Initialisation des 3 composants
- Event listener pour le resize window
- Gestion basique des erreurs

### Technologies

- Vanilla JavaScript (ES6 modules)
- Three.js 0.170.0 (rendu 3D)
- Vite 5.0 (dev server & build)
- Aucun framework UI

### État actuel

L'application démarre et affiche :
- Deux vues côte à côte (desktop) ou empilées (mobile)
- 4 sliders fonctionnels avec valeurs affichées
- Cube animé dans la vue espace (validation Three.js)

**Aucune logique astronomique ou gestion d'état implémentée.**

### Commandes

```bash
npm install          # Installer les dépendances
npm run dev          # Lancer le dev server (http://localhost:5173)
npm run build        # Build de production
```
