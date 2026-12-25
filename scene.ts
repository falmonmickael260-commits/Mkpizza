import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
export function mount(el: HTMLElement) {
  const mobile = matchMedia("(pointer:coarse)").matches;
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: !mobile,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.04, 1.04, 1.04, -1.04, 0.01, 8);
  camera.position.z = 4;
  const key = new T.DirectionalLight(0xffefd9, 1.55);
  scene.add(new T.AmbientLight(0xffffff, 2), key);
  let x = 0,
    y = 0,
    live = true,
    visible = true,
    model: T.Group | undefined,
    frame = 0,
    last = 0;
  function pointer(e: PointerEvent) {
    x = e.clientX / innerWidth - 0.5;
    y = e.clientY / innerHeight - 0.5;
  }
  function draw(t: number) {
    if (!model || !live || !visible) return;
    if (t - last < (mobile ? 40 : 32)) {
      frame = requestAnimationFrame(draw);
      return;
    }
    last = t;
    let s = Math.min(1, scrollY / innerHeight);
    model.rotation.x += (-0.28 + y * 0.32 - s * 0.48 - model.rotation.x) * 0.07;
    model.rotation.y += (0.12 + x * 0.36 - model.rotation.y) * 0.07;
    model.rotation.z = Math.sin(t * 0.00029) * 0.075 + s * 0.55;
    key.position.set(x * 3 - 1, 1 - y, 2);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(frame);
    draw(performance.now());
  });
  observer.observe(el);
  new GLTFLoader().load("/pizza.glb", (g) => {
    if (!live) return;
    model = g.scene;
    model.rotation.x = -0.28;
    scene.add(model);
    const n = Math.min(mobile ? 690 : 1150, el.clientWidth * devicePixelRatio);
    renderer.setSize(n, n, false);
    el.appendChild(renderer.domElement);
    draw(performance.now());
    window.addEventListener("pointermove", pointer);
  });
  return () => {
    live = false;
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", pointer);
    model?.traverse((m) => {
      if (m instanceof T.Mesh) {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      }
    });
    renderer.domElement.remove();
    renderer.dispose();
  };
}
