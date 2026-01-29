# Polyclinique Dukire Tubane - Application Web

Application web moderne pour la Polyclinique Dukire Tubane, située à Carama, Gahahe — Burundi.

## Technologies Utilisées

- **React 18** - Bibliothèque UI
- **TypeScript** - Typage statique
- **Vite** - Build tool et serveur de développement
- **Tailwind CSS** - Framework CSS utilitaire
- **React Router** - Navigation côté client
- **Axios** - Client HTTP pour les appels API
- **AOS** - Animations au scroll

## Structure du Projet

```
polyclinique-react/
├── public/
│   └── assets/          # Images et ressources statiques
├── src/
│   ├── components/
│   │   ├── common/      # Composants réutilisables (Button, Card, etc.)
│   │   ├── layout/      # Layout (Header, Footer)
│   │   └── sections/    # Sections de page (Hero, Services, etc.)
│   ├── data/
│   │   └── mockData.ts  # Données fictives pour le développement
│   ├── pages/           # Composants de page
│   ├── services/        # Couche de service API (Axios)
│   ├── types/           # Interfaces TypeScript
│   ├── App.tsx          # Composant principal avec routing
│   ├── main.tsx         # Point d'entrée
│   └── index.css        # Styles globaux avec Tailwind
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Installation

1. **Installer les dépendances:**

```bash
cd polyclinique-react
npm install
```

2. **Lancer le serveur de développement:**

```bash
npm run dev
```

3. **Build pour la production:**

```bash
npm run build
```

4. **Prévisualiser le build:**

```bash
npm run preview
```

## Configuration

### Variables d'environnement

Créez un fichier `.env` à partir de `.env.example`:

```env
VITE_API_BASE_URL=/api
```

### Connexion Backend

L'application est conçue pour être "backend-ready". Pour connecter un backend:

1. Modifiez `VITE_API_BASE_URL` pour pointer vers votre API
2. Dans les fichiers de service (`src/services/`), changez `USE_MOCK_DATA` à `false`
3. Les appels API suivront automatiquement les interfaces TypeScript définies

## Fonctionnalités

- **Page d'Accueil** - Présentation de la polyclinique avec sections hero, services, équipe
- **À Propos** - Histoire, mission et valeurs
- **Départements** - Liste des 13 départements médicaux
- **Services** - Services médicaux offerts
- **Médecins** - Répertoire du personnel médical avec filtres
- **Contact** - Formulaire de contact et informations
- **Rendez-vous** - Système de prise de rendez-vous en ligne
- **Témoignages** - Avis des patients
- **FAQ** - Questions fréquemment posées
- **Galerie** - Photos des installations

## Informations de Contact

- **Clinique:** Polyclinique Dukire Tubane
- **Adresse:** Carama, Gahahe — Burundi
- **Téléphone:** +257 61 24 90 34
- **Email:** dukiretubane@gmail.com

## Départements

1. Consultation
2. Comptabilité & Caisse
3. Maternité
4. Petite Chirurgie
5. Hospitalisation (Pédiatrie, Hommes & Femmes)
6. Consultation Prénatale (CPN)
7. Vaccination
8. Échographie
9. Laboratoire
10. Hygiène
11. Pharmacie (Interne & Externe)
12. Sécurité
13. Logistique

## Licence

Propriétaire - Polyclinique Dukire Tubane
