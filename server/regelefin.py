"""Regelefin : récupère chaque nuit la liste des critiques d'une chaîne YouTube (sans clé d'API,
avec yt-dlp) et la sert en JSON sur le port 8097 pour le script Jellyfin."""
import json, os, re, subprocess, sys, threading, time, unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

CHAINE = os.environ.get("CHAINE", "https://www.youtube.com/@Regelegorila/videos")
FICHIER = "/data/critiques.json"
PORT = int(os.environ.get("PORT", "8097"))


def normaliser(texte):
    texte = unicodedata.normalize("NFD", texte.lower())
    texte = "".join(c for c in texte if unicodedata.category(c) != "Mn")
    texte = re.sub(r"\([^)]*\)", " ", texte)          # enlève « (SÉRIE) », etc.
    texte = texte.replace("&", " et ")
    texte = re.sub(r"[^a-z0-9]+", " ", texte)
    return " ".join(texte.split())


def cles(titre):
    """'LA MALÉDICTION : L'ORIGINE : bla | Critique' -> ['la malediction', 'la malediction l origine', ...]"""
    avant = titre.split("|")[0]
    morceaux = avant.split(":")
    res = []
    for k in range(1, len(morceaux) + 1):
        c = normaliser(":".join(morceaux[:k]))
        if c and c not in res:
            res.append(c)
    return res


def mettre_a_jour():
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U",
                    "--root-user-action=ignore", "yt-dlp"], check=True)
    sortie = subprocess.run([sys.executable, "-m", "yt_dlp", "--flat-playlist", "-J",
                             "--no-warnings", CHAINE],
                            check=True, capture_output=True, text=True).stdout
    data = json.loads(sortie)
    videos = []
    for e in data.get("entries") or []:
        titre, vid = e.get("title") or "", e.get("id")
        if vid and "critique" in titre.lower():
            videos.append({"titre": titre, "id": vid, "cles": cles(titre)})
    resultat = {"chaine": data.get("channel") or data.get("uploader") or data.get("title"),
                "maj": time.strftime("%Y-%m-%d %H:%M"), "videos": videos}
    tmp = FICHIER + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(resultat, f, ensure_ascii=False)
    os.replace(tmp, FICHIER)
    print(f"[{resultat['maj']}] Chaîne « {resultat['chaine']} » : {len(videos)} critiques trouvées.", flush=True)


class Serveur(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] != "/critiques.json" or not os.path.exists(FICHIER):
            self.send_response(404); self.end_headers(); return
        with open(FICHIER, "rb") as f:
            corps = f.read()
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "max-age=600")
        self.end_headers()
        self.wfile.write(corps)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    os.makedirs("/data", exist_ok=True)
    threading.Thread(target=ThreadingHTTPServer(("0.0.0.0", PORT), Serveur).serve_forever,
                     daemon=True).start()
    print(f"Serveur prêt sur le port {PORT}, chaîne : {CHAINE}", flush=True)
    while True:
        try:
            mettre_a_jour()
            time.sleep(24 * 3600)
        except Exception as err:
            print(f"Erreur, nouvel essai dans 1 h : {err}", flush=True)
            time.sleep(3600)
