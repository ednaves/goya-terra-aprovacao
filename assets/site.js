// Goya Terra — comportamento do site (sem dependências)
document.documentElement.classList.add("js");
const reduzMov = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouseFino = matchMedia("(hover: hover) and (pointer: fine)").matches;

// ---------- Menu: suspenso no computador, tela cheia no celular ----------
const botaoMenu = document.querySelector(".topo-menu"), menu = document.getElementById("menuCheio"), mais = document.querySelector(".topo-mais");
const celular = matchMedia("(max-width: 760px)");
if (botaoMenu && menu) {
  const fecha = () => { botaoMenu.setAttribute("aria-expanded", "false"); mais?.classList.remove("aberto"); menu.classList.remove("aberto"); document.body.classList.remove("menu-aberto"); setTimeout(() => { if (!menu.classList.contains("aberto")) menu.hidden = true; }, 350); };
  botaoMenu.addEventListener("click", () => {
    if (botaoMenu.getAttribute("aria-expanded") === "true") return fecha();
    botaoMenu.setAttribute("aria-expanded", "true");
    if (celular.matches) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("aberto")); document.body.classList.add("menu-aberto"); }
    else mais?.classList.add("aberto");
  });
  menu.addEventListener("click", e => { if (e.target.closest("a")) fecha(); });
  mais?.addEventListener("mouseleave", () => { if (!celular.matches && mais.classList.contains("aberto")) fecha(); });
  document.addEventListener("click", e => { if (mais?.classList.contains("aberto") && !e.target.closest(".topo-mais")) fecha(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && botaoMenu.getAttribute("aria-expanded") === "true") { fecha(); botaoMenu.focus(); } });
  celular.addEventListener("change", fecha);
}

// ---------- WhatsApp com mensagem pronta conforme a página ----------
{
  const n = document.body.dataset.wa, msg = document.body.dataset.waMsg;
  if (n && msg) document.querySelectorAll('.wa, [data-wa-link]').forEach(a => a.href = `https://wa.me/${n}?text=${encodeURIComponent(msg)}`);
}

// ---------- Imagens entram suavemente ao rolar ----------
{
  const io = "IntersectionObserver" in window && !reduzMov ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" }) : null;
  document.querySelectorAll(".rv-img").forEach(el => io ? io.observe(el) : el.classList.add("in"));
}

// ---------- Lista de projetos: filtro, lista/grade e foto ao passar o mouse ----------
document.querySelectorAll(".projetos").forEach(sec => {
  const itens = sec.querySelectorAll(".indice li[data-tipo], .grade li[data-tipo]");
  sec.querySelectorAll(".filtro button").forEach(b => b.addEventListener("click", () => {
    sec.querySelectorAll(".filtro button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const tipo = b.dataset.tipo;
    itens.forEach(li => li.hidden = !!tipo && li.dataset.tipo !== tipo);
  }));
  const chave = "goya-vista2-" + (celular.matches ? "m" : "d");
  const aplica = v => { sec.dataset.vista = v; sec.querySelectorAll(".vistas button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.vista === v))); };
  let salvo = null; try { salvo = localStorage.getItem(chave); } catch {}
  if (celular.matches) aplica("grade"); // no celular só existe a grade
  else if (salvo) aplica(salvo); // a grade (com fotos) é o padrão
  celular.addEventListener?.("change", e => { if (e.matches) aplica("grade"); });
  sec.querySelectorAll(".vistas button").forEach(b => b.addEventListener("click", () => {
    aplica(b.dataset.vista); try { localStorage.setItem(chave, b.dataset.vista); } catch {}
  }));

  const caixa = sec.querySelector(".hover-foto");
  if (!caixa || !mouseFino) return;
  const img = caixa.querySelector("img");
  let x = 0, y = 0, cx = 0, cy = 0, ativo = false, raf = 0;
  const anda = () => { cx += (x - cx) * .16; cy += (y - cy) * .16; caixa.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${ativo ? 1 : .92})`; raf = ativo || Math.abs(x - cx) > .5 ? requestAnimationFrame(anda) : 0; };
  sec.querySelectorAll(".indice a[data-foto]").forEach(a => {
    a.addEventListener("mouseenter", e => {
      img.src = a.dataset.foto; if (!ativo) { cx = x = e.clientX + 180; cy = y = e.clientY; }
      ativo = true; caixa.classList.add("on"); if (!raf) raf = requestAnimationFrame(anda);
    });
    a.addEventListener("mouseleave", () => { ativo = false; caixa.classList.remove("on"); });
  });
  sec.addEventListener("mousemove", e => { x = e.clientX + 180; y = e.clientY; if (ativo && !raf) raf = requestAnimationFrame(anda); });
});

// ---------- Galeria do projeto (tela cheia) ----------
{
  const lb = document.querySelector(".lb"), botoes = [...document.querySelectorAll(".g-abre")];
  if (lb && botoes.length) {
    const img = lb.querySelector("img"), n = lb.querySelector(".lb-n");
    let i = 0, volta = null;
    const mostra = k => { i = (k + botoes.length) % botoes.length; img.src = botoes[i].dataset.src; img.alt = botoes[i].querySelector("img")?.alt || ""; n.textContent = `${i + 1} / ${botoes.length}`; };
    const abre = k => { volta = document.activeElement; mostra(k); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-x").focus(); };
    const fecha = () => { lb.hidden = true; document.body.style.overflow = ""; volta?.focus(); };
    botoes.forEach((b, k) => b.addEventListener("click", () => abre(k)));
    lb.querySelector(".lb-x").addEventListener("click", fecha);
    lb.querySelector(".lb-ant").addEventListener("click", () => mostra(i - 1));
    lb.querySelector(".lb-seg").addEventListener("click", () => mostra(i + 1));
    lb.addEventListener("click", e => { if (e.target === lb) fecha(); });
    addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") fecha(); else if (e.key === "ArrowLeft") mostra(i - 1); else if (e.key === "ArrowRight") mostra(i + 1);
    });
    let tx = 0;
    lb.addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
    lb.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) mostra(i + (d < 0 ? 1 : -1)); });
  }
}

// ---------- Cursor: o ponto do logo, que cresce sobre links e projetos ----------
if (mouseFino && !reduzMov) {
  const c = document.querySelector(".cursor");
  if (c) {
    const span = c.querySelector("span");
    document.body.classList.add("tem-cursor");
    let x = -100, y = -100, cx = -100, cy = -100;
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    addEventListener("mouseover", e => {
      const alvo = e.target.closest("a, button, summary, input, select, textarea, label");
      const rot = e.target.closest("[data-cursor]");
      if (rot) span.textContent = rot.dataset.cursor;
      c.classList.toggle("ver", !!rot);
      c.classList.toggle("c-link", !!alvo && !rot);
      c.classList.toggle("esconde", !!e.target.closest("input, textarea, select, .lb"));
      confereFundo(e.target);
    });
    // Sobre fundo terracota o ponto fica creme, para não sumir
    const confereFundo = el => {
      let cor = "";
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        const b = getComputedStyle(n).backgroundColor;
        if (b && b !== "transparent" && !/rgba\(.*,\s*0\)$/.test(b)) { cor = b; break; }
      }
      c.classList.toggle("claro", cor.replace(/\s/g, "") === "rgb(167,72,42)");
    };
    let pendente = false;
    addEventListener("scroll", () => {
      if (pendente) return; pendente = true;
      requestAnimationFrame(() => { pendente = false; const el = document.elementFromPoint(x, y); if (el) confereFundo(el); });
    }, { passive: true });
    document.addEventListener("mouseleave", () => c.classList.add("esconde"));
    document.addEventListener("mouseenter", () => c.classList.remove("esconde"));
  }
}

// ---------- Banner de projetos da home: troca sozinho, o traço embaixo marca o tempo ----------
document.querySelectorAll("[data-banner]").forEach(b => {
  const slides = [...b.querySelectorAll(".slide")], legs = [...b.querySelectorAll(".b-leg")], tracos = [...b.querySelectorAll(".banner-traco button")];
  const num = b.querySelector(".banner-n span");
  if (slides.length < 2) return;
  // as fotos seguintes só carregam depois que a página abriu (a primeira tela fica mais leve)
  const carrega = () => b.querySelectorAll("[data-src], [data-srcset]").forEach(el => { if (el.dataset.srcset) el.srcset = el.dataset.srcset; if (el.dataset.src) el.src = el.dataset.src; });
  document.readyState === "complete" ? setTimeout(carrega, 300) : addEventListener("load", () => setTimeout(carrega, 300));
  let i = 0, timer = 0;
  const dur = parseFloat(getComputedStyle(b).getPropertyValue("--dur")) * 1000 || 6000;
  const vai = k => {
    i = (k + slides.length) % slides.length;
    slides.forEach((s, n) => { s.classList.toggle("ativo", n === i); s.toggleAttribute("aria-hidden", n !== i); s.tabIndex = n === i ? 0 : -1; });
    legs.forEach((l, n) => l.classList.toggle("ativo", n === i));
    tracos.forEach((t, n) => { t.setAttribute("aria-selected", String(n === i)); t.classList.toggle("feito", n < i); const f = t.querySelector("i"); f.style.animation = "none"; f.offsetWidth; f.style.animation = ""; });
    num.textContent = String(i + 1).padStart(2, "0");
    agenda();
  };
  const agenda = () => { clearTimeout(timer); if (!reduzMov && !b.classList.contains("pausa")) timer = setTimeout(() => vai(i + 1), dur); };
  tracos.forEach((t, n) => t.addEventListener("click", () => vai(n)));
  let tx = 0;
  b.addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
  b.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) vai(i + (d < 0 ? 1 : -1)); });
  document.addEventListener("visibilitychange", () => document.hidden ? clearTimeout(timer) : agenda());
  if (reduzMov) b.classList.add("pausa");
  agenda();
});

// ---------- Números contam ao aparecer ----------
if (!reduzMov && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, fim = +el.dataset.conta, t0 = performance.now(), d = 1400;
    const passo = t => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
    el.textContent = "0"; requestAnimationFrame(passo);
  }), { threshold: .6 });
  document.querySelectorAll("[data-conta]").forEach(el => io.observe(el));
}

// ---------- Carrossel de depoimentos: setas, arrastar com o mouse, deslizar no celular ----------
document.querySelectorAll(".depoimentos, .carrossel").forEach(sec => {
  const tr = sec.querySelector(".dep-trilho, .car-trilho"), ant = sec.querySelector(".car-ant"), seg = sec.querySelector(".car-seg");
  if (!tr) return;
  const passo = () => (tr.querySelector("li")?.getBoundingClientRect().width || 300) + parseFloat(getComputedStyle(tr).columnGap || 0);
  const estado = () => { ant.disabled = tr.scrollLeft < 4; seg.disabled = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4; };
  ant.addEventListener("click", () => tr.scrollBy({ left: -passo(), behavior: reduzMov ? "auto" : "smooth" }));
  seg.addEventListener("click", () => tr.scrollBy({ left: passo(), behavior: reduzMov ? "auto" : "smooth" }));
  tr.addEventListener("scroll", estado, { passive: true }); addEventListener("resize", estado); estado();
  if (!mouseFino) return;
  let x0 = 0, s0 = 0, ativo = false, moveu = false;
  tr.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; ativo = true; moveu = false; x0 = e.clientX; s0 = tr.scrollLeft; tr.setPointerCapture(e.pointerId); });
  tr.addEventListener("pointermove", e => { if (!ativo) return; const d = e.clientX - x0; if (Math.abs(d) > 4) { moveu = true; tr.classList.add("arrastando"); } tr.scrollLeft = s0 - d; });
  const solta = () => { if (!ativo) return; ativo = false; tr.classList.remove("arrastando"); if (moveu) { const p = passo(); tr.scrollTo({ left: Math.round(tr.scrollLeft / p) * p, behavior: "smooth" }); } };
  tr.addEventListener("pointerup", solta); tr.addEventListener("pointercancel", solta);
});

// ---------- Linhas dos números se desenham ao aparecer ----------
if ("IntersectionObserver" in window) {
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); } }), { threshold: .4 });
  document.querySelectorAll(".num-lista li").forEach(li => io2.observe(li));
} else document.querySelectorAll(".num-lista li").forEach(li => li.classList.add("in"));

// ---------- Hero da home: o quadro cresce até ocupar a tela conforme a rolagem ----------
{
  const hero = document.querySelector("[data-hero]");
  if (hero) {
    const palco = hero.querySelector(".hero-palco"), alvo = hero.querySelector(".hero-alvo");
    let base = { t: 0, r: 0, b: 0, l: 0 }, pedido = 0;
    const mede = () => {
      const pr = palco.getBoundingClientRect(), ar = alvo.getBoundingClientRect();
      base = { t: ar.top - pr.top, l: ar.left - pr.left, r: pr.right - ar.right, b: pr.bottom - ar.bottom };
    };
    const suave = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const atualiza = () => {
      pedido = 0;
      const total = hero.offsetHeight - palco.offsetHeight;
      const y = -hero.getBoundingClientRect().top;
      const p = reduzMov || total <= 0 ? 0 : Math.min(1, Math.max(0, y / (total * .7)));
      const e = suave(p), k = 1 - e, st = palco.style;
      st.setProperty("--t", base.t * k + "px"); st.setProperty("--r", base.r * k + "px");
      st.setProperty("--b", base.b * k + "px"); st.setProperty("--l", base.l * k + "px");
      st.setProperty("--p", e.toFixed(4)); st.setProperty("--z", (1.08 - .08 * e).toFixed(4));
    };
    const pede = () => { if (!pedido) pedido = requestAnimationFrame(atualiza); };
    mede(); atualiza();
    addEventListener("scroll", pede, { passive: true });
    addEventListener("resize", () => { mede(); pede(); });
  }
}

// ---------- Mosaico de projetos: colunas intercaladas (vertical / horizontal alternando por coluna) ----------
document.querySelectorAll(".mosaico").forEach(ul => {
  const itens = [...ul.children];
  const PADRAO = [["v", "h", "h", "v"], ["h", "v", "h", "h"], ["h", "h", "v", "h"]]; // cada coluna começa diferente
  let colsAtual = 0;
  const monta = () => {
    const n = celular.matches ? 2 : 3, vis = itens.filter(li => !li.hidden);
    ul.innerHTML = ""; ul.classList.add("em-colunas"); ul.style.setProperty("--cols", n);
    const cols = Array.from({ length: n }, (_, c) => { const d = document.createElement("div"); d.className = "m-col"; ul.append(d); return d; });
    vis.forEach((li, i) => {
      const c = i % n, r = Math.floor(i / n), forma = PADRAO[c % 3][r % 4];
      li.classList.toggle("m-v", forma === "v"); li.classList.toggle("m-h", forma === "h");
      cols[c].append(li);
    });
    itens.filter(li => li.hidden).forEach(li => cols[0].append(li));
    colsAtual = n;
  };
  monta();
  celular.addEventListener("change", monta);
  ul.closest(".projetos")?.querySelectorAll(".filtro button").forEach(b => b.addEventListener("click", () => setTimeout(monta, 0)));
});

// ---------- Topo na cor do lado enquanto a abertura colorida está sob ele ----------
(() => {
  const bloco = document.querySelector(".lado-topo");
  if (!bloco || !("IntersectionObserver" in window)) return;
  const h = document.documentElement, alt = () => parseFloat(getComputedStyle(h).getPropertyValue("--topo")) || 72;
  let io;
  const liga = () => {
    io && io.disconnect();
    io = new IntersectionObserver(([e]) => h.classList.toggle("topo-cor", e.isIntersecting), { rootMargin: `0px 0px -${innerHeight - alt()}px 0px` });
    io.observe(bloco);
  };
  liga(); addEventListener("resize", liga);
})();

// ---------- Como trabalhamos: destaca a etapa que está no meio da tela ----------
document.querySelectorAll("[data-etapas]").forEach(g => {
  const passos = [...g.querySelectorAll(".proc-lista li")], num = g.querySelector(".proc-atual"), barra = g.querySelector(".proc-barra");
  let atual = -1;
  const marca = i => {
    if (i === atual) return; atual = i;
    passos.forEach((p, k) => p.classList.toggle("ativo", k === i));
    if (num) { num.textContent = String(i + 1).padStart(2, "0"); num.classList.remove("troca"); void num.offsetWidth; num.classList.add("troca"); }
    if (barra) barra.style.setProperty("--prog", ((i + 1) / passos.length * 100) + "%");
  };
  marca(0);
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marca(passos.indexOf(e.target)); }), { rootMargin: "-40% 0px -50% 0px" });
  passos.forEach(p => io.observe(p));
});

// ---------- Camadas de taipa (mesmo movimento do vídeo goyaterra-logo-v2, parte "parede") ----------
// Só no carregamento: primeira entrada pela home em cada visita.
{
  const html = document.documentElement, raiz = document.querySelector(".camadas");
  const CAMADAS = [ // de baixo (0) para cima (10), como no vídeo
    { y: 962, a1: 34, l1: 2300, f1: 0.4, v1: 0.55, a2: 12, l2: 900, f2: 1.1, v2: -0.8 },
    { y: 870, a1: 46, l1: 2600, f1: 2.6, v1: -0.5, a2: 10, l2: 1100, f2: 0.2, v2: 0.9 },
    { y: 790, a1: 40, l1: 2100, f1: 4.4, v1: 0.6, a2: 14, l2: 950, f2: 2.3, v2: -0.7 },
    { y: 690, a1: 52, l1: 2800, f1: 1.2, v1: -0.45, a2: 9, l2: 1200, f2: 3.0, v2: 0.8 },
    { y: 590, a1: 36, l1: 2200, f1: 3.3, v1: 0.5, a2: 13, l2: 1000, f2: 0.7, v2: -0.9 },
    { y: 500, a1: 48, l1: 2500, f1: 5.1, v1: -0.6, a2: 11, l2: 880, f2: 1.9, v2: 0.7 },
    { y: 400, a1: 42, l1: 2350, f1: 0.1, v1: 0.45, a2: 12, l2: 1050, f2: 4.0, v2: -0.8 },
    { y: 312, a1: 50, l1: 2700, f1: 2.2, v1: -0.55, a2: 10, l2: 960, f2: 2.8, v2: 0.9 },
    { y: 214, a1: 38, l1: 2150, f1: 4.0, v1: 0.6, a2: 13, l2: 1150, f2: 0.5, v2: -0.75 },
    { y: 118, a1: 44, l1: 2450, f1: 1.6, v1: -0.5, a2: 11, l2: 900, f2: 3.5, v2: 0.8 },
    { y: -120, a1: 30, l1: 2600, f1: 3.0, v1: 0.45, a2: 8, l2: 1000, f2: 1.4, v2: -0.7 },
  ];
  const N = CAMADAS.length;
  const easeOut = p => 1 - Math.pow(1 - p, 3), easeIn = p => p * p * p; // power3.out / power3.in, como no vídeo
  const clamp = v => Math.max(0, Math.min(1, v));
  const SOBE = { intervalo: 0.085, dur: 0.75 }, DESCE = { intervalo: 0.085, dur: 0.75 };
  const tSobe = (N - 1) * SOBE.intervalo + SOBE.dur, tDesce = (N - 1) * DESCE.intervalo + DESCE.dur;

  if (raiz && !reduzMov) {
    const svg = raiz.querySelector("svg"), els = [...svg.querySelectorAll("path")].reverse(); // els[0] = camada de baixo
    const logo = raiz.querySelector(".camadas-logo");
    let W, H, sx, sy;
    const mede = () => { W = innerWidth; H = innerHeight; sx = W / 1920; sy = H / 1080; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); };
    function borda(c, t, desloc) {
      const lx = Math.max(sx, 0.45), amp = Math.max(sy, 0.6), passo = Math.max(30, 60 * lx);
      const pts = [];
      for (let x = -passo * 2; x <= W + passo * 2; x += passo) {
        const X = x / lx; // as ondas mantêm a proporção do vídeo
        const y = c.y * sy + desloc + amp * (c.a1 * Math.sin(2 * Math.PI * X / c.l1 + c.f1 + c.v1 * t * .5) + c.a2 * Math.sin(2 * Math.PI * X / c.l2 + c.f2 + c.v2 * t * .5));
        pts.push([x, y]);
      }
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let k = 0; k < pts.length - 1; k++) {
        const p0 = pts[Math.max(k - 1, 0)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(k + 2, pts.length - 1)];
        d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      return d + ` L${W + 400} ${H + 400} L-400 ${H + 400} Z`;
    }
    // presenca(i) = 0 (abaixo da tela) a 1 (no lugar)
    function desenha(t, presenca) {
      for (let i = 0; i < N; i++) {
        const c = CAMADAS[i], fora = H + 40 + (c.a1 + c.a2) * 1.8 * Math.max(sy, .6) - c.y * sy;
        els[i].setAttribute("d", borda(c, t, (1 - presenca(i)) * fora));
      }
    }
    const sobe = s => i => easeOut(clamp((s - i * SOBE.intervalo) / SOBE.dur));
    const desce = s => i => 1 - easeIn(clamp((s - (N - 1 - i) * DESCE.intervalo) / DESCE.dur)); // a de cima desce primeiro
    function anima(dur, quadro) {
      return new Promise(fim => {
        const t0 = performance.now();
        const passo = agora => { const s = (agora - t0) / 1000; quadro(Math.min(s, dur)); if (s < dur) requestAnimationFrame(passo); else fim(); };
        requestAnimationFrame(passo);
      });
    }
    let relogio = 0; // fase das ondas segue correndo entre as etapas
    const sai = async espera => {
      raiz.classList.add("ativa"); desenha(relogio, () => 1); raiz.style.background = "none";
      await new Promise(r => setTimeout(r, espera));
      const base = relogio;
      await anima(tDesce, s => { relogio = base + s; desenha(relogio, desce(s)); });
      raiz.classList.remove("ativa"); html.classList.remove("carregando");
    };
    mede();
    addEventListener("resize", mede);

    if (html.classList.contains("carregando")) {
      // 1. logo aparece no off-white  2. a parede sobe e cobre  3. desce revelando a home
      raiz.classList.add("ativa");
      desenha(0, () => 0);
      logo.animate([{ opacity: 0, transform: "translate(-50%, calc(-50% + 12px))" }, { opacity: 1, transform: "translate(-50%, -50%)" }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });
      setTimeout(async () => {
        await anima(tSobe, s => { relogio = s; desenha(relogio, sobe(s)); });
        logo.style.visibility = "hidden";
        sai(120);
      }, 650);
    }
  }
}

// ---------- Transição de cortina entre Arquitetura e Construção ----------
{
  const b = document.body, cortina = document.querySelector(".cortina");
  const destinos = { [b.dataset.arq]: b.dataset.nomeArq, [b.dataset.cons]: b.dataset.nomeCons };
  if (cortina && !reduzMov) {
    const h = document.documentElement;
    if (h.dataset.trans) { cortina.querySelector(".cortina-txt span").textContent = h.dataset.trans; cortina.dataset.lado = h.dataset.transLado; }
    document.addEventListener("click", e => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      const nome = destinos[u.pathname];
      if (!nome) return;
      e.preventDefault();
      const lado = u.pathname === b.dataset.cons ? "construcao" : "arquitetura";
      cortina.querySelector(".cortina-txt span").textContent = nome; cortina.dataset.lado = lado;
      try { sessionStorage.setItem("goyaTrans", nome + "|" + lado); } catch {}
      cortina.classList.add("cobre");
      setTimeout(() => { location.href = u.href; }, 720);
    });
    addEventListener("pageshow", e => { if (e.persisted) cortina.classList.remove("cobre"); });
  }
}

// ---------- Textos e blocos entram suavemente ao rolar ----------
if (!reduzMov && "IntersectionObserver" in window) {
  const alvos = document.querySelectorAll(".secao > .rotulo, .secao-topo, .secao h2, .secao-lead, .serv-lista li, .rec-card, .comeco-op, .faq-cab, .entrada-txt, .cta-txt, .cta-acoes, .faq details, .num-cab, .sobre-txt, .linhas li, .outros .grade li");
  const io3 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io3.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  alvos.forEach(el => {
    const irmaos = el.parentElement ? [...el.parentElement.children].filter(x => x.matches("li, details")) : [];
    const n = irmaos.indexOf(el);
    if (n > 0) el.style.transitionDelay = Math.min(n, 5) * 90 + "ms";
    el.classList.add("rv"); io3.observe(el);
  });
}

// ---------- Pedido de orçamento ----------
document.querySelectorAll("[data-orc]").forEach(form => {
  const status = form.querySelector(".orc-status"), envia = form.querySelector('button[type="submit"]');
  const blocos = form.querySelectorAll("[data-lado]"), perfil = form.querySelector(".so-construcao");
  const diz = (t, cls = "") => { status.textContent = t; status.className = "orc-status " + cls; };
  const escolhe = (tipo, rola) => {
    form.dataset.tipo = tipo;
    blocos.forEach(b => b.disabled = b.dataset.lado !== tipo);
    perfil.querySelectorAll("input").forEach(i => { i.disabled = tipo !== "construcao"; });
    form.querySelector(".orc-escolha").classList.remove("erro");
    if (rola) setTimeout(() => form.querySelector(".orc-resto").scrollIntoView({ behavior: "smooth", block: "start" }), 250);
  };
  escolhe(form.dataset.tipo || "", false);
  form.addEventListener("change", e => {
    if (e.target.name === "servico") escolhe(e.target.value, true);
    const c = e.target.closest(".orc-campo"); if (c) c.classList.remove("erro");
  });
  form.addEventListener("input", e => { const c = e.target.closest(".orc-campo"); if (c) c.classList.remove("erro"); });

  // Junta as respostas visíveis em pares "pergunta: resposta"
  const respostas = () => {
    const out = [];
    form.querySelectorAll(".orc-campo").forEach(c => {
      if (c.closest("fieldset:disabled") || !c.offsetParent) return;
      const rot = c.querySelector(".orc-rot").firstChild.textContent.trim();
      const vals = [...c.querySelectorAll("input, select, textarea")].filter(i => !i.disabled && ((i.type !== "radio" && i.type !== "checkbox") || i.checked)).map(i => i.value.trim()).filter(Boolean);
      if (vals.length) out.push([rot, vals.join(", ")]);
    });
    return out;
  };
  const valida = () => {
    let primeiro = null;
    if (!form.dataset.tipo) { form.querySelector(".orc-escolha").classList.add("erro"); primeiro = form.querySelector(".orc-escolha"); }
    form.querySelectorAll(".orc-campo").forEach(c => {
      if (c.closest("fieldset:disabled") || !c.offsetParent) return;
      const ins = [...c.querySelectorAll("input[required], select[required], textarea[required]")].filter(i => !i.disabled);
      if (!ins.length) return;
      const radio = ins[0].type === "radio";
      const ok = radio ? ins.some(i => i.checked) : ins.every(i => i.checkValidity());
      c.classList.toggle("erro", !ok);
      if (!ok && !primeiro) primeiro = c;
    });
    if (primeiro) { primeiro.scrollIntoView({ behavior: "smooth", block: "center" }); diz("Faltam alguns campos obrigatórios.", "falha"); }
    return !primeiro;
  };
  const nomeServ = () => form.dataset.tipo === "construcao" ? "Construção em terra" : "Arquitetura";

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!valida()) return;
    if (form.botcheck.checked) return;
    const r = respostas(), nome = form.nome.value.trim();
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    if (local || !form.dataset.chave) {
      console.log("Orçamento (não enviado):", r);
      diz(local ? "Versão de teste: o envio por e-mail só funciona no site publicado. As respostas foram conferidas." : "Envio por e-mail indisponível no momento. Use o WhatsApp ou escreva para o nosso e-mail.", local ? "ok" : "falha");
      return;
    }
    envia.disabled = true; diz("Enviando…");
    try {
      const corpo = { access_key: form.dataset.chave, subject: `Orçamento · ${nomeServ()} · ${nome}`, from_name: "Site Goya Terra", replyto: form.email.value.trim(), botcheck: false, Serviço: nomeServ() };
      r.forEach(([k, v]) => corpo[k] = v);
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(corpo) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || j.success === false) throw new Error(j.message || res.status);
      form.reset(); escolhe("", false);
      diz(`Recebemos seu pedido, ${nome.split(" ")[0]}. Respondemos em breve.`, "ok");
    } catch {
      diz("Não conseguimos enviar agora. Tente de novo ou use o WhatsApp.", "falha");
    } finally { envia.disabled = false; }
  });

  form.querySelector("[data-orc-wa]").addEventListener("click", () => {
    if (!valida()) return;
    const linhas = [`Olá! Quero um orçamento de ${nomeServ().toLowerCase()}.`, "", ...respostas().map(([k, v]) => `*${k}:* ${v}`)];
    open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(linhas.join("\n"))}`, "_blank", "noopener");
  });
});
