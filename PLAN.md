# Cahier des charges

## 1. Objectif du projet

Développer une application web **100 % client-side**, mobile prioritaire, à vocation **pédagogique et artistique**, permettant de visualiser la position relative de la Terre et du Soleil ainsi que les conséquences observables depuis la surface terrestre en fonction du temps et de la position géographique.

L’application doit permettre de comprendre intuitivement :

* l’alternance jour / nuit,
* la rotation de la Terre,
* l’influence de la latitude et de la date sur la trajectoire apparente du Soleil,
* le lien entre la vue locale (depuis la Terre) et la géométrie spatiale globale.

La précision scientifique doit être **cohérente mais simplifiée** ; une légère imprécision est acceptable si elle améliore la lisibilité et la stabilité visuelle.

---

## 2. Périmètre fonctionnel

### 2.1 Contraintes générales

* Application web sans backend
* Exécution entièrement dans le navigateur
* Priorité aux performances sur mobile
* Temps contrôlé uniquement par l’utilisateur (pas de temps réel système)

---

## 3. Modes de visualisation

L’interface est organisée en **split screen permanent** avec deux vues synchronisées.

### 3.1 Vue « terrienne » (vue locale)

**But** : montrer ce qu’un observateur verrait du mouvement du Soleil dans le ciel.

**Caractéristiques** :

* Rendu 2D (Canvas)
* Représentation simplifiée du ciel
* Horizon fixe
* Trajectoire quotidienne du Soleil représentée par un arc
* Position instantanée du Soleil représentée par un point

**Variables visibles** :

* hauteur du Soleil au-dessus de l’horizon
* durée apparente du jour
* lever / coucher ou absence du Soleil selon latitude et saison

Aucune étoile, planète ou atmosphère complexe n’est représentée.

---

### 3.2 Vue « espace » (vue globale)

**But** : montrer les causes physiques des phénomènes observés dans la vue terrienne.

**Caractéristiques** :

* Rendu 3D (WebGL / Three.js ou équivalent)
* Soleil fixe au centre de la scène
* Terre en orbite circulaire autour du Soleil
* Terre en **rotation continue** sur elle-même en fonction de l’heure sélectionnée
* Axe de rotation terrestre incliné de façon constante
* Point matérialisant la position de l’observateur à la surface de la Terre

**Échelles** :

* Tailles et distances volontairement non réalistes
* Hiérarchie visuelle claire (Soleil > Terre > observateur)

---

## 4. Synchronisation des vues

Les deux vues doivent impérativement reposer sur une **source de vérité unique**.

À tout instant :

* la position du Soleil dans la vue terrienne doit être déductible de la géométrie montrée dans la vue espace
* toute incohérence visuelle est considérée comme un bug

---

## 5. Modèle astronomique retenu

### 5.1 Hypothèses simplificatrices

* Orbite terrestre circulaire
* Obliquité terrestre constante (~23,44°)
* Soleil ponctuel
* Pas de précession, nutation, aberration
* Temps exprimé en heure solaire moyenne simplifiée

### 5.2 Grandeurs calculées

À partir de :

* jour de l’année (0–365)
* heure (0–24)
* latitude et longitude

Le moteur doit fournir :

* déclinaison solaire
* angle horaire
* hauteur et azimut du Soleil pour l’observateur
* vecteur Terre → Soleil
* orientation instantanée de la Terre

Ces calculs sont indépendants du rendu graphique.

---

## 6. Architecture logicielle

### 6.1 États

* **TimeState** : jour, heure
* **LocationState** : latitude, longitude
* **AstronomicalState** : données dérivées (calculées)
* **UIState** : état des contrôles et de la caméra

### 6.2 Principe

* `AstronomicalState` est recalculé à chaque modification utilisateur
* Les vues consomment cet état mais ne le modifient jamais
* Aucun calcul astronomique dans les composants de rendu

---

## 7. Interaction utilisateur

### 7.1 Contrôles temporels

* Slider jour de l’année (repères : solstices, équinoxes)
* Slider heure (0–24)

### 7.2 Position géographique

* Slider latitude (-90° à +90°)
* Slider longitude (-180° à +180°)

### 7.3 Interaction avec la vue espace

* Rotation orbitale de la caméra autour de la Terre (1 doigt)
* Zoom par pincement
* Pas de déplacement libre de la caméra
* Orientation globale toujours stable (pas de retournement)

La vue terrienne n’est pas interactive.

---

## 8. Contraintes UX et performance

* Une seule scène WebGL
* Vue terrienne rendue en 2D
* FPS stables sur mobile milieu de gamme
* Interface lisible sans texte explicatif obligatoire

---

## 9. Hors périmètre explicite

* Simulation astronomique de haute précision
* Ciel étoilé complet
* Effets atmosphériques réalistes
* Données météo ou fuseaux horaires
* Mode nuit / jour automatique du système

---

## 10. Critères de validation

Le projet est considéré comme conforme si :

* les deux vues restent cohérentes pour toutes les latitudes et dates
* les cas limites (pôles, solstices) sont correctement représentés
* l’application reste fluide sur mobile
* la relation cause (vue espace) / effet (vue terrienne) est immédiatement perceptible

