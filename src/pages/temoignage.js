/* Page « Laisser un témoignage » : formulaire Netlify (nom : temoignage).
   Pas d'onglet dans le menu : la page est reliée depuis les témoignages de l'accueil et le pied de page.
   Les témoignages reçus se lisent dans l'onglet Forms de Netlify et ne sont publiés qu'après validation. */
const { esc, html, icon } = require("../lib");

module.exports = function temoignage({ site }) {
  const qualites = [
    "Accompagnement Speak & Conquer",
    "Formation, atelier ou masterclass",
    "Conférence ou événement",
    "Lecteur ou lectrice d'un livre ou d'un ebook",
    "Partenaire ou organisateur",
    "Autre"
  ];
  return html`
<section class="section section--bleu devis" id="temoignage">
  <div class="conteneur devis__grille">
    <div class="devis__intro">
      <nav class="fil-ariane" aria-label="Fil d'Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><span>Laisser un témoignage</span></nav>
      <p class="surtitre surtitre--or">Témoignages</p>
      <h1 data-reveal>Partagez votre <em>expérience</em></h1>
      <p>Vous avez suivi une formation, un accompagnement ou lu l'un de mes livres ? Racontez ce que cela vous a apporté. Votre témoignage est publié après validation. Votre adresse e-mail n'est jamais publiée.</p>
    </div>
    <form class="formulaire" name="temoignage" method="POST" action="/merci-temoignage/" data-netlify="true" netlify-honeypot="site-web">
      <input type="hidden" name="form-name" value="temoignage">
      <p class="sr"><label>Ne pas remplir <input name="site-web" tabindex="-1" autocomplete="off"></label></p>
      <div class="champ-duo">
        <div class="champ"><label for="t-nom">Nom et prénoms *</label><input id="t-nom" name="nom" autocomplete="name" required></div>
        <div class="champ"><label for="t-email">E-mail (non publié) *</label><input id="t-email" name="email" type="email" autocomplete="email" required></div>
      </div>
      <div class="champ-duo">
        <div class="champ">
          <label for="t-qualite">Votre expérience *</label>
          <select id="t-qualite" name="experience" required>
            <option value="">Choisir…</option>
            ${qualites.map((q) => `<option>${esc(q)}</option>`)}
          </select>
        </div>
        <div class="champ"><label for="t-fonction">Fonction ou structure</label><input id="t-fonction" name="fonction" autocomplete="organization-title" placeholder="ex. avocate, chef de projet…"></div>
      </div>
      <div class="champ"><label for="t-titre">Titre de votre témoignage</label><input id="t-titre" name="titre" maxlength="120"></div>
      <div class="champ"><label for="t-message">Votre témoignage *</label><textarea id="t-message" name="temoignage" rows="7" minlength="30" maxlength="2000" required placeholder="Ce que vous avez appris, ce qui a changé pour vous, un moment marquant…"></textarea></div>
      <label class="formulaire__accord"><input type="checkbox" name="consentement" value="oui" required> <span>J'accepte que mon témoignage soit publié sur le site et les réseaux de La Muse Éloquente, avec mon nom et ma fonction, après validation.</span></label>
      <button class="btn btn--plein" type="submit">Envoyer mon témoignage ${icon.fleche}</button>
      <p class="formulaire__note">Vous préférez envoyer une vidéo ? Écrivez-moi sur <a href="https://wa.me/${site.contact.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>.</p>
    </form>
  </div>
</section>`;
};

module.exports.merci = () => html`
<section class="section section--bleu page-message">
  <div class="conteneur final__in">
    <p class="surtitre surtitre--or">Témoignage envoyé</p>
    <h1>Merci !</h1>
    <p>Votre témoignage est bien arrivé. Il sera publié après validation.</p>
    <div class="actions actions--centre">
      <a class="btn btn--or" href="/">Retour à l'accueil ${icon.fleche}</a>
    </div>
  </div>
</section>`;
