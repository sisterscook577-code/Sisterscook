# Mettre le site SISTERCOOK en route (au nom de la propriétaire)

Tous les comptes ci-dessous sont créés **avec l'adresse e-mail de la propriétaire**.
Le démarrage express prend environ 15 minutes ; tout activer, environ 45 minutes. Rien n'est à coder : on crée des comptes, on copie des clés, on les colle.

À la fin, vous aurez :

- les commandes et les photos d'inspiration enregistrées dans sa base de données ;
- l'espace admin sur son téléphone (commandes, calendrier, dates bloquées, devis) ;
- une notification à chaque nouvelle commande ;
- un e-mail de remerciement au client (avec l'acompte de 50 %) et l'envoi des devis validés.

---

## Démarrage express (15 minutes, gratuit)

Pour commencer, **3 variables suffisent** : les clients créent leur compte, commandent, et les commandes sont visibles dans l'admin.
Les notifications et les e-mails aux clients s'ajoutent plus tard, quand elle veut.

1. **Étape 1** ci-dessous (Supabase) : noter `SUPABASE_URL` et la clé secrète.
2. Créer un compte **netlify.com** (gratuit, usage commercial autorisé) en se connectant avec GitHub,
   « Add new project » → « Import an existing project » → choisir le dépôt.
3. Avant « Deploy », ouvrir « Environment variables » et coller :
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` et `ADMIN_EMAIL` (l'adresse e-mail de l'administratrice).
4. « Deploy ». Noter l'adresse du site donnée par Netlify.
5. Ouvrir `https://<adresse-du-site>/admin` → « Première fois ? Créer le compte admin » → entrer l'adresse administratrice
   et choisir un mot de passe. C'est prêt, aucun e-mail n'est envoyé. **À faire dès la mise en ligne** : la première inscription avec cette adresse devient l'admin.

Le reste de ce guide sert à tout activer (notifications, e-mails, devis envoyés par e-mail).

---

## Les comptes

- **Clients** : ils créent leur compte (nom, e-mail, téléphone, mot de passe) au moment d'envoyer leur commande, ou depuis
  l'icône « Mon compte ». Pas d'e-mail de confirmation à cliquer. Ils retrouvent leurs commandes dans « Mon compte ».
- **Administratrice** : seule l'adresse mise dans `ADMIN_EMAIL` est admin. Elle s'inscrit une fois ; ensuite, plus personne ne peut s'inscrire avec cette adresse.
- **Mot de passe oublié** : aucun e-mail automatique. L'administratrice supprime son compte dans Supabase et le recrée aussitôt. Un client écrit sur Instagram :
  il faut alors supprimer son compte dans Supabase (**Authentication** → **Users**) pour qu'il le recrée. Ses commandes restent dans l'admin,
  mais ne s'affichent plus dans son nouveau compte.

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

Deux lignes s'affichent (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`) : les copier telles quelles pour l'étape 5. Elles ne servent qu'aux notifications.

---

## Étape 4 · Mettre le site sur son compte

1. La propriétaire crée un compte **GitHub** (gratuit) avec son e-mail.
2. Nathan lui transfère le dépôt : GitHub → dépôt `Sisterscook` → **Settings** → **Transfer ownership**.
   Ensuite elle ajoute Nathan comme collaborateur (**Settings → Collaborators**) pour qu'il puisse continuer à faire des modifications.
3. Elle crée un compte chez l'hébergeur (voir « Quel hébergeur ? » plus bas ; conseil pour démarrer : **Netlify gratuit**) en se connectant **avec GitHub**.
4. « Add new project » → « Import an existing project » → choisir `Sisterscook`. Ne rien changer aux réglages de build : Netlify reconnaît Next.js tout seul.

---

## Étape 5 · Coller les variables

Chez Netlify : projet → **Project configuration** → **Environment variables**. Ajouter chaque ligne (nom, puis valeur).
(Chez Vercel : projet → **Settings** → **Environment Variables**.)

| Nom | Valeur | Obligatoire ? |
|---|---|---|
| `SUPABASE_URL` | Project URL de l'étape 1 | oui |
| `SUPABASE_SERVICE_ROLE_KEY` | clé secrète de l'étape 1 | oui |
| `ADMIN_EMAIL` | l'adresse de l'administratrice (la seule qui peut créer le compte admin) | oui |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | ligne générée à l'étape 3 | pour les notifications |
| `VAPID_PRIVATE_KEY` | ligne générée à l'étape 3 | pour les notifications |
| `VAPID_CONTACT` | `mailto:` suivi de l'e-mail de la propriétaire | pour les notifications |
| `RESEND_API_KEY` | clé de l'étape 2 | pour les e-mails |
| `COMMANDES_EMAIL` | adresse qui reçoit une copie de chaque commande | pour les e-mails |
| `EXPEDITEUR_EMAIL` | ex. `SISTERCOOK <commandes@sisterscook.fr>` (domaine vérifié) | pour écrire aux clients |

Puis **Deploys** → **Trigger deploy** (chez Vercel : **Deployments** → trois points → **Redeploy**), pour que les variables soient prises en compte.

---

## Étape 6 · Installer l'admin sur le téléphone

1. Ouvrir `https://<adresse-du-site>/admin` et se connecter avec l'adresse administratrice et son mot de passe
   (la première fois : « Créer le compte admin », voir le démarrage express).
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

| Option | Coût | Usage commercial | Remarques |
|---|---|---|---|
| **Netlify gratuit** (conseillé pour démarrer) | 0 € | autorisé | 300 crédits par mois, soit environ 15 Go de trafic et 20 mises en ligne. Largement assez pour une petite boutique. Si la limite est dépassée, le site s'arrête jusqu'au mois suivant (ou passer à 9 $/mois). |
| Vercel gratuit (Hobby) | 0 € | **interdit** (usage personnel ou non commercial seulement) | Ne pas l'utiliser pour la boutique. |
| Vercel Pro | 20 $/mois | autorisé | Le site y tourne déjà sans souci. |
| Cloudflare (Workers) | 0 € ou 5 $/mois | autorisé | Demande d'adapter le projet : déconseillé pour une débutante. |

À ajouter éventuellement : le nom de domaine (environ 10 € par an), nécessaire pour envoyer des e-mails aux clients.
