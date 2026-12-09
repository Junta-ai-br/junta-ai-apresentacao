const reduced = matchMedia("(prefers-reduced-motion: reduce)");
async function start() {
  if (reduced.matches) {
    document.body.classList.add("static-background");
    return;
  }
  try {
    const THREE =
      await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");

    const canvas = document.getElementById("bg");
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, innerWidth < 900 ? 1.25 : 2),
    );
    renderer.setSize(innerWidth, innerHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0d12, 0.03);
    const camera = new THREE.PerspectiveCamera(
      55,
      innerWidth / innerHeight,
      0.1,
      200,
    );
    camera.position.set(0, 0, 18);

    const PURPLE = 0x7c4dff,
      PURPLE2 = 0xa78bfa,
      TEAL = 0x2dd4bf;

    function dotTexture() {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.3, "rgba(255,255,255,.55)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }
    const tex = dotTexture();

    // Campo de partículas
    const N = innerWidth < 900 ? 450 : 1800;
    const pos = new Float32Array(N * 3),
      col = new Float32Array(N * 3),
      seed = new Float32Array(N);
    const palette = [
      new THREE.Color(PURPLE),
      new THREE.Color(PURPLE2),
      new THREE.Color(TEAL),
    ];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 5;
      const c =
        Math.random() < 0.15
          ? palette[2]
          : palette[Math.random() < 0.5 ? 0 : 1];
      col.set([c.r, c.g, c.b], i * 3);
      seed[i] = Math.random() * Math.PI * 2;
    }
    const basePos = pos.slice();
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.12,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Núcleo
    const core = new THREE.Group();
    scene.add(core);
    const icoMat = new THREE.MeshBasicMaterial({
      color: PURPLE,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(3, 1), icoMat);
    const innerMat = new THREE.PointsMaterial({
      color: PURPLE2,
      size: 0.09,
      map: tex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const inner = new THREE.Points(
      new THREE.IcosahedronGeometry(2.1, 4),
      innerMat,
    );
    core.add(ico, inner);

    // Órbita com "moedas"
    const orbit = new THREE.Group();
    orbit.rotation.x = Math.PI * 0.42;
    orbit.rotation.y = 0.25;
    core.add(orbit);
    const ringMat = new THREE.MeshBasicMaterial({
      color: TEAL,
      transparent: true,
      opacity: 0.5,
    });
    orbit.add(
      new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.012, 8, 240), ringMat),
    );
    const spin = new THREE.Group();
    orbit.add(spin);
    const coinMats = [];
    for (let i = 0; i < 9; i++) {
      const m = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? TEAL : PURPLE2,
        transparent: true,
        opacity: 0.95,
      });
      coinMats.push(m);
      const coin = new THREE.Mesh(
        new THREE.SphereGeometry(i % 3 === 0 ? 0.14 : 0.09, 16, 16),
        m,
      );
      const a = (i / 9) * Math.PI * 2;
      coin.position.set(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0);
      spin.add(coin);
    }

    // Linha de tendência (referência ao logo)
    const T = 90,
      tPts = [];
    for (let i = 0; i < T; i++) {
      const x = -16 + i * (32 / (T - 1));
      const y =
        -7.5 + i * 0.055 + Math.sin(i * 0.45) * 0.55 + Math.sin(i * 0.13) * 0.4;
      tPts.push(new THREE.Vector3(x, y, -8));
    }
    const tGeo = new THREE.BufferGeometry().setFromPoints(tPts);
    const tMat = new THREE.LineBasicMaterial({
      color: TEAL,
      transparent: true,
      opacity: 0.35,
    });
    scene.add(new THREE.Line(tGeo, tMat));

    const mats = [
      [icoMat, 0.45],
      [innerMat, 0.9],
      [ringMat, 0.5],
      ...coinMats.map((m) => [m, 0.95]),
    ];

    // Estado do núcleo por slide
    const academicStates = [
      { x: 6.4, y: 0.2, z: 0, s: 1.15, o: 1 },
      { x: 9, y: 3, z: -4, s: 0.8, o: 0.5 },
      { x: 9.5, y: -4, z: -5, s: 0.8, o: 0.4 },
      { x: 0, y: -7.5, z: -6, s: 1.3, o: 0.4 },
      { x: 0, y: 0, z: -2, s: 1.55, o: 0.9, pulse: true },
      { x: 11, y: -5, z: -7, s: 0.65, o: 0.12 },
      { x: 0, y: 0.5, z: -4, s: 1.25, o: 0.7 },
    ];
    const states = document.body.classList.contains("investor")
      ? Array.from(
          { length: 15 },
          (_, i) => academicStates[i === 0 ? 0 : i === 14 ? 6 : 1 + (i % 5)],
        )
      : academicStates;
    const keys = ["x", "y", "z", "s", "o"];
    const startIdx = Reveal.isReady() ? Reveal.getIndices().h : 0;
    let target = states[startIdx] || states[0];
    const cur = { ...target };
    const setTarget = (i) => {
      target = states[i] || states[0];
    };
    Reveal.on("ready", (e) => setTarget(e.indexh));
    Reveal.on("slidechanged", (e) => setTarget(e.indexh));

    let mx = 0,
      my = 0;
    addEventListener("pointermove", (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    });
    addEventListener("resize", () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });

    const clock = new THREE.Clock();
    let animationId;
    function tick() {
      if (document.hidden || reduced.matches) {
        animationId = null;
        return;
      }
      const t = clock.getElapsedTime();
      keys.forEach((k) => (cur[k] += (target[k] - cur[k]) * 0.04));

      core.position.set(cur.x, cur.y + Math.sin(t * 0.6) * 0.25, cur.z);
      core.scale.setScalar(
        cur.s * (target.pulse ? 1 + Math.sin(t * 2.4) * 0.04 : 1),
      );
      ico.rotation.set(t * 0.12, t * 0.18, 0);
      inner.rotation.y = -t * 0.1;
      spin.rotation.z = t * 0.35;
      mats.forEach(([m, b]) => (m.opacity = b * cur.o));

      for (let i = 0; i < N; i++)
        pos[i * 3 + 1] =
          basePos[i * 3 + 1] + Math.sin(t * 0.4 + seed[i]) * 0.35;
      pGeo.attributes.position.needsUpdate = true;
      particles.rotation.y = t * 0.015;

      tGeo.setDrawRange(0, Math.min(T, Math.floor((t * 14) % (T + 45))));

      camera.position.x += (mx * 1.6 - camera.position.x) * 0.03;
      camera.position.y += (-my * 1.0 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !animationId) tick();
    });
    const motion = () => {
      document.body.classList.toggle("static-background", reduced.matches);
      if (!reduced.matches && !animationId) tick();
    };
    reduced.addEventListener("change", motion);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      document.body.classList.add("static-background");
      cancelAnimationFrame(animationId);
      animationId = null;
    });
    tick();
  } catch {
    document.body.classList.add("static-background");
  }
}
start();
