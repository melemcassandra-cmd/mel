# Cahier des Charges — MELIGHT Academy

Ce document regroupe les instructions fondamentales de conception, de structure, de sécurité et de contenu pour l'application **MELIGHT Academy**.

## 1) Identité visuelle & design

### Direction artistique
- Style global : **moderne, premium, épuré**.
- Titres : typographie très grasse (style **Black**).

### Palette de couleurs
- **Couleur principale** : Bleu Électrique (`#2563eb`, équivalent Tailwind `blue-600`).
- **Couleurs secondaires** :
  - Ardoise foncée (`slate-900`)
  - Blanc pur
- **Accents** :
  - Indigo
  - Rouge (notamment pour alertes/états critiques)

### Règles UI
- Coins très arrondis : `rounded-[2.5rem]` ou `rounded-3xl`.
- Ombres douces.
- Animations d’apparition : `animate-in fade-in`.

---

## 2) Structure des pages (navigation)

### Accueil
- Hero section avec image de fond (**Cassandra**).
- Titre percutant.
- Boutons d’appel à l’action (CTA) clairement visibles.

### Academy
- Catalogue de formations en cartes détaillées incluant :
  - Prix
  - Durée
  - Acompte

### Services Pro
- Présentation des offres entreprises :
  - Production
  - Social Media

### Formulaires
- Champs de saisie stylisés.
- Rappel obligatoire et visible des frais de déplacement : **5.000 FCFA**.

### Espace Admin
- Interface protégée pour la gestion des données.

---

## 3) Logique d’administration (sécurité)

### Accès admin
- Connexion simplifiée **sans mot de passe**, via adresse e-mail uniquement.

### Hiérarchie des rôles
- **Super Admin (Cassandra)**
  - E-mail unique : `melemcassandra@gmail.com`
  - Permissions : accès total, y compris gestion de l’équipe admin (ajout/suppression).
- **Admin secondaire**
  - Permissions : voir, marquer comme lu, supprimer les fiches clients.
  - Restriction : pas d’accès à l’onglet de gestion d’équipe.

### Persistance de session
- Collection Firestore : `active_sessions`.
- Objectif : maintenir la connexion par appareil.

---

## 4) Fonctionnalités techniques (stack)

### Frontend
- **React.js** + **Tailwind CSS**.

### Icônes
- **Lucide-React** (`Video`, `Smartphone`, `ShieldCheck`, `Settings`, etc.).

### Backend
- **Firebase**.

### Authentification
- Visiteurs : `signInAnonymously`.
- Admins : suivi de session dédié.

### Firestore (collections)
- `submissions` : stockage des fiches clients.
- `admins` : liste des e-mails autorisés.
- `active_sessions` : sessions de connexion en cours.

### Règles de gestion métier
- Tri des messages par date décroissante.
- États des messages : **Nouveau** / **Lu**.

---

## 5) Prompts de contenu (textes)

### Slogan
> **"Maîtrisez la Vidéo - Produisez du contenu de niveau professionnel depuis votre smartphone."**

### Mention légale récurrente
> **Frais de déplacement de 5.000 FCFA obligatoires dès l’arrivée.**

### Offres de formation
1. **Création de Contenu Pro** — **150.000 FCFA**
2. **Montage Vidéo Dynamique CapCut** — **150.000 FCFA**

---

## 6) Critères d’acceptation (proposés)

- L’interface respecte la palette, la typographie et les formes arrondies définies.
- Toutes les pages clés sont présentes et navigables (Accueil, Academy, Services Pro, Formulaires, Admin).
- Les rôles admin sont correctement appliqués selon l’e-mail et les permissions.
- Les données Firestore sont structurées selon les collections prévues.
- Le rappel des frais de déplacement apparaît dans les formulaires et mentions légales.
- Les formations, tarifs et slogan correspondent exactement aux textes validés.
