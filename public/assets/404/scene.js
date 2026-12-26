/* Scene. Timeline: dark + sound, then red, clouds, cubes, then the 404 */
try {
  const T = THREE, TITLE = 5.6, N = 44;
  const ease = x => x * x * (3 - 2 * x);
  const ramp = (a, b, t) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
  const dbg = /[?&]fps/.test(location.search);
  const baseScale = Math.min(devicePixelRatio, 1.25);
  let scale = baseScale;
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(scale);
  body.prepend(renderer.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 400);
  cam.rotation.order = 'YXZ';
  scene.fog = new T.FogExp2(0x0c0102, 0.018);

  const sky = { t: { value: 0 }, aspect: { value: 1 }, travel: { value: 0 }, red: { value: 0 }, cloud: { value: 0 }, ctr: { value: new T.Vector2(0.5, 0.5) } };
  const storm = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: sky, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      uniform float t,aspect,travel,red,cloud; uniform vec2 ctr; varying vec2 v;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p,float per){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        float a=mod(i.x,per),b=mod(i.x+1.,per);
        return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);
      }
      float fbm(vec2 p,int oct){float s=0.,a=.5,per=6.;for(int i=0;i<5;i++){if(i>=oct)break;s+=a*n(p,per);p=p*2.+vec2(3.7,17.);per*=2.;a*=.5;}return s;}
      void main(){
        vec2 q=(v-ctr)*vec2(aspect,1.);
        float r=length(q)+1e-4;
        float u=atan(q.y,q.x+1e-5)*.95493;
        vec2 p=vec2(u+t*.05,1./(r+.1)*1.1+travel);
        float w=fbm(p*vec2(1.,.6),3);
        float c=fbm(p+vec2(w,w*1.6),4);
        vec3 col=mix(vec3(.03,0.,0.),vec3(.45,.02,.04),smoothstep(.3,.7,c)*cloud)+vec3(.5,.06,.02)*smoothstep(.66,.9,c)*cloud;
        col*=smoothstep(.02,.5,r);
        col+=vec3(.25,.01,.01)*exp(-r*7.);
        col*=red;
        gl_FragColor=vec4(col*max(0.,1.-r*r*.55),1.);
      }`
  }));
  storm.frustumCulled = false;
  storm.renderOrder = -1;
  const lamp = new T.PointLight(0xff3322, 1.8, 70);
  cam.add(lamp);
  scene.add(cam, storm, new T.AmbientLight(0x662828, 1));

  const ring = (min, max) => { const a = rand(0, 6.283), r = rand(min, max); return [Math.cos(a) * r, Math.sin(a) * r]; };
  // Cube faces fade in and out on their own: solid, ghost, a few solid faces, or a single solid face.
  const retarget = (u, t) => {
    const r = Math.random(), solo = Math.random() * 6 | 0;
    u.goal = [0, 1, 2, 3, 4, 5].map(f => r < 0.2 ? 0.95 : r < 0.4 ? 0.04 : r < 0.7 ? (Math.random() < 0.5 ? 0.95 : 0.02) : (f === solo ? 0.95 : 0.02));
    u.until = t + rand(1.2, 3.5);
  };

  /* All cubes are ONE instanced mesh (one draw call). Each face's opacity and the glowing edges are done in the shader. */
  const bg = new T.BoxGeometry(1, 1, 1);
  bg.setAttribute('faceId', new T.BufferAttribute(Float32Array.from({ length: 24 }, (_, i) => i >> 2), 1));
  bg.setAttribute('fuv', bg.attributes.uv.clone());
  const mk = k => { const a = new T.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(T.DynamicDrawUsage); return a; };
  const fa0 = mk(3), fa1 = mk(3), ia = mk(2);
  bg.setAttribute('fa0', fa0); bg.setAttribute('fa1', fa1); bg.setAttribute('ia', ia);
  const cubeMat = new T.MeshStandardMaterial({ color: 0x3a0a0c, roughness: 0.5, metalness: 0.3, transparent: true, side: T.DoubleSide, depthWrite: false });
  cubeMat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float faceId; attribute vec2 fuv; attribute vec3 fa0; attribute vec3 fa1; attribute vec2 ia;
        varying float vA; varying vec2 vF; varying vec2 vI;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vA = faceId < 2.5 ? (faceId < .5 ? fa0.x : faceId < 1.5 ? fa0.y : fa0.z) : (faceId < 3.5 ? fa1.x : faceId < 4.5 ? fa1.y : fa1.z);
        vF = fuv; vI = ia;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vA; varying vec2 vF; varying vec2 vI;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.a = vA;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vI.y * vec3(.7, .09, .13);`)
      .replace('#include <fog_fragment>', `
        float e = min(min(vF.x, 1. - vF.x), min(vF.y, 1. - vF.y));
        float rim = (1. - smoothstep(0., .035, e)) * vI.x;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(.77, .09, .12), vec3(1., .35, .35), vI.y), rim);
        gl_FragColor.a = max(gl_FragColor.a, rim);
        #include <fog_fragment>`);
  };
  const cubes = new T.InstancedMesh(bg, cubeMat, N);
  cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  cubes.frustumCulled = false;
  cubes.renderOrder = 1;
  scene.add(cubes);
  const dummy = new T.Object3D();
  const cu = Array.from({ length: N }, (_, i) => {
    const u = { s: rand(0.8, 3.4), v: rand(18, 34), rot: [rand(0, 6), rand(0, 6), rand(0, 6)], spin: [rand(-1, 1), rand(-1, 1), rand(-1, 1)], on: 3 + i * 0.04, glow: Math.random() < 0.18 ? 1 : 0 };
    [u.x, u.y] = ring(3, 16); u.z = rand(-150, 6);
    retarget(u, 0);
    u.cur = u.goal.slice();
    return u;
  });

  /* cloud puffs */
  const pc = document.createElement('canvas'); pc.width = pc.height = 128;
  const pctx = pc.getContext('2d'), pg = pctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  pg.addColorStop(0, 'rgba(255,255,255,.9)'); pg.addColorStop(1, 'rgba(255,255,255,0)');
  pctx.fillStyle = pg; pctx.fillRect(0, 0, 128, 128);
  const puff = new T.CanvasTexture(pc);
  const puffs = Array.from({ length: 22 }, () => {
    const m = new T.Sprite(new T.SpriteMaterial({ map: puff, color: 0xb01c1c, transparent: true, depthWrite: false, opacity: 0 }));
    m.scale.setScalar(rand(14, 30));
    m.userData = { v: rand(14, 26), base: rand(0.1, 0.24) };
    [m.position.x, m.position.y] = ring(0, 14); m.position.z = rand(-150, 6);
    scene.add(m);
    return m;
  });

  /* static: grain clipped to the glyphs of the 404 only (a CSS background clipped to the text) */
  const stage = $('.stage'), slam = $('.slam');
  const tile = document.createElement('canvas'); tile.width = tile.height = 128;
  const tctx = tile.getContext('2d'), timg = tctx.createImageData(128, 128);
  for (let i = 0; i < timg.data.length; i += 4) { timg.data[i] = timg.data[i + 1] = timg.data[i + 2] = Math.random() * 255; timg.data[i + 3] = 255; }
  tctx.putImageData(timg, 0, 0);
  document.documentElement.style.setProperty('--noise', `url(${tile.toDataURL()})`);

  /* frame rate: adaptive resolution keeps it near or above 60 fps; open the page with ?fps to see the meter */
  let meter;
  if (dbg) {
    meter = document.createElement('div');
    meter.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9;font:12px monospace;color:#9f9;background:#000a;padding:4px 8px;text-shadow:none';
    body.append(meter);
  }
  let aspect = 1, tx = 0, ty = 0, mx = 0, my = 0;
  const size = () => {
    aspect = innerWidth / innerHeight;
    renderer.setPixelRatio(scale);
    renderer.setSize(innerWidth, innerHeight);
    cam.aspect = aspect; cam.updateProjectionMatrix();
    sky.aspect.value = aspect;
  };

  let t0 = null, last = 0, prev = 0, travel = 0, shake = 0, nextBurst = TITLE + 1.8, lastAdj = 0;
  let slow = 0, swelled = false, s2 = false, titled = false, n = 0, acc = 0, jsAcc = 0, renAcc = 0, cnt = 0;
  let burst = { kind: 0, from: 0, until: 0, dx: 0, dy: 0 };
  // glitch bursts on the 404: 0 jitter, 1 teleport across the viewport, 2 lunge at the camera
  const startBurst = (kind, t) => {
    burst = { kind, from: t, until: t + (kind === 2 ? 0.35 : rand(0.18, 0.5)), dx: rand(-28, 28), dy: rand(-18, 18) };
    if (kind === 2) shake = 1;
    nextBurst = t + rand(1.8, 4.5);
  };

  const frame = now => {
    const j0 = performance.now();
    if (dbg) window.__n = (window.__n || 0) + 1;
    if (t0 === null) t0 = now;
    const s = now / 1000, t = calm ? 99 : (now - t0) / 1000;
    const raw = prev ? now - prev : 16.7; prev = now;
    const dt = calm ? 0 : Math.min(s - last, 0.05); last = s;

    sky.red.value = ramp(0.4, 2.6, t);
    sky.cloud.value = ramp(1.6, 4.4, t);
    const surge = t > TITLE ? 3 * Math.exp(-(t - TITLE) * 2.2) : 0;
    const speed = calm ? 0 : 0.35 + 0.65 * ramp(0.4, 4.5, t) + surge;
    travel += dt * speed * 0.55;
    sky.travel.value = travel;
    sky.t.value = calm ? 0 : s;

    cu.forEach((u, i) => {
      u.z += u.v * dt * speed;
      if (u.z > 6) { [u.x, u.y] = ring(3, 16); u.z = rand(-160, -135); }
      for (let a = 0; a < 3; a++) u.rot[a] += u.spin[a] * dt;
      const appear = ramp(u.on, u.on + 1.2, t);
      if (t > u.until) retarget(u, t);
      for (let f = 0; f < 6; f++) u.cur[f] += (u.goal[f] - u.cur[f]) * Math.min(1, dt * 4);
      const k = i * 3;
      for (let f = 0; f < 3; f++) { fa0.array[k + f] = u.cur[f] * appear; fa1.array[k + f] = u.cur[3 + f] * appear; }
      ia.array[i * 2] = appear; ia.array[i * 2 + 1] = u.glow;
      dummy.position.set(u.x, u.y, u.z);
      dummy.rotation.set(u.rot[0], u.rot[1], u.rot[2]);
      dummy.scale.setScalar(appear > 0 && u.z > -118 ? u.s : 0);
      dummy.updateMatrix();
      cubes.setMatrixAt(i, dummy.matrix);
    });
    fa0.needsUpdate = fa1.needsUpdate = ia.needsUpdate = cubes.instanceMatrix.needsUpdate = true;

    puffs.forEach(m => {
      const u = m.userData;
      m.position.z += u.v * dt * speed;
      if (m.position.z > 6) { [m.position.x, m.position.y] = ring(0, 14); m.position.z = rand(-160, -135); }
      const z = m.position.z;
      m.material.opacity = u.base * sky.cloud.value * Math.max(0, Math.min(1, (-z - 6) / 18, (160 + z) / 30));
      m.visible = m.material.opacity > 0.004;
    });

    if (!s2 && t >= 3.2) { s2 = true; body.classList.add('s2'); }
    if (!swelled && t >= 2.6) { swelled = true; if (!calm) whoosh(2.8); }
    if (!titled && t >= TITLE) {                    // the 404 arrives
      titled = true;
      body.classList.add('s2', 's3');
      if (!calm) { hit(80, 1, 1.4); rumble(300, 0.8, 1.8); startBurst(2, t); }
    }

    mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
    if (titled && !calm) {
      const on = t < burst.until, k = burst.kind, u = t - burst.from;
      let x = Math.sin(t * 0.7) * 1.2, y = Math.cos(t * 0.5), sc = 1 + 0.02 * Math.sin(t * 1.3), sk = 0, gone = false;
      if (on) {
        if (k === 0) { x += rand(-2, 2); y += rand(-1.5, 1.5); sk = rand(-7, 7); }
        else if (k === 1) { x += burst.dx + rand(-1, 1); y += burst.dy; }
        else { sc *= 1 + 0.5 * Math.exp(-u * 6); x += rand(-2, 2); y += rand(-2, 2); }
        gone = k !== 2 && u > 0.08 && u < 0.16;
      } else if (t > nextBurst) startBurst(Math.random() < 0.35 ? 1 : Math.random() < 0.5 ? 2 : 0, t);
      stage.style.transform = `translate(-50%,-50%) translate(${x}vw,${y}vh) scale(${sc}) skewX(${sk}deg)`;
      stage.style.opacity = gone ? 0 : 1;
      slam.style.textShadow = on ? '-7px 0 #f00, 7px 0 #0ef' : '';
      if (n++ % 2 === 0) {                          // the grain shuffles, harder during a burst
        slam.style.setProperty('--nx', rand(0, 128) + 'px');
        slam.style.setProperty('--ny', rand(0, 128) + 'px');
        slam.style.setProperty('--sa', on ? 0.65 : 0.12);
      }
    }

    // the flow follows the mouse: the vanishing point drifts towards the cursor
    const yaw = mx * 0.6, pitch = my * 0.4;
    sky.ctr.value.set(0.5 + 0.5 * Math.tan(yaw) / (Math.cos(pitch) * 0.4663 * aspect), 0.5 - 0.5 * Math.tan(pitch) / 0.4663);
    shake *= 0.9;
    cam.position.set((Math.random() - 0.5) * shake * 0.5, (Math.random() - 0.5) * shake * 0.5, 0);
    cam.rotation.set(pitch, yaw, 0);
    const r0 = performance.now();
    renderer.render(scene, cam);
    const r1 = performance.now();

    if (t > 1.5 && raw < 500) {
      acc += raw; jsAcc += r0 - j0; renAcc += r1 - r0;
      if (++cnt >= 3 && acc >= 800) {
        const avg = acc / cnt;
        slow = avg > 18.5 ? slow + 1 : 0;
        if (slow >= 2 && scale > 0.5 && now - lastAdj > 1000) { scale = Math.max(0.5, scale * 0.8); lastAdj = now; slow = 0; size(); }
        if (dbg) {
          window.__fps = { fps: 1000 / avg, js: jsAcc / cnt, render: renAcc / cnt, scale, calls: renderer.info.render.calls };
          meter.textContent = `${(1000 / avg).toFixed(0)} fps | js ${(jsAcc / cnt).toFixed(1)} ms | draw ${(renAcc / cnt).toFixed(1)} ms | res x${scale.toFixed(2)} | ${renderer.info.render.calls} calls`;
        }
        acc = jsAcc = renAcc = cnt = 0;
      }
    }
    requestAnimationFrame(frame);
  };

  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
  addEventListener('resize', size);
  size();
  renderer.compile(scene, cam);   // build every shader up front so nothing stutters later
  requestAnimationFrame(frame);
} catch (err) {
  console.error(err);
  body.classList.add('s2', 's3');   // no WebGL or CDN: still show the 404
}
