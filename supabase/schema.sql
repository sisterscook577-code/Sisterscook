-- =====================================================================
-- Sisterscook : base de données de l'espace administrateur
-- À coller UNE fois dans Supabase → SQL Editor → New query → Run.
-- Le site y accède uniquement côté serveur avec la clé « service_role » :
-- aucune donnée n'est lisible depuis le navigateur d'un visiteur.
-- =====================================================================

-- Commandes (gâteaux sur devis et commandes salées)
create table if not exists public.commandes (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  type text not null check (type in ('sucre', 'sale')),
  statut text not null default 'nouvelle'
    check (statut in ('nouvelle', 'devis_envoye', 'confirmee', 'terminee', 'annulee')),
  date_evenement date not null,
  nom text not null,
  email text not null,
  telephone text not null,
  mode text not null check (mode in ('retrait', 'livraison')),
  adresse text,
  details jsonb not null default '{}'::jsonb,   -- tout le contenu du formulaire
  photos text[] not null default '{}',          -- chemins dans le stockage « inspirations »
  total_estime numeric(10, 2),                  -- salé : total calculé avec les prix du menu
  note_interne text
);
create index if not exists commandes_date_idx on public.commandes (date_evenement);
create index if not exists commandes_statut_idx on public.commandes (statut);
-- Compte client qui a passé la commande (comptes gérés par Supabase Auth)
alter table public.commandes add column if not exists client_id uuid references auth.users (id) on delete set null;
create index if not exists commandes_client_idx on public.commandes (client_id);

-- Devis (un devis par commande sucrée, modifiable jusqu'à l'envoi)
create table if not exists public.devis (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null unique references public.commandes (id) on delete cascade,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  lignes jsonb not null default '[]'::jsonb,    -- [{ "libelle": "...", "quantite": 1, "prix_unitaire": 45 }]
  total numeric(10, 2) not null default 0,
  acompte_pourcent int not null default 50,
  message text,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'envoye')),
  envoye_le timestamptz
);

-- Dates où la boutique ne prend pas de commande
create table if not exists public.dates_bloquees (
  jour date primary key,
  motif text
);

-- Grille de prix des gâteaux (sert à pré-remplir les devis)
create table if not exists public.prix_gateaux (
  id bigint generated always as identity primary key,
  type text not null,            -- layer-cake, bento-cake, number-cake, letter-cake, piece-montee, cake-design, autre
  parts_min int not null,
  parts_max int not null,
  prix numeric(10, 2) not null,
  remarque text
);

-- Options et suppléments (topper, fleurs, livraison…)
create table if not exists public.prix_options (
  id bigint generated always as identity primary key,
  libelle text not null,
  prix numeric(10, 2) not null,
  unite text not null default 'par gâteau' check (unite in ('par gâteau', 'par part', 'par km')),
  remarque text
);

-- Téléphones abonnés aux notifications « nouvelle commande »
create table if not exists public.abonnements_push (
  endpoint text primary key,
  abonnement jsonb not null,
  cree_le timestamptz not null default now()
);

-- Sécurité : RLS activé sans aucune règle publique = tables fermées
-- au public ; seule la clé service_role (côté serveur) y accède.
alter table public.commandes enable row level security;
alter table public.devis enable row level security;
alter table public.dates_bloquees enable row level security;
alter table public.prix_gateaux enable row level security;
alter table public.prix_options enable row level security;
alter table public.abonnements_push enable row level security;

-- Droits du site (clé secrète, côté serveur). Les nouveaux projets Supabase ne les donnent plus automatiquement.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Stockage privé des photos d'inspiration envoyées par les clients
insert into storage.buckets (id, name, public)
values ('inspirations', 'inspirations', false)
on conflict (id) do nothing;
