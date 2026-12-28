# Vitsilia Gasy

Prototype 2D jouable hors ligne inspiré du jeu traditionnel malgache **Vitsilia**, avec le design et l’interface **V1.0** et des **Boka** qui restent strictement **sur les lignes blanches** du terrain.

## Lancer le jeu

```bash
npm install
npm run dev
```

Tests unitaires de la logique et du verrouillage des Boka sur les lignes :

```bash
npx tsx --test src/game/rules.test.ts
```

## Règles et modes

- **Terrain** :
  - **An-tsaha** : baobabs, forêt, rizières en terrasse, maki et zébus (*omby*).
  - **An-tanana** : maisons malgaches (*trano gasy*), rizières, maki, coqs (*akoho*), canards (*gana*) et mare.
- **Cases & Équipes** : 4 ou 6 cases alignées entre **FIAINGANA** et **FAHATONGAVANA**, avec 2 à 5 joueurs par équipe.
- **Misy Boka** :
  - Vous (**IANAO**) et vos coéquipiers courez librement dans les cases vers **FAHATONGAVANA**.
  - **Règle des Boka** : les **Boka ne quittent JAMAIS les lignes blanches** séparant les cases. Ils glissent uniquement le long de leur ligne (haut/bas sur ordinateur, gauche/droite sur mobile) pour intercepter les coureurs.
  - Un **Enjehana** touché est immobilisé sur place et ne peut plus bouger (il ne devient pas Boka).
- **Tsy misy Boka** : mode coopératif et chronométré sans capture, avec obstacles (*sobika*, *dobo*, *gana*) et récolte de *vary* (+20) et *manga* (+30).
- **Langues** : interface en **malgache** par défaut, bouton **FR** pour basculer en français.

## Contrôles

- **Clavier** : `WASD` ou flèches pour se déplacer, `Espace` pour l’élan (*ELANA*), `Esc`/`P` pause, `R` recommencer, `M` son.
- **Mobile** : joystick virtuel à gauche + bouton **ELANA** à droite.
