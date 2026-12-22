/* Shared by every game: the look (day or night), the language, and French words for the games written in English. */
{
const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
// French unless someone has chosen English with the button in the menu
const lang = get('lang-chosen', '') && get('dame-lang', '') === 'en' ? 'en' : 'fr';
try { localStorage.setItem('dame-lang', lang); } catch (e) {}
document.documentElement.lang = lang;
document.documentElement.dataset.skin = get('freecell-skin', 'auto');

const FR = {
  'Undo': 'Annuler', '\u21B6 Undo': '\u21B6 Annuler', 'Hint': 'Indice', 'Restart': 'Recommencer', 'New deal': 'Nouvelle donne', 'New game': 'Nouvelle partie',
  'No moves left': 'Plus aucun coup', 'Close': 'Fermer', 'Cancel': 'Annuler', 'Deal': 'Donner', 'Solved': 'Réussi !', 'Deal number': 'Numéro de la donne',
  'There is nothing more to move in this game. Undo a few moves and try another way, or start a new deal.': 'Il n’y a plus rien à déplacer. Annulez quelques coups et essayez autrement, ou commencez une nouvelle donne.',
  'The classic numbered deals, 1 to 1,000,000.': 'Les donnes classiques, de 1 à 1 000 000.',
  'Fill': 'Remplir', 'Cross': 'Croix', 'Next puzzle': 'Grille suivante', 'Solved!': 'Réussi !', 'Random shapes': 'Formes au hasard', 'Random': 'Au hasard', 'New random': 'Nouvelle au hasard', 'Mixed': 'Mélangées', 'Symmetric only': 'Symétriques', 'Asymmetric only': 'Asymétriques',
  'Tap a square to mark it, or drag to mark a line.': 'Touchez une case pour la marquer, ou glissez le doigt pour marquer une ligne.',
  'Easy': 'Facile', 'Medium': 'Moyen', 'Hard': 'Difficile', 'Time': 'Temps', 'Dig': 'Creuser', 'Flag': 'Drapeau', 'Mine struck': 'Une mine !',
  'Tap to dig, hold to flag. Tap a number to clear around it once its mines are flagged.': 'Touchez pour creuser, gardez le doigt appuyé pour un drapeau. Touchez un chiffre pour dégager autour quand ses mines ont leurs drapeaux.',
  'Tap to flag, hold to dig. Tap a number to clear around it once its mines are flagged.': 'Touchez pour un drapeau, gardez le doigt appuyé pour creuser. Touchez un chiffre pour dégager autour quand ses mines ont leurs drapeaux.',
  'Score': 'Points', 'Lines': 'Lignes', 'Level': 'Niveau', 'Next': 'Suivant', 'Best': 'Record', 'Drop': 'Tomber', 'Reset': 'Recommencer', 'Pause': 'Pause', 'Resume': 'Reprendre',
  'Start': 'Commencer', 'Start over': 'Recommencer', 'Start over?': 'Recommencer ?', 'Keep playing': 'Continuer', 'Paused': 'Pause', 'Stacked out': 'C’est plein !', 'Play again': 'Rejouer',
  'On the board: tap to rotate, drag to move, throw down to drop. A hard throw slams it home.': 'Sur le jeu : touchez pour tourner, glissez pour déplacer, lancez vers le bas pour laisser tomber.',
  'Join the tiles, reach 2048.': 'Unissez les tuiles, atteignez 2048.', 'You made 2048!': 'Vous avez fait 2048 !', 'Keep going': 'Continuer',
  'Keep going for a bigger tile, or start fresh.': 'Continuez vers une plus grande tuile, ou recommencez.', 'Undo a move or start a new game.': 'Annulez un coup ou commencez une nouvelle partie.', 'Start a new game.': 'Commencez une nouvelle partie.',
  'Heart': 'Cœur', 'Smile': 'Sourire', 'House': 'Maison', 'Sailboat': 'Voilier', 'Mushroom': 'Champignon', 'Fish': 'Poisson', 'Pine tree': 'Sapin', 'Teacup': 'Tasse', 'Anchor': 'Ancre', 'Owl': 'Hibou', 'Cat': 'Chat', 'Umbrella': 'Parapluie', 'Music note': 'Note de musique', 'Apple': 'Pomme', 'Sitting cat': 'Chat assis', 'Rocket': 'Fusée', 'Teapot': 'Théière', 'Lighthouse': 'Phare', 'Whale': 'Baleine', 'Castle': 'Château'
};
const RULES = [
  [/^Deal ([\d,.\s]+)$/, 'Donne $1'], [/^(\d+) moves? · (.*)$/, '$1 coups · $2'], [/^Deal ([\d,.\s]+) in (\d+) moves and (.*)\.$/, 'Donne $1 en $2 coups et $3.'],
  [/^(\d+) of (\d+) solved(?:, (\d+) random)?$/, (m, a, b, c) => `${a} sur ${b}${c ? `, ${c} au hasard` : ''}`], [/^(.+) · (\d+) by (\d+)$/, (m, n, a, b) => `${tr(n)} · ${a} sur ${b}`], [/^(\d+) by (\d+)$/, '$1 sur $2'], [/^Puzzle (\d+)$/, 'Grille $1'], [/^Random (\d+) by \1$/, 'Au hasard'],
  [/^Chart (.*) · best (.*)$/, 'Grille $1 · record $2'], [/^Chart (.*)$/, 'Grille $1'], [/^Swept in (.*)$/, 'Réussi en $1'],
  [/^Your score of (\d+) will be lost\.$/, 'Vos $1 points seront perdus.'], [/^Score (\d+) · best (\d+)$/, '$1 points · record $2'], [/^Score (\d+) · level (\d+)$/, '$1 points · niveau $2'], [/^Score (\d+)$/, '$1 points'],
  [/^Fill a row to clear it\. The stack must not reach the top\.(?: Best (\d+)\.)?$/, (m, b) => 'Remplissez une rangée pour l’effacer. La pile ne doit pas atteindre le haut.' + (b ? ` Record ${b}.` : '')],
  [/^Swipe on the board.*$/, 'Glissez le doigt sur le jeu. Deux nombres pareils s’unissent quand ils se touchent. Votre partie est gardée si vous partez.']
];
function tr(s) {
  const t = s.trim(); if (!t) return s;
  let o = FR[t];
  if (o == null) for (const [r, x] of RULES) if (r.test(t)) { o = t.replace(r, x); break; }
  return o == null ? s : s.replace(t, () => o);
}
if (lang === 'fr' && document.documentElement.dataset.words !== 'own') {
  const done = new WeakMap();
  const node = n => { if (n.nodeType === 3) { if (done.get(n) === n.data || /^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)) return; const v = tr(n.data); if (v !== n.data) n.data = v; done.set(n, n.data); } else if (n.childNodes) n.childNodes.forEach(node); };
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') node(m.target); else m.addedNodes.forEach(node); })).observe(document, { childList: true, subtree: true, characterData: true });
}
// ---------- easy touch: for a hand that shakes. A press counts for the button it began on, even if the finger or pointer slides;
// a double bounce counts once; and starting over always asks first. ----------
const easy = get('easy-touch', '1') === '1', H = document.documentElement;
if (easy) {
  H.classList.add('easy');
  const SKIP = '.c,#addp,[data-act]', SLIP = 110, $ = q => document.querySelector(q), t = q => ($(q)?.textContent || '').trim();
  let d = null, last = 0, sup = 0;
  const loses = b => {
    if (H.matches('.g-freecell')) return b.id === 'newg' && /^[1-9]/.test(t('#stats')) && !$('.dlg.on');
    if (H.matches('.g-solitaire')) return b.id === 'newg' && /^[1-9]/.test(t('#stats')) && !$('.dlg.on');
    if (H.matches('.g-2048')) return b.id === 'new' && t('#score') !== '0' && !$('#ov.on');
    if (H.matches('.g-minesweeper')) return (b.id === 'new' || b.closest('.levels')) && t('#time') !== '0' && !t('#status');
    if (H.matches('.g-nonograms')) return b.id === 'reset' && !!$('.k.f,.k.x') && !$('.grid.won');
  };
  const go = b => {
    if (!loses(b)) return b.click();
    const a = document.createElement('div'); a.className = 'k-ask';
    a.innerHTML = lang === 'fr' ? '<div><h2>Recommencer ?</h2><p>La partie en cours sera perdue.</p><button>Non, continuer</button><button>Oui, recommencer</button></div>' : '<div><h2>Start over?</h2><p>The game in progress will be lost.</p><button>No, keep playing</button><button>Yes, start over</button></div>';
    const [no, yes] = a.querySelectorAll('button'); no.onclick = () => a.remove(); yes.onclick = () => { a.remove(); b.click(); }; document.body.append(a);
  };
  document.addEventListener('pointerdown', e => { const b = e.target.closest?.('button'); if (b && !b.disabled && !b.matches(SKIP)) d = { b, x: e.clientX, y: e.clientY, id: e.pointerId }; }, true);
  document.addEventListener('pointerup', e => {
    if (!d || e.pointerId !== d.id) return; const p = d; d = null;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > SLIP || !p.b.isConnected || p.b.disabled) return;
    const now = Date.now(), bounce = now - last < 350; sup = now; if (bounce) return; last = now; go(p.b);
  }, true);
  document.addEventListener('pointercancel', e => { if (d && e.pointerId === d.id) d = null; }, true);
  document.addEventListener('click', e => { if (e.isTrusted && e.detail && Date.now() - sup < 700 && !e.target.closest?.(SKIP)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
const name = () => get('player-name', '').replace(/[<>&"]/g, '').trim().slice(0, 14);   // the player's name, chosen in the arcade's bar
window.KIT = { lang, get, easy, name };
}
