// =========================================================
// ZL DESIGN — Réalisations : fetch, recherche, filtres, formulaire
// Pas de framework : DOM pur et événements.
// =========================================================

const CHEMIN_DONNEES = "../data.json"; // data.json est à la racine du dépôt

const conteneur = document.getElementById("liste-cartes");
const compteur = document.getElementById("compteur");
const champRecherche = document.getElementById("recherche");
const boutonsFiltre = document.querySelectorAll(".filtre");

// Collection complète gardée en mémoire (jamais modifiée)
let toutesLesRealisations = [];
// Filtre de catégorie actif : "Tout", "Branding" ou "Sport Design"
let categorieActive = "Tout";

// Petite sécurité : on échappe le texte avant de l'injecter dans le HTML
function echapper(texte) {
  return String(texte)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Fabrique le HTML d'une carte à partir d'une fiche du JSON
function creerCarte(item) {
  const numero = String(item.id).padStart(2, "0");
  const visuel = "visuel--" + (((item.id - 1) % 6) + 1); // visuels provisoires (6 variantes CSS)
  const dispo = item.estDisponible
    ? "<span class='badge badge--dispo'>Disponible</span>"
    : "<span class='badge badge--complet'>Complet</span>";

  return `
    <article>
      <a class="carte" href="#">
        <div class="carte__visuel ${visuel}" role="img" aria-label="${echapper(item.titre)}"></div>
        <span class="carte__num">${numero}</span>
        ${dispo}
        <div class="carte__texte">
          <p class="carte__cat">${echapper(item.categorie)} · ${echapper(item.type)}</p>
          <h3>${echapper(item.titre)}</h3>
          <p class="carte__prix">dès ${item.prixDes.toFixed(0)} CHF · ${echapper(item.commune)}</p>
        </div>
      </a>
    </article>
  `;
}

// Affiche une liste de réalisations (ou l'état vide)
function afficherRealisations(liste) {
  if (liste.length === 0) {
    conteneur.innerHTML = "<p class='etat etat-vide'>Aucune réalisation ne correspond à votre recherche.</p>";
    compteur.textContent = "0 réalisation";
    return;
  }
  conteneur.innerHTML = liste.map(creerCarte).join("");
  compteur.textContent = liste.length + (liste.length > 1 ? " réalisations" : " réalisation");
}

// Combine la recherche par mot-clé ET le filtre de catégorie
function appliquerFiltres() {
  const motCle = champRecherche.value.toLowerCase().trim();

  const resultats = toutesLesRealisations.filter(function (item) {
    const bonneCategorie = categorieActive === "Tout" || item.categorie === categorieActive;
    const texte = [item.titre, item.commune, item.client, item.type, item.tags.join(" ")]
      .join(" ")
      .toLowerCase();
    return bonneCategorie && texte.includes(motCle);
  });

  afficherRealisations(resultats);
}

// 1. Chargement des données avec fetch (4 états)
async function chargerRealisations() {
  if (!conteneur) return;

  // État 1 — Chargement
  conteneur.innerHTML = "<p class='etat etat-chargement'>Chargement des réalisations en cours…</p>";
  compteur.textContent = "";

  try {
    const reponse = await fetch(CHEMIN_DONNEES);
    if (!reponse.ok) {
      throw new Error("Erreur réseau : code HTTP " + reponse.status);
    }
    const donnees = await reponse.json();

    // État 3 — Vide
    if (!Array.isArray(donnees) || donnees.length === 0) {
      conteneur.innerHTML = "<p class='etat etat-vide'>Aucune réalisation pour le moment. Revenez bientôt !</p>";
      compteur.textContent = "0 réalisation";
      return;
    }

    // État 2 — Succès
    toutesLesRealisations = donnees;
    afficherRealisations(toutesLesRealisations);
  } catch (erreur) {
    // État 4 — Erreur
    console.error("Détail technique :", erreur);
    conteneur.innerHTML = "<p class='etat etat-erreur'>⚠️ Impossible de charger les réalisations. Vérifiez votre connexion puis rafraîchissez la page.</p>";
    compteur.textContent = "";
  }
}

// 2. Recherche instantanée : à chaque lettre tapée (événement input)
champRecherche.addEventListener("input", appliquerFiltres);

// 3. Boutons de filtre par catégorie (événement click)
boutonsFiltre.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    categorieActive = bouton.dataset.filtre;
    boutonsFiltre.forEach(function (b) {
      b.setAttribute("aria-pressed", b === bouton ? "true" : "false");
    });
    appliquerFiltres();
  });
});

// 4. Formulaire de contact : pas de rechargement (preventDefault)
const formulaire = document.getElementById("form-contact");
formulaire.addEventListener("submit", function (event) {
  event.preventDefault();

  const nom = document.getElementById("champ-nom").value.trim();
  const message = document.getElementById("champ-message").value.trim();
  const erreur = document.getElementById("erreur-form");
  const confirmation = document.getElementById("confirmation");

  if (nom.length === 0 || message.length === 0) {
    erreur.textContent = "Merci de remplir votre nom et votre message.";
    erreur.hidden = false;
    confirmation.hidden = true;
    return;
  }

  // Prototype : l'envoi est simulé, rien n'est envoyé à un serveur
  erreur.hidden = true;
  confirmation.hidden = false;
  formulaire.reset();
});

// Lancement automatique au chargement de la page
chargerRealisations();
