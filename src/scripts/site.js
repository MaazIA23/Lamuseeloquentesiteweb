/* La Muse Éloquente — interactions légères (aucune dépendance). */
(() => {
  const doc = document.documentElement;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile ---------- */
  const burger = document.querySelector("[data-burger]");
  const menu = document.querySelector("[data-menu]");
  const fermer = () => {
    burger.setAttribute("aria-expanded", "false");
    burger.querySelector(".sr").textContent = "Ouvrir le menu";
    menu.hidden = true;
    document.body.classList.remove("menu-ouvert");
  };
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const ouvert = burger.getAttribute("aria-expanded") === "true";
      if (ouvert) return fermer();
      burger.setAttribute("aria-expanded", "true");
      burger.querySelector(".sr").textContent = "Fermer le menu";
      menu.hidden = false;
      document.body.classList.add("menu-ouvert");
      menu.querySelector("a")?.focus({ preventScroll: true });
    });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) fermer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { fermer(); burger.focus(); } });
    window.matchMedia("(min-width: 1000px)").addEventListener("change", (m) => m.matches && fermer());
  }

  /* ---------- En-tête : filet au défilement ---------- */
  const entete = document.querySelector("[data-entete]");
  const surDefilement = () => entete?.classList.toggle("est-defile", window.scrollY > 8);
  surDefilement();
  window.addEventListener("scroll", surDefilement, { passive: true });

  /* ---------- Apparitions & fil doré ---------- */
  const cibles = document.querySelectorAll("[data-reveal], .fil");
  if (reduit || !("IntersectionObserver" in window)) {
    cibles.forEach((el) => el.classList.add("est-visible"));
  } else {
    const io = new IntersectionObserver(
      (entrees) => entrees.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("est-visible"); io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    cibles.forEach((el) => io.observe(el));
    // Filet de sécurité : rien ne doit rester invisible (impression, capture, navigateur lent).
    window.addEventListener("beforeprint", () => cibles.forEach((el) => el.classList.add("est-visible")));
  }

  /* ---------- Chiffres : apparition progressive ---------- */
  // « +70K », « 15+ », « +10M » comptent depuis zéro ; les années (2024) restent fixes.
  const compteurs = document.querySelectorAll("[data-compteur]");
  if (!reduit && "IntersectionObserver" in window) {
    const ioc = new IntersectionObserver((entrees) => entrees.forEach((e) => {
      if (!e.isIntersecting) return;
      ioc.unobserve(e.target);
      const el = e.target, final = el.textContent;
      const m = final.match(/^(\D*)(\d+)(\D*)$/);
      if (!m || +m[2] >= 1000) return;
      const cible = +m[2], debut = performance.now(), duree = 1400;
      const pas = (t) => {
        const k = Math.min(1, (t - debut) / duree), v = Math.round(cible * (1 - Math.pow(1 - k, 3)));
        el.textContent = m[1] + v + m[3];
        if (k < 1) requestAnimationFrame(pas); else el.textContent = final;
      };
      requestAnimationFrame(pas);
    }), { threshold: 0.6 });
    compteurs.forEach((el) => ioc.observe(el));
  }

  /* ---------- Consentement cookies (conservé 6 mois dans le navigateur) ---------- */
  const CLE = "lme-cookies", DUREE = 182 * 24 * 3600 * 1000;
  const lireChoix = () => {
    try {
      const c = JSON.parse(localStorage.getItem(CLE) || "null");
      return c && Date.now() - c.date < DUREE ? c.choix : null;
    } catch (e) { return null; }
  };
  let choix = lireChoix();
  const bandeau = document.querySelector("[data-cookies]");
  const afficherBandeau = (oui) => {
    if (!bandeau) return;
    bandeau.hidden = !oui;
    document.body.classList.toggle("cookies-ouvert", oui);
  };
  const enregistrer = (valeur) => {
    choix = valeur;
    try { localStorage.setItem(CLE, JSON.stringify({ choix: valeur, date: Date.now() })); } catch (e) {}
    afficherBandeau(false);
    if (valeur === "oui") document.querySelectorAll(".video__accord").forEach((a) => a.remove());
  };
  if (!choix) afficherBandeau(true);
  document.querySelectorAll("[data-cookies-choix]").forEach((b) => b.addEventListener("click", () => enregistrer(b.dataset.cookiesChoix)));
  document.querySelectorAll("[data-cookies-ouvrir]").forEach((b) => b.addEventListener("click", () => {
    afficherBandeau(true);
    bandeau && bandeau.querySelector("button").focus();
  }));

  /* ---------- Vidéos YouTube : le lecteur ne se charge qu'au clic, et avec accord ---------- */
  const lire = (btn) => {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.youtube}?autoplay=1&rel=0`;
    f.title = btn.getAttribute("aria-label") || "Vidéo";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    btn.replaceWith(f);
  };
  document.querySelectorAll("[data-youtube]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (choix === "oui") return lire(btn);
      const cadre = btn.parentElement;
      if (cadre.querySelector(".video__accord")) return;
      const accord = document.createElement("div");
      accord.className = "video__accord";
      accord.innerHTML = `<p>Cette vidéo est hébergée par YouTube, qui peut déposer des cookies.</p>
        <button class="btn btn--petit btn--clair" type="button">Accepter et lire</button>
        <a class="lien" href="https://www.youtube.com/watch?v=${btn.dataset.youtube}" target="_blank" rel="noopener">Voir sur YouTube</a>`;
      accord.querySelector("button").addEventListener("click", () => { enregistrer("oui"); lire(btn); });
      cadre.appendChild(accord);
      accord.querySelector("button").focus();
    });
  });

  /* ---------- Inscription et paiement FedaPay (Speak & Conquer) ---------- */
  const fenetre = document.getElementById("inscription");
  if (fenetre) {
    const form = fenetre.querySelector("form");
    const msg = fenetre.querySelector("[data-inscription-message]");
    const envoi = form.querySelector('[type="submit"]');
    const aide = msg.textContent;
    let formule = null;
    const fermer = () => (fenetre.close ? fenetre.close() : fenetre.removeAttribute("open"));
    document.querySelectorAll("[data-fedapay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        formule = btn.dataset.fedapay;
        fenetre.querySelector("[data-inscription-formule]").textContent = btn.dataset.nom || "";
        fenetre.querySelector("[data-inscription-prix]").textContent = btn.dataset.prix || "";
        msg.textContent = aide;
        envoi.disabled = false;
        if (fenetre.showModal) fenetre.showModal(); else fenetre.setAttribute("open", "");
        try { if (window.gtag && window.mesureAudienceChargee) window.gtag("event", "begin_checkout", { item_id: formule }); } catch (e) {}
      });
    });
    fenetre.querySelector("[data-fermer]").addEventListener("click", fermer);
    fenetre.addEventListener("click", (e) => { if (e.target === fenetre) fermer(); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { msg.textContent = "Merci d'indiquer votre prénom, votre nom, une adresse e-mail valide et votre numéro WhatsApp."; return; }
      const d = Object.fromEntries(new FormData(form));
      envoi.disabled = true;
      msg.textContent = "Redirection vers le paiement sécurisé…";
      fetch("/.netlify/functions/create-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, formule })
      })
        .then((r) => r.json().catch(() => ({})).then((data) => ({ ok: r.ok, data })))
        .then(({ ok, data }) => {
          if (ok && data.url) { location.href = data.url; return; }
          throw new Error(data && data.error);
        })
        .catch((err) => {
          envoi.disabled = false;
          msg.textContent = (err && err.message) || "Impossible de contacter le service de paiement. Merci de réessayer.";
        });
    });
  }

  /* ---------- Retour de paiement : vérification et lien de l'agenda ---------- */
  const retour = document.querySelector("[data-retour-paiement]");
  if (retour) {
    const id = new URLSearchParams(location.search).get("inscription");
    const etat = (nom) => retour.querySelectorAll("[data-etat]").forEach((el) => { el.hidden = el.dataset.etat !== nom; });
    let essais = 0;
    const verifier = () => {
      if (!id) { etat("inconnu"); return; }
      fetch(`/.netlify/functions/statut-paiement?inscription=${encodeURIComponent(id)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.statut === "payee") {
            retour.querySelector("[data-prenom]").textContent = d.prenom ? `, ${d.prenom}` : "";
            retour.querySelector("[data-formule]").textContent = d.formule || "";
            retour.querySelector("[data-email]").textContent = d.email || "";
            if (d.agenda) retour.querySelector("[data-agenda]").href = d.agenda;
            etat("payee");
          } else if (d.statut === "echec") etat("echec");
          else if (++essais < 10) setTimeout(verifier, 3000);
          else etat("attente");
        })
        .catch(() => { if (++essais < 10) setTimeout(verifier, 3000); else etat("attente"); });
    };
    verifier();
  }

  /* ---------- Barre d'action mobile ---------- */
  const barre = document.querySelector("[data-barre]");
  const premier = document.querySelector("main > section");
  const fin = document.querySelector(".final, .pied");
  if (barre && premier && "IntersectionObserver" in window) {
    barre.hidden = false;
    let apresHero = false, finVisible = false;
    const maj = () => barre.classList.toggle("est-visible", apresHero && !finVisible);
    new IntersectionObserver(([e]) => { apresHero = !e.isIntersecting; maj(); }).observe(premier);
    if (fin) new IntersectionObserver(([e]) => { finVisible = e.isIntersecting; maj(); }).observe(fin);
  }

  doc.classList.add("pret");

  /* Sélecteur de langue FR / EN : traduction automatique de Google, chargée uniquement
     quand le visiteur choisit l'anglais (le choix est mémorisé par le cookie « googtrans »). */
  (function () {
    var boutons = document.querySelectorAll("[data-lang]");
    if (!boutons.length) return;
    var actuelle = /(^|;\s*)googtrans=\/fr\/en/.test(document.cookie) ? "en" : "fr";
    function ecrire(valeur) {
      var hote = location.hostname.replace(/^www\./, "");
      var fin = valeur ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      ["", "; domain=" + hote, "; domain=." + hote].forEach(function (dom) {
        document.cookie = "googtrans=" + (valeur || "") + "; path=/" + dom + fin;
      });
    }
    Array.prototype.forEach.call(boutons, function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === actuelle));
      b.addEventListener("click", function () {
        var choix = b.getAttribute("data-lang");
        if (choix === actuelle) return;
        ecrire(choix === "en" ? "/fr/en" : null);
        location.reload();
      });
    });
    if (actuelle !== "en") return;
    window.lancerTraduction = function () {
      new window.google.translate.TranslateElement({ pageLanguage: "fr", includedLanguages: "en", autoDisplay: false }, "traduction-google");
    };
    var zone = document.createElement("div");
    zone.id = "traduction-google";
    zone.hidden = true;
    document.body.appendChild(zone);
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=lancerTraduction";
    s.async = true;
    document.head.appendChild(s);
  })();
})();
