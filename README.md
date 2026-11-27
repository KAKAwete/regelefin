<p align="center"><img src="assets/logo.png" width="160" alt="Regelefin"></p>

# Regelefin

**Show Regelegorila's YouTube review right on your Jellyfin movie pages.**
*Affiche la critique YouTube de Regelegorila directement sur la page de tes films Jellyfin.*

> ⚠️ Unofficial fan project, not affiliated with or endorsed by Regelegorila.
> Projet de fan non officiel, sans lien avec Regelegorila.

[Français plus bas](#français)

---

## English

When a movie in your library has a review by the French YouTuber Regelegorila, a **"Critique de Regelegorila"** section appears on the movie page with a clickable thumbnail. One click opens the video **on YouTube**, so your view counts for him. Nothing is shown for movies he hasn't reviewed.

### How it works

- A tiny Docker container lists the channel's videos once a day with [yt-dlp](https://github.com/yt-dlp/yt-dlp). **No YouTube API key needed.**
- It keeps videos whose title contains "Critique" and serves the list as JSON on port `8097`.
- A small script, injected into Jellyfin's web UI with the **JavaScript Injector** plugin, matches the movie title with the part before the `:` in his video titles (e.g. `DIGGER : … | Critique`).

### Requirements

- Jellyfin **10.11+** (web client)
- Docker with Docker Compose on the Jellyfin host

### Install

**1. Start the container** (on the server):

```bash
git clone https://github.com/VOTRE-COMPTE/regelefin.git ~/regelefin
cd ~/regelefin
docker compose up -d
docker compose logs -f   # wait for "… critiques trouvées", then Ctrl+C
```

Check `http://YOUR-SERVER:8097/critiques.json` in a browser.

**2. Install JavaScript Injector** in Jellyfin: *Dashboard › Plugins › Catalog › ⚙️ › +*
- Name: `n00bcodr`
- URL: `https://raw.githubusercontent.com/n00bcodr/jellyfin-plugins/main/manifest.json`

Then install **JavaScript Injector** from the catalog and restart Jellyfin.

**3. Add the script**: *Dashboard › Plugins › JavaScript Injector › Add Script*. Paste the contents of [`jellyfin/regelefin.js`](jellyfin/regelefin.js), tick **Enabled**, **Save**, then reload the page.

### Notes

- The page fetches the list from the **same host name** as Jellyfin, on port 8097. If you change the port, change `PORT` in both `docker-compose.yml` and `regelefin.js`.
- If Jellyfin is served over **HTTPS** through a reverse proxy, also expose `/critiques.json` over HTTPS (browsers block HTTP requests from HTTPS pages).
- Matching is by title. If Jellyfin's title differs from his (e.g. *Dune : Deuxième partie* vs *DUNE 2*), no review is shown.
- Works in the web client. Behaviour in TV and mobile apps may vary.

---

## Français

Quand un film de ta bibliothèque a une critique du youtubeur Regelegorila, une section **« Critique de Regelegorila »** apparaît sur la page du film avec une miniature cliquable. Un clic ouvre la vidéo **sur YouTube**, donc ta vue compte pour lui. Rien ne s'affiche pour les films qu'il n'a pas critiqués.

### Comment ça marche

- Un petit conteneur Docker liste les vidéos de la chaîne une fois par jour avec [yt-dlp](https://github.com/yt-dlp/yt-dlp). **Pas besoin de clé d'API YouTube.**
- Il garde les vidéos dont le titre contient « Critique » et sert la liste en JSON sur le port `8097`.
- Un petit script, ajouté à l'interface web de Jellyfin avec le plugin **JavaScript Injector**, compare le titre du film avec la partie avant le `:` de ses titres de vidéos (par exemple `DIGGER : … | Critique`).

### Prérequis

- Jellyfin **10.11 ou plus récent** (client web)
- Docker avec Docker Compose sur la machine de Jellyfin

### Installation

**1. Lancer le conteneur** (sur le serveur) :

```bash
git clone https://github.com/VOTRE-COMPTE/regelefin.git ~/regelefin
cd ~/regelefin
docker compose up -d
docker compose logs -f   # attendre « … critiques trouvées », puis Ctrl+C
```

Vérifie `http://TON-SERVEUR:8097/critiques.json` dans un navigateur.

**2. Installer JavaScript Injector** dans Jellyfin : *Tableau de bord › Plugins › Catalogue › ⚙️ › +*
- Nom : `n00bcodr`
- URL : `https://raw.githubusercontent.com/n00bcodr/jellyfin-plugins/main/manifest.json`

Installe ensuite **JavaScript Injector** depuis le catalogue et redémarre Jellyfin.

**3. Ajouter le script** : *Tableau de bord › Plugins › JavaScript Injector › Add Script*. Colle le contenu de [`jellyfin/regelefin.js`](jellyfin/regelefin.js), coche **Enabled**, clique sur **Save**, puis recharge la page.

### À savoir

- La page va chercher la liste sur le **même nom d'hôte** que Jellyfin, port 8097. Si tu changes le port, change `PORT` dans `docker-compose.yml` et dans `regelefin.js`.
- Si Jellyfin est servi en **HTTPS** derrière un reverse proxy, sers aussi `/critiques.json` en HTTPS (le navigateur bloque les requêtes HTTP depuis une page HTTPS).
- La correspondance se fait sur le titre. Si Jellyfin écrit le titre autrement que lui (par exemple *Dune : Deuxième partie* contre *DUNE 2*), aucune critique ne s'affiche.
- Fonctionne dans le client web. Le résultat peut varier sur les applis TV et mobile.

## License / Licence

MIT
