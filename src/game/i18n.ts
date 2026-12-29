import { Language } from './types';

export interface Translations {
  title: string;
  langToggle: string;
  langToggleAria: string;
  // Menu
  antsaha: string;
  antsahaSub: string;
  antanana: string;
  antananaSub: string;
  roleLabel: string;
  roleEnjehana: string;
  roleEnjehanaSub: string;
  roleBoka: string;
  roleBokaSub: string;
  diffLabel: string;
  diffMora: string;
  diffAntonony: string;
  diffSarotra: string;
  modeSolo: string;
  modeLocal: string;
  modeOnline: string;
  localControlsHint: string;
  openLobbyBtn: string;
  casesLabel: string;
  teamLabel: string;
  startBtn: string;
  setupTitle: string;
  backBtn: string;
  rulesBtn: string;
  closeBtn: string;
  controlHintEnjehana: string;
  controlHintBoka: string;
  // Court labels
  startZone: string;
  finishZone: string;
  playerTag: string;
  bokaTag: string;
  // HUD
  scoreLabel: string;
  bestLabel: string;
  timeLabel: string;
  safeLabel: string;
  caughtLabel: string;
  caseLabel: string;
  bokaLabel: string;
  dashBtnEnjehana: string;
  dashBtnBoka: string;
  // Events
  eventCaptured: string;
  eventSafe: string;
  eventBokaCatch: string;
  // Utility
  muteAria: string;
  unmuteAria: string;
  musicOnAria: string;
  musicOffAria: string;
  pauseAria: string;
  restartAria: string;
  rulesAria: string;
  // Pause
  pauseTitle: string;
  resumeBtn: string;
  restartBtn: string;
  menuBtn: string;
  // Game over
  winTitle: string;
  caughtTitle: string;
  timeoutTitle: string;
  bokaWinTitle: string;
  bokaLoseTitle: string;
  playAgainBtn: string;
  // Rules modal
  rulesTitle: string;
  rulesIntroTitle: string;
  rulesIntroBody: string;
  rulesRolesTitle: string;
  rulesRoleEnjehana: string;
  rulesRoleBoka: string;
  rulesMovementTitle: string;
  rulesMovementBody: string;
  rulesScoreTitle: string;
  rulesScoreBody: string;
  rulesRespectNote: string;
  // Online multiplayer lobby
  onlineTitle: string;
  onlineNameLabel: string;
  onlineNamePlaceholder: string;
  onlineCreateBtn: string;
  onlineJoinBtn: string;
  onlineCodePlaceholder: string;
  onlineOr: string;
  onlineRoomCode: string;
  onlineCopyCode: string;
  onlineCopyLink: string;
  onlineCopied: string;
  onlinePlayersCount: string;
  onlineWaitingHost: string;
  onlineLeaveBtn: string;
  onlineHostBadge: string;
  onlineLobbyBtn: string;
  onlineMaxHint: string;
  onlineErrNotFound: string;
  onlineErrFull: string;
  onlineErrInvalidCode: string;
  onlineErrInGame: string;
  onlineErrGeneric: string;
  onlineConnecting: string;
  localWinEnjehana: string;
  localWinBoka: string;
}

const MG: Translations = {
  title: 'Vitsilia Gasy',
  langToggle: 'FR',
  langToggleAria: 'Hanova fiteny frantsay',
  antsaha: 'An-tsaha',
  antsahaSub: 'Tanimbary, baobaba sy omby',
  antanana: 'An-tanana',
  antananaSub: 'Trano gasy, akoho sy gana',
  roleLabel: 'Andraikitra',
  roleEnjehana: 'Enjehana',
  roleEnjehanaSub: 'Mandositra sy miampita',
  roleBoka: 'Boka',
  roleBokaSub: 'Miaro eo amin’ny tsipika',
  diffLabel: 'Ambaratonga',
  diffMora: 'Mora',
  diffAntonony: 'Antonony',
  diffSarotra: 'Sarotra',
  modeSolo: 'Irery',
  modeLocal: 'Miaraka eo',
  modeOnline: 'An-tserasera',
  localControlsHint: 'P1 Enjehana: WASD + Space · P2 Boka: Zana-tsipìka + Enter',
  openLobbyBtn: 'Efitrano',
  casesLabel: 'Efajoro',
  teamLabel: 'Isan’ny ekipa',
  startBtn: 'Manomboka',
  setupTitle: 'Fandrindrana ny lalao',
  backBtn: 'Hiverina',
  rulesBtn: 'Fitsipika',
  closeBtn: 'Hikatona',
  controlHintEnjehana: 'WASD / Zana-tsipìka · Space: Hialàna · Esc: Mijanona',
  controlHintBoka: 'WASD / Zana-tsipìka: Mihodina eo amin’ny tsipika · Space: Samborina',
  startZone: 'FIAINGANA',
  finishZone: 'FAHATONGAVANA',
  playerTag: 'IANAO',
  bokaTag: 'BOKA',
  scoreLabel: 'Isa',
  bestLabel: 'Tsara indrindra',
  timeLabel: 'Fotoana',
  safeLabel: 'Tafita',
  caughtLabel: 'Voasambotra',
  caseLabel: 'Efajoro',
  bokaLabel: 'Boka',
  dashBtnEnjehana: 'Hialàna',
  dashBtnBoka: 'Samborina',
  eventCaptured: 'Voasambotra! Tsy afaka mihetsika intsony!',
  eventSafe: 'Tafita soa aman-tsara!',
  eventBokaCatch: 'Azonao! +50 isa!',
  muteAria: 'Hampangina feo',
  unmuteAria: 'Hamelona feo',
  musicOnAria: 'Hamelona mozika valiha sy saxophone',
  musicOffAria: 'Hanajanona mozika valiha sy saxophone',
  pauseAria: 'Mijanona kely',
  restartAria: 'Haverina',
  rulesAria: 'Hanokatra fitsipika',
  pauseTitle: 'Mijanona kely',
  resumeBtn: 'Hanohy',
  restartBtn: 'Haverina',
  menuBtn: 'Fandraisana',
  winTitle: 'Tafita ny Vitsilia!',
  caughtTitle: 'Voasambotry ny Boka!',
  timeoutTitle: 'Tapitra ny fotoana!',
  bokaWinTitle: 'Voasakan’ny Boka daholo!',
  bokaLoseTitle: 'Tafita ny Enjehana!',
  playAgainBtn: 'Manomboka indray',
  rulesTitle: 'Fitsipiky ny Vitsilia',
  rulesIntroTitle: 'Inona ny Vitsilia?',
  rulesIntroBody:
    'Lalao malagasy iarahana mihazakazaka sy manao tetika amin’ny kianja mahitsizoro misy efajoro 4 na 6. Ny Enjehana dia mamakivaky avy eo amin’ny FIAINGANA mankany amin’ny FAHATONGAVANA, ary ny Boka kosa dia miaro eo amin’ny tsipika fotsy.',
  rulesRolesTitle: 'Fidio ny andraikitrao',
  rulesRoleEnjehana:
    'Enjehana : mandeha malalaka ao anatin’ny efajoro ianao ary miezaka tafita any amin’ny FAHATONGAVANA nefa tsy voasambotry ny Boka.',
  rulesRoleBoka:
    'Boka : mandeha sy miaro EO AMIN’NY TSIPIKA fotsy ihany ianao. Afaka mivadika mitsivalana na mitsangana eo amin’ny fihaonan-tsipika mba hisakanana ny Enjehana sy hanampiana ny namanao!',
  rulesMovementTitle: 'Fihodinana sy fisamborana',
  rulesMovementBody:
    'Tsy miala amin’ny tsipika fotsy mihitsy ny Boka (mitsangana sy mitsivalana). Ny Enjehana voasambotra dia mijanona eo ary tsy afaka mihetsika intsony (tsy lasa Boka).',
  rulesScoreTitle: 'Isa sy fandresena',
  rulesScoreBody:
    'Enjehana: +10 isaky ny efajoro tafita, +50 raha tafita hatramin’ny FAHATONGAVANA. Boka: +50 isaky ny Enjehana voasambotra, miampy bonus fotoana raha voasakana avokoa.',
  rulesRespectNote:
    'Fanamarihana: eto amin’ity lalao ity, ny « Boka » dia anjara asan’ny mpanenjika eo amin’ny tsipika fotsiny, fa tsy fanaratsiana.',
  onlineTitle: 'Lalao an-tserasera',
  onlineNameLabel: 'Anaranao',
  onlineNamePlaceholder: 'Ohatra: P1',
  onlineCreateBtn: 'Hamorona efitrano',
  onlineJoinBtn: 'Hiditra',
  onlineCodePlaceholder: 'Kaody 5',
  onlineOr: 'na',
  onlineRoomCode: 'Kaodin’ny efitrano',
  onlineCopyCode: 'Mandika kaody',
  onlineCopyLink: 'Mandika rohy',
  onlineCopied: 'Voakaopy!',
  onlinePlayersCount: 'Mpilalao',
  onlineWaitingHost: 'Miandry ny mpampiantrano hanomboka...',
  onlineLeaveBtn: 'Hiala',
  onlineHostBadge: 'Hôte',
  onlineLobbyBtn: 'Hiverina efitrano',
  onlineMaxHint: 'Mpilalao 6 farafahabetsany isaky ny efitrano.',
  onlineErrNotFound: 'Tsy hita io efitrano io.',
  onlineErrFull: 'Feno ny efitrano (6 farafahabetsany).',
  onlineErrInvalidCode: 'Kaody tsy mety (litera/isa 5).',
  onlineErrInGame: 'Efa manomboka ny lalao.',
  onlineErrGeneric: 'Nisy olana fifandraisana.',
  onlineConnecting: 'Mifandray...',
  localWinEnjehana: 'Nandresy ny Enjehana (P1)!',
  localWinBoka: 'Nandresy ny Boka (P2)!',
};

const FR: Translations = {
  title: 'Vitsilia Gasy',
  langToggle: 'MG',
  langToggleAria: 'Passer en malgache',
  antsaha: 'An-tsaha',
  antsahaSub: 'Rizières, baobabs et zébus',
  antanana: 'An-tanana',
  antananaSub: 'Maisons, coqs et canards',
  roleLabel: 'Rôle',
  roleEnjehana: 'Enjehana',
  roleEnjehanaSub: 'Esquiver et traverser',
  roleBoka: 'Boka',
  roleBokaSub: 'Défendre sur les lignes',
  diffLabel: 'Niveau',
  diffMora: 'Facile',
  diffAntonony: 'Moyen',
  diffSarotra: 'Difficile',
  modeSolo: 'Solo',
  modeLocal: '2J Local',
  modeOnline: 'En ligne',
  localControlsHint: 'P1 Enjehana : WASD + Espace · P2 Boka : Flèches + Entrée',
  openLobbyBtn: 'Salon',
  casesLabel: 'Cases',
  teamLabel: 'Joueurs / équipe',
  startBtn: 'Commencer',
  setupTitle: 'Réglages de la partie',
  backBtn: 'Retour',
  rulesBtn: 'Règles',
  closeBtn: 'Fermer',
  controlHintEnjehana: 'WASD / Flèches · Espace : Hialàna · Esc : Pause',
  controlHintBoka: 'WASD / Flèches : Tourner aux intersections · Espace : Samborina',
  startZone: 'FIAINGANA',
  finishZone: 'FAHATONGAVANA',
  playerTag: 'IANAO',
  bokaTag: 'BOKA',
  scoreLabel: 'Score',
  bestLabel: 'Record',
  timeLabel: 'Temps',
  safeLabel: 'Arrivés',
  caughtLabel: 'Capturés',
  caseLabel: 'Case',
  bokaLabel: 'Boka',
  dashBtnEnjehana: 'Hialàna',
  dashBtnBoka: 'Samborina',
  eventCaptured: 'Capturé ! Il ne peut plus bouger !',
  eventSafe: 'Arrivé à bon port !',
  eventBokaCatch: 'Capturé ! +50 pts !',
  muteAria: 'Couper le son',
  unmuteAria: 'Activer le son',
  musicOnAria: 'Activer la musique valiha et saxophone',
  musicOffAria: 'Couper la musique valiha et saxophone',
  pauseAria: 'Pause',
  restartAria: 'Recommencer',
  rulesAria: 'Ouvrir les règles',
  pauseTitle: 'Pause',
  resumeBtn: 'Reprendre',
  restartBtn: 'Recommencer',
  menuBtn: 'Menu',
  winTitle: 'Victoire du Vitsilia !',
  caughtTitle: 'Capturé par les Boka !',
  timeoutTitle: 'Temps écoulé !',
  bokaWinTitle: 'Défense réussie !',
  bokaLoseTitle: 'Les Enjehana sont passés !',
  playAgainBtn: 'Recommencer',
  rulesTitle: 'Règles du Vitsilia',
  rulesIntroTitle: 'Qu’est-ce que le Vitsilia ?',
  rulesIntroBody:
    'Jeu traditionnel malgache de course et de poursuite sur un terrain rectangulaire de 4 ou 6 cases alignées. Les Enjehana traversent de FIAINGANA à FAHATONGAVANA tandis que les Boka protègent les lignes blanches.',
  rulesRolesTitle: 'Choisissez votre rôle',
  rulesRoleEnjehana:
    'Enjehana : vous vous déplacez librement dans les cases pour atteindre FAHATONGAVANA sans être capturé par les Boka.',
  rulesRoleBoka:
    'Boka : vous vous déplacez EXCLUSIVEMENT sur les lignes blanches et pouvez tourner entre les lignes verticales et horizontales aux intersections pour aider vos coéquipiers et bloquer les Enjehana.',
  rulesMovementTitle: 'Déplacements et capture',
  rulesMovementBody:
    'Les Boka ne quittent jamais les lignes blanches et coopèrent en changeant de direction aux intersections. Un Enjehana capturé reste simplement immobilisé sur place (il ne devient pas Boka).',
  rulesScoreTitle: 'Points et victoire',
  rulesScoreBody:
    'Enjehana : +10 par case franchie, +50 à l’arrivée. Boka : +50 par capture, plus un bonus de temps si aucun Enjehana ne franchit la ligne d’arrivée.',
  rulesRespectNote:
    'Note : dans ce jeu, « Boka » désigne uniquement le rôle ludique du défenseur qui garde les lignes.',
  onlineTitle: 'Multijoueur en ligne',
  onlineNameLabel: 'Votre pseudo',
  onlineNamePlaceholder: 'Ex : P1',
  onlineCreateBtn: 'Créer une salle',
  onlineJoinBtn: 'Rejoindre',
  onlineCodePlaceholder: 'Code 5',
  onlineOr: 'ou',
  onlineRoomCode: 'Code de la salle',
  onlineCopyCode: 'Copier le code',
  onlineCopyLink: 'Copier le lien',
  onlineCopied: 'Copié !',
  onlinePlayersCount: 'Joueurs',
  onlineWaitingHost: 'En attente de l’hôte pour lancer...',
  onlineLeaveBtn: 'Quitter',
  onlineHostBadge: 'Hôte',
  onlineLobbyBtn: 'Retour salon',
  onlineMaxHint: 'Maximum 6 joueurs par salle.',
  onlineErrNotFound: 'Salle introuvable.',
  onlineErrFull: 'Salle pleine (6 joueurs max).',
  onlineErrInvalidCode: 'Code invalide (5 caractères).',
  onlineErrInGame: 'Une partie est déjà en cours.',
  onlineErrGeneric: 'Erreur de connexion au serveur.',
  onlineConnecting: 'Connexion...',
  localWinEnjehana: 'Victoire des Enjehana (P1) !',
  localWinBoka: 'Victoire des Boka (P2) !',
};

export function getText(lang: Language): Translations {
  return lang === 'mg' ? MG : FR;
}
