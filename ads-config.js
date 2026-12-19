// Réglages des publicités (AdMob).
// testing: false => vraies pubs sur la pub vidéo (vos identifiants). NE TOUCHEZ JAMAIS une pub de votre propre jeu.
// Bannière et plein écran utilisent encore les identifiants de test de Google : remplacez-les par les vôtres quand vous les créez dans AdMob.
// Pour revenir aux pubs de test : remettez testing à true.
window.PM_ADS_CONFIG = {
  testing: false,
  bannerId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedId: 'ca-app-pub-9960063260098274/1007927815', // VRAI identifiant AdMob (pub vidéo récompensée)
  freeGames: 2,
  interstitialEvery: 4,
  minSecondsBetween: 240
};
