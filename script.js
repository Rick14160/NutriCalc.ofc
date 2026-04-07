/* ============================================================
   NUTRICALC SITE — script.js  (v2)
   ============================================================ */

/* ══ 1. PARTICLES BACKGROUND #23 ═══════════════════════════ */
(function(){
  const canvas = document.getElementById('particles-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize, {passive:true});

  const N = 55;
  for(let i=0;i<N;i++) particles.push({
    x: Math.random()*1920, y: Math.random()*1080,
    vx:(Math.random()-.5)*.25, vy:(Math.random()-.5)*.25,
    r: Math.random()*1.6+.4,
    o: Math.random()*.5+.1
  });

  function draw(){
    ctx.clearRect(0,0,W,H);
    for(let p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x<0) p.x=W; if(p.x>W) p.x=0;
      if(p.y<0) p.y=H; if(p.y>H) p.y=0;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = `rgba(61,170,124,${p.o})`;
      ctx.fill();
    }
    // draw connections
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y;
        const dist=Math.sqrt(dx*dx+dy*dy);
        if(dist<120){
          ctx.beginPath();
          ctx.strokeStyle = `rgba(61,170,124,${.12*(1-dist/120)})`;
          ctx.lineWidth=.6;
          ctx.moveTo(particles[i].x,particles[i].y);
          ctx.lineTo(particles[j].x,particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ══ 2. SCROLL REVEAL (AOS-lite) #21 #14 ══════════════════ */
(function(){
  const els = document.querySelectorAll('[data-aos]');
  const delays = {};
  // Stagger grid children
  document.querySelectorAll('.feat-grid,.ben-grid,.aud-grid,.how-grid,.stats-bar').forEach(grid=>{
    [...grid.querySelectorAll('[data-aos]')].forEach((el,i)=>{
      const base = parseInt(el.getAttribute('data-aos-delay')||0);
      el.setAttribute('data-aos-delay', base || i*80);
    });
  });
  const io = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      const el = e.target;
      const delay = parseInt(el.getAttribute('data-aos-delay')||0);
      setTimeout(()=>el.classList.add('aos-in'), delay);
      io.unobserve(el);
    });
  },{threshold:.1, rootMargin:'0px 0px -30px 0px'});
  els.forEach(el=>io.observe(el));
})();

/* ══ 3. NAVBAR #28 ══════════════════════════════════════════ */
(function(){
  const nav = document.getElementById('navbar');
  const links = document.querySelectorAll('.nav-links a[href^="#"]:not(.btn)');
  const sections = [];
  links.forEach(l=>{
    const id = l.getAttribute('href').slice(1);
    const s = document.getElementById(id);
    if(s) sections.push({el:s,link:l});
  });

  window.addEventListener('scroll',()=>{
    // bg opacity
    nav.style.background = window.scrollY > 30
      ? 'rgba(9,9,13,0.97)' : 'rgba(9,9,13,0.85)';
    // active link
    let cur = null;
    sections.forEach(({el,link})=>{
      if(el.getBoundingClientRect().top <= 90) cur = link;
    });
    links.forEach(l=>l.classList.remove('active'));
    if(cur) cur.classList.add('active');
  },{passive:true});

  // Hamburger
  const ham = document.getElementById('hamburger');
  const nl  = document.getElementById('nav-links');
  ham.addEventListener('click',()=>nl.classList.toggle('open'));
  document.addEventListener('click',e=>{
    if(!nav.contains(e.target)) nl.classList.remove('open');
  });
})();

/* ══ 4. STAT COUNTERS #26 ══════════════════════════════════ */
(function(){
  const nums = document.querySelectorAll('.stat-num[data-target]');
  const io = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target;
      const target = parseInt(el.getAttribute('data-target'));
      let start = 0, dur = 1400, step = 16;
      const steps = dur/step;
      const inc = target/steps;
      const t = setInterval(()=>{
        start = Math.min(start+inc, target);
        el.textContent = Math.round(start);
        if(start>=target) clearInterval(t);
      },step);
    });
  },{threshold:.6});
  nums.forEach(n=>io.observe(n));
})();

/* ══ 5. LIGHTBOX ════════════════════════════════════════════ */
function openLightbox(src,cap){
  const lb = document.getElementById('lightbox');
  document.getElementById('lb-img').src = src;
  document.getElementById('lb-cap').textContent = cap||'';
  lb.classList.add('active');
  document.body.style.overflow='hidden';
}
function closeLightbox(){
  document.getElementById('lightbox').classList.remove('active');
  document.body.style.overflow='';
}
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeLightbox(); });
document.querySelector('.lb-close')?.addEventListener('click',closeLightbox);

/* ══ 6. COPY PHONE #19 ══════════════════════════════════════ */
function copyPhone(e,num){
  e.preventDefault(); e.stopPropagation();
  navigator.clipboard?.writeText(num).then(()=>showToast());
}
function showToast(){
  const t = document.getElementById('toast');
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2200);
}

/* ══ 7. CALCULATOR DEMO #24 ════════════════════════════════ */
// Simplified nutritional DB (per 100g: kcal, prot, carb, fat)
const DB = {
  'Leite condensado':      [321, 7.9,  54.3, 8.1],
  'Chocolate em pó 50%':  [370, 10.6, 57.0, 12.0],
  'Manteiga':              [726, 0.9,  0.1,  81.0],
  'Farinha de trigo':      [360, 9.8,  75.1, 1.4],
  'Açúcar refinado':       [387, 0,    99.7, 0],
  'Ovo de galinha':        [143, 12.6, 0.6,  9.5],
  'Leite integral':        [61,  3.2,  4.7,  3.3],
  'Óleo de soja':          [884, 0,    0,    100.0],
  'Aveia em flocos':       [394, 13.9, 66.6, 8.5],
  'Banana prata':          [92,  1.3,  23.8, 0.1],
  'Maçã':                  [54,  0.3,  13.7, 0.2],
  'Queijo mussarela':      [289, 22.2, 2.2,  21.4],
  'Arroz branco':          [360, 7.3,  78.7, 0.9],
  'Carne bovina':          [116, 20.8, 0,    3.5],
  'Frango peito':          [119, 22.8, 0,    2.5],
  'Azeite de oliva':       [884, 0,    0,    100.0],
};
const foods = Object.keys(DB);

function addRow(){
  const container = document.getElementById('calc-rows');
  const row = document.createElement('div');
  row.className = 'calc-row';
  row.innerHTML = `
    <select class="calc-food">
      ${foods.map(f=>`<option value="${f}">${f}</option>`).join('')}
    </select>
    <input type="number" class="calc-qty" value="100" min="1" max="9999" placeholder="g">
    <button class="calc-rm" onclick="this.parentElement.remove();calcMacros()">✕</button>
  `;
  row.querySelector('.calc-food').addEventListener('change',calcMacros);
  row.querySelector('.calc-qty').addEventListener('input',calcMacros);
  container.appendChild(row);
  calcMacros();
}

function calcMacros(){
  const rows = document.querySelectorAll('.calc-row');
  let totW=0,totKcal=0,totP=0,totC=0,totF=0;
  rows.forEach(r=>{
    const food = r.querySelector('.calc-food').value;
    const qty  = parseFloat(r.querySelector('.calc-qty').value)||0;
    if(!DB[food]||qty<=0) return;
    const [kcal,prot,carb,fat] = DB[food];
    const f = qty/100;
    totW   += qty;
    totKcal+= kcal*f;
    totP   += prot*f;
    totC   += carb*f;
    totF   += fat*f;
  });
  if(totW===0){
    ['r-kcal','r-prot','r-carb','r-fat'].forEach(id=>document.getElementById(id).textContent='—');
    return;
  }
  const f100 = 100/totW;
  document.getElementById('r-kcal').textContent = (totKcal*f100).toFixed(0);
  document.getElementById('r-prot').textContent = (totP*f100).toFixed(1);
  document.getElementById('r-carb').textContent = (totC*f100).toFixed(1);
  document.getElementById('r-fat').textContent  = (totF*f100).toFixed(1);
}

// Init with 2 default rows
window.addEventListener('DOMContentLoaded',()=>{
  addRow();
  // Set first row to Leite condensado
  const rows = document.querySelectorAll('.calc-row');
  if(rows[0]){
    rows[0].querySelector('.calc-food').value = 'Leite condensado';
    rows[0].querySelector('.calc-qty').value  = '395';
  }
  calcMacros();

  // Benefit bars animate on scroll
  const bars = document.querySelectorAll('.ben-fill');
  const io = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.style.animationPlayState='running';
        io.unobserve(e.target);
      }
    });
  },{threshold:.5});
  bars.forEach(b=>{ b.style.animationPlayState='paused'; io.observe(b); });
});

/* ══ 8. VIDEO LAZY PRELOAD ══════════════════════════════════ */
(function(){
  const v = document.querySelector('video');
  if(!v) return;
  const io = new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){ v.preload='auto'; io.disconnect(); }
  },{threshold:.2});
  io.observe(v);
})();
