// ===============================
// MAP INITIALIZATION
// ===============================
const map = L.map('map').setView([46.8139, -71.2080], 4);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18,
  attribution: '© OpenStreetMap'
}).addTo(map);

// ===============================
// WELCOME SPLASH
// ===============================
function closeWelcome() {
  const splash = document.getElementById('welcomeSplash');
  splash.classList.add('hidden');
  setTimeout(() => splash.remove(), 500);
  
  // Start music when user enters
  playMusic();
}

// ===============================
// BACKGROUND MUSIC
// ===============================
const bgMusic = document.getElementById('bgMusic');

// Play music (called after welcome screen)
const playMusic = () => {
  bgMusic.play().catch(() => {
    console.log('Music autoplay blocked by browser');
  });
};

// ===============================
// PLACES REGISTRY (UPDATED)
// ===============================
const places = {
  QuebecCity: { coords:[46.8139, -71.2080], pics:11, vids:0, text:"By Chance & thx to jason we met." },
  ResidenceMarieParentULaval: { coords:[46.7816, -71.2766], pics:50, vids:25, text:"Late nights, shared kitchens, shared lives." },
  ChaletCoeurdebois: { coords:[47.4033, -70.4447], pics:55, vids:21, text:"Cold air. Warm souls. Core memories.Elden Ring" },
  Montreal: { coords:[45.5019, -73.5674], pics:5, vids:0, text:"Weird PLace" },
  MontrealParcJeanDrapeau: { coords:[45.5146, -73.5316], pics:4, vids:0, text:"Cant Move BLue Chair" },
  LeLuxHotelMontreal: { coords:[45.5152, -73.5626], pics:4, vids:2, text:"Abdou Can't Sleep on bed :(" },
  QuebecPlague: { coords:[46.78661178694025, -71.23370138555974], pics:4, vids:2, text:"Simoneh rocked that body" },
  ArcadeMTL: { coords:[45.5169, -73.5677], pics:1, vids:1, text:"Free Arcade" },
  ShogunSushi: { coords:[46.7703, -71.2822], pics:5, vids:1, text:"cad45 worth it ! ate good" },
  pepsUlaval: { coords:[46.7812, -71.2778], pics:2, vids:2, text:"Patin/Hookey" },
  GalerieDeLaCapitale: { coords:[46.8109, -71.2548], pics:4, vids:3, text:"Food was fun, arcade as well." },
  AuPetitChalet: { coords:[46.8187, -71.2242], pics:1, vids:0, text:"SO MUCH CALORIES" },
  PhoenixCLub: { coords:[46.8190, -71.2375], pics:3, vids:0, text:"Give me ur phone number to confirm ur age" },
  Pyramide: { coords:[46.8050, -71.2360], pics:2, vids:1, text:"Food Food Food" }
};



// ===============================
// HELPERS
// ===============================
function prettyName(name) { return name.replace(/([A-Z])/g,' $1').trim(); }

function buildCarousel(placeName, place){
  const items = [];
  for(let i=1;i<=place.pics;i++) items.push(`<img src="assets/keyPics/${placeName}${i}.jpg" class="carousel-item" onerror="this.remove()" onclick="openZoom(this)">`);
  for(let i=1;i<=place.vids;i++) items.push(`<video class="carousel-item" controls onclick="openZoom(this)" onplay="handleVideoPlay(this)" onpause="handleVideoPause(this)" onended="handleVideoPause(this)"><source src="assets/KeyVids/${placeName}${i}.mp4" type="video/mp4"></video>`);
  return `
    <p>${place.text}</p>
    <div class="carousel" data-index="0">
      <button class="nav left" onclick="slide(this,-1)">❮</button>
      <div class="carousel-view">${items.join("")}</div>
      <button class="nav right" onclick="slide(this,1)">❯</button>
    </div>
  `;
}

// ===============================
// POPUP SLIDE (dynamic width)
// ===============================
window.slide = function(btn, direction){
  const carousel = btn.parentElement;
  const view = carousel.querySelector('.carousel-view');
  const items = Array.from(view.children);
  let index = parseInt(carousel.dataset.index);
  index = (index + direction + items.length)%items.length;
  carousel.dataset.index = index;

  const currentWidth = items[index].getBoundingClientRect().width;
  view.style.width = `${currentWidth}px`;
  const offset = items.slice(0,index).reduce((sum,i)=>sum+i.getBoundingClientRect().width,0);
  view.style.transform = `translateX(-${offset}px)`;

  items.forEach((el,i)=>{ if(el.tagName==='VIDEO' && i!==index) el.pause(); });
};

// Initialize first image width on popup open
document.addEventListener("click", e=>{
  if(e.target.closest(".carousel")){
    const carousel = e.target.closest(".carousel");
    const rightBtn = carousel.querySelector(".nav.right");
    slide(rightBtn,0);
  }
});

// ===============================
// MARKERS
// ===============================
for(const placeName in places){
  const place = places[placeName];
  L.marker(place.coords).addTo(map).bindPopup(`<h3>${prettyName(placeName)}</h3>${buildCarousel(placeName,place)}`,{maxWidth:500});
}

// FIT MAP
const bounds = L.latLngBounds(Object.values(places).map(p=>p.coords));
map.fitBounds(bounds,{padding:[40,40]});

// ===============================
// ZOOM MODAL
// ===============================
function handleVideoPlay(video) {
  bgMusic.pause();
}

function handleVideoPause(video) {
  // Check if any other video is playing
  const allVideos = document.querySelectorAll('video');
  const anyPlaying = Array.from(allVideos).some(v => !v.paused && !v.ended);
  if (!anyPlaying) {
    bgMusic.play();
  }
}

function openZoom(element) {
  const modal = document.createElement('div');
  modal.classList.add('zoom-modal');
  
  const clone = element.cloneNode(true);
  clone.removeAttribute('onclick');
  clone.style.cursor = 'default';
  
  // Add event listeners for video if it's a video element
  if (clone.tagName === 'VIDEO') {
    clone.onplay = () => bgMusic.pause();
    clone.onpause = () => {
      const allVideos = document.querySelectorAll('video');
      const anyPlaying = Array.from(allVideos).some(v => !v.paused && !v.ended);
      if (!anyPlaying) bgMusic.play();
    };
    clone.onended = clone.onpause;
  }
  
  const closeBtn = document.createElement('button');
  closeBtn.classList.add('zoom-close');
  closeBtn.innerHTML = '✖';
  closeBtn.onclick = () => {
    if (clone.tagName === 'VIDEO') {
      clone.pause();
    }
    modal.remove();
  };
  
  modal.appendChild(clone);
  modal.appendChild(closeBtn);
  modal.onclick = (e) => {
    if (e.target === modal) {
      if (clone.tagName === 'VIDEO') {
        clone.pause();
      }
      modal.remove();
    }
  };
  
  document.body.appendChild(modal);
  
  // Auto-play video if it's a video element
  if (clone.tagName === 'VIDEO') {
    clone.play();
  }
}
