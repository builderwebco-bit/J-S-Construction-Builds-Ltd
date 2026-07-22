
/* JS Construction - Premium Interactions - Vanilla JS 60fps */
const $ = (s, sc=document)=>sc.querySelector(s);
const $$ = (s, sc=document)=>[...sc.querySelectorAll(s)];

// Progress bar
let ticking=false;
function onScroll(){
  if(!ticking){
    requestAnimationFrame(()=>{
      const scrolled = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = (scrolled/max)*100;
      $('#progress').style.width = pct + '%';
      // navbar
      const nav = $('#navbar');
      if(scrolled>20) nav.classList.add('scrolled'); else nav.classList.remove('scrolled');
      // timeline
      const tl = $('.process-timeline');
      if(tl){
        const rect = tl.getBoundingClientRect();
        const winH = window.innerHeight;
        let prog = (winH - rect.top) / (rect.height + winH*0.3);
        prog = Math.min(1, Math.max(0, prog));
        $('#timelineProgress').style.width = (prog*100)+'%';
      }
      // parallax
      $$('.parallax').forEach(el=>{
        const speed = parseFloat(el.dataset.speed||0.1);
        const y = scrolled * speed;
        el.style.transform = `translate3d(0, ${y*0.15}px, 0) rotate(${el.classList.contains('stat-1')?-2:1}deg)`;
      });
      ticking=false;
    });
    ticking=true;
  }
}
window.addEventListener('scroll', onScroll, {passive:true});

// Reveal on scroll
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('in');
      // metric rings
      if(e.target.classList.contains('metric')){
        const ring = e.target.querySelector('.progress');
        const pct = parseFloat(e.target.querySelector('.metric-ring').dataset.percent);
        const offset = 283 - (283 * pct / 100);
        setTimeout(()=>{ if(ring) ring.style.strokeDashoffset = offset; }, 200);
      }
    }
  });
},{threshold:0.15, rootMargin:'0px 0px -40px 0px'});
$$('.reveal, .metric').forEach(el=>observer.observe(el));

// Magnetic buttons
$$('.magnetic').forEach(btn=>{
  btn.addEventListener('mousemove', (e)=>{
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width/2;
    const y = e.clientY - rect.top - rect.height/2;
    btn.style.transform = `translate3d(${x*0.18}px, ${y*0.35}px, 0) scale(1.02)`;
  });
  btn.addEventListener('mouseleave', ()=>{
    btn.style.transform = 'translate3d(0,0,0) scale(1)';
  });
});

// Tilt cards
$$('.tilt-card').forEach(card=>{
  card.addEventListener('mousemove', (e)=>{
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left)/rect.width -0.5;
    const y = (e.clientY - rect.top)/rect.height -0.5;
    card.style.transform = `perspective(1000px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateZ(0)`;
  });
  card.addEventListener('mouseleave', ()=>{
    card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
  });
});

// Custom cursor
const cursor = $('#cursor');
let mouseX=0, mouseY=0, curX=0, curY=0;
if(cursor && window.matchMedia('(hover:hover)').matches){
  window.addEventListener('mousemove', (e)=>{ mouseX=e.clientX; mouseY=e.clientY; });
  (function animateCursor(){
    curX += (mouseX - curX)*0.18;
    curY += (mouseY - curY)*0.18;
    cursor.style.left = curX -18 + 'px';
    cursor.style.top = curY -18 + 'px';
    requestAnimationFrame(animateCursor);
  })();
  $$('a, button, .service-card, .gallery-item').forEach(el=>{
    el.addEventListener('mouseenter', ()=>cursor.classList.add('hover'));
    el.addEventListener('mouseleave', ()=>cursor.classList.remove('hover'));
  });
}

// Mobile menu
const toggle = $('#menuToggle');
const mMenu = $('#mobileMenu');
if(toggle){
  toggle.addEventListener('click', ()=>{
    mMenu.classList.toggle('open');
    toggle.classList.toggle('open');
  });
  $$('#mobileMenu a').forEach(a=>a.addEventListener('click', ()=>mMenu.classList.remove('open')));
}

// Smooth scroll for nav links (offset)
$$('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (e)=>{
    const id = a.getAttribute('href');
    if(id.length>1){
      const target = $(id);
      if(target){
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({top, behavior:'smooth'});
      }
    }
  });
});

// Testimonials auto scroll (draggable)
const track = $('#testimonialTrack');
let isDown=false, startX, scrollLeft;
if(track){
  track.addEventListener('mousedown', (e)=>{ isDown=true; track.classList.add('drag'); startX=e.pageX - track.offsetLeft; scrollLeft=track.scrollLeft; });
  track.addEventListener('mouseleave', ()=>{ isDown=false; track.classList.remove('drag'); });
  track.addEventListener('mouseup', ()=>{ isDown=false; track.classList.remove('drag'); });
  track.addEventListener('mousemove', (e)=>{
    if(!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX)*1.4;
    track.scrollLeft = scrollLeft - walk;
  });
  // touch
  track.addEventListener('touchstart', (e)=>{ startX=e.touches[0].pageX - track.offsetLeft; scrollLeft=track.scrollLeft; }, {passive:true});
  track.addEventListener('touchmove', (e)=>{
    const x = e.touches[0].pageX - track.offsetLeft;
    const walk = (x - startX)*1.2;
    track.scrollLeft = scrollLeft - walk;
  }, {passive:true});

  // auto scroll loop
  let autoScroll=0;
  setInterval(()=>{
    if(!isDown && document.hasFocus()){
      autoScroll+=0.6;
      if(track.scrollLeft + track.clientWidth >= track.scrollWidth -10) autoScroll=0, track.scrollTo({left:0, behavior:'smooth'});
      else track.scrollLeft+=0.6;
    }
  }, 30);
}

// Form
const form = $('#contactForm');
if(form){
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const btn = form.querySelector('button');
    const orig = btn.innerHTML;
    btn.innerHTML = 'Message Sent ✓';
    btn.style.background = 'linear-gradient(105deg, #EF6E0F, #D83197)';
    btn.style.color='white';
    setTimeout(()=>{
      btn.innerHTML = orig;
      btn.style.background='';
      form.reset();
    }, 2600);
  });
}

// Hero image reveal on load
window.addEventListener('load', ()=>{
  const img = $('.hero-image-reveal img');
  if(img) img.style.transform='scale(1)';
  // trigger first reveals
  $$('.hero-content .reveal').forEach((el,i)=>{
    setTimeout(()=>el.classList.add('in'), i*120);
  });
});

// Add SVG gradient for metric rings dynamically
const svgNS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(svgNS,'svg');
svg.style.position='absolute'; svg.style.width='0'; svg.style.height='0';
svg.innerHTML = '<defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#EF6E0F"/><stop offset="100%" stop-color="#D83197"/></linearGradient></defs>';
document.body.appendChild(svg);

// Active nav link highlight
const sections = $$('section[id]');
const navObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const id = entry.target.id;
      $$('.nav-links a').forEach(a=>{ a.classList.toggle('active', a.getAttribute('href')==='#'+id); });
    }
  });
},{threshold:0.35});
sections.forEach(s=>navObserver.observe(s));
