VOLTA SITE V5.13.1 — CORRECTIF PREMIUM DES AVIS GOOGLE
=================================================
BASE : V5.13 (réputation Google), issue de la V5.12.2 fournie.

MODIFICATIONS STRICTEMENT CIBLÉES
- Remplacement de la seule section "Avis clients Google" sur l'accueil.
- Textes désormais contrastés sur fond sombre, titre blanc et doré.
- Mise en page premium, adaptée aux téléphones (boutons accessibles).
- Bouton principal : "Découvrir nos avis Google", vers la fiche Google Maps existante.
- Bouton secondaire : "Laisser un avis Google", vers le lien Google existant.
- Aucun nom, texte d'avis, note globale, nombre d'avis, widget ou script ajouté.
- Conserve les styles "V5.13" du bandeau de confiance et du haut de page.

INSTALLATION SUR TON SITE CLOUDFLARE PAGES
1. Conserver une copie des fichiers actuellement en production.
2. À la RACINE du projet de site existant, remplacer uniquement :
   - index.html
   - site-update-v513.css
3. Conserver SANS SUPPRIMER tous les autres fichiers existants, notamment :
   style.css, site-update-v57.css, site-update-v512.css, les photos,
   logos, fichiers de formulaire, _headers, _redirects, robots.txt, sitemap.xml.
4. Ne PAS déployer ce ZIP tout seul comme un site complet :
   il contient uniquement 2 fichiers de site et les notices.
5. Tester en prévisualisation Cloudflare Pages avant de publier :
   - site sur téléphone : aucun texte sombre ou coupé ;
   - les deux boutons ouvrent la fiche / formulaire Google corrects ;
   - navigation, devis, téléphone, WhatsApp, consentement et formulaires ;
   - performance / affichage du reste du site.
6. Si un ancien CSS reste en cache, la page référence :
   site-update-v513.css?v=5131 (versionnement CSS uniquement).

Aucun changement des URL, balises canoniques, JSON-LD, sitemap,
redirections, bandeau de cookies, analytics ni scripts.

REMARQUE : Les liens Google sont ceux déjà présents en V5.13.
Ils doivent être vérifiés manuellement en navigation réelle avant publication.
Les captures d'écran de clients ont servi d'inspiration pour les thèmes
généraux, aucun avis n'est cité ni attribué.
