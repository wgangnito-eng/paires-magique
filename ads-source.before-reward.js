import { AdMob, BannerAdSize, BannerAdPosition, MaxAdContentRating, BannerAdPluginEvents, InterstitialAdPluginEvents } from '@capacitor-community/admob';

var cfg = window.PM_ADS_CONFIG || {};
var native = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
var EVERY = cfg.interstitialEvery || 3;
var FREE_GAMES = cfg.freeGames == null ? 2 : cfg.freeGames;
var MIN_GAP = (cfg.minSecondsBetween || 180) * 1000;

var initPromise = null, interReady = false, games = 0, lastInter = 0, pending = null, wantBanner = false, bannerShown = false;

function setAdHeight(h) {
  document.documentElement.style.setProperty('--ad-h', (h || 0) + 'px');
  if (document.body) document.body.classList.toggle('has-banner', (h || 0) > 0);
}
function release() { var f = pending; pending = null; if (f) f(); }

function init() {
  if (!native) return Promise.resolve(false);
  if (initPromise) return initPromise;
  initPromise = AdMob.initialize({
    initializeForTesting: !!cfg.testing,
    tagForChildDirectedTreatment: true,
    tagForUnderAgeOfConsent: true,
    maxAdContentRating: MaxAdContentRating.General
  }).then(function () {
    AdMob.addListener(BannerAdPluginEvents.SizeChanged, function (s) { if (bannerShown) setAdHeight(s && s.height); });
    AdMob.addListener(InterstitialAdPluginEvents.Loaded, function () { interReady = true; });
    AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, function () { interReady = false; });
    AdMob.addListener(InterstitialAdPluginEvents.Dismissed, function () { interReady = false; release(); prepareInterstitial(); });
    AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, function () { interReady = false; release(); });
    prepareInterstitial();
    return true;
  }).catch(function () { return false; });
  return initPromise;
}

function prepareInterstitial() {
  if (!cfg.interstitialId) return;
  AdMob.prepareInterstitial({ adId: cfg.interstitialId, isTesting: !!cfg.testing, npa: true }).catch(function () { interReady = false; });
}

function syncBanner() {
  init().then(function (ok) {
    if (!ok || !cfg.bannerId) return;
    if (wantBanner && !bannerShown) {
      bannerShown = true;
      AdMob.showBanner({ adId: cfg.bannerId, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0, isTesting: !!cfg.testing, npa: true })
        .catch(function () { bannerShown = false; setAdHeight(0); });
    } else if (!wantBanner && bannerShown) {
      bannerShown = false; setAdHeight(0);
      AdMob.removeBanner().catch(function () {});
    }
  });
}

window.PMAds = {
  /* Bannière uniquement sur l'accueil, jamais pendant une partie. */
  onScreen: function (name) { wantBanner = name === 'home'; syncBanner(); },
  /* Appelé à la fin d'une partie terminée (victoire ou temps écoulé). */
  gameFinished: function () { games++; },
  /* Pause plein écran seulement entre deux parties, espacée, jamais au lancement. */
  maybeInterstitial: function (done) {
    var due = native && interReady && games > FREE_GAMES && games % EVERY === 0 && Date.now() - lastInter > MIN_GAP;
    if (!due) { done(); return; }
    pending = done; lastInter = Date.now();
    AdMob.showInterstitial().catch(function () { release(); });
    setTimeout(release, 45000);
  }
};
init();
