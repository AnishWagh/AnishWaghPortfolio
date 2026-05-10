// cursor.js — Simple Custom Cursor

// Clean up existing cursors
document.querySelectorAll('.hud-cursor-wrapper, .cursor-magnetic-wrapper, .cursor, .cursor-dot, .cursor-outline').forEach(el => el.remove());

const cursor = document.createElement('div');
cursor.className = 'cursor';
document.body.appendChild(cursor);

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  // A snappy follow to avoid the "off" timing feeling
  cursorX += (mouseX - cursorX) * 0.25;
  cursorY += (mouseY - cursorY) * 0.25;
  
  // Use transform(-50%, -50%) to guarantee it stays perfectly centered
  cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
  
  requestAnimationFrame(animateCursor);
}
animateCursor();

const interactiveSelectors = 'a, button, [data-cursor], input, textarea, select, canvas, .img-tile';

function addHoverListeners() {
  document.querySelectorAll(interactiveSelectors).forEach(el => {
    if (el.dataset.cursorAttached) return;
    el.dataset.cursorAttached = 'true';
    
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
  });
}

addHoverListeners();

// ── DYNAMIC CONTRAST DETECTION ──────────────────────
document.addEventListener('mouseover', (e) => {
  if (!e.target) return;
  const style = window.getComputedStyle(e.target);
  const color = style.color;
  const bgColor = style.backgroundColor;
  
  const parseRGB = (str) => {
    const match = str.match(/\d+/g);
    return match ? match.map(Number) : [0,0,0];
  };
  
  const cRGB = parseRGB(color);
  const bgRGB = parseRGB(bgColor);
  
  // Check if text is light
  const isLightText = cRGB[0] > 200 && cRGB[1] > 200 && cRGB[2] > 200;
  
  // Check if background is light (and not transparent)
  const isTransparentBg = bgColor === 'rgba(0, 0, 0, 0)' || bgColor === 'transparent';
  const isLightBg = !isTransparentBg && bgRGB[0] > 200 && bgRGB[1] > 200 && bgRGB[2] > 200;
  
  if (isLightBg || isLightText) {
    cursor.classList.add('is-contrast');
  } else {
    cursor.classList.remove('is-contrast');
  }
});

const observer = new MutationObserver((mutations) => {
  let shouldReattach = false;
  for (let m of mutations) {
    if (m.addedNodes.length > 0) shouldReattach = true;
  }
  if (shouldReattach) addHoverListeners();
});
observer.observe(document.body, { childList: true, subtree: true });

if (window.matchMedia('(pointer: coarse)').matches) {
  cursor.style.display = 'none';
  document.documentElement.style.cursor = 'auto';
} else {
  const style = document.createElement('style');
  style.textContent = `body, a, button, input, textarea, select, [data-cursor], canvas, .img-tile { cursor: none !important; }`;
  document.head.appendChild(style);
}