/* Cabina de DJ en 3D. Se engancha a window.DJBooth para la presentación. */
(function () {
  const canvas = document.getElementById("stage");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 40);
  const targetPos = new THREE.Vector3(0.2, 1.85, 5.6);
  const targetLook = new THREE.Vector3(0.05, 0.95, 0);
  const look = targetLook.clone();
  camera.position.copy(targetPos);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(
    new THREE.SphereGeometry(10, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x14141c, side: THREE.BackSide })
  ));
  const warmPanel = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 0.2), new THREE.MeshBasicMaterial({ color: 0xffd7a1 }));
  warmPanel.position.set(-4, 2.2, -3);
  const coolPanel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4, 0.2), new THREE.MeshBasicMaterial({ color: 0x9ff6ea }));
  coolPanel.position.set(4.2, 1.4, -2);
  const magPanel = new THREE.Mesh(new THREE.BoxGeometry(2, 2.4, 0.2), new THREE.MeshBasicMaterial({ color: 0xff4f9a }));
  magPanel.position.set(1.2, 3.4, -4);
  envScene.add(warmPanel, coolPanel, magPanel);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;

  scene.add(new THREE.AmbientLight(0xffffff, 0.18));
  const key = new THREE.DirectionalLight(0xfff4e5, 2.4);
  key.position.set(3.2, 6.5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 16;
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9fd4ff, 0.35);
  fill.position.set(-4, 3, 2);
  scene.add(fill);

  const goldLight = new THREE.PointLight(0xf0c36a, 6, 4.5, 2);
  goldLight.position.set(-1.2, 0.8, 0.8);
  const cyanLight = new THREE.PointLight(0x7af3e4, 5, 4.5, 2);
  cyanLight.position.set(1.3, 0.8, 0.8);
  const magLight = new THREE.PointLight(0xff4f9a, 2, 5, 2);
  magLight.position.set(0.2, 2.2, -0.4);
  scene.add(goldLight, cyanLight, magLight);

  const metal = new THREE.MeshStandardMaterial({ color: 0xd5d8de, metalness: 1, roughness: 0.22 });
  const blackMetal = new THREE.MeshStandardMaterial({ color: 0x1a1b22, metalness: 0.72, roughness: 0.32 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x101014, metalness: 0.15, roughness: 0.72 });
  const plastic = new THREE.MeshStandardMaterial({ color: 0x12131a, metalness: 0.45, roughness: 0.4 });

  function grooveTexture(hex) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#07070a";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 36; r < 248; r += 2) {
      ctx.strokeStyle = r % 8 === 0 ? "#3a3a44" : "#16161c";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(256, 256, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.arc(256, 256, 8, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeDeck(accent) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 1.22), plastic);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 64), metal);
    platter.position.y = 0.07;
    platter.castShadow = true;
    g.add(platter);

    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.012, 48), rubber);
    mat.position.y = 0.09;
    g.add(mat);

    const spin = new THREE.Group();
    spin.position.y = 0.1;
    const vinyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.47, 0.47, 0.012, 72),
      new THREE.MeshStandardMaterial({ map: grooveTexture(accent), metalness: 0.35, roughness: 0.28 })
    );
    spin.add(vinyl);
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.016, 32),
      new THREE.MeshStandardMaterial({ color: accent, metalness: 0.25, roughness: 0.4 })
    );
    label.position.y = 0.008;
    spin.add(label);
    g.add(spin);

    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 12), metal);
    spindle.position.y = 0.13;
    g.add(spindle);

    const arm = new THREE.Group();
    arm.position.set(0.58, 0.08, -0.38);
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.05, 20), metal);
    arm.add(pivot);
    const wand = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.018, 0.022), metal);
    wand.position.set(-0.2, 0.045, 0.05);
    wand.rotation.y = 0.55;
    arm.add(wand);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.05), blackMetal);
    head.position.set(-0.44, 0.04, 0.18);
    arm.add(head);
    g.add(arm);

    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.38), rubber);
    slot.position.set(0.7, 0.055, 0.05);
    g.add(slot);
    const fader = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.045), metal);
    fader.position.set(0.7, 0.075, -0.04);
    g.add(fader);

    g.userData.spin = spin;
    return g;
  }

  function makeSpeaker() {
    const g = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.92, 0.4), plastic);
    cab.castShadow = true;
    cab.receiveShadow = true;
    g.add(cab);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 28), metal);
    ring.position.set(0, -0.08, 0.21);
    g.add(ring);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.07, 28), rubber);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, -0.08, 0.2);
    g.add(cone);
    const dust = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), metal);
    dust.position.set(0, -0.08, 0.23);
    g.add(dust);
    const tweet = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), metal);
    tweet.rotation.x = Math.PI / 2;
    tweet.position.set(0, 0.28, 0.21);
    g.add(tweet);
    return g;
  }

  function makeMixer() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.72), plastic);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.02, 0.6), blackMetal);
    face.position.y = 0.07;
    g.add(face);
    for (let i = 0; i < 3; i++) {
      const x = -0.32 + i * 0.32;
      for (let k = 0; k < 3; k++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.03, 18), metal);
        knob.position.set(x, 0.09, -0.16 + k * 0.12);
        g.add(knob);
        const mark = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.02, 0.012), new THREE.MeshStandardMaterial({ color: 0x111, roughness: 0.4 }));
        mark.position.set(x + 0.012, 0.105, -0.16 + k * 0.12);
        g.add(mark);
      }
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.22), rubber);
      slot.position.set(x, 0.08, 0.2);
      g.add(slot);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.04), i === 1 ? metal : new THREE.MeshStandardMaterial({ color: 0xf0c36a, metalness: 0.6, roughness: 0.3 }));
      cap.position.set(x, 0.1, 0.16 + (i - 1) * 0.02);
      g.add(cap);
    }
    const xf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.04), rubber);
    xf.position.set(0, 0.08, 0.3);
    g.add(xf);
    const xcap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.055), metal);
    xcap.position.set(0.04, 0.1, 0.3);
    g.add(xcap);
    return g;
  }

  function makeCans() {
    const g = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.016, 10, 28, Math.PI), metal);
    band.rotation.z = Math.PI;
    band.position.y = 0.14;
    g.add(band);
    [-1, 1].forEach(function (side) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.045, 24), plastic);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.15, 0, 0);
      g.add(cup);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 20), rubber);
      pad.rotation.z = Math.PI / 2;
      pad.position.set(side * 0.175, 0, 0);
      g.add(pad);
    });
    return g;
  }

  function makeBall() {
    const g = new THREE.Group();
    const R = 0.34;
    const lat = 9;
    const lon = 16;
    const geo = new THREE.PlaneGeometry(0.11, 0.08);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 1,
      roughness: 0.04,
      envMapIntensity: 2.2
    });
    const mesh = new THREE.InstancedMesh(geo, mat, lat * lon);
    const dummy = new THREE.Object3D();
    let n = 0;
    for (let a = 0; a < lat; a++) {
      const phi = ((a + 0.5) / lat) * Math.PI;
      for (let b = 0; b < lon; b++) {
        const theta = (b / lon) * Math.PI * 2;
        const x = Math.sin(phi) * Math.cos(theta);
        const y = Math.cos(phi);
        const z = Math.sin(phi) * Math.sin(theta);
        dummy.position.set(x * R, y * R, z * R);
        dummy.lookAt(x * 2, y * 2, z * 2);
        dummy.updateMatrix();
        mesh.setMatrixAt(n++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    g.add(mesh);
    return g;
  }

  const booth = new THREE.Group();
  const deckL = makeDeck("#f0c36a");
  deckL.position.set(-1.2, 0, 0);
  const deckR = makeDeck("#7af3e4");
  deckR.position.set(1.2, 0, 0);
  const mixer = makeMixer();
  mixer.position.set(0, 0, 0.18);
  const spkL = makeSpeaker();
  spkL.position.set(-2.15, 0.46, -0.25);
  spkL.rotation.y = 0.28;
  const spkR = makeSpeaker();
  spkR.position.set(2.15, 0.46, -0.25);
  spkR.rotation.y = -0.28;
  const cans = makeCans();
  cans.position.set(0.15, 0.16, -0.15);
  cans.rotation.y = -0.4;
  const ball = makeBall();
  ball.position.set(1.85, 1.55, -0.7);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.7, 6), metal);
  wire.position.set(1.85, 2.05, -0.7);
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.08, 2.05),
    new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.55, roughness: 0.22 })
  );
  table.position.y = -0.09;
  table.receiveShadow = true;
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(6.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x07070b, metalness: 0.15, roughness: 0.72 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.14;
  floor.receiveShadow = true;

  booth.add(deckL, deckR, mixer, spkL, spkR, cans, ball, wire, table);
  scene.add(booth, floor);

  const shots = {
    intro: [
      { pos: [0.2, 1.85, 5.6], look: [0.05, 0.95, 0] },
      { pos: [0.0, 1.9, 5.2], look: [0.0, 1.05, 0] },
      { pos: [0.3, 2.05, 5.4], look: [0.1, 1.05, 0] }
    ],
    disco: [
      { pos: [-2.15, 1.35, 2.5], look: [-0.7, 1.15, 0] },
      { pos: [-1.4, 1.55, 3.3], look: [-0.35, 1.2, 0] },
      { pos: [-1.85, 1.42, 2.85], look: [-0.55, 1.18, 0] }
    ],
    bridge: [
      { pos: [0.05, 1.9, 5.3], look: [0.1, 1.0, 0] },
      { pos: [0, 2.0, 6.1], look: [0, 1.0, 0] }
    ],
    parallel: [
      { pos: [2.2, 1.35, 2.55], look: [0.75, 1.15, 0] },
      { pos: [1.15, 1.5, 2.9], look: [0.15, 1.25, 0.05] },
      { pos: [2.05, 1.5, 3.05], look: [0.85, 1.25, 0] }
    ]
  };

  let speedL = 1.6;
  let speedR = 1.6;
  const clock = new THREE.Clock();

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", resize);

  window.DJBooth = {
    setSlide: function (index, theme) {
      const pool = shots[theme] || shots.intro;
      const shot = pool[Math.abs(index) % pool.length];
      targetPos.set(shot.pos[0], shot.pos[1], shot.pos[2]);
      targetLook.set(shot.look[0], shot.look[1], shot.look[2]);
      const disco = theme === "disco";
      const parallel = theme === "parallel";
      speedL = parallel ? 0.35 : 2.5;
      speedR = disco ? 0.35 : 2.8;
      goldLight.intensity = parallel ? 1.2 : 8;
      cyanLight.intensity = disco ? 1.1 : 7.5;
      magLight.intensity = parallel ? 4.5 : 1.4;
    }
  };

  window.DJBooth.setSlide(0, "intro");

  (function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    deckL.userData.spin.rotation.y += dt * speedL;
    deckR.userData.spin.rotation.y += dt * speedR;
    ball.rotation.y += dt * 0.35;
    camera.position.lerp(targetPos, 0.045);
    look.lerp(targetLook, 0.045);
    camera.lookAt(look);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  })();
})();
