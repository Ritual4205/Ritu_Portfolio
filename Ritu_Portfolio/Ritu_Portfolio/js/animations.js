// Entrance animation, card tilt and the 3D data surface on the home page
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (window.gsap) gsap.from('main h1, .lead, .actions', { y: 24, opacity: 0, duration: .7, stagger: .12 });

  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(el => {
      const max = el.classList.contains('project') ? 1.5 : 6;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  const canvas = document.getElementById('scene');
  if (!canvas || !window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch { return; } // No WebGL: the page still works without the visual

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 100);
  camera.position.set(0, 5, 11);
  camera.lookAt(0, 0, 0);

  // A grid of data points that moves as a gentle wave
  const size = 45, pos = new Float32Array(size * size * 3);
  for (let i = 0; i < size * size; i++) {
    pos[i * 3] = (i % size - size / 2) * .4;
    pos[i * 3 + 2] = (Math.floor(i / size) - size / 2) * .4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x34d399, size: .055 }));
  scene.add(points);

  let mouse = 0;
  addEventListener('pointermove', e => { mouse = e.clientX / innerWidth - .5; });
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  renderer.setAnimationLoop(time => {
    for (let i = 0; i < size * size; i++) {
      const x = pos[i * 3], z = pos[i * 3 + 2];
      pos[i * 3 + 1] = Math.sin(x * .7 + time * .0008) * Math.cos(z * .6 + time * .0006) * .8 - 1.5;
    }
    geo.attributes.position.needsUpdate = true;
    points.rotation.y += (mouse * .6 - points.rotation.y) * .03;
    renderer.render(scene, camera);
  });
})();
