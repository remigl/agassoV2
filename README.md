# Agasso II · Trocadéro

Prototype 3D de tennis libre en solo contre l’ordinateur. Téléchargez le dépôt et ouvrez **index.html** sur ordinateur dans un navigateur compatible WebGL 2. La page embarque les modèles et fonctionne hors ligne.

## Premiers échanges

Servez avec **Espace**. Déplacez-vous avec les flèches ou ZQSD. Essayez de garder une longueur de bras entre vous et la trajectoire de la balle. Maintenez Espace pour charger et frapper au passage. La direction gauche ou droite au contact oriente le tir. Deux rebonds ou une balle qui s’éloigne au-delà de la zone de simulation terminent le point. Vous servez à chaque échange.

| Touche | Action |
| --- | --- |
| A, E, R, F | Slice, lob, amortie, frappe à plat |
| 1, 2, 3 | Difficulté de l’adversaire |
| H, P | Aide, pause |
| G | Résolution dynamique ou réduite |
| B | Trajectoire, portée, interception, déplacement, décisions et temps de calcul |

## Développement

Le dépôt était vide au démarrage. Aucun paquet JavaScript externe n’est requis.

- `sim.js` fait avancer la physique à 120 Hz, les joueurs, le choix des coups et les 42 passants.
- `render.js` dessine les instances WebGL 2 et les ombres projetées. `play.js` gère les commandes, les sons synthétisés, le diagnostic et la boucle de jeu.
- `python bridge.py` pilote Blender 4.3.2 en arrière-plan avec son API Python locale. Le connecteur Blender externe était inaccessible. Les scripts de scène et de personnage utilisent `studio.py` et exportent les maillages, les transformations, les couleurs et les courbes échantillonnées dans deux fichiers JSON. Les nœuds de matériau Blender ne sont pas exportés.
- `node test.cjs` vérifie le freinage, le rebond, le score, les décisions et plusieurs échanges. `node smoke.cjs` contrôle les données envoyées au rendu avec un substitut WebGL côté CPU.
- `python build.py` reconstruit index.html après modification des sources ou des exports. Modifiez layout.html pour changer l’interface.

## Limites de cette version

Le décor est une interprétation stylisée du parvis. Les gestes reposent sur des segments articulés et des cibles procédurales. Les contacts utilisent une enveloppe de portée simplifiée. Des glissements, des étirements et des chevauchements restent possibles. Le système de décision utilise des états et une notation tactique avec mémoire limitée. Les animations faciales, la capture de mouvements, le squelette complet, la navigation de foule avec garanties de collision, les ambiances enregistrées et le rendu photoréaliste restent à développer. La cadence sur GPU et la compatibilité navigateur restent à mesurer.
