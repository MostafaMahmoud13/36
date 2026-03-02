/**
 * main.js — Dragon Portfolio
 * Three.js Dragon Intro → Fire Transition → GSAP Portfolio Reveal
 * ───────────────────────────────────────────────────────────────
 */

/* ════════════════════════════════════════════════════════════
   0. CUSTOM CURSOR
════════════════════════════════════════════════════════════ */
(function initCursor() {
  const cursor     = document.createElement('div');
  const cursorRing = document.createElement('div');
  cursor.id     = 'cursor';
  cursorRing.id = 'cursor-ring';
  document.body.appendChild(cursor);
  document.body.appendChild(cursorRing);

  let mx = -100, my = -100; // mouse position
  let rx = -100, ry = -100; // ring position (lerped)

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Ring follows with lerp
  function animateCursor() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    cursorRing.style.left = rx + 'px';
    cursorRing.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Enlarge on interactive elements
  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(2)';
      cursor.style.background = '#FFB800';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.background = '#FF4500';
    });
  });
})();


/* ════════════════════════════════════════════════════════════
   1. THREE.JS — DRAGON SCENE
════════════════════════════════════════════════════════════ */
(function initDragonScene() {

  const canvas   = document.getElementById('dragon-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 1, 8);
  camera.lookAt(0, 0, 0);

  /* ── Lighting ─────────────────────────────────────── */
  const ambientLight = new THREE.AmbientLight(0xff2200, 0.3);
  scene.add(ambientLight);

  // Main fire glow from below
  const fireLight = new THREE.PointLight(0xff6600, 8, 20);
  fireLight.position.set(0, -2, 2);
  scene.add(fireLight);

  // Accent light
  const rimLight = new THREE.PointLight(0xff2200, 4, 30);
  rimLight.position.set(-4, 3, 0);
  scene.add(rimLight);

  /* ── Dragon Body (sculpted from primitives) ───────── */
  const dragonGroup = new THREE.Group();
  scene.add(dragonGroup);

  const dragonMat = new THREE.MeshStandardMaterial({
    color: 0x1a0000,
    roughness: 0.4,
    metalness: 0.7,
    emissive: 0x330000,
    emissiveIntensity: 0.3,
  });

  const scalesMat = new THREE.MeshStandardMaterial({
    color: 0x330000,
    roughness: 0.6,
    metalness: 0.5,
    emissive: 0xff2200,
    emissiveIntensity: 0.1,
  });

  // --- Body ---
  const bodyGeo = new THREE.SphereGeometry(1.2, 32, 24);
  // Squish it into more of a torso
  bodyGeo.scale(1, 0.75, 1.4);
  const body = new THREE.Mesh(bodyGeo, dragonMat);
  body.position.set(0, 0, 0);
  dragonGroup.add(body);

  // --- Neck (tapered cylinder) ---
  const neckGeo = new THREE.CylinderGeometry(0.35, 0.6, 1.5, 16);
  const neck = new THREE.Mesh(neckGeo, dragonMat);
  neck.position.set(0, 0.9, 0.9);
  neck.rotation.x = -0.6;
  dragonGroup.add(neck);

  // --- Head ---
  const headGeo = new THREE.SphereGeometry(0.7, 24, 20);
  headGeo.scale(1.3, 0.85, 1.4);
  const head = new THREE.Mesh(headGeo, dragonMat);
  head.position.set(0, 1.8, 1.7);
  dragonGroup.add(head);

  // --- Snout ---
  const snoutGeo = new THREE.CylinderGeometry(0.28, 0.42, 0.7, 16);
  const snout = new THREE.Mesh(snoutGeo, dragonMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 1.6, 2.3);
  dragonGroup.add(snout);

  // --- Jaw (lower jaw, slightly open) ---
  const jawGeo = new THREE.CylinderGeometry(0.2, 0.38, 0.55, 12);
  const jaw = new THREE.Mesh(jawGeo, dragonMat);
  jaw.rotation.x = Math.PI / 2 + 0.25;
  jaw.position.set(0, 1.3, 2.3);
  dragonGroup.add(jaw);

  // --- Horns ---
  const hornMat = new THREE.MeshStandardMaterial({ color: 0x110000, roughness: 0.8 });
  [-0.35, 0.35].forEach((x, i) => {
    const hornGeo = new THREE.ConeGeometry(0.1, 0.8, 8);
    const horn = new THREE.Mesh(hornGeo, hornMat);
    horn.position.set(x, 2.5, 1.5);
    horn.rotation.z = i === 0 ? 0.3 : -0.3;
    horn.rotation.x = -0.2;
    dragonGroup.add(horn);

    // secondary horns
    const horn2Geo = new THREE.ConeGeometry(0.07, 0.5, 8);
    const horn2 = new THREE.Mesh(horn2Geo, hornMat);
    horn2.position.set(x * 1.4, 2.2, 1.6);
    horn2.rotation.z = i === 0 ? 0.6 : -0.6;
    horn2.rotation.x = -0.1;
    dragonGroup.add(horn2);
  });

  // --- Eyes (glowing) ---
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff4400,
    emissive: 0xff4400,
    emissiveIntensity: 2,
    roughness: 0,
    metalness: 0,
  });
  [-0.3, 0.3].forEach(x => {
    const eyeGeo = new THREE.SphereGeometry(0.09, 12, 12);
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(x, 1.85, 2.05);
    dragonGroup.add(eye);
  });

  // --- Wings ---
  function buildWing(side) {
    const wingGroup = new THREE.Group();

    // Main wing membrane — flat triangle-ish shape using BufferGeometry
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      0, 0, 0,          // shoulder
      side * 3.2, 0.5, -0.5,   // tip
      side * 2.5, -1.5, 0.2,   // lower outer
      side * 1.2, -1.8, 0.4,   // lower mid
    ]);
    const indices = [0,1,2,  0,2,3,  0,3,1];
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x2a0000,
      roughness: 0.9,
      metalness: 0.1,
      emissive: 0x440000,
      emissiveIntensity: 0.2,
      side: THREE.DoubleSide,
    });
    const wing = new THREE.Mesh(geo, wingMat);
    wingGroup.add(wing);

    // Wing bone struts
    [[0,0,0, side*3.2,0.5,-0.5],
     [0,0,0, side*2.5,-1.5,0.2],
     [0,0,0, side*1.2,-1.8,0.4]].forEach(([x1,y1,z1,x2,y2,z2]) => {
      const boneGeo = new THREE.CylinderGeometry(0.04, 0.02, 1, 6);
      const bone = new THREE.Mesh(boneGeo, hornMat);
      const len = Math.sqrt((x2-x1)**2+(y2-y1)**2+(z2-z1)**2);
      bone.scale.y = len;
      bone.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
      bone.lookAt(x2, y2, z2);
      bone.rotateX(Math.PI/2);
      wingGroup.add(bone);
    });

    wingGroup.position.set(side * 0.9, 0.3, 0.2);
    wingGroup.rotation.y = side > 0 ? 0.4 : -0.4;
    return wingGroup;
  }
  dragonGroup.add(buildWing(-1));
  dragonGroup.add(buildWing(1));

  // --- Tail ---
  const tailSegments = 6;
  let lastPart = body;
  let tailPos = new THREE.Vector3(0, -0.2, -1.2);
  for (let i = 0; i < tailSegments; i++) {
    const r = 0.35 - i * 0.04;
    const segGeo = new THREE.SphereGeometry(r, 10, 8);
    const seg = new THREE.Mesh(segGeo, i % 2 === 0 ? dragonMat : scalesMat);
    tailPos.z -= 0.5;
    tailPos.y -= 0.1 + Math.sin(i * 0.7) * 0.15;
    seg.position.copy(tailPos);
    dragonGroup.add(seg);
  }
  // Tail spikes
  for (let i = 0; i < 4; i++) {
    const spikeGeo = new THREE.ConeGeometry(0.05, 0.35, 6);
    const spike = new THREE.Mesh(spikeGeo, hornMat);
    spike.position.set(0, tailPos.y + 0.25, tailPos.z - i * 0.3 + 0.5);
    spike.rotation.z = Math.PI;
    dragonGroup.add(spike);
  }

  // --- Legs/Claws ---
  function buildLeg(side) {
    const legG = new THREE.Group();
    // Upper leg
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.8, 10), dragonMat);
    up.position.y = -0.4;
    legG.add(up);
    // Lower leg
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.7, 10), dragonMat);
    low.position.y = -1.05;
    low.rotation.z = 0.2 * side;
    legG.add(low);
    // Claws
    [-0.1, 0, 0.1].forEach(cx => {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 6), hornMat);
      claw.position.set(cx, -1.55, 0.08);
      claw.rotation.x = 0.5;
      legG.add(claw);
    });
    legG.position.set(side * 0.85, -0.6, 0.3);
    legG.rotation.z = side * 0.15;
    return legG;
  }
  dragonGroup.add(buildLeg(-1));
  dragonGroup.add(buildLeg(1));

  // --- Dorsal spines ---
  [
    [0, 1.15, -0.5, 0.55],
    [0, 1.05, -0.1, 0.45],
    [0, 0.95,  0.5, 0.4],
    [0, 0.80,  1.0, 0.3],
  ].forEach(([x,y,z,h]) => {
    const spineGeo = new THREE.ConeGeometry(0.06, h, 6);
    const spine = new THREE.Mesh(spineGeo, hornMat);
    spine.position.set(x, y, z);
    dragonGroup.add(spine);
  });

  dragonGroup.position.y = -0.5;
  dragonGroup.rotation.y = 0.2;

  /* ── Fire Breath Particles ─────────────────────────── */
  const particleCount = 600;
  const positions   = new Float32Array(particleCount * 3);
  const colors      = new Float32Array(particleCount * 3);
  const sizes       = new Float32Array(particleCount);
  const velocities  = [];
  const lifetimes   = [];
  const MAX_LIFE    = 80;

  function resetParticle(i) {
    // Start at snout position (roughly)
    positions[i*3]     = (Math.random() - 0.5) * 0.2;
    positions[i*3 + 1] = 1.5;
    positions[i*3 + 2] = 2.8;
    velocities[i] = new THREE.Vector3(
      (Math.random() - 0.5) * 0.04,
      (Math.random() - 0.5) * 0.04 + 0.01,
      0.06 + Math.random() * 0.08
    );
    lifetimes[i] = Math.random() * MAX_LIFE;
    sizes[i] = 6 + Math.random() * 14;
  }

  for (let i = 0; i < particleCount; i++) resetParticle(i);

  const fireGeo  = new THREE.BufferGeometry();
  fireGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  fireGeo.setAttribute('color',    new THREE.BufferAttribute(colors,    3));
  fireGeo.setAttribute('size',     new THREE.BufferAttribute(sizes,     1));

  const fireMat = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const fireParticles = new THREE.Points(fireGeo, fireMat);
  scene.add(fireParticles);
  fireParticles.visible = false; // shown during fire phase

  /* ── Background Stars ──────────────────────────────── */
  const starCount = 500;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPos[i] = (Math.random() - 0.5) * 80;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0x553333, size: 0.06, transparent: true, opacity: 0.6 });
  scene.add(new THREE.Points(starGeo, starMat));

  /* ── Animation State ───────────────────────────────── */
  let fireActive   = false;
  let introPhase   = 'idle'; // 'idle' | 'fire' | 'done'
  let elapsed      = 0;
  let fireElapsed  = 0;
  const FIRE_DURATION = 180; // frames (~3s)

  /* ── Render Loop ───────────────────────────────────── */
  function animate() {
    requestAnimationFrame(animate);
    elapsed++;

    // --- Dragon idle animations ---
    dragonGroup.rotation.y = 0.2 + Math.sin(elapsed * 0.008) * 0.15;
    dragonGroup.position.y = -0.5 + Math.sin(elapsed * 0.012) * 0.1;

    // Wing flap
    const wingL = dragonGroup.children.find((c, i) => c.isGroup && i > 0);

    // Fire particle update
    if (fireActive && fireElapsed < FIRE_DURATION) {
      fireElapsed++;
      fireParticles.visible = true;

      for (let i = 0; i < particleCount; i++) {
        // Advance lifetime
        lifetimes[i] += 1;
        if (lifetimes[i] > MAX_LIFE) resetParticle(i);

        const t = lifetimes[i] / MAX_LIFE; // 0 → 1

        // Move particle
        positions[i*3]     += velocities[i].x + (Math.random() - 0.5) * 0.01;
        positions[i*3 + 1] += velocities[i].y + (Math.random() - 0.5) * 0.01;
        positions[i*3 + 2] += velocities[i].z;

        // Color gradient: white→yellow→orange→red→transparent
        if (t < 0.2) {
          colors[i*3] = 1; colors[i*3+1] = 1; colors[i*3+2] = 0.8;
        } else if (t < 0.4) {
          colors[i*3] = 1; colors[i*3+1] = 0.8; colors[i*3+2] = 0.1;
        } else if (t < 0.7) {
          colors[i*3] = 1; colors[i*3+1] = 0.3; colors[i*3+2] = 0;
        } else {
          colors[i*3] = 0.5 * (1-t); colors[i*3+1] = 0; colors[i*3+2] = 0;
        }
        sizes[i] = (1 - t) * 20;
      }

      fireGeo.attributes.position.needsUpdate = true;
      fireGeo.attributes.color.needsUpdate    = true;
      fireGeo.attributes.size.needsUpdate     = true;

      // Pulse fire light
      fireLight.intensity = 8 + Math.sin(elapsed * 0.3) * 3;

    } else if (fireElapsed >= FIRE_DURATION && fireActive) {
      fireParticles.visible = false;
      fireActive = false;
    }

    renderer.render(scene, camera);
  }
  animate();

  /* Resize handler */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* Expose fire starter to intro sequence */
  window._startDragonFire = function() {
    fireActive  = true;
    fireElapsed = 0;
    fireParticles.visible = true;
  };

  window._disposeThreeScene = function() {
    renderer.dispose();
  };

})();


/* ════════════════════════════════════════════════════════════
   2. INTRO SEQUENCE — Cinematic Fire Transition
════════════════════════════════════════════════════════════ */
(function runIntroSequence() {

  const overlay    = document.getElementById('intro-overlay');
  const fireSpread = document.getElementById('fire-spread');
  const smokeVeil  = document.getElementById('smoke-veil');
  const introLabel = document.getElementById('intro-label');
  const portfolio  = document.getElementById('portfolio');

  const tl = gsap.timeline({
    onComplete: () => {
      // Remove overlay from DOM entirely
      overlay.style.display = 'none';
    }
  });

  // Phase 0: Fade in label
  tl.to(introLabel, { opacity: 1, duration: 1, ease: 'power2.out' }, 0.5);

  // Phase 1: Dragon hovers for 1.5s, then trigger fire
  tl.call(() => {
    if (window._startDragonFire) window._startDragonFire();
  }, null, 2.0);

  // Phase 2: CSS fire spread from center — expands radially
  tl.to(fireSpread, {
    width: '300vmax',
    height: '300vmax',
    opacity: 1,
    duration: 1.4,
    ease: 'power3.in',
    bottom: '-50vmax',
    left: '50%',
    xPercent: -50,
  }, 2.2);

  // Phase 3: Smoke veil rises over fire
  tl.to(smokeVeil, {
    opacity: 1,
    duration: 0.8,
    ease: 'power2.inOut',
  }, 3.4);

  // Phase 4: Reveal portfolio (fade in under smoke)
  tl.call(() => {
    portfolio.style.display = 'block';
    gsap.to(portfolio, { opacity: 1, duration: 0.01 });
    // Animate hero elements staggered
    revealHeroElements();
  }, null, 3.8);

  // Phase 5: Smoke clears
  tl.to(smokeVeil, {
    opacity: 0,
    duration: 1.2,
    ease: 'power2.out',
  }, 4.2);

  // Phase 6: Fade out overlay entirely
  tl.to(overlay, {
    opacity: 0,
    duration: 0.4,
    ease: 'power2.out',
  }, 5.0);

})();


/* ════════════════════════════════════════════════════════════
   3. HERO ELEMENT REVEAL (after intro)
════════════════════════════════════════════════════════════ */
function revealHeroElements() {
  const heroTl = gsap.timeline();

  // Tag line
  heroTl.to('.hero-tag', {
    opacity: 1, y: 0,
    duration: 0.7,
    ease: 'power3.out',
  }, 0);

  // Name letters stagger
  heroTl.to('.hero-name', {
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: 'power3.out',
  }, 0.25);

  // Subtitle
  heroTl.to('.hero-sub', {
    opacity: 1, y: 0,
    duration: 0.7,
    ease: 'power3.out',
  }, 0.55);

  // CTAs
  heroTl.to('.hero-ctas', {
    opacity: 1, y: 0,
    duration: 0.7,
    ease: 'power3.out',
  }, 0.8);

  // Scroll indicator
  heroTl.to('.scroll-indicator', {
    opacity: 1,
    duration: 0.7,
    ease: 'power2.out',
  }, 1.2);
}


/* ════════════════════════════════════════════════════════════
   4. SCROLL ANIMATIONS (GSAP ScrollTrigger)
════════════════════════════════════════════════════════════ */
(function initScrollAnimations() {

  gsap.registerPlugin(ScrollTrigger);

  /* ── Section headers ───────────────────────────────── */
  gsap.utils.toArray('.section-header').forEach(el => {
    gsap.from(el, {
      opacity: 0, y: 50,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      }
    });
  });

  /* ── About bio + skills ────────────────────────────── */
  gsap.from('.about-bio', {
    opacity: 0, x: -60,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.about-bio',
      start: 'top 80%',
      once: true,
    }
  });

  gsap.from('.skills-panel', {
    opacity: 0, x: 60,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.skills-panel',
      start: 'top 80%',
      once: true,
    }
  });

  /* ── Skill bars fill on scroll ─────────────────────── */
  document.querySelectorAll('.skill-bar').forEach(bar => {
    ScrollTrigger.create({
      trigger: bar,
      start: 'top 90%',
      once: true,
      onEnter: () => bar.classList.add('animated'),
    });
  });

  /* ── Project cards stagger ─────────────────────────── */
  gsap.from('.project-card', {
    opacity: 0,
    y: 70,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#projects .grid',
      start: 'top 80%',
      once: true,
    }
  });

  /* ── Stats counters ────────────────────────────────── */
  document.querySelectorAll('.stat-number').forEach(el => {
    const target = parseInt(el.getAttribute('data-target'));
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate: function() {
            el.textContent = Math.round(this.targets()[0].val);
          }
        });
      }
    });
  });

  /* ── Stats cards ───────────────────────────────────── */
  gsap.from('.stat-card', {
    opacity: 0,
    y: 40,
    scale: 0.95,
    duration: 0.7,
    stagger: 0.1,
    ease: 'back.out(1.5)',
    scrollTrigger: {
      trigger: '#stats',
      start: 'top 80%',
      once: true,
    }
  });

  /* ── Contact section ───────────────────────────────── */
  gsap.from('.contact-info', {
    opacity: 0, x: -50,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 80%',
      once: true,
    }
  });
  gsap.from('.contact-form', {
    opacity: 0, x: 50,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 80%',
      once: true,
    }
  });

})();


/* ════════════════════════════════════════════════════════════
   5. PROJECT CARD 3D TILT EFFECT
════════════════════════════════════════════════════════════ */
(function initTiltEffect() {

  document.querySelectorAll('.project-card').forEach(card => {
    const inner = card.querySelector('.card-inner');
    let bounds;

    function getCardBounds() { bounds = card.getBoundingClientRect(); }

    card.addEventListener('mouseenter', () => {
      getCardBounds();
      gsap.to(inner, { boxShadow: '0 0 40px rgba(255,69,0,0.35)', duration: 0.3 });
    });

    card.addEventListener('mousemove', e => {
      if (!bounds) getCardBounds();
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;
      const cx = bounds.width  / 2;
      const cy = bounds.height / 2;
      const rotY =  ((x - cx) / cx) * 12; // max 12°
      const rotX = -((y - cy) / cy) * 8;  // max 8°

      gsap.to(inner, {
        rotateX: rotX,
        rotateY: rotY,
        transformPerspective: 1000,
        duration: 0.4,
        ease: 'power2.out',
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(inner, {
        rotateX: 0,
        rotateY: 0,
        boxShadow: '0 0 0 rgba(255,69,0,0)',
        duration: 0.6,
        ease: 'power3.out',
      });
    });
  });

})();


/* ════════════════════════════════════════════════════════════
   6. PARALLAX (hero grid + orb on mouse move)
════════════════════════════════════════════════════════════ */
(function initParallax() {

  const heroGrid = document.querySelector('.hero-grid');
  const heroOrb  = document.querySelector('.hero-orb');

  document.addEventListener('mousemove', e => {
    const rx = (e.clientX / window.innerWidth  - 0.5) * 2; // -1 to 1
    const ry = (e.clientY / window.innerHeight - 0.5) * 2;

    if (heroGrid) {
      gsap.to(heroGrid, {
        backgroundPositionX: `${rx * 20}px`,
        backgroundPositionY: `${ry * 20}px`,
        duration: 1.5,
        ease: 'power2.out',
      });
    }
    if (heroOrb) {
      gsap.to(heroOrb, {
        x: rx * 40,
        y: ry * 30,
        duration: 2,
        ease: 'power2.out',
      });
    }
  });

  // Scroll parallax for hero section
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: self => {
      gsap.set('.hero-name', { y: self.progress * -60 });
      gsap.set('.hero-sub',  { y: self.progress * -40 });
    }
  });

})();


/* ════════════════════════════════════════════════════════════
   7. NAVBAR — scroll state + mobile menu
════════════════════════════════════════════════════════════ */
(function initNavbar() {

  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');
  let menuOpen = false;

  // Sticky style on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  hamburger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('hidden', !menuOpen);
    gsap.fromTo(mobileMenu,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    );
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menuOpen = false;
      mobileMenu.classList.add('hidden');
    });
  });

})();


/* ════════════════════════════════════════════════════════════
   8. CONTACT FORM
════════════════════════════════════════════════════════════ */
(function initContactForm() {

  const form   = document.getElementById('contact-form');
  const status = document.getElementById('form-status');

  form.addEventListener('submit', e => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending...';
    btn.disabled    = true;

    // Simulate async send (replace with actual fetch/endpoint)
    setTimeout(() => {
      btn.textContent = 'Send Message 🔥';
      btn.disabled    = false;
      form.reset();
      status.classList.remove('hidden');
      gsap.from(status, { opacity: 0, y: -10, duration: 0.4 });
      setTimeout(() => status.classList.add('hidden'), 4000);
    }, 1200);
  });

  // Input focus animations
  form.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('focus', () => {
      gsap.to(input, {
        borderColor: '#FF4500',
        duration: 0.25,
      });
    });
    input.addEventListener('blur', () => {
      gsap.to(input, {
        borderColor: 'rgba(255,255,255,0.1)',
        duration: 0.25,
      });
    });
  });

})();


/* ════════════════════════════════════════════════════════════
   9. EMBER PARTICLES FLOATING ON HERO (CSS-driven)
════════════════════════════════════════════════════════════ */
(function spawnEmbers() {

  const hero = document.getElementById('hero');
  if (!hero) return;

  function createEmber() {
    const e = document.createElement('div');
    e.className = 'ember-particle';
    const size = 2 + Math.random() * 5;
    e.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * 30}%;
      animation-duration: ${2 + Math.random() * 3}s;
      animation-delay: ${Math.random() * 2}s;
    `;
    hero.appendChild(e);
    e.addEventListener('animationend', () => e.remove());
  }

  setInterval(createEmber, 300);

})();
