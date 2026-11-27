// Regelefin v1.0 — critique de Regelegorila sur la page des films Jellyfin
// Projet de fan non officiel / unofficial fan project — https://github.com/VOTRE-COMPTE/regelefin
// Affiche la miniature cliquable de SA critique, seulement si elle existe.
// La liste des critiques vient du conteneur Regelefin (voir README).
// À coller dans : Tableau de bord > Plugins > JavaScript Injector > Add Script
(function () {
  'use strict';

  const PORT = 8097; // port du conteneur Regelefin / Regelefin container port
  const URL_LISTE = window.location.protocol + '//' + window.location.hostname + ':' + PORT + '/critiques.json';
  const BLOC_ID = 'bloc-critique-regelegorila';
  let liste = null, listeDate = 0, enCours = null;

  function normaliser(t) {
    return (t || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/&/g, ' et ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim().replace(/\s+/g, ' ');
  }

  async function chargerListe() {
    if (liste && Date.now() - listeDate < 3600 * 1000) return liste;
    const r = await fetch(URL_LISTE, { cache: 'no-cache' });
    if (!r.ok) throw new Error('Liste des critiques indisponible (' + r.status + ')');
    liste = (await r.json()).videos || [];
    listeDate = Date.now();
    return liste;
  }

  function trouverCritique(videos, item) {
    const noms = [item.Name, item.OriginalTitle].map(normaliser).filter(Boolean);
    return videos.find(v => v.cles.some(c => noms.includes(c)));
  }

  function idDepuisUrl() {
    const h = window.location.hash || '';
    if (!h.includes('details')) return null;
    const q = h.split('?')[1];
    return q ? new URLSearchParams(q).get('id') : null;
  }

  function creerBloc(id, video) {
    const lien = 'https://www.youtube.com/watch?v=' + encodeURIComponent(video.id);
    const bloc = document.createElement('div');
    bloc.id = BLOC_ID;
    bloc.dataset.itemId = id;
    bloc.className = 'verticalSection detailVerticalSection';
    bloc.style.cssText = 'margin:1.5em 0;clear:both;';
    bloc.innerHTML =
      '<h2 class="sectionTitle" style="margin-bottom:.5em">Critique de Regelegorila</h2>' +
      '<a target="_blank" rel="noopener" style="display:inline-block;text-decoration:none;color:inherit;max-width:320px">' +
      '<div style="position:relative">' +
      '<img style="width:320px;max-width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;display:block" alt="">' +
      '<span class="material-icons" aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:56px;color:#fff;text-shadow:0 0 12px rgba(0,0,0,.8)">play_circle</span>' +
      '</div>' +
      '<div class="titre" style="margin-top:.4em;font-size:.95em;line-height:1.3"></div>' +
      '</a>';
    const a = bloc.querySelector('a');
    a.href = lien;
    a.title = 'Ouvrir la critique sur YouTube';
    bloc.querySelector('img').src = 'https://i.ytimg.com/vi/' + encodeURIComponent(video.id) + '/mqdefault.jpg';
    bloc.querySelector('.titre').textContent = video.titre;
    return bloc;
  }

  async function afficher() {
    const id = idDepuisUrl();
    if (!id || !window.ApiClient) return;
    const page = document.querySelector('.itemDetailPage:not(.hide)');
    if (!page) return;
    const boutons = page.querySelector('.mainDetailButtons');
    if (!boutons) return;

    const existant = page.querySelector('#' + BLOC_ID);
    if (existant && existant.dataset.itemId === id) return;
    if (enCours === id) return;
    enCours = id;

    try {
      if (existant) existant.remove();
      const item = await ApiClient.getItem(ApiClient.getCurrentUserId(), id);
      if (!item || item.Type !== 'Movie') return;            // films uniquement
      const video = trouverCritique(await chargerListe(), item);
      if (!video) return;                                     // pas de critique : rien
      if (idDepuisUrl() !== id) return;                       // on a changé de page entre-temps

      // Section à part, sous les infos vidéo/audio/sous-titres et avant la distribution
      const bloc = creerBloc(id, video);
      const contenu = page.querySelector('.detailPageContent');
      const distribution = page.querySelector('#castCollapsible, .peopleSection, #guestCastCollapsible');
      if (distribution && distribution.parentNode) distribution.parentNode.insertBefore(bloc, distribution);
      else if (contenu) contenu.appendChild(bloc);
      else boutons.parentNode.insertBefore(bloc, boutons.nextSibling);
    } catch (err) {
      console.warn('[Regelefin]', err);
    } finally {
      enCours = null;
    }
  }

  let minuterie = null;
  function planifier() { clearTimeout(minuterie); minuterie = setTimeout(afficher, 300); }
  window.addEventListener('hashchange', planifier);
  new MutationObserver(planifier).observe(document.body, { childList: true, subtree: true });
  planifier();
})();
