/* Structure commune : <head> SEO, en-tête, menu mobile, pied de page. */
const { esc, html, imgUrl, wa, ext, icon } = require("./lib");

function head(site, page) {
  const titre = page.titre ? esc(page.titre) : esc(site.nom);
  const url = site.url + page.chemin;
  const image = site.url + imgUrl(page.image || site.imagePartage, 1600);
  return html`<!doctype html>
<html lang="${site.langue}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${titre}</title>
<meta name="description" content="${esc(page.description || site.description)}">
<link rel="canonical" href="${url}">
${page.noindex ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${esc(site.nom)}">
<meta property="og:title" content="${titre}">
<meta property="og:description" content="${esc(page.description || site.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#272A5D">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/pictogramme-32.png">
<link rel="apple-touch-icon" href="/assets/brand/pictogramme-180.png">
<link rel="preload" href="/assets/fonts/cormorant-normal-500-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/montserrat-normal-300_700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${page.version}">
<script>document.documentElement.classList.add("js");</script>
${(page.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`)}
</head>`;
}

function header(site, page) {
  const nav = site.navigation
    .map((n) => `<a href="${n.url}"${page.chemin.startsWith(n.url) ? ' aria-current="page"' : ""}>${esc(n.label)}</a>`)
    .join("");
  return html`
<a class="evitement" href="#contenu">Aller au contenu</a>
<header class="entete${page.enteteSombre ? " entete--sombre" : ""}" data-entete>
  <div class="conteneur entete__in">
    <a class="marque notranslate" translate="no" href="/" aria-label="${esc(site.nom)}, accueil">
      <img src="/assets/brand/pictogramme-180.png" width="44" height="44" alt="">
      <span>La Muse <b>Éloquente</b></span>
    </a>
    <nav class="entete__nav" aria-label="Navigation principale">${nav}</nav>
    <div class="langue notranslate" translate="no" role="group" aria-label="Langue · Language"><button type="button" data-lang="fr" lang="fr">FR</button><button type="button" data-lang="en" lang="en">EN</button></div>
    <a class="btn btn--petit entete__cta" href="${site.ctaNavigation.url}">${esc(site.ctaNavigation.label)}</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu-mobile" data-burger>
      <span></span><span></span><span class="sr">Ouvrir le menu</span>
    </button>
  </div>
</header>
<div class="menu-mobile" id="menu-mobile" hidden data-menu>
  <nav aria-label="Menu mobile">
    <a href="/">Accueil</a>
    ${site.navigation.map((n) => `<a href="${n.url}">${esc(n.label)}</a>`)}
  </nav>
  <div class="menu-mobile__bas">
    <a class="btn btn--clair" href="${site.ctaNavigation.url}">${esc(site.ctaNavigation.label)}</a>
    <a class="btn btn--ligne-claire" href="${wa(site, "Bonjour Mazidath, je vous contacte depuis votre site.")}"${ext("https:")}>${icon.whatsapp} WhatsApp</a>
    <p class="menu-mobile__devise">${esc(site.devise)}</p>
  </div>
</div>`;
}

function footer(site) {
  return html`
<footer class="pied">
  <div class="conteneur">
    <div class="pied__haut">
      <p class="pied__signature">La parole change tout <em>lorsqu'elle est maîtrisée.</em></p>
      <a class="btn btn--clair" href="${site.ctaNavigation.url}">${esc(site.ctaNavigation.label)} ${icon.fleche}</a>
    </div>
    <div class="pied__grille">
      <div class="pied__marque">
        <img src="/assets/brand/pictogramme-180.png" width="64" height="64" alt="" loading="lazy">
        <p><b>La Muse Éloquente</b>${esc(site.signature)}</p>
      </div>
      <nav class="pied__col" aria-label="Plan du site">
        <h2>Navigation</h2>
        <a href="/">Accueil</a>
        ${site.navigation.map((n) => `<a href="${n.url}">${esc(n.label)}</a>`)}
      </nav>
      <div class="pied__col">
        <h2>Contact</h2>
        ${site.contact.email ? `<a href="mailto:${site.contact.email}">${esc(site.contact.email)}</a>` : ""}
        <a href="${wa(site)}"${ext("https:")}>WhatsApp <span class="nowrap">${esc(site.contact.whatsappAffiche)}</span></a>
        <a href="/travailler-avec-moi/#devis">Demande de devis</a>
        <a href="/temoignage/">Laisser un témoignage</a>
      </div>
      <div class="pied__col">
        <h2>Réseaux</h2>
        ${site.reseaux.map((r) => `<a href="${r.url}"${ext(r.url)}>${esc(r.nom)}</a>`)}
      </div>
    </div>
    <div class="pied__bas">
      <p>© ${new Date().getFullYear()} ${esc(site.nom)} · ${esc(site.fondatrice)}</p>
      <p><a href="/mentions-legales/">Mentions légales</a> · <a href="/confidentialite/">Confidentialité</a> · <a href="/cgv/">CGV</a> · <button class="pied__cookies" type="button" data-cookies-ouvrir>Gérer les cookies</button></p>
    </div>
  </div>
</footer>`;
}

/** Barre d'action fixe sur mobile (apparaît après le premier écran). */
const barreMobile = (b) =>
  b
    ? `<div class="barre-mobile" data-barre hidden><p>${b.texte}</p><a class="btn btn--or btn--petit" href="${b.url}">${esc(b.label)}</a></div>`
    : "";

/** Bandeau de consentement : les contenus tiers (YouTube) ne se chargent qu'après accord. */
const bandeauCookies = `<div class="cookies" data-cookies role="dialog" aria-live="polite" aria-labelledby="cookies-titre" hidden>
  <p class="cookies__titre" id="cookies-titre">Vos données personnelles</p>
  <p class="cookies__texte">Ce site collecte certaines informations, notamment lorsque vous remplissez un formulaire (demande de devis, inscription, témoignage), et utilise des cookies techniques nécessaires à son fonctionnement. Avec votre accord, il affiche aussi des contenus de plateformes tierces comme YouTube. Vos données sont traitées conformément au Règlement général sur la protection des données (RGPD) et au Code du numérique en République du Bénin (loi n°&nbsp;2017-20 du 20&nbsp;avril&nbsp;2018). Acceptez-vous la collecte et le traitement de vos données dans ces conditions ? Vous pourrez modifier votre choix à tout moment en bas de page.</p>
  <p class="cookies__liens"><a href="/confidentialite/#cookies">Politique de confidentialité</a> · <a href="/mentions-legales/">Mentions légales</a> · <a href="/cgv/">CGV</a></p>
  <div class="cookies__actions">
    <button class="btn btn--petit btn--plein" type="button" data-cookies-choix="oui">J'accepte</button>
    <button class="btn btn--petit btn--ligne" type="button" data-cookies-choix="non">Je refuse</button>
  </div>
</div>`;

function layout(site, page, body) {
  return html`${head(site, page)}
<body class="${page.classe || ""}">
${header(site, page)}
<main id="contenu">
${body}
</main>
${footer(site)}
${barreMobile(page.barreMobile)}
${bandeauCookies}
<script src="/assets/site.js?v=${page.version}" defer></script>
</body>
</html>
`;
}

module.exports = { layout };
