# 💍 monmariage

**Un site de mariage complet, auto-hébergé, en deux conteneurs Docker.**
Les invités y trouvent le programme, les lieux, le menu, les hébergements, répondent à l'invitation,
réservent une chambre sur place, partagent leurs photos et jouent à des mini-jeux.
Les mariés pilotent tout depuis une administration en français, pensée pour le téléphone.

Aucun service tiers obligatoire, aucun CDN, aucune police Google : tout tourne chez vous.

![Aperçu du site sur ordinateur et sur téléphone](docs/images/apercu.png)

> Les captures de ce README utilisent des données fictives (« Léa & Hugo », « Exempleville »).
> Le fond des cartes est un fond neutre de démonstration ; le vrai site affiche les tuiles OpenStreetMap.

---

## Sommaire

1. [Fonctionnalités pour les invités](#1-fonctionnalités-pour-les-invités)
2. [Administration des mariés](#2-administration-des-mariés)
3. [Architecture](#3-architecture)
4. [Installation](#4-installation)
5. [Nginx Proxy Manager et nom de domaine](#5-nginx-proxy-manager-et-nom-de-domaine)
6. [Prise en main de l'administration](#6-prise-en-main-de-ladministration)
7. [Intégrations facultatives](#7-intégrations-facultatives)
8. [Sauvegardes](#8-sauvegardes)
9. [Mises à jour et versions](#9-mises-à-jour-et-versions)
10. [Sécurité et confidentialité](#10-sécurité-et-confidentialité)
11. [Dépannage](#11-dépannage)
12. [Développement](#12-développement)

---

## 1. Fonctionnalités pour les invités

Le site s'adapte au téléphone, à la tablette et à l'ordinateur.

![Le site sur téléphone : accueil, réponse, chambres, album et administration](docs/images/mobile.png)

### Page d'accueil

- **Compte à rebours** en direct, date en toutes lettres, bouton **« Ajouter à mon agenda »** (fichier .ics avec rappel 7 jours avant).
- **Programme** en frise horaire (mairie, église, séance photos, réception…) avec une **carte** des lieux et un lien d'itinéraire pour chacun.
  Sur téléphone (Android et iPhone), deux boutons **Google Maps** et **Waze** ouvrent directement l'application avec la route (option désactivable dans l'admin).
- **Thème** de la journée, code vestimentaire et pastilles de couleurs.
- **Menu** présenté comme une carte de restaurant.
- **Hébergements alentour** : carte et fiches avec un bouton « Lien » (site, page de réservation…) et le **temps de trajet en voiture depuis la salle**, calculé automatiquement (OSRM, données OpenStreetMap) ou saisi à la main.
- **Questions fréquentes** en accordéon ; une question sans réponse reste masquée.
- **Encarts illustrés « Album photo » et « Jeux »**, cliquables.
- Les blocs de la page et les liens de la barre de menu se réordonnent ou se masquent depuis l'admin.

![Programme et carte des lieux](docs/images/programme.png)

![Encarts « Album photo » et « Jeux » de la page d'accueil](docs/images/encarts.png)

### Réponse à l'invitation

- Présence, nombre d'adultes et d'enfants, menus végétariens, allergies et intolérances, message.
- **Seuls les noms de la liste d'invités peuvent répondre** : les accents, les majuscules et l'ordre prénom/nom ne comptent pas. L'option est désactivable.
- Le nombre d'adultes et d'enfants prévu dans la liste est **prérempli** dès que l'invité tape son nom.
- Jusqu'à **3 chansons** proposées pour la piste de danse : recherche, lien Spotify ou titre libre, avec écoute de l'extrait.
- **Question anti-robot** (une addition vérifiée par le serveur, sans service tiers), champ piège invisible et limitation de débit.
- Si l'invité répond deux fois, sa fiche est mise à jour, sans doublon.

![Formulaire de réponse](docs/images/reponse.png)

### Dormir sur place

Page `/dormir-sur-place/` :

- **Plan interactif** du lieu de réception (rez-de-chaussée et étage) avec des filtres : disponibles, salle d'eau privative, lit bébé, **accessible PMR**, capacité.
- **Fiche de chaque chambre** : photos, couchages, sanitaires, prix.
- Les prix sont fixés **par chambre**, ou **par lit** pour les dortoirs.
- **Une seule formule de séjour**, dont le nombre de nuits et la date d'arrivée se règlent dans l'admin.
- **Priorité à la famille et aux témoins** jusqu'à une date choisie. Pendant cette période, les autres invités peuvent déjà faire une demande : elle passe en **liste d'attente**, classée par ordre d'arrivée.
- E-mail et question anti-robot obligatoires. Une chambre réservée disparaît des chambres disponibles.

![Plan interactif des chambres](docs/images/chambres.png)

Le plan livré avec le site est celui d'un **bâtiment d'exemple fictif** (12 chambres sur deux niveaux, ci-dessous).
Le plan de votre propre lieu s'importe depuis l'administration et reste uniquement sur votre serveur.

![Plan d'exemple : rez-de-chaussée et étage](docs/images/plan-exemple.png)

### Où se garer ?

Page `/stationnement/`, accessible par un lien placé sous l'itinéraire de la mairie :

- carte de la mairie, de l'église et des parkings ;
- **places PMR** signalées ;
- parkings gratuits ou payants, nombre de places, distance à pied.

![Page « Où se garer ? »](docs/images/stationnement.png)

### Album photo partagé

Page `/album/` :

- Les invités envoient **photos et vidéos depuis leur téléphone**, sans compte. Le prénom est facultatif.
- **Galerie commune** mise à jour en direct, visionneuse, **diaporama plein écran** pour un écran ou un vidéoprojecteur.
- Ouverture **à partir du jour J** (pour un nombre de jours choisi) ou **à des dates précises**. Avant l'ouverture, les invités voient un compte à rebours.
- **QR code** à imprimer sur des cartes de table.

![Album photo partagé](docs/images/album.png)

### Cinq mini-jeux

Page `/jeux/`, avec des **tableaux d'honneur partagés** entre tous les invités :

| Jeu | Principe |
|---|---|
| **« … est en retard »** | Plateforme : traverser la ville pour arriver à l'église à temps |
| **« … en cavale »** | Labyrinthe : ramasser les dragées en échappant aux témoins |
| **« Le combat des témoins »** | Combat en relais, témoins du marié contre témoins de la mariée, 1 ou 2 joueurs |
| **« Livraison sous haute tension »** | Conduite vue du ciel : livrer la pièce montée intacte |
| **« Le grand jour se prépare »** | Décorer la mairie, l'église et le jardin pendant que les témoins chipent la déco |

Les prénoms des mariés et des témoins viennent du fichier `.env` (voir [§4.2](#42-variables-denvironnement)).

![Page des jeux](docs/images/jeux.png)

![Écrans de quatre jeux](docs/images/jeux-ecrans.png)

### Confidentialité du site

- **Site réservé aux invités** (option) : un mot de passe commun, demandé une seule fois par appareil (`/acces/`). Le lien direct `…/acces/?code=…` permet de faire un QR code. Les pages, les jeux, l'album, les chambres et l'API sont protégés.
- **Code d'invitation** facultatif, à imprimer sur le faire-part.
- Balise `noindex` : le site n'est pas référencé par les moteurs de recherche.

---

## 2. Administration des mariés

Adresse : `https://votre-domaine.fr/admin/`. Barre latérale sur ordinateur, barre d'onglets en bas de l'écran sur téléphone.

### Tableau de bord

Personnes attendues, foyers présents, absents ou sans réponse, taux de réponse, chambres occupées, menus classiques et végétariens, allergies.

![Tableau de bord](docs/images/admin-accueil.png)

### Invités

- Recherche et filtres ; ajout, modification et suppression.
- **Collage d'une liste depuis Excel** (`Nom;2` pour 2 adultes).
- Repère **⭐ prioritaire chambres** pour la famille et les témoins.
- Export CSV, qui s'ouvre directement dans Excel.

![Liste des invités](docs/images/admin-invites.png)

### Chambres sur place

- **Réservations** classées par chambre, avec le **rang de chaque demande** (« 1re demande sur 3 »).
- Statuts : liste d'attente, en attente, **règlement en cours**, confirmée, annulée.
- Passer une réservation en « règlement en cours » **envoie automatiquement un e-mail** à l'invité.
- Bloc **Mail** : serveur SMTP, identifiants, SSL/TLS et **modèle HTML** de l'e-mail avec des variables (`{{prenom}}`, `{{montant}}`…). Bouton d'essai. Rien à mettre dans les variables du conteneur.
- **Prix saisis directement dans la liste**, par chambre ou par lit, avec le total en bas.
- Photos des chambres envoyées depuis le téléphone : réduites automatiquement et réordonnables.
- Mention PMR par chambre.
- **Plan** avec le nom des occupants, montant attendu, export CSV.
- **Plan de votre lieu** importé depuis un fichier (et exportable pour le sauvegarder). Il reste uniquement dans la base de données du serveur, jamais dans le code : une installation neuve affiche un bâtiment d'exemple.

![Réservations des chambres](docs/images/admin-chambres.png)

![Plan des chambres avec les occupants](docs/images/admin-plan.png)

### Budget

- Budget prévu et dépenses par catégorie (12 catégories proposées, toutes modifiables).
- Montants prévu, réel et payé, prochaines échéances.
- **Recettes des chambres déduites** du coût du lieu de réception : les réservations validées, et en option celles en attente.
- **Export Excel** (.xlsx) : synthèse avec formules, dépenses et chambres.

![Budget](docs/images/admin-budget.png)

### Style du site

- 8 thèmes prêts à l'emploi (dont un sombre) et thèmes personnels.
- Couleurs avec contrôle de lisibilité ; police de chaque texte (22 polices hébergées localement) ; CSS personnalisé ; favicon.
- Logo au-dessus de « Nous nous marions » : ornement, image PNG, ou code HTML/CSS.
- Ordre et affichage des blocs de l'accueil et des liens de la barre de menu.
- **Aperçu en direct**, en mode téléphone ou ordinateur.

![Style du site avec aperçu en direct](docs/images/admin-style.png)

### Album photo

- Réglage de la période d'ouverture ; **mode test** pour les mariés (envois marqués « Test », jamais montrés aux invités).
- Modération facultative, masquage, suppression : une par une, les envois de test, ou **tous les médias** avec une double confirmation.
- **QR code** et cartes de table A6 à imprimer, avec le mot de passe du site en option.
- **Téléchargement ZIP** de tout l'album.
- Bouton **« Vérifier que tout fonctionne »** : stockage, envoi réel, gros fichiers à travers le proxy, https.

![Administration de l'album](docs/images/admin-album.png)

### Musiques

Liste des chansons proposées par les invités. Si le compte Spotify des mariés est connecté, les invités peuvent chercher dans le catalogue Spotify et les mariés ajoutent une chanson à la playlist en un clic. La playlist par défaut s'appelle « Mariage – propositions des invités ».

![Musiques proposées](docs/images/admin-musiques.png)

### Et aussi

- **Lieux** : programme et positions sur la carte, en un clic sur la carte ; **stationnements** et places PMR.
- **Gîtes** : hébergements alentour avec lien.
- **Contenu** : date, textes, thème, menu (étapes réordonnables), boutons Google Maps et Waze, FAQ, ouverture des réponses et des réservations, nombre de nuits, priorité famille et témoins, jeux, statistiques Umami.
- **Sécurité** : accès au site par mot de passe invités, code d'invitation, mot de passe administrateur, liens **Google Sheets**.

---

## 3. Architecture

```
Invité / Admin ──HTTPS──► Nginx Proxy Manager ──HTTP──► conteneur « web » (Nginx, port 8095)
                                                        ├── fichiers statiques (site, admin, jeux, album)
                                                        └── /api/*  ──►  conteneur « api » (Node.js + SQLite)
                                                                          └── /data (volume) : mariage.sqlite + media/
```

| Élément | Choix |
|---|---|
| Front | HTML, CSS et JavaScript sans framework, servis par **Nginx 1.28**. Leaflet et les polices sont copiés dans l'image : aucun CDN |
| API | **Node.js 24**, **Express 5**, **SQLite** (better-sqlite3, mode WAL) |
| Autres dépendances | nodemailer (e-mails), exceljs (export Excel), qrcode-svg (QR codes), yazl (ZIP de l'album) |
| Données | un seul dossier : la base `mariage.sqlite` et le dossier `media/` (photos des chambres, logo, album) |
| Images Docker | construites par GitHub Actions, publiées sur `ghcr.io/ankister/monmariage-api` et `ghcr.io/ankister/monmariage-web` |

**Pourquoi pas PocketBase ?** Son administration générique (tables, enregistrements) ne convient pas à des non-techniciens. Il aurait fallu construire une admin sur mesure de toute façon. Avec quelques centaines d'invités, SQLite suffit largement.

**Anonymat des images** : les fichiers du site ne contiennent ni prénom, ni date, ni lieu. Nginx remplace au démarrage les marqueurs `__PRENOM_MARIE__`, `__PRENOM_MARIEE__`, `__TEMOINS_MARIE__` et `__TEMOINS_MARIEE__` par les valeurs du `.env`. Tout le reste est dans la base de données du serveur. Avant chaque construction, le workflow vérifie qu'aucune donnée personnelle n'est entrée dans le code.

### Arborescence

```
monmariage/
├── docker-compose.yml              # construction locale des deux services
├── .env.example                    # modèle de configuration
├── .github/workflows/images.yml    # contrôle d'anonymat + construction et publication des images
├── deploy/
│   ├── unraid/                     # pile Compose Manager (docker-compose.yml + env.exemple)
│   └── mise-a-jour.sh              # mise à jour automatique (plugin User Scripts)
├── docs/images/                    # captures de ce README
├── api/                            # Node.js
│   ├── scripts/                    # hash-password.js, reset-password.js
│   └── src/
│       ├── server.js               # point d'entrée, CSRF, erreurs
│       ├── db.js                   # schéma SQLite et migrations
│       ├── seed.js, rooms-seed.js  # contenu d'exemple, chambres et plan d'exemple
│       ├── access.js               # site réservé aux invités
│       ├── appearance.js           # thèmes, blocs, barre de menu
│       ├── stay.js                 # séjour, priorité famille et témoins
│       ├── mailer.js               # e-mails SMTP
│       ├── captcha.js, auth.js, util.js
│       └── routes/                 # public, admin, rooms, album, games, music,
│                                   # parking, budget, sheets, appearance, site
└── web/                            # Nginx + fichiers statiques
    ├── templates/                  # configuration Nginx (prénoms injectés au démarrage)
    └── public/
        ├── index.html, js/, css/   # site invités
        ├── dormir-sur-place/, stationnement/, album/, acces/
        ├── jeux/                   # page des jeux + un dossier par jeu
        └── admin/                  # administration
```

---

## 4. Installation

Prérequis : un serveur avec Docker et Docker Compose v2 (Unraid avec Compose Manager, Debian…), un reverse proxy HTTPS (Nginx Proxy Manager par exemple) et un nom de domaine.

### 4.1 Avec les images publiées (recommandé)

Avec cette méthode, il n'y a rien à compiler. Exemple avec **Compose Manager Plus sur Unraid** :

1. Onglet **Docker** → **Add New Stack** → nom : `monmariage`.
2. **Edit Stack** → **Compose File** : collez le contenu de [`deploy/unraid/docker-compose.yml`](deploy/unraid/docker-compose.yml).
3. **Edit Stack** → **ENV File** : collez le contenu de [`deploy/unraid/env.exemple`](deploy/unraid/env.exemple). Renseignez les prénoms, les témoins et un mot de passe provisoire dans `ADMIN_PASSWORD`.
4. **Compose Up**. Les images sont téléchargées et le dossier de données est créé avec les bons droits.
5. Ouvrez `http://<IP_DU_SERVEUR>:8095/admin/` et connectez-vous avec le mot de passe provisoire.
6. Changez ce mot de passe dans **Sécurité**, puis videz `ADMIN_PASSWORD` dans l'ENV File.

Sur un autre système, la même pile se lance avec `docker compose up -d`, depuis un dossier qui contient ce `docker-compose.yml` et un fichier `.env`.

> Pour figer une version, remplacez `:latest` par l'étiquette de la version (ex. `:v1.0`) dans le fichier compose.

### 4.2 Variables d'environnement

| Variable | Rôle | Exemple |
|---|---|---|
| `WEB_PORT` | Port publié par le conteneur web | `8095` |
| `DATA_PATH` | Dossier des données (base + médias) | `/mnt/user/appdata/monmariage/data` |
| `PUID` / `PGID` | Propriétaire des fichiers | `99` / `100` (Unraid), `1000` / `1000` (Debian) |
| `TZ` | Fuseau horaire | `Europe/Paris` |
| `PRENOM_MARIE` / `PRENOM_MARIEE` | Prénoms affichés dans les jeux | `Hugo` / `Léa` |
| `TEMOINS_MARIE` / `TEMOINS_MARIEE` | Témoins des jeux, format `Prénom:H\|F[:peau 1-6[:cheveux]]`, séparés par des virgules | `Julien:H,Camille:F` |
| `ADMIN_PASSWORD` | Mot de passe provisoire du premier démarrage | à vider ensuite |
| `ADMIN_PASSWORD_HASH` | Alternative : mot de passe déjà haché | `'scrypt$…'` (apostrophes comprises) |
| `INVITE_CODE` | Code d'invitation initial (facultatif) | |
| `ROUTING_URL` | Calculateur d'itinéraires pour les temps de trajet des gîtes (facultatif) | `https://router.project-osrm.org` (par défaut) |

Le mot de passe administrateur n'est lu qu'au **premier démarrage**. Il est ensuite stocké haché dans la base et se change depuis l'admin.

### 4.3 En construisant les images soi-même

```bash
git clone <adresse-du-depot> monmariage && cd monmariage
cp .env.example .env && nano .env
mkdir -p data && chown 1000:1000 data            # Unraid : chown 99:100 data
docker compose build
docker compose run --rm api node scripts/hash-password.js   # copier la ligne ADMIN_PASSWORD_HASH='…' dans .env
docker compose up -d
docker compose ps                                 # les deux conteneurs doivent être « healthy »
```

### 4.4 Premier réglage

Au premier lancement, le site contient des lieux, des gîtes, un menu et un bâtiment de chambres **d'exemple**, marqués « (exemple) »). Remplacez-les dans **Lieux**, **Gîtes** et **Contenu**, puis ajoutez votre liste dans **Invités → Coller une liste**.

---

## 5. Nginx Proxy Manager et nom de domaine

### 5.1 DNS

| Type | Sous-domaine | Cible |
|---|---|---|
| A | *(vide)* | votre IP publique |
| CNAME | `www` | `votre-domaine.fr.` |

Redirigez les ports 80 et 443 de votre box vers Nginx Proxy Manager.

### 5.2 Proxy Host

**Hosts → Proxy Hosts → Add Proxy Host**

- **Details** :
  - Domain Names : `votre-domaine.fr`, `www.votre-domaine.fr` ;
  - Scheme : `http` ;
  - Forward Hostname / IP : `<IP_DU_SERVEUR>`, ou `monmariage-web` si NPM est sur le même réseau Docker ;
  - Forward Port : `8095`, ou `80` avec le nom du conteneur ;
  - cochez ☑ Block Common Exploits.
- **SSL** :
  - Request a new SSL Certificate (Let's Encrypt) ;
  - cochez ☑ Force SSL, ☑ HTTP/2 et ☑ HSTS.
- **Advanced** : collez ce bloc pour les vidéos de l'album. Sans lui, NPM refuse les gros fichiers.

```nginx
client_max_body_size 2000m;
proxy_request_buffering off;
proxy_read_timeout 600s;
proxy_send_timeout 600s;
```

Ensuite, lancez **Album → Vérifier que tout fonctionne** depuis l'adresse publique, et si possible depuis un téléphone en 4G.

Facultatif : réserver l'admin au réseau local, en ajoutant ce bloc dans **Advanced** :

```nginx
location /admin/ {
    allow <RESEAU_LOCAL>;   # adresse/masque
    deny all;
    include conf.d/include/proxy.conf;
}
location /api/admin/ {
    allow <RESEAU_LOCAL>;
    deny all;
    include conf.d/include/proxy.conf;
}
```

### 5.3 Vérification

- `https://votre-domaine.fr` affiche le site, avec un cadenas valide.
- `https://votre-domaine.fr/admin/` affiche la page de connexion.
- Envoyez une réponse de test depuis le site, vérifiez qu'elle apparaît dans l'admin, puis supprimez-la.

---

## 6. Prise en main de l'administration

| Je veux… | Où |
|---|---|
| Ajouter ma liste d'invités | **Invités → Coller une liste** (un nom par ligne, `Nom;2` pour 2 adultes) |
| Noter une réponse reçue par téléphone | **Invités → toucher le nom → Réponse** |
| Donner les chiffres au traiteur | **Accueil**, ou **Invités → Exporter (Excel)** |
| Mettre le plan de votre lieu à la place du plan d'exemple | **Chambres → Plan → ⬆ Importer un plan** (fichier JSON ; « ⬇ Exporter le plan » en fait une sauvegarde) |
| Fixer le prix des chambres | **Chambres → Chambres & prix** (par chambre ou par lit ; total en bas de la liste) |
| Régler le nombre de nuits du séjour | **Contenu → Dormir sur place** |
| Réserver les chambres en priorité à la famille et aux témoins | Cochez **⭐ prioritaire** sur les invités, puis activez la priorité et sa date de fin dans **Contenu → Dormir sur place**. Acceptez ensuite les demandes en liste d'attente dans **Chambres** |
| Envoyer les modalités de règlement | **Chambres → Réservations → Règlement en cours** : l'e-mail part tout seul (SMTP et modèle dans le bloc **Mail**) |
| Ajouter des photos d'une chambre | **Chambres → Chambres & prix → toucher la chambre → + Ajouter des photos** |
| Bloquer une chambre | Dans la fiche de la chambre, décochez **« Proposée à la réservation »** |
| Indiquer où se garer | **Lieux → 🅿️ Stationnement** |
| Préparer l'album | **Album** : période d'ouverture, mode test, QR code, vérification |
| Suivre le budget | **Budget** (⬇ Exporter pour Excel) |
| Changer le thème, les couleurs, les polices | **Style** |
| Réordonner les blocs de l'accueil ou le menu | **Style → Blocs de la page d'accueil / Barre de menu** |
| Modifier la FAQ | **Contenu → Questions fréquentes** |
| Effacer les scores de test des jeux | **Contenu → Jeux → Tout effacer** |
| Réserver le site aux invités | **Sécurité → Accès au site** |
| Fermer les réponses après la date limite | **Contenu → Formulaire de réponse** |

Pour placer un lieu sur la carte, cliquez sur la carte dans la fenêtre de modification, ou collez des coordonnées (`45.7700, 4.8300`) copiées depuis OpenStreetMap ou Google Maps.

---

## 7. Intégrations facultatives

### Statistiques de visite (Umami)

1. Dans Umami, ajoutez le site et ouvrez son **code de suivi**.
2. Dans **Contenu → Statistiques de visite**, recopiez :
   - la valeur de `src` dans « Adresse du script » ;
   - la valeur de `data-website-id` dans « Identifiant du site ».
3. Cliquez sur **Tester la connexion**.

Le script et les mesures passent par le serveur du site (`/api/stats/…`). Résultat :
- l'adresse d'Umami n'est jamais visible des invités ;
- la politique de sécurité du site reste stricte ;
- les bloqueurs de publicité courants ne bloquent pas le suivi.

Une adresse du réseau local (`http://<IP_DU_SERVEUR>:3001/script.js`) fonctionne aussi. L'administration n'est jamais suivie.

### Google Sheets

Dans **Sécurité → Google Sheets** :

1. Activez les liens.
2. Collez chaque formule `=IMPORTDATA("…")` en case A1 d'un onglet de votre classeur.

Les invités et les réservations de chambres s'affichent alors **en lecture seule** et se mettent à jour automatiquement. Les liens sont protégés par une clé secrète, que vous pouvez changer à tout moment.

### Spotify

Dans **Musiques**, créez une application Spotify en « Development Mode » : son propriétaire doit avoir un compte Premium. Renseignez ensuite le Client ID et le Client Secret, puis connectez le compte. L'admin indique l'adresse de redirection à déclarer chez Spotify.

### E-mails

Dans **Chambres → Mail**, renseignez le serveur SMTP, le port, le chiffrement et les identifiants, puis rédigez le modèle HTML. Le bouton **📨 Envoyer l’essai** vérifie la configuration.

---

## 8. Sauvegardes

Toutes les données tiennent dans `DATA_PATH` :
- `mariage.sqlite`, avec ses fichiers `-wal` et `-shm` ;
- le dossier `media/` : photos des chambres, logo et album photo (`media/album/`). Prévoyez plusieurs Go pour le jour J.

Incluez ce dossier dans vos sauvegardes habituelles (Appdata Backup, restic…). Pour une copie cohérente pendant que le site tourne :

```bash
docker exec monmariage-api node -e "require('./src/db').db.backup('/data/backup-' + new Date().toISOString().slice(0,10) + '.sqlite').then(() => console.log('OK'))"
```

---

## 9. Mises à jour et versions

À chaque modification de la branche `main`, GitHub Actions :
1. vérifie qu'aucune donnée personnelle ne se trouve dans les fichiers ;
2. publie les images `:latest` et `:<commit>`.

Une **version publiée** (étiquette `v1.0`, `v1.1`…) produit en plus les images `:v1.0`, etc.

**Mise à jour automatique sur Unraid** : plugin **User Scripts** → **Add New Script** → collez tout le contenu de [`deploy/mise-a-jour.sh`](deploy/mise-a-jour.sh) → planning **Custom** `*/10 * * * *`. Le script trouve tout seul la pile Compose Manager et ne la relance que si une nouvelle image existe. Le journal est dans `/mnt/user/appdata/monmariage/mise-a-jour.log`.

**Revenir en arrière** : dans la pile, remplacez `:latest` par une version (`:v1.0`) ou un commit, puis lancez **Compose Up**.

Une mise à jour ne touche jamais à vos données : la base n'est jamais écrasée et les nouvelles colonnes sont ajoutées automatiquement.

---

## 10. Sécurité et confidentialité

**Comptes et sessions**
- Mot de passe administrateur haché avec **scrypt**.
- Cookie de session `HttpOnly`, `SameSite=Strict`, `Secure` en HTTPS. Changer le mot de passe déconnecte les autres appareils.

**Protection des requêtes**
- Protection CSRF : requêtes JSON uniquement et contrôle de l'en-tête `Origin`.
- Limitation de débit sur la connexion et sur les formulaires.
- Échappement systématique des textes affichés et **Content-Security-Policy** stricte : seules les tuiles OpenStreetMap et le lecteur Spotify sont autorisés.
- Exports CSV protégés contre l'injection de formules Excel. Liens Google Sheets comparés en temps constant.

**Conteneurs et données**
- L'API n'est pas exposée : seul le conteneur `web` publie un port. Le conteneur API tourne sans droits root.
- Images publiques **anonymes**, vérifiées à chaque construction. Prénoms, date, lieux, invités et réglages restent sur votre serveur.

---

## 11. Dépannage

| Symptôme | Solution |
|---|---|
| `SQLITE_CANTOPEN` ou permission refusée | Le dossier `DATA_PATH` n'appartient pas à `PUID:PGID` : `chown 99:100 data` (Unraid) |
| « Aucun mot de passe administrateur n'est configuré » | `ADMIN_PASSWORD` ou `ADMIN_PASSWORD_HASH` vide ou mal collé (apostrophes ?) |
| Mot de passe oublié | `docker exec -it --user 99:100 monmariage-api node scripts/reset-password.js` |
| « Origine refusée » dans l'admin | Le reverse proxy ne transmet pas l'en-tête `Host` (NPM le fait par défaut) |
| La carte reste grise | Le navigateur ne joint pas `tile.openstreetmap.org` (bloqueur, réseau filtré) |
| Un lieu n'apparaît pas sur la carte | Il n'a pas de coordonnées : un ⚠️ l'indique dans l'admin |
| Vidéos de l'album refusées | Ajoutez `client_max_body_size` dans NPM (§5.2), puis **Album → Vérifier que tout fonctionne** |
| Umami : « injoignable depuis le serveur du site » | Indiquez l'adresse locale d'Umami (IP:port) |
| E-mails non envoyés | **Chambres → Mail → 📨 Envoyer l’essai** : le message d'erreur du serveur SMTP s'affiche |
| Photo HEIC refusée | Envoyez-la depuis l'iPhone directement (Safari la convertit), ou en JPEG |
| Modifications non visibles | Forcez l'actualisation (Ctrl+F5) |

---

## 12. Développement

Sans Docker :

```bash
cd api && npm install && ADMIN_PASSWORD=motdepasse-local DATA_DIR=./data node src/server.js   # API sur :3000
cd web && npm install && npm run vendor   # puis servir web/public avec un Nginx qui relaie /api vers :3000
```

Avant tout commit, le workflow lance un contrôle d'anonymat : aucun prénom, lieu, date ou nom de serveur réel ne doit apparaître dans le code. Les exemples utilisent « Léa & Hugo » et « Exempleville ».
