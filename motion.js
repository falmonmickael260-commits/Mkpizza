export function motion() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0;
  function scroll() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      let hero = document.querySelector(".hero");
      if (hero && scrollY < innerHeight * 1.5)
        hero.style.setProperty("--shift", scrollY * 0.2 + "px");
    });
  }
  let active;
  function move(e) {
    if (e.pointerType !== "mouse") return;
    let target = e.target.closest(".red,.circle");
    if (active && target !== active) active.style.translate = "";
    active = target;
    if (!target) return;
    let r = target.getBoundingClientRect();
    target.style.translate =
      (e.clientX - r.left - r.width / 2) * 0.07 +
      "px " +
      (e.clientY - r.top - r.height / 2) * 0.12 +
      "px";
  }
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("pointermove", move);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", scroll);
    document.removeEventListener("pointermove", move);
  };
}
