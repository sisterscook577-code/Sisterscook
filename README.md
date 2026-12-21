# SISTERCOOK

Site de la marque SISTERCOOK : pâtisseries personnalisées et traiteur salé.
Next.js 16 + Tailwind CSS 4, prêt à déployer sur Netlify ou Vercel.

## Pages

- `/` : logo, accroche, choix entre l'univers **Sucré** et l'univers **Salé**
- `/sucre` : créations sucrées, saveurs, bouton « Personnaliser » par catégorie
- `/sucre/personnaliser` : demande de devis en 7 étapes avec photos d'inspiration
- `/sale` : menu salé avec prix, quantités (minimum 10 pièces) et panier
- `/sale/commande` : panier modifiable, informations, récapitulatif, envoi
- `/galerie`, `/a-propos`, `/contact`

## Modifier le contenu (sans toucher au code)

Tout le contenu est dans `src/content/` :

| Fichier | Contenu |
| --- | --- |
| `site.json` | accroche, Instagram, e-mail, téléphone, délai minimum de commande, textes « À propos », infos commandes, photos des deux univers |
| `sucre.json` | catégories sucrées (photo, description), saveurs, styles, couleurs, nombres de parts, occasions |
| `sale.json` | produits salés : nom, description, **prix** (`null` = prix sur demande), photo ; minimum par référence |
| `galerie.json` | photos de la galerie : `{ "image": "/images/uploads/xxx.jpg", "categorie": "Bento cakes", "legende": "…" }` |

Les photos se déposent dans `public/images/uploads/` puis on renseigne leur chemin (`/images/uploads/nom.jpg`) dans le JSON.
Tant qu'une photo n'est pas renseignée, un emplacement élégant au logo s'affiche à la place.

## Mise en route, admin et réception des commandes

**Tout est expliqué pas à pas dans [docs/GUIDE-MISE-EN-ROUTE.md](docs/GUIDE-MISE-EN-ROUTE.md)** : base de données
(`supabase/schema.sql`), e-mails, clés (`npm run cles`), variables à coller chez l'hébergeur, espace admin `/admin`
(commandes, calendrier et dates bloquées, grille de prix, devis validés avant envoi, notifications sur le téléphone).

Les commandes sont enregistrées dans Supabase si la base est configurée, et/ou envoyées par e-mail si Resend l'est.

## Réception des demandes par e-mail

Les demandes (gâteau avec photos jointes, commande salée, contact) sont envoyées par e-mail via [Resend](https://resend.com).
À configurer dans les variables d'environnement de l'hébergeur (Netlify ou Vercel), puis redéployer :

| Variable | Rôle |
| --- | --- |
| `RESEND_API_KEY` | clé API Resend |
| `COMMANDES_EMAIL` | adresse(s) qui reçoivent les demandes (séparées par des virgules) |
| `EXPEDITEUR_EMAIL` | facultatif : expéditeur sur un domaine vérifié, ex. `SISTERCOOK <commandes@votredomaine.fr>` |

**E-mail de remerciement au client** : à chaque demande, le client reçoit un e-mail de remerciement qui rappelle l'acompte de 50 %
(textes modifiables dans `site.json` → `emailClient`). Resend n'autorise l'envoi vers les clients qu'avec un domaine vérifié :
ce mail part donc seulement quand `EXPEDITEUR_EMAIL` est renseigné avec une adresse de ce domaine. Le site n'annonce
l'envoi de ce mail que s'il est vraiment parti.

Tant que ces variables ne sont pas renseignées, le site l'indique clairement aux clients et leur propose
de copier leur demande pour l'envoyer sur Instagram : aucun formulaire ne fait croire qu'il a envoyé quelque chose.

Aucun paiement en ligne : ce sont des demandes de commande, confirmées ensuite par SISTERCOOK.

## Développement

```bash
npm install
npm run dev
```
