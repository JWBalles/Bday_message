const $ = s => document.querySelector(s);
const go = id => { document.querySelectorAll('.scene').forEach(s => s.classList.toggle('active', s.id === id)); };
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

/* Falling petals, hearts, sparkles and confetti */
function drop(text, color, size, secs, delay = 0) {
  const e = document.createElement('i');
  e.textContent = text;
  e.style.cssText = `left:${Math.random()*100}%;color:${color};font-size:${size}px;animation-duration:${secs}s;animation-delay:${delay}s;--x:${Math.random()*120-60}px`;
  e.addEventListener('animationend', () => e.remove());
  $('#fx').append(e);
}
const pick = a => a[Math.floor(Math.random()*a.length)];
setInterval(() => !document.hidden && drop(pick(['❀','✦','♥','❦']), pick(['#C8A9E8','#9875B8','#e7b6d2']), 10+Math.random()*10, 9), 900);
const confetti = n => { for (let k = 0; k < n; k++) drop(pick(['■','●','▬']), pick(['#C8A9E8','#DCC9EE','#eeb4d3','#d9b45b']), 9+Math.random()*9, 2.5+Math.random()*2, Math.random()*.6); };

/* Flowers: [x, head height, petal colour, size] */
const blooms = [[40,190,'#C8A9E8',1],[85,110,'#9875B8',1.2],[130,170,'#F3D9E8',1.1],[180,60,'#8f68b5',1.5],[232,150,'#DCC9EE',1.2],[278,95,'#C8A9E8',1.3],[322,185,'#e9bcd8',1],[60,255,'#fff',.7],[155,250,'#fff',.8],[215,245,'#9875B8',.9],[300,260,'#fff',.7]];
const flowers = blooms.map(([x,y,c,s], i) => {
  const petals = [0,60,120,180,240,300].map(a => `<ellipse cy="-13" rx="9" ry="14" fill="${c}" stroke="#60446F" stroke-opacity=".2" transform="rotate(${a})"/>`).join('');
  return `<g class="plant" style="--d:${i*.15}s"><path class="stem" pathLength="1" d="M${180+(x-180)*.4} 330Q${x} 290 ${x} ${y}"/><ellipse class="leaf" cx="${x+10}" cy="${(y+330)/2}" rx="14" ry="6" fill="#A9C6A3"/><g transform="translate(${x} ${y}) scale(${s})"><g class="head">${petals}<circle r="7" fill="#f2d58a"/></g></g></g>`;
}).join('');
/* lavender sprigs */
const sprigs = [20,110,255,345].map((x,i) => `<g class="plant" style="--d:${.3+i*.2}s"><path class="stem" pathLength="1" d="M180 330Q${x} 270 ${x} 80"/><g class="head">${[0,1,2,3,4,5,6,7].map(k => `<ellipse cx="${x+(k%2?6:-6)}" cy="${80+k*11}" rx="6" ry="9" fill="#9875B8"/>`).join('')}</g></g>`).join('');
$('#bloom').innerHTML = sprigs + flowers;
const corner = $('.corner'); corner.setAttribute('viewBox','0 0 360 330'); corner.innerHTML = flowers;

/* Envelope */
$('#env').onclick = e => {
  const env = e.currentTarget;
  env.disabled = true; env.classList.add('open');
  setTimeout(() => go('s2'), 2200);
};

/* The question */
const lines = ['Are you sure? 🥺','Think about it again!','Today is your special day!','Come on, one little smile? 💜','Let me see that smile!'];
const yes = $('#yes'), no = $('#no');
let tries = 0, lastDodge = 0;
function dodge(ev) {
  ev.preventDefault();
  if (Date.now() - lastDodge < 350) return;
  lastDodge = Date.now();
  $('#tease').textContent = lines[tries % lines.length];
  tries++;
  yes.style.fontSize = Math.min(1 + tries*.2, 2.2) + 'rem';
  yes.style.padding = `${12 + Math.min(tries,6)*4}px ${26 + Math.min(tries,6)*5}px`;
  if (tries >= 7) { no.hidden = true; $('#tease').textContent = 'Looks like only YES is left 💜'; return; }
  if (!no.classList.contains('run')) { document.body.append(no); no.classList.add('run'); }
  no.style.fontSize = Math.max(1 - tries*.06, .75) + 'rem';
  /* stay in the lower band so it never covers the question */
  no.style.left = 12 + Math.random() * Math.max(0, innerWidth - no.offsetWidth - 24) + 'px';
  no.style.top = innerHeight * (.76 + Math.random()*.12) + 'px';
  no.style.transform = `rotate(${Math.random()*30-15}deg)`;
}
no.addEventListener('pointerdown', dodge);
no.addEventListener('pointerenter', e => e.pointerType === 'mouse' && dodge(e));
no.addEventListener('click', dodge);
yes.onclick = () => {
  no.remove(); yes.hidden = true;
  $('#q').textContent = "That's what I wanted to hear! 💜";
  $('#tease').textContent = '';
  confetti(90);
  setTimeout(() => $('#after').hidden = false, 1500);
};

/* Cake */
$('#blow').onclick = () => {
  const cake = $('#cake');
  $('#blow').disabled = true; cake.classList.add('blowing');
  setTimeout(() => {
    cake.classList.add('out');
    document.querySelectorAll('.candles i').forEach(c => {
      const r = c.getBoundingClientRect();
      for (let k = 0; k < 3; k++) {
        const s = document.createElement('span');
        s.style.cssText = `position:fixed;left:${r.left}px;top:${r.top-20}px;width:10px;height:10px;border-radius:50%;background:#9875B866;pointer-events:none`;
        document.body.append(s);
        s.animate([{transform:'none',opacity:1},{transform:`translate(${k*10-10}px,-70px) scale(2.5)`,opacity:0}], {duration:1600,delay:k*200,fill:'both'}).onfinish = () => s.remove();
      }
    });
    confetti(50);
    $('#blow').hidden = true; $('#wish').hidden = false; $('#else').hidden = false;
  }, 900);
};

/* Music: starts only from a tap. A missing file is ignored. */
const song = $('#song'), player = $('#player'), play = $('#play');
let missing = false;
song.volume = .3;
song.onerror = () => { missing = true; player.hidden = true; };
song.onplay = () => { play.textContent = 'Pause'; player.classList.add('playing'); };
song.onpause = () => { play.textContent = 'Play'; player.classList.remove('playing'); };
const start = () => { const p = song.play(); if (p) p.catch(() => {}); };
play.onclick = () => song.paused ? start() : song.pause();
$('#mute').onclick = e => { song.muted = !song.muted; e.target.textContent = song.muted ? 'Unmute' : 'Mute'; };

/* Letter: one paragraph per tap, nothing disappears */
const paras = [...document.querySelectorAll('#letter p')];
let shown = 0;
function reveal() {
  const p = paras[shown++];
  p.classList.add('show');
  if (shown === paras.length) $('#more').hidden = true;
  if (shown > 2) p.scrollIntoView({behavior:'smooth', block:'nearest'});
}
$('#else').onclick = () => { player.hidden = missing; start(); go('s5'); reveal(); reveal(); };
$('#more').onclick = reveal;
