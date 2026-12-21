# Mettre le site SISTERCOOK en route (au nom de la propriétaire)

Tous les comptes ci-dessous sont créés **avec l'adresse e-mail de la propriétaire**.
Comptez environ 45 minutes. Rien n'est à coder : on crée des comptes, on copie des clés, on les colle.

À la fin, vous aurez :

- les commandes et les photos d'inspiration enregistrées dans sa base de données ;
- l'espace admin sur son téléphone (commandes, calendrier, dates bloquées, devis) ;
- une notification à chaque nouvelle commande ;
- un e-mail de remerciement au client (avec l'acompte de 50 %) et l'envoi des devis validés.

---

## Étape 1 · Base de données (Supabase, gratuit)

1. Aller sur **supabase.com**, « Start your project », créer un compte avec l'e-mail de la propriétaire.
2. « New project » : nom `sistercook`, choisir un mot de passe (le noter), région **Europe (Paris ou Frankfurt)**.
3. Attendre que le projet soit prêt (1 à 2 minutes).
4. Menu de gauche → **SQL Editor** → « New query ».
5. Ouvrir le fichier `supabase/schema.sql` du projet, **tout copier**, coller, cliquer **Run**. Le message doit être « Success ».
6. Menu de gauche → **Project Settings** → **API** (ou « API Keys ») et noter :
   - **Project URL** (ex. `https://abcd1234.supabase.co`) → ce sera `SUPABASE_URL`
   - la clé **secrète** : « secret key » (commence par `sb_secret_`) ou, sur les anciens écrans, « service_role » → ce sera `SUPABASE_SERVICE_ROLE_KEY`

⚠️ La clé secrète donne accès à toutes les commandes : ne jamais l'envoyer par message ni la mettre dans le code.

À savoir : en formule gratuite, Supabase met en pause un projet qui ne reçoit aucune visite pendant une semaine. Un simple clic sur « Restore » dans Supabase le relance. Si la boutique tourne bien, la formule Pro (25 $/mois) supprime ce risque.

---

## Étape 2 · E-mails (Resend, gratuit)

1. Aller sur **resend.com**, créer un compte avec l'e-mail de la propriétaire.
2. **API Keys** → « Create API Key » (permission « Sending access ») → copier la clé (commence par `re_`) → `RESEND_API_KEY`.
3. **Pour écrire aux clients** (remerciement + devis), Resend exige un nom de domaine à soi (ex. `sisterscook.fr`, environ 10 € par an).
   - **Domains** → « Add domain » → suivre les instructions (ajouter 3 ou 4 lignes chez le vendeur du domaine).
   - Une fois le domaine « Verified » : `EXPEDITEUR_EMAIL=SISTERCOOK <commandes@sisterscook.fr>`
4. **Sans domaine** : laisser `EXPEDITEUR_EMAIL` vide. Les commandes arrivent quand même (base + notification + copie par e-mail), mais aucun e-mail ne part vers les clients. Dans ce cas `COMMANDES_EMAIL` doit être **exactement l'adresse du compte Resend**.

---

## Étape 3 · Les clés secrètes de l'admin et des notifications

Sur un ordinateur où le projet est installé, lancer :

```
npm run cles
```

Trois lignes s'affichent (`ADMIN_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`) : les copier telles quelles pour l'étape 5.

---

## Étape 4 · Mettre le site sur son compte

1. La propriétaire crée un compte **GitHub** (gratuit) avec son e-mail.
2. Nathan lui transfère le dépôt : GitHub → dépôt `Sisterscook` → **Settings** → **Transfer ownership**.
   Ensuite elle ajoute Nathan comme collaborateur (**Settings → Collaborators**) pour qu'il puisse continuer à faire des modifications.
3. Elle crée un compte chez l'hébergeur (voir « Quel hébergeur ? » plus bas ; conseil : **Vercel Pro**) en se connectant **avec GitHub**.
4. « Add New… » → « Project » → importer `Sisterscook`. Ne rien changer aux réglages de build.

---

## Étape 5 · Coller les variables

Chez Vercel : projet → **Settings** → **Environment Variables**. Ajouter chaque ligne (nom à gauche, valeur à droite), cocher **Production** et **Preview**.

| Nom | Valeur | Obligatoire ? |
|---|---|---|
| `SUPABASE_URL` | Project URL de l'étape 1 | oui |
| `SUPABASE_SERVICE_ROLE_KEY` | clé secrète de l'étape 1 | oui |
| `ADMIN_EMAIL` | l'adresse qui aura le droit d'ouvrir l'admin | oui |
| `ADMIN_MOT_DE_PASSE` | un mot de passe solide (12 caractères ou plus) | oui |
| `ADMIN_SECRET` | ligne générée à l'étape 3 | oui |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | ligne générée à l'étape 3 | pour les notifications |
| `VAPID_PRIVATE_KEY` | ligne générée à l'étape 3 | pour les notifications |
| `VAPID_CONTACT` | `mailto:` suivi de l'e-mail de la propriétaire | pour les notifications |
| `RESEND_API_KEY` | clé de l'étape 2 | pour les e-mails |
| `COMMANDES_EMAIL` | adresse qui reçoit une copie de chaque commande | pour les e-mails |
| `EXPEDITEUR_EMAIL` | ex. `SISTERCOOK <commandes@sisterscook.fr>` (domaine vérifié) | pour écrire aux clients |

Puis **Deployments** → les trois points du dernier déploiement → **Redeploy**, pour que les variables soient prises en compte.

---

## Étape 6 · Installer l'admin sur le téléphone

1. Ouvrir `https://<adresse-du-site>/admin` et se connecter avec `ADMIN_EMAIL` et `ADMIN_MOT_DE_PASSE`.
2. **iPhone** : dans Safari, bouton Partager → « Sur l'écran d'accueil ». **Android** : menu ⋮ → « Installer l'application ».
3. Ouvrir l'app depuis la nouvelle icône → onglet **Réglages** → « Activer les notifications » → accepter. Une notification de test arrive.
4. Dans **Réglages**, les 4 lignes doivent indiquer « Actif » (ou « À configurer » pour les e-mails clients si pas encore de domaine).
5. Onglet **Prix** : saisir la grille (types de gâteaux, nombre de parts, prix, options comme la livraison). Elle sert à pré-remplir les devis.
6. Faire une fausse commande sur le site pour vérifier, puis la passer en « Annulée ».

---

## Utilisation au quotidien

- **Commandes** : la liste des commandes à venir, avec le nombre de jours avant l'événement.
- **Fiche d'une commande** : détails, photos d'inspiration, appeler ou écrire au client, statut, note interne.
- **Devis** (gâteaux) : pré-rempli avec la grille de prix ; les lignes sans tarif restent vides. On corrige, on enregistre le brouillon, puis **« Valider et envoyer »** (une confirmation est demandée). Rien n'est envoyé au client avant.
- **Calendrier** : les commandes par jour ; toucher un jour pour le **bloquer** (il ne pourra plus être choisi sur le site).
- Aucun paiement en ligne : l'acompte de 50 % est réglé directement avec la propriétaire.

---

## Quel hébergeur ?

La formule gratuite de Vercel (« Hobby ») est réservée à un usage personnel ou non commercial : pour une vraie boutique, il faut une formule payante.

| Option | Coût | Simplicité |
|---|---|---|
| **Vercel Pro** (conseillé) | 20 $/mois | Le site est déjà prêt pour Vercel : rien à changer. |
| Netlify Personal | 9 $/mois | Fonctionne avec Next.js, mais le site n'y a pas été testé : prévoir des vérifications. |
| Cloudflare Workers (payant) | 5 $/mois | Le moins cher, mais demande d'adapter le projet (adaptateur OpenNext) : plus technique. |

À ajouter éventuellement : le nom de domaine (environ 10 € par an) et Supabase Pro (25 $/mois) si l'activité grandit.
