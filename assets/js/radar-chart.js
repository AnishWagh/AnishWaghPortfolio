/**
 * Radar Chart — Skills Proficiency Visualization
 * Pure Canvas, zero dependencies. Scroll-triggered animation.
 */
(function () {
  'use strict';

  // ── DATA ──────────────────────────────────────────────
  var SKILLS = [
    { label: 'C / C++',           value: 92 },
    { label: 'C# .NET',           value: 75 },
    { label: 'Python',            value: 70 },
    { label: 'Java',              value: 88 },
    { label: 'Kotlin',            value: 85 },
    { label: 'ROS',               value: 78 },
    { label: 'Design Patterns',   value: 82 },
    { label: 'Android',           value: 80 },
    { label: 'System Design',     value: 90 }
  ];

  var MAX_VALUE = 100;
  var GRID_LEVELS = 5; // concentric rings (20, 40, 60, 80, 100)

  // ── COLORS (match CSS variables) ──────────────────────
  var COLOR_LIME       = '#A4D65E';
  var COLOR_CYAN       = '#00FFFF';
  var COLOR_TEAL       = '#00CED1';
  var COLOR_GRID       = 'rgba(255, 255, 255, 0.06)';
  var COLOR_AXIS       = 'rgba(255, 255, 255, 0.10)';
  var COLOR_FILL       = 'rgba(164, 214, 94, 0.15)';
  var COLOR_STROKE     = COLOR_LIME;
  var COLOR_DOT        = COLOR_CYAN;
  var COLOR_LABEL      = 'rgba(255, 255, 255, 0.75)';
  var COLOR_LEVEL_TEXT = 'rgba(255, 255, 255, 0.18)';

  // ── STATE ─────────────────────────────────────────────
  var canvas, ctx;
  var animProgress = 0;     // 0 → 1
  var animStarted = false;
  var animFrameId = null;
  var hoveredIndex = -1;

  // Computed on resize
  var centerX, centerY, radius;
  var numAxes = SKILLS.length;
  var angleStep = (2 * Math.PI) / numAxes;
  // Offset so first axis points straight up
  var angleOffset = -Math.PI / 2;

  // ── INIT ──────────────────────────────────────────────
  function init() {
    canvas = document.getElementById('radar-chart');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    resize();
    window.addEventListener('resize', debounce(resize, 150));

    // Hover / tooltip
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);

    // Scroll-triggered entrance animation
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !animStarted) {
          animStarted = true;
          animateIn();
        }
      });
    }, { threshold: 0.3 });

    observer.observe(canvas);

    // Draw initial empty state
    draw();
  }

  // ── RESIZE ────────────────────────────────────────────
  function resize() {
    var container = canvas.parentElement;
    var size = Math.min(container.clientWidth, container.clientHeight);
    var dpr = window.devicePixelRatio || 1;

    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    centerX = size / 2;
    centerY = size / 2;
    radius = size * 0.28; // Leave room for long labels like "Design Patterns"

    draw();
  }

  // ── ANIMATION ─────────────────────────────────────────
  function animateIn() {
    var start = null;
    var duration = 1200; // ms

    function frame(timestamp) {
      if (!start) start = timestamp;
      var elapsed = timestamp - start;
      // Ease-out cubic
      var t = Math.min(elapsed / duration, 1);
      animProgress = 1 - Math.pow(1 - t, 3);

      draw();

      if (t < 1) {
        animFrameId = requestAnimationFrame(frame);
      }
    }

    animFrameId = requestAnimationFrame(frame);
  }

  // ── DRAW ──────────────────────────────────────────────
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawAxes();
    drawData();
    drawLabels();
    drawLevelLabels();
  }

  // ── GRID (concentric polygons) ────────────────────────
  function drawGrid() {
    for (var level = 1; level <= GRID_LEVELS; level++) {
      var r = (radius / GRID_LEVELS) * level;
      ctx.beginPath();
      for (var i = 0; i < numAxes; i++) {
        var angle = angleOffset + i * angleStep;
        var x = centerX + r * Math.cos(angle);
        var y = centerY + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = COLOR_GRID;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // ── AXES (lines from center to outer) ─────────────────
  function drawAxes() {
    for (var i = 0; i < numAxes; i++) {
      var angle = angleOffset + i * angleStep;
      var x = centerX + radius * Math.cos(angle);
      var y = centerY + radius * Math.sin(angle);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = COLOR_AXIS;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // ── DATA POLYGON ──────────────────────────────────────
  function drawData() {
    // Fill
    ctx.beginPath();
    for (var i = 0; i < numAxes; i++) {
      var angle = angleOffset + i * angleStep;
      var val = (SKILLS[i].value / MAX_VALUE) * radius * animProgress;
      var x = centerX + val * Math.cos(angle);
      var y = centerY + val * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = COLOR_FILL;
    ctx.fill();

    // Stroke
    ctx.beginPath();
    for (var i = 0; i < numAxes; i++) {
      var angle = angleOffset + i * angleStep;
      var val = (SKILLS[i].value / MAX_VALUE) * radius * animProgress;
      var x = centerX + val * Math.cos(angle);
      var y = centerY + val * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = COLOR_STROKE;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dots
    for (var i = 0; i < numAxes; i++) {
      var angle = angleOffset + i * angleStep;
      var val = (SKILLS[i].value / MAX_VALUE) * radius * animProgress;
      var x = centerX + val * Math.cos(angle);
      var y = centerY + val * Math.sin(angle);
      var dotRadius = i === hoveredIndex ? 6 : 4;
      var dotColor = i === hoveredIndex ? COLOR_CYAN : COLOR_DOT;

      ctx.beginPath();
      ctx.arc(x, y, dotRadius, 0, 2 * Math.PI);
      ctx.fillStyle = dotColor;
      ctx.fill();

      // Glow on hover
      if (i === hoveredIndex) {
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(0, 255, 255, 0.15)';
        ctx.fill();
      }
    }
  }

  // ── LABELS ────────────────────────────────────────────
  function drawLabels() {
    ctx.font = '11px "Space Mono", monospace';
    ctx.textBaseline = 'middle';

    for (var i = 0; i < numAxes; i++) {
      var angle = angleOffset + i * angleStep;
      var labelRadius = radius + 22;
      var x = centerX + labelRadius * Math.cos(angle);
      var y = centerY + labelRadius * Math.sin(angle);

      // Alignment based on position
      var cosA = Math.cos(angle);
      if (cosA > 0.3) ctx.textAlign = 'left';
      else if (cosA < -0.3) ctx.textAlign = 'right';
      else ctx.textAlign = 'center';

      // Slightly adjust y for top/bottom labels
      var sinA = Math.sin(angle);
      if (sinA < -0.5) y -= 4;
      if (sinA > 0.5) y += 4;

      ctx.fillStyle = i === hoveredIndex ? COLOR_CYAN : COLOR_LABEL;
      ctx.fillText(SKILLS[i].label, x, y);
    }
  }

  // ── LEVEL LABELS (20, 40, 60, 80, 100) ────────────────
  function drawLevelLabels() {
    ctx.font = '9px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = COLOR_LEVEL_TEXT;

    for (var level = 1; level <= GRID_LEVELS; level++) {
      var r = (radius / GRID_LEVELS) * level;
      var val = (MAX_VALUE / GRID_LEVELS) * level;
      // Place on the first axis (straight up)
      ctx.fillText(val.toString(), centerX, centerY - r - 3);
    }
  }

  // ── HOVER ─────────────────────────────────────────────
  function onMouseMove(e) {
    var rect = canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left;
    var my = e.clientY - rect.top;

    var closest = -1;
    var closestDist = Infinity;

    for (var i = 0; i < numAxes; i++) {
      var angle = angleOffset + i * angleStep;
      var val = (SKILLS[i].value / MAX_VALUE) * radius * animProgress;
      var x = centerX + val * Math.cos(angle);
      var y = centerY + val * Math.sin(angle);
      var dist = Math.sqrt((mx - x) * (mx - x) + (my - y) * (my - y));

      if (dist < 24 && dist < closestDist) {
        closest = i;
        closestDist = dist;
      }
    }

    if (closest !== hoveredIndex) {
      hoveredIndex = closest;
      draw();
      updateTooltip(e, closest);
    } else if (closest >= 0) {
      updateTooltip(e, closest);
    }
  }

  function onMouseLeave() {
    if (hoveredIndex !== -1) {
      hoveredIndex = -1;
      draw();
    }
    hideTooltip();
  }

  // ── TOOLTIP ───────────────────────────────────────────
  function updateTooltip(e, index) {
    var tooltip = document.getElementById('radar-tooltip');
    if (!tooltip) return;

    if (index < 0) {
      hideTooltip();
      return;
    }

    var skill = SKILLS[index];
    tooltip.innerHTML =
      '<span class="radar-tooltip-name">' + skill.label + '</span>' +
      '<span class="radar-tooltip-value">' + skill.value + '%</span>';

    // Position relative to container
    var container = canvas.parentElement;
    var containerRect = container.getBoundingClientRect();
    var offsetX = e.clientX - containerRect.left + 16;
    var offsetY = e.clientY - containerRect.top - 8;

    // Keep tooltip in bounds
    var tooltipWidth = tooltip.offsetWidth || 120;
    if (offsetX + tooltipWidth > containerRect.width) {
      offsetX = e.clientX - containerRect.left - tooltipWidth - 8;
    }

    tooltip.style.left = offsetX + 'px';
    tooltip.style.top = offsetY + 'px';
    tooltip.classList.add('is-visible');
  }

  function hideTooltip() {
    var tooltip = document.getElementById('radar-tooltip');
    if (tooltip) tooltip.classList.remove('is-visible');
  }

  // ── UTILITY ───────────────────────────────────────────
  function debounce(fn, ms) {
    var timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
  }

  // ── BOOT ──────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
