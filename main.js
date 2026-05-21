// TOLK Project - Interactive Core Logic

document.addEventListener('DOMContentLoaded', () => {
  // Load saved theme
  const savedTheme = localStorage.getItem('tolk_theme');
  if (savedTheme === 'light') {
    document.body.classList.add('theme-light');
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
      themeIcon.setAttribute('data-lucide', 'moon');
    }
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) {
      themeBtn.setAttribute('title', 'Switch to Dark Theme');
    }
  }

  // Initialize icons
  lucide.createIcons();

  // Start background canvas particles
  initAmbientCanvas();

  // Load forest tags & slider
  initForestTags();

  // Load message board data
  initMessageBoard();

  // Bind seed click interaction
  const seedSphere = document.getElementById('seed-sphere');
  if (seedSphere) {
    seedSphere.addEventListener('click', () => {
      openConceptDetail();
    });
  }
});

/* ==========================================
   1. BACKGROUND AMBIENT PARTICLES SYSTEM
   ========================================== */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // Particle Class
  class Particle {
    constructor() {
      this.reset();
      // Distribute particles across canvas initially
      this.y = Math.random() * canvas.height;
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + 20;
      this.size = Math.random() * 2 + 0.8;
      this.speedY = -(Math.random() * 0.4 + 0.15);
      this.speedX = Math.random() * 0.3 - 0.15;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.decay = Math.random() * 0.002 + 0.001;
      this.color = Math.random() > 0.4 ? 'rgba(163, 191, 175, ' : 'rgba(210, 190, 150, '; // Green vs Gold tone
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;

      // Gentle sway
      this.speedX += (Math.random() - 0.5) * 0.02;
      this.speedX = Math.max(-0.4, Math.min(0.4, this.speedX));

      // Out of bounds or faded
      if (this.y < -10 || this.alpha <= 0) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      const isLight = document.body.classList.contains('theme-light');
      // In light theme, make particles slightly darker/softer so they stand out elegantly on white
      const colorString = isLight
        ? (this.color.includes('163') ? 'rgba(65, 99, 81, ' : 'rgba(170, 146, 109, ')
        : this.color;
      ctx.fillStyle = colorString + this.alpha + ')';
      ctx.fill();
    }
  }

  // Populate particles
  const particleCount = Math.min(60, Math.floor(window.innerWidth / 20));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  // Animation Loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================
   2. PAGE NAVIGATION CONTROLLER
   ========================================== */
function switchPage(pageId) {
  // Hide all sections
  const sections = document.querySelectorAll('.page-container');
  sections.forEach(sec => {
    sec.classList.remove('active');
    sec.classList.add('hidden');
  });

  // Show active section
  const activeSec = document.getElementById(`page-${pageId}`);
  if (activeSec) {
    activeSec.classList.remove('hidden');
    activeSec.classList.add('active');
  }

  // Update nav tabs styling
  const navTabs = document.querySelectorAll('.nav-tab');
  navTabs.forEach(tab => {
    tab.classList.remove('active', 'text-forest-100');
    tab.classList.add('text-forest-400');
  });

  const activeTab = document.getElementById(`nav-${pageId}`);
  if (activeTab) {
    activeTab.classList.add('active', 'text-forest-100');
    activeTab.classList.remove('text-forest-400');
  }

  // Handle minor re-render triggers
  if (pageId === 'forest') {
    // Forest-specific entry logs
  }
}

/* ==========================================
   3. AUDIO AMBIENT CONTROLLER (MP3 Background Music)
   ========================================== */
let bgmAudio = null;
let musicPlaying = false;
let audioCtx = null; // For interaction chimes only

function initBGM() {
  // Initialize background music audio element
  if (!bgmAudio) {
    bgmAudio = new Audio('the_mountain-quiet-documentary-380678.mp3');
    bgmAudio.loop = true;
    bgmAudio.volume = 0.4;
    bgmAudio.preload = 'auto';
  }
}

function toggleMusic() {
  const musicBtn = document.getElementById('music-btn');
  const soundWave = document.getElementById('sound-wave');
  const volumeIcon = document.getElementById('volume-icon');

  if (!musicPlaying) {
    // Initialize and play MP3
    initBGM();
    bgmAudio.play().catch(e => console.error("Failed to play BGM:", e));
    musicPlaying = true;

    // UI states
    soundWave.classList.remove('hidden');
    soundWave.classList.add('flex');
    volumeIcon.setAttribute('data-lucide', 'volume-2');
    musicBtn.classList.add('border-forest-400', 'text-forest-300');
    musicBtn.setAttribute('title', 'Pause Background Music');
  } else {
    // Pause audio
    if (bgmAudio) {
      bgmAudio.pause();
    }
    musicPlaying = false;

    // UI states
    soundWave.classList.remove('flex');
    soundWave.classList.add('hidden');
    volumeIcon.setAttribute('data-lucide', 'volume-x');
    musicBtn.classList.remove('border-forest-400', 'text-forest-300');
    musicBtn.setAttribute('title', 'Play Background Music');
  }

  // Re-generate icon
  lucide.createIcons();
}

// Web Audio API for interaction chimes only (not BGM)
function triggerGentleChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const chimes = [523.25, 587.33, 659.25, 783.99, 880]; // C5, D5, E5, G5, A5 pentatonic chimes
    const randomFreq = chimes[Math.floor(Math.random() * chimes.length)];

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(randomFreq, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.02, audioCtx.currentTime + 0.1); // Quick attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 4.5); // long resonance

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 5);
  } catch (e) {
    // Silently fail if Web Audio not supported
  }
}

/* ==========================================
   4. PAGE 1: CONCEPT DETAILED READ
   ========================================== */
function openConceptDetail() {
  const modalBody = document.getElementById('modal-body');

  // Inject beautiful text explaining the philosophy of TOLK (Tree Burial Project)
  modalBody.innerHTML = `
    <div class="flex items-center gap-2 text-forest-400 mb-2">
      <i data-lucide="compass" class="w-4 h-4"></i>
      <span class="text-xs uppercase tracking-widest font-sans">Design Concept</span>
    </div>
    <h3 class="font-serif text-2xl text-gradient font-semibold mb-2">Becoming Wood, Living Together: Reconnecting Life and Death</h3>
    <div class="space-y-4 font-sans text-forest-300 text-sm leading-relaxed font-light">
      <p>
        In traditional views, death is often accompanied by endless grief and separation behind cold tombstones. The core design of <b>"TOLK"</b> uses warm, gentle green aesthetics to dissolve the cruelty of death, conveying the poetic truth that <b>"life continues in another natural form."</b>
      </p>
      <p>
        Through <b>Tree Burial</b>, the departed's essence becomes spring soil, nourishing the earth and transforming into a real, growing tree. The living can embrace the tree and listen to the whisper of leaves in the wind.
      </p>
      <p>
        On this website, our <b>Symbiotic Forest</b> is a digital sanctuary. You can write your emotions and generate a leaf to hang on the branches. You can even take a survey to choose your future tree, letting life complete its perfect cycle with nature.
      </p>
      <div class="bg-forest-900/30 p-4 rounded-xl border border-forest-800/40 font-serif italic text-forest-200 text-xs">
        "One day, we will all become trees. Blooming branches in the spring breeze, silently watching our beloved across centuries, transcending life and death, forever."
      </div>
    </div>
    <div class="mt-4 flex justify-end">
      <button onclick="closeModal()" class="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-forest-100 text-xs tracking-wider transition-all duration-300">
        I Understand
      </button>
    </div>
  `;

  showModal();
}

/* ==========================================
   5. PAGE 2: INTERACTIVE CO-LIVING FOREST SLIDER & TAGS
   ========================================== */
let currentTreeId = 1; // 1-5: trees1.png, tress2.png, tress3.png, tress4.png, tress5.png
const treeData = {
  1: { title: "Tree of Listening Wind", file: "images/trees1.png" },
  2: { title: "Divine Tree of Flowing Light", file: "images/tress2.png" },
  3: { title: "Ancient Giant", file: "images/tress3.png" },
  4: { title: "Dawn Canopy", file: "images/tress4.png" },
  5: { title: "Twilight Branches", file: "images/tress5.png" }
};

const defaultForestTags = [
  // Tree 1: images/trees1.png
  { id: 1, treeId: 1, x: 28, y: 35, label: 'Whispers of Wind 🍃', type: 'story', content: '<h3>Can You Hear the Voice in the Wind?</h3><p>The leaves of the great tree rustle gently in the spring breeze. It is not merely the wind, but your loved ones in the earth speaking through the branches, sharing the words they left unsaid.</p><p class="italic text-xs text-forest-400 mt-2">"I am well in this wind, do not worry for me."</p>' },
  { id: 2, treeId: 1, x: 50, y: 22, label: 'Tree Burial Survey 🌲', type: 'survey', content: '' },
  { id: 3, treeId: 1, x: 70, y: 55, label: 'Roots of Life 🪨', type: 'story', content: '<h3>Watchers Deep in the Earth</h3><p>The roots of tree burial reach deep into the darkness, silently absorbing rain and strength. This is not a journey into nothingness, but a magnificent awakening. In the soil, the soul is gently embraced by the earth, reconnecting with the eternal cycle of nature.</p>' },

  // Tree 2: images/tress2.png
  { id: 4, treeId: 2, x: 48, y: 25, label: 'Starry Canopy ✨', type: 'story', content: '<h3>Leaves Reaching for the Night Sky</h3><p>The crown of the tree stretches endlessly toward the stars. When loved ones depart, they become the highest leaves of the tree, first to touch starlight in the deep night, first to greet the morning sun. They are closer to the blue sky now, watching the world for you.</p>' },
  { id: 5, treeId: 2, x: 30, y: 45, label: 'Letter to the Tree ✉️', type: 'story', content: '<h3>A Letter to the Camphor Tree</h3><p>"Today I passed by the tree you became, brought your favorite black tea, and poured it into the soil. The fragrance of the camphor tree is truly wonderful—you must be happy too. We will visit again next week. The family is well." — From a Descendant\'s Whisper</p>' },
  { id: 6, treeId: 2, x: 72, y: 58, label: 'Window of Longing 💬', type: 'navigate', content: 'messages' },

  // Tree 3: images/tress3.png - Ancient Giant
  { id: 7, treeId: 3, x: 35, y: 30, label: 'Millennium Rings 🌳', type: 'story', content: '<h3>Witness to Time</h3><p>This ancient tree has endured a thousand years of wind, frost, rain, and snow. Each ring is a mark of time. Choosing to become part of such a tree means harmonizing your life with time, guarding this land through the eternal cycle.</p>' },
  { id: 8, treeId: 3, x: 60, y: 45, label: 'Tree Hollow Secrets 🕳️', type: 'story', content: '<h3>Secrets in the Hollow</h3><p>In the center of this ancient tree grows a natural hollow. Locals believe it is a passage for souls. "I hide my longing in the hollow—when the wind blows, loved ones will hear."</p>' },
  { id: 9, treeId: 3, x: 45, y: 65, label: 'Send Thoughts 📝', type: 'navigate', content: 'messages' },

  // Tree 4: images/tress4.png - Dawn Canopy
  { id: 10, treeId: 4, x: 40, y: 25, label: 'Crown of Dawn 🌅', type: 'story', content: '<h3>Embrace of the First Light</h3><p>This canopy rests on the eastern valley slope. Every morning, the first sunlight pierces through the mist and falls here. As this forest, loved ones greet the dawn first, feel the warmth first—just as they were always the first to rise and prepare breakfast for the family.</p>' },
  { id: 11, treeId: 4, x: 65, y: 50, label: 'Mist Spirits 🌫️', type: 'story', content: '<h3>Guardians in the Morning Mist</h3><p>The mountain mist is a veil worn by loved ones, guarding every passerby in the haze. "Do not fear the fog—I am here holding your hand through it."</p>' },
  { id: 12, treeId: 4, x: 25, y: 70, label: 'Wish for Symbiosis 💚', type: 'navigate', content: 'concept' },

  // Tree 5: images/tress5.png - Twilight Branches
  { id: 13, treeId: 5, x: 50, y: 35, label: 'Twilight Curtain 🌆', type: 'story', content: '<h3>Tenderness at Dusk</h3><p>At twilight, the setting sun paints the drooping branches golden, like a natural curtain. Loved ones become the interweaving of light and shadow, ending each day in the most beautiful way. Every sunset is their way of saying "Today, you worked hard."</p>' },
  { id: 14, treeId: 5, x: 30, y: 55, label: 'Guide Home 🕊️', type: 'story', content: '<h3>Guiding the Way Home</h3><p>The drooping branches are like outstretched arms, guiding lost birds back to their nests. "No matter how far you go, remember that I am here waiting for your return."</p>' },
  { id: 15, treeId: 5, x: 70, y: 72, label: 'To Message Box 📬', type: 'navigate', content: 'messages' }
];

let customTags = [];

function initForestTags() {
  const stored = localStorage.getItem('tolk_forest_tags');
  if (stored) {
    try {
      customTags = JSON.parse(stored);
    } catch (e) {
      customTags = [];
    }
  } else {
    customTags = [];
  }
  renderForestTags();
}

function prevTree() {
  currentTreeId = currentTreeId === 1 ? 5 : currentTreeId - 1;
  updateTreeSlider();
}

function nextTree() {
  currentTreeId = currentTreeId === 5 ? 1 : currentTreeId + 1;
  updateTreeSlider();
}

function updateTreeSlider() {
  const img = document.getElementById('forest-tree-img');
  const title = document.getElementById('tree-title');
  if (img && title) {
    img.style.opacity = '0.3';
    setTimeout(() => {
      img.src = treeData[currentTreeId].file;
      title.textContent = treeData[currentTreeId].title;
      img.style.opacity = '1';
    }, 200);
  }
  renderForestTags();
}

function renderForestTags() {
  const overlay = document.getElementById('forest-tags-overlay');
  if (!overlay) return;
  overlay.innerHTML = '';

  // Get active defaults and customs for the current tree
  const activeDefaults = defaultForestTags.filter(t => t.treeId === currentTreeId);
  const activeCustoms = customTags.filter(t => t.treeId === currentTreeId);

  // Render defaults
  activeDefaults.forEach(tag => {
    createTagElement(tag, false, overlay);
  });

  // Render customs
  activeCustoms.forEach(tag => {
    createTagElement(tag, true, overlay);
  });
}

function createTagElement(tag, isCustom, parent) {
  const tagEl = document.createElement('div');
  tagEl.className = 'absolute pointer-events-auto hotspot-tag-el group cursor-pointer flex items-center gap-1.5 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 hover:scale-105';
  tagEl.style.left = `${tag.x}%`;
  tagEl.style.top = `${tag.y}%`;

  tagEl.innerHTML = `
    <div class="relative w-4 h-4 flex items-center justify-center z-10">
      <span class="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
      <span class="relative inline-flex rounded-full h-3 w-3 bg-white border-2 border-emerald-500 shadow-sm"></span>
    </div>
    <span class="px-3 py-1.5 rounded-md bg-black border border-emerald-500 text-xs text-emerald-300 font-bold tracking-wide group-hover:bg-emerald-900 group-hover:text-white group-hover:border-emerald-300 transition-all duration-300 shadow-xl shadow-black/70 whitespace-nowrap -ml-1">
      ${tag.label}
    </span>
  `;

  tagEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audioCtx) {
      triggerGentleChime();
    }
    handleTagClick(tag, isCustom);
  });

  parent.appendChild(tagEl);
}

function handleTagClick(tag, isCustom) {
  const modalBody = document.getElementById('modal-body');
  if (isCustom) {
    modalBody.innerHTML = `
      <div class="flex items-center gap-2 text-forest-400 mb-1">
        <svg class="w-4 h-4 text-forest-300 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C7.03 2 3 6.03 3 11c0 2.22.81 4.25 2.16 5.84L3.5 21l4.16-1.66C9.25 19.81 10.61 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9z"/></svg>
        <span class="text-xs uppercase tracking-widest font-sans">My Memory Leaf</span>
      </div>
      <h3 class="font-serif text-2xl text-gradient font-semibold mb-2">“${tag.label}”</h3>
      <p class="text-xs text-forest-300 leading-relaxed font-light mb-6">
        This is the emotional mark you planted on this great tree. Life has not vanished, but continues to breathe in the forest as roots and green leaves, in a new form.
      </p>
      <div class="flex justify-between items-center">
        <button onclick="deleteCustomTag(${tag.id})" class="px-3 py-1.5 rounded-lg border border-red-900/40 hover:bg-red-950/20 text-red-400 text-[10px] transition-all flex items-center gap-1">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          Remove This Leaf
        </button>
        <button onclick="closeModal()" class="px-4 py-2 rounded-lg bg-forest-800 hover:bg-forest-700 text-forest-100 text-xs transition-all">
          Watch Silently
        </button>
      </div>
    `;
    showModal();
  } else {
    if (tag.type === 'navigate') {
      switchPage(tag.content);
      return;
    }
    if (tag.type === 'survey') {
      modalBody.innerHTML = `
        <div class="flex items-center gap-2 text-forest-400 mb-1">
          <svg class="w-4 h-4 text-forest-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          <span class="text-xs uppercase tracking-widest font-sans">Tree Burial Vision Survey</span>
        </div>
        <h3 class="font-serif text-2xl text-gradient font-semibold mb-2">If You Become a Tree, Which Would You Choose?</h3>
        <p class="text-xs text-forest-300 font-light leading-relaxed mb-4">
          Life is a magnificent journey back to nature. Through this survey, discover your soul tree, then write it in your memory card.
        </p>
        
        <form id="survey-form" class="space-y-4 text-sm font-sans font-light" onsubmit="handleSurveySubmit(event)">
          <div class="space-y-2">
            <label class="block text-xs text-forest-400">1. If you could become a tree, which type would you choose?</label>
            <div class="grid grid-cols-2 gap-2">
              <label class="flex items-center gap-2 p-3 rounded-lg border border-forest-900 bg-forest-950/40 hover:border-forest-500/40 cursor-pointer transition-all">
                <input type="radio" name="tree_type" value="White Birch" required class="accent-forest-500">
                <span class="text-xs text-forest-200">White Birch (Resilient & Graceful)</span>
              </label>
              <label class="flex items-center gap-2 p-3 rounded-lg border border-forest-900 bg-forest-950/40 hover:border-forest-500/40 cursor-pointer transition-all">
                <input type="radio" name="tree_type" value="Ginkgo" class="accent-forest-500">
                <span class="text-xs text-forest-200">Ginkgo (Golden & Timeless)</span>
              </label>
              <label class="flex items-center gap-2 p-3 rounded-lg border border-forest-900 bg-forest-950/40 hover:border-forest-500/40 cursor-pointer transition-all">
                <input type="radio" name="tree_type" value="Camphor" class="accent-forest-500">
                <span class="text-xs text-forest-200">Camphor (Evergreen & Fragrant)</span>
              </label>
              <label class="flex items-center gap-2 p-3 rounded-lg border border-forest-900 bg-forest-950/40 hover:border-forest-500/40 cursor-pointer transition-all">
                <input type="radio" name="tree_type" value="Pine" class="accent-forest-500">
                <span class="text-xs text-forest-200">Pine (Proud & Winter Strong)</span>
              </label>
            </div>
          </div>

          <div class="space-y-2">
            <label class="block text-xs text-forest-400">2. Where would you like this tree to stand guard?</label>
            <select name="tree_place" required class="w-full bg-forest-950 border border-forest-900 focus:border-forest-500 rounded-lg p-2 text-xs text-forest-200 focus:outline-none">
              <option value="Mountain Peak">Mountain peak facing the sea of clouds</option>
              <option value="Forest">Symbiotic forest beside a babbling brook</option>
              <option value="Seaside">Coastal cliff listening to ocean waves</option>
              <option value="Courtyard">Family courtyard watching over loved ones</option>
            </select>
          </div>

          <div class="pt-2 flex justify-end gap-3">
            <button type="button" onclick="closeModal()" class="px-4 py-2 border border-forest-800 text-forest-400 hover:text-forest-100 text-xs rounded-xl transition-all">Cancel</button>
            <button type="submit" class="px-5 py-2 bg-forest-600 hover:bg-forest-500 text-white text-xs rounded-xl transition-all">Submit Choice</button>
          </div>
        </form>
      `;
      showModal();
    } else {
      modalBody.innerHTML = `
        <div class="flex items-center gap-2 text-forest-400 mb-1">
          <svg class="w-4 h-4 text-forest-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C7.03 2 3 6.03 3 11c0 2.22.81 4.25 2.16 5.84L3.5 21l4.16-1.66C9.25 19.81 10.61 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9z"/></svg>
          <span class="text-xs uppercase tracking-widest font-sans">The Tree's Breathing Whispers</span>
        </div>
        <h3 class="font-serif text-2xl text-gradient font-semibold mb-2">${tag.label}</h3>
        <div class="space-y-3 font-sans text-forest-200 text-sm leading-relaxed font-light mb-6">
          ${tag.content}
        </div>
        <div class="flex justify-end">
          <button onclick="closeModal()" class="px-5 py-2 rounded-lg bg-forest-800 hover:bg-forest-700 text-forest-100 text-xs transition-all">
            Done Listening
          </button>
        </div>
      `;
      showModal();
    }
  }
}

function handleImageClick(event) {
  // If clicked on an existing hotspot tag, skip tag creation
  if (event.target.closest('.hotspot-tag-el')) return;

  const frame = document.getElementById('tree-image-frame');
  const rect = frame.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;

  openAddTagModal(x, y);
}

function openAddTagModal(x, y) {
  const modalBody = document.getElementById('modal-body');
  modalBody.innerHTML = `
    <div class="flex items-center gap-2 text-forest-400 mb-1">
      <svg class="w-4 h-4 text-forest-300 animate-bounce" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
      <span class="text-xs uppercase tracking-widest font-sans">Plant Memory Mark</span>
    </div>
    <h3 class="font-serif text-xl text-gradient font-semibold mb-2">Hang a Memory Mark Here</h3>
    <p class="text-xs text-forest-400 leading-relaxed font-light mb-4">
      Enter words, names, or wishes to hang on the treetop (8 characters max). It will become an eternally shimmering light on the tree.
    </p>
    <form onsubmit="saveCustomTag(event, ${x}, ${y})" class="space-y-4">
      <div>
        <label class="text-[10px] text-forest-400 block mb-1">Memory Name (e.g., Guardian Angel 🍃)</label>
        <input type="text" id="custom-tag-label" required placeholder="Thoughts in the Wind" maxlength="8"
          class="w-full bg-forest-950 border border-forest-900 focus:border-forest-500/50 rounded-lg p-2.5 text-xs text-forest-100 focus:outline-none transition-all font-light">
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-forest-900 hover:bg-forest-900/30 text-forest-400 text-xs transition-all">
          Cancel
        </button>
        <button type="submit" class="px-5 py-2 rounded-lg bg-forest-600 hover:bg-forest-500 text-white text-xs font-serif tracking-widest transition-all">
          Hang on Tree
        </button>
      </div>
    </form>
  `;
  showModal();
  setTimeout(() => {
    const input = document.getElementById('custom-tag-label');
    if (input) input.focus();
  }, 100);
}

function saveCustomTag(e, x, y) {
  e.preventDefault();
  const labelInput = document.getElementById('custom-tag-label');
  if (!labelInput) return;
  const label = labelInput.value.trim();
  if (!label) return;

  const newTag = {
    id: Date.now(),
    treeId: currentTreeId,
    x: parseFloat(x.toFixed(2)),
    y: parseFloat(y.toFixed(2)),
    label: label
  };

  customTags.push(newTag);
  localStorage.setItem('tolk_forest_tags', JSON.stringify(customTags));

  if (audioCtx) {
    triggerGentleChime();
  }

  closeModal();
  renderForestTags();
}

function deleteCustomTag(id) {
  customTags = customTags.filter(t => t.id !== id);
  localStorage.setItem('tolk_forest_tags', JSON.stringify(customTags));
  closeModal();
  renderForestTags();
}

function handleSurveySubmit(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const treeType = formData.get('tree_type');
  const treePlace = formData.get('tree_place');

  // Fill the Page 3 custom option with survey results to create seamless continuity!
  const customTreeInput = document.getElementById('message-tree-pref');
  if (customTreeInput) {
    customTreeInput.value = treeType;
  }

  const modalBody = document.getElementById('modal-body');
  modalBody.innerHTML = `
    <div class="text-center py-4 space-y-4">
      <div class="w-12 h-12 bg-forest-900/40 text-forest-300 border border-forest-500/20 rounded-full flex items-center justify-center mx-auto animate-bounce">
        <i data-lucide="check" class="w-6 h-6"></i>
      </div>
      <h3 class="font-serif text-xl text-forest-100">Life Mark Injected into the Forest</h3>
      <p class="text-xs text-forest-300 max-w-sm mx-auto leading-relaxed font-light">
        Your choice to become a <b>${treeType}</b> at <b>${treePlace}</b> has been silently recorded by the system. The ever-living earth will remember your soul's trust in nature at this moment.
      </p>
      <button onclick="switchPage('messages'); closeModal();" class="px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-500 text-forest-50 text-xs font-serif tracking-widest transition-all">
        Write Your First Tree Words
      </button>
    </div>
  `;

  lucide.createIcons();
}

function highlightTree(treeId) {
  // Give a soft glowing aura to the tree container temporarily
  console.log("Highlighted tree: ", treeId);
}

/* ==========================================
   6. PAGE 3: MESSAGE BOARD SYSTEM
   ========================================== */
let activeQuestionIndex = 1;
let localMessages = [];

const defaultMessages = [
  { id: 1, type: 1, text: "Grandpa became a pine tree two years ago. When I visited today, pine cones fell all over me. I think he was gently tapping my head, telling me not to cry. —— Nuan", author: "Nuan", date: "2026/03" },
  { id: 2, type: 1, text: "Mom became the camphor tree in our backyard. Every day after school, smelling the camphor fragrance, I know she is still silently protecting me in this courtyard. —— Sunny", author: "Sunny", date: "2026/04" },
  { id: 3, type: 1, text: "If parting is inevitable, becoming a maple tree is truly wonderful. In autumn, with red leaves covering the branches, giving the world the gentlest and warmest embrace. —— Traveler", author: "Traveler", date: "2026/02" },
  { id: 4, type: 1, text: "I always feel that when the wind blows and the leaves rustle, it's you smiling and answering my rambling words from yesterday. —— Wind Listener", author: "Wind Listener", date: "2026/05" },
  { id: 5, type: 1, text: "Grandma, I got into my dream university. Today I posted my admission letter photo before your tree trunk. The branches swayed—I know you saw it. —— Jay", author: "Jay", date: "2026/05" },

  { id: 6, type: 2, text: "I want to become a golden ginkgo tree. In late autumn, with golden leaves everywhere, telling children who pass by a story about the endless cycle of life. —— Twilight • Become Ginkgo", author: "Twilight", treePref: "Ginkgo", date: "2026/04" },
  { id: 7, type: 2, text: "I wish to become a pine tree, standing quietly on a high mountain peak. This way I can stand tall, watching over the beautiful homeland in the distance for everyone. —— Mountain • Become Pine", author: "Mountain", treePref: "Pine", date: "2026/03" },
  { id: 8, type: 2, text: "I want to become a coconut tree by the sea. Even facing the fiercest typhoon, I will embrace the wind with my strong trunk, listening to the vast ocean waves. —— Leafy • Become Coconut", author: "Leafy", treePref: "Coconut", date: "2026/05" },
  { id: 9, type: 2, text: "I want to become a camphor tree, with a rich and cool fragrance, quietly standing at the street corner where my beloved returns home, silently sheltering her for a lifetime. —— Silent • Become Camphor", author: "Silent", treePref: "Camphor", date: "2026/05" },
  { id: 10, type: 2, text: "If I could become wood, I would be a red plum blossom, using unyielding red, in the snowy winter, to preserve the last touch of spring for the barren world. —— Plum Blossom • Become Plum", author: "Plum Blossom", treePref: "Red Plum", date: "2026/05" }
];

function initMessageBoard() {
  const stored = localStorage.getItem('tolk_msgs');
  if (stored) {
    try {
      localMessages = JSON.parse(stored);
    } catch (e) {
      localMessages = [...defaultMessages];
    }
  } else {
    localMessages = [...defaultMessages];
    localStorage.setItem('tolk_msgs', JSON.stringify(localMessages));
  }

  renderLeaves();
}

function renderLeaves() {
  const wall = document.getElementById('leaves-wall');
  const counter = document.getElementById('leaf-counter');
  if (!wall) return;

  wall.innerHTML = '';

  // Set leaf total count
  counter.textContent = localMessages.length;

  localMessages.forEach((msg) => {
    const leafCard = document.createElement('div');
    // Randomize slight hue rotation or styling to represent various green leaves
    const isQ1 = msg.type === 1;
    const cardClass = isQ1 ? 'leaf-card-q1' : 'leaf-card-q2';
    const tagClass = isQ1 ? 'leaf-tag-q1' : 'leaf-tag-q2';

    leafCard.className = `leaf-item p-3.5 rounded-xl ${cardClass} cursor-pointer transition-all duration-300 flex flex-col justify-between max-w-[210px] w-full min-h-[100px] shadow hover:shadow-lg hover:-translate-y-0.5 animate-leaf-enter`;

    leafCard.innerHTML = `
      <p class="text-xs text-forest-200 line-clamp-3 font-light leading-relaxed mb-3">
        “${msg.text}”
      </p>
      <div class="flex items-center justify-between text-[9px]">
        <span class="px-2 py-0.5 rounded-full ${tagClass} truncate max-w-[100px]">
          ${msg.author || 'Anonymous'}
        </span>
        <span class="text-forest-500 font-serif">${msg.date || 'Just now'}</span>
      </div>
    `;

    leafCard.addEventListener('click', () => {
      openLeafDetail(msg);
    });

    wall.appendChild(leafCard);
  });
}

function openLeafDetail(msg) {
  const modalBody = document.getElementById('modal-body');
  const isQ1 = msg.type === 1;
  const questionTitle = isQ1 ? 'Whispers to the Departed' : 'Wishes for My Tree Self';
  const tagColor = isQ1 ? 'bg-forest-900/60 text-forest-300' : 'bg-emerald-950/60 text-emerald-300';

  modalBody.innerHTML = `
    <div class="flex items-center gap-2 text-forest-400 mb-1">
      <i data-lucide="leaf" class="w-4 h-4"></i>
      <span class="text-xs tracking-widest font-sans">${questionTitle}</span>
    </div>
    
    <div class="py-6 px-4 md:px-8 border border-forest-900/40 bg-forest-950/60 rounded-xl shadow-inner relative overflow-hidden">
      <!-- Background giant single watermark leaf -->
      <div class="absolute -right-4 -bottom-6 opacity-5 pointer-events-none">
        <i data-lucide="leaf" class="w-40 h-40"></i>
      </div>
      <p class="font-serif-sc text-sm md:text-base leading-relaxed tracking-wider text-forest-100 whitespace-pre-wrap">
        “${msg.text}”
      </p>
    </div>

    <div class="flex items-center justify-between mt-4">
      <div class="flex items-center gap-2 text-xs">
        <span class="px-3 py-1 rounded-full border border-forest-800 ${tagColor} font-sans">
          By: ${msg.author || 'Anonymous'}
        </span>
        ${msg.treePref ? `<span class="px-3 py-1 rounded-full border border-emerald-900 bg-emerald-950/40 text-emerald-300 font-sans">Wishing Tree: ${msg.treePref}</span>` : ''}
      </div>
      <span class="text-[10px] text-forest-500 font-serif">${msg.date || '2026'}</span>
    </div>

    <div class="mt-4 flex justify-end">
      <button onclick="closeModal()" class="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-forest-100 text-xs tracking-wider transition-all duration-300">
        Fold Letter
      </button>
    </div>
  `;

  showModal();
}

function toggleFormQuestion(qIdx) {
  activeQuestionIndex = qIdx;

  const qTab1 = document.getElementById('q-tab-1');
  const qTab2 = document.getElementById('q-tab-2');
  const label = document.getElementById('question-label');
  const textarea = document.getElementById('message-content');
  const treePrefContainer = document.getElementById('tree-pref-container');

  if (qIdx === 1) {
    qTab1.className = "flex-1 py-2 text-xs rounded-md transition-all duration-300 font-serif text-forest-100 bg-forest-800/40 border border-forest-700/20";
    qTab2.className = "flex-1 py-2 text-xs rounded-md transition-all duration-300 font-serif text-forest-400";

    label.textContent = '"If someone you knew became a tree after passing, what would you say to them?"';
    textarea.setAttribute('placeholder', 'Share your deep thoughts here, let your words become a gentle breeze (150 characters max)...');
    treePrefContainer.classList.add('hidden');
  } else {
    qTab2.className = "flex-1 py-2 text-xs rounded-md transition-all duration-300 font-serif text-forest-100 bg-forest-800/40 border border-forest-700/20";
    qTab1.className = "flex-1 py-2 text-xs rounded-md transition-all duration-300 font-serif text-forest-400";

    label.textContent = '"If you yourself could become a tree, what kind of tree would you want to be?"';
    textarea.setAttribute('placeholder', 'Write your life vision. Will you be on a mountain peak or in a courtyard, what color flowers will you bloom... (150 characters max)');
    treePrefContainer.classList.remove('hidden');
  }
}

function handleMessageSubmit(e) {
  e.preventDefault();

  const textVal = document.getElementById('message-content').value.trim();
  const authorVal = document.getElementById('message-author').value.trim() || 'Anonymous';
  const treePrefVal = document.getElementById('message-tree-pref').value.trim() || 'White Birch';

  if (!textVal) return;

  const now = new Date();
  const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;

  const newMsg = {
    id: Date.now(),
    type: activeQuestionIndex,
    text: textVal,
    author: authorVal,
    date: dateStr
  };

  if (activeQuestionIndex === 2) {
    newMsg.treePref = treePrefVal;
    newMsg.text = `${textVal} (Wish to become: ${treePrefVal})`;
  }

  // Save to front of list
  localMessages.unshift(newMsg);
  localStorage.setItem('tolk_msgs', JSON.stringify(localMessages));

  // Re-render leaves list
  renderLeaves();

  // Trigger a soft sound if active
  if (audioCtx) {
    triggerGentleChime();
  }

  // Toast Success Modal
  const modalBody = document.getElementById('modal-body');
  modalBody.innerHTML = `
    <div class="text-center py-4 space-y-4">
      <div class="w-12 h-12 bg-forest-900/40 text-forest-300 border border-forest-500/20 rounded-full flex items-center justify-center mx-auto animate-bounce">
        <i data-lucide="leaf" class="w-6 h-6"></i>
      </div>
      <h3 class="font-serif text-xl text-forest-100">Memory Leaf Hung!</h3>
      <p class="text-xs text-forest-300 max-w-sm mx-auto leading-relaxed font-light">
        Your anonymous message has successfully become a tender green leaf, floating with the wind and hanging high on our symbiotic tree. The earth and roots will forever sense your voice.
      </p>
      <button onclick="closeModal()" class="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-forest-100 text-xs transition-all">
        Back to Message Wall
      </button>
    </div>
  `;
  showModal();
  lucide.createIcons();

  // Reset form
  document.getElementById('message-content').value = '';
  document.getElementById('message-author').value = '';
  document.getElementById('message-tree-pref').value = '';
}

/* ==========================================
   7. UTILITY MODAL SYSTEM FUNCTIONS
   ========================================== */
function showModal() {
  const modal = document.getElementById('app-modal');
  const container = document.getElementById('modal-content-container');

  if (!modal) return;

  modal.classList.remove('hidden');
  // Trigger animations after micro-task delay
  setTimeout(() => {
    modal.classList.remove('opacity-0', 'pointer-events-none');
    container.classList.remove('scale-95');
  }, 10);

  // Set up inner icons
  lucide.createIcons();
}

function closeModal() {
  const modal = document.getElementById('app-modal');
  const container = document.getElementById('modal-content-container');

  if (!modal) return;

  modal.classList.add('opacity-0', 'pointer-events-none');
  container.classList.add('scale-95');

  setTimeout(() => {
    modal.classList.add('hidden');
  }, 500);
}

/* ==========================================
   8. GLOBAL THEME CONTROLLER
   ========================================== */
function toggleTheme() {
  const body = document.body;
  const themeIcon = document.getElementById('theme-icon');
  const themeBtn = document.getElementById('theme-btn');

  const isLight = body.classList.contains('theme-light');

  if (isLight) {
    body.classList.remove('theme-light');
    if (themeIcon) themeIcon.setAttribute('data-lucide', 'sun');
    if (themeBtn) themeBtn.setAttribute('title', 'Switch to Light Theme');
    localStorage.setItem('tolk_theme', 'dark');
  } else {
    body.classList.add('theme-light');
    if (themeIcon) themeIcon.setAttribute('data-lucide', 'moon');
    if (themeBtn) themeBtn.setAttribute('title', 'Switch to Dark Theme');
    localStorage.setItem('tolk_theme', 'light');
  }

  // Re-generate icons
  lucide.createIcons();
}

