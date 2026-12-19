// Avatar animation settings. Movement is measured in SVG units.
const AVATAR_SETTINGS = {
  movementSpeed: 14,       // Smoothing rate per second
  maxPupilMovement: 2.8,   // Maximum distance from each eye's center
  gazeResponseDistance: 60, // Pointer distance in pixels for full movement
  blinkIntervalMin: 2500, // Milliseconds between blinks
  blinkIntervalMax: 6000,
  blinkDuration: 180,      // Milliseconds for closing and reopening
  welcomeDuration: 2300,
  idleDelay: 7000,
  sleepyDuration: 2400,
  surpriseDuration: 1100,
  sunglassesDuration: 3200,
  doubleClickWindow: 400,
  interactionRadius: 150
};

(() => {
  const avatar = document.querySelector('.avatar');
  if (!avatar) return;
  const svg = avatar.querySelector('.avatar-art');
  const eyes = [...avatar.querySelectorAll('.eye')].map(element => ({
    element,
    pupil: element.querySelector('.pupil'),
    cx: Number(element.dataset.x),
    cy: Number(element.dataset.y),
    x: 0, y: 0, targetX: 0, targetY: 0
  }));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, lastTime = 0, blinkStart = null, blinkTimer;
  let reactionTimer, idleTimer, lastClick = 0, pointerNear = false;
  const reactions = ['is-waving', 'is-surprised', 'is-sleepy', 'is-sunglasses'];

  function requestFrame() {
    if (!frame && !motion.matches && !document.hidden) {
      frame = requestAnimationFrame(render);
    }
  }

  function render(time) {
    frame = 0;
    const dt = lastTime ? Math.min((time - lastTime) / 1000, .05) : 1 / 60;
    lastTime = time;
    const blend = 1 - Math.exp(-AVATAR_SETTINGS.movementSpeed * dt);
    let moving = false;
    let blinkScale = 1;
    if (blinkStart !== null) {
      const progress = (time - blinkStart) / AVATAR_SETTINGS.blinkDuration;
      if (progress >= 1) blinkStart = null;
      else {
        blinkScale = Math.max(.06, Math.abs(2 * progress - 1));
        moving = true;
      }
    }
    if (avatar.classList.contains('is-sleepy')) blinkScale *= .38;
    if (avatar.classList.contains('is-surprised')) blinkScale *= 1.12;
    for (const eye of eyes) {
      eye.x += (eye.targetX - eye.x) * blend;
      eye.y += (eye.targetY - eye.y) * blend;
      if (Math.hypot(eye.targetX - eye.x, eye.targetY - eye.y) < .02) {
        eye.x = eye.targetX;
        eye.y = eye.targetY;
      } else moving = true;
      eye.pupil.setAttribute('transform', `translate(${eye.x.toFixed(2)} ${eye.y.toFixed(2)})`);
      eye.element.setAttribute('transform', `translate(${eye.cx} ${eye.cy}) scale(1 ${blinkScale.toFixed(3)})`);
    }
    if (moving) requestFrame();
    else lastTime = 0;
  }

  function lookAt(clientX, clientY) {
    if (motion.matches) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    for (const eye of eyes) {
      // Convert each eye's center to screen coordinates independently.
      const screenX = matrix.a * eye.cx + matrix.c * eye.cy + matrix.e;
      const screenY = matrix.b * eye.cx + matrix.d * eye.cy + matrix.f;
      const dx = clientX - screenX;
      const dy = clientY - screenY;
      const distance = Math.max(AVATAR_SETTINGS.gazeResponseDistance, Math.hypot(dx, dy));
      eye.targetX = dx / distance * AVATAR_SETTINGS.maxPupilMovement;
      eye.targetY = dy / distance * AVATAR_SETTINGS.maxPupilMovement;
    }
    requestFrame();
  }

  function centerGaze() {
    for (const eye of eyes) eye.targetX = eye.targetY = 0;
    requestFrame();
  }

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    if (motion.matches || document.hidden) return;
    const { blinkIntervalMin, blinkIntervalMax } = AVATAR_SETTINGS;
    blinkTimer = setTimeout(() => {
      blinkStart = performance.now();
      requestFrame();
      scheduleBlink();
    }, blinkIntervalMin + Math.random() * (blinkIntervalMax - blinkIntervalMin));
  }

  function resetAnimation() {
    clearTimeout(blinkTimer);
    if (frame) cancelAnimationFrame(frame);
    frame = lastTime = 0;
    blinkStart = null;
    for (const eye of eyes) {
      eye.x = eye.y = eye.targetX = eye.targetY = 0;
      eye.pupil.removeAttribute('transform');
      eye.element.setAttribute('transform', `translate(${eye.cx} ${eye.cy})`);
    }
    scheduleBlink();
  }

  function clearReaction() {
    clearTimeout(reactionTimer);
    avatar.classList.remove(...reactions);
    requestFrame();
  }

  function scheduleIdle() {
    clearTimeout(idleTimer);
    if (pointerNear || motion.matches || document.hidden) return;
    idleTimer = setTimeout(() => react('is-sleepy', AVATAR_SETTINGS.sleepyDuration), AVATAR_SETTINGS.idleDelay);
  }

  function react(name, duration) {
    clearTimeout(idleTimer);
    clearReaction();
    avatar.classList.add(name);
    requestFrame();
    reactionTimer = setTimeout(() => {
      clearReaction();
      scheduleIdle();
    }, duration);
  }

  function updateProximity(x, y) {
    const rect = avatar.getBoundingClientRect();
    const near = Math.hypot(x - rect.left - rect.width / 2, y - rect.top - rect.height / 2) < AVATAR_SETTINGS.interactionRadius;
    if (near === pointerNear) return;
    pointerNear = near;
    if (near) {
      clearTimeout(idleTimer);
      if (avatar.classList.contains('is-sleepy')) clearReaction();
    } else if (!reactions.some(name => avatar.classList.contains(name))) scheduleIdle();
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') {
      lookAt(event.clientX, event.clientY);
      updateProximity(event.clientX, event.clientY);
    }
  }, { passive: true });
  window.addEventListener('pointerout', event => {
    if (!event.relatedTarget) {
      centerGaze();
      pointerNear = false;
      if (!reactions.some(name => avatar.classList.contains(name))) scheduleIdle();
    }
  });
  window.addEventListener('blur', centerGaze);
  document.addEventListener('visibilitychange', resetAnimation);
  motion.addEventListener('change', resetAnimation);

  avatar.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') avatar.classList.add('is-happy');
  });
  avatar.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') avatar.classList.remove('is-happy');
  });
  avatar.addEventListener('click', () => {
    const now = performance.now();
    if (lastClick && now - lastClick < AVATAR_SETTINGS.doubleClickWindow) {
      lastClick = 0;
      react('is-sunglasses', AVATAR_SETTINGS.sunglassesDuration);
    } else {
      lastClick = now;
      react('is-surprised', AVATAR_SETTINGS.surpriseDuration);
    }
  });
  document.addEventListener('visibilitychange', () => {
    clearTimeout(idleTimer);
    clearReaction();
    if (!document.hidden) scheduleIdle();
  });
  motion.addEventListener('change', () => {
    clearTimeout(idleTimer);
    clearReaction();
    scheduleIdle();
  });
  scheduleBlink();
  let welcomed = false;
  try {
    welcomed = sessionStorage.getItem('avatar-welcomed') === 'yes';
    if (!motion.matches) sessionStorage.setItem('avatar-welcomed', 'yes');
  } catch (_) {}
  if (!welcomed && !motion.matches && !document.hidden) react('is-waving', AVATAR_SETTINGS.welcomeDuration);
  else scheduleIdle();
})();
