/* Renderizador das propostas Visto Studio.
   Cada proposta é um index.html com os dados em <script id="dados" type="application/json">.
   Mudou aqui, muda em todas as propostas. */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = n => "R$ " + Number(n || 0).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const plural = (n, um, varios) => `${n} ${Number(n) === 1 ? um : varios}`;

  const PADRAO = {
    cliente: "",
    intro: "A gente vai onde você estiver, grava, edita e vai alimentando o seu perfil com conteúdo novo o mês inteiro.",
    whatsapp: "5581985357559",
    mensagemWhatsapp: "Oi! Vi a proposta da Visto e quero fechar um pacote.",
    instagram: "https://instagram.com/visto_studio",
    site: "https://vistostudio.com.br",
    planos: [],
    diaria: { ativa: true, preco: 450, descricao: "Uma visita de gravação fora do pacote, pra evento, ação ou promoção pontual. O que vai ser entregue é combinado antes da data." },
    limpeza: true,
    inclusos: ["Equipamento profissional de vídeo, áudio e iluminação", "Edição feita pela equipe da Visto", "Vídeos verticais em alta qualidade, prontos pro Reels"],
    nota: "Valores mensais.",
  };

  function itensDoPlano(p) {
    const it = [];
    if (p.visitas) it.push(plural(p.visitas, "visita de gravação no mês", "visitas de gravação no mês"));
    if (p.videos) it.push(plural(p.videos, "vídeo curto editado", "vídeos curtos editados"));
    if (p.cards) it.push(plural(p.cards, "card (post de imagem)", "cards (posts de imagem)"));
    if (p.lugar) it.push("Você escolhe o lugar de cada visita");
    if (p.diasLivres) it.push("Dias livres: fim de semana, feriado ou noturno");
    if (p.gestao) it.push("Gestão das redes: a gente posta por você");
    (p.extras || []).filter(Boolean).forEach(e => it.push(e));
    return it;
  }

  function corpo(d) {
    d = Object.assign({}, PADRAO, d);
    const P = d.planos || [];
    const wa = `https://wa.me/${encodeURIComponent(d.whatsapp)}?text=${encodeURIComponent(d.mensagemWhatsapp)}`;
    const fi = P.findIndex(p => p.destaque);
    const algumGestao = P.some(p => p.gestao), algumLivre = P.some(p => p.diasLivres);
    const total = p => (Number(p.videos) || 0) + (Number(p.cards) || 0);
    const site = esc(d.site);

    const planos = P.map(p => {
      const nums = [];
      if (p.visitas) nums.push([p.visitas, Number(p.visitas) === 1 ? "visita" : "visitas"]);
      if (p.videos) nums.push([p.videos, Number(p.videos) === 1 ? "vídeo" : "vídeos"]);
      if (p.cards) nums.push([p.cards, Number(p.cards) === 1 ? "card" : "cards"]);
      const t = total(p);
      const unit = t ? `${t} conteúdos${p.gestao ? " + gestão das redes" : ` · sai a ${brl(Math.round(p.preco / t))} cada`}` : "";
      return `<div class="plan rv ${p.destaque ? "feat" : ""}">
        ${p.destaque && p.selo ? `<span class="badge">${esc(p.selo)}</span>` : ""}
        <h3>${esc(p.nome)}</h3>${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ""}
        <div class="price">${brl(p.preco)} <small>/mês</small></div>
        ${unit ? `<div class="unit">${unit}</div>` : ""}
        ${nums.length ? `<div class="nums">${nums.map(n => `<div><b>${esc(n[0])}</b><span>${n[1]}</span></div>`).join("")}</div>` : ""}
        <ul>${itensDoPlano(p).map(i => `<li>${esc(i)}</li>`).join("")}</ul>
        <a class="btn" href="${wa}" target="_blank" rel="noopener">Quero esse</a>
      </div>`;
    }).join("");

    const cell = (v, i) => `<td class="${i === fi ? "hl " : ""}${v === true ? "y" : v === false ? "n" : ""}">${v === true ? "✓" : v === false ? "—" : esc(v)}</td>`;
    const linhas = [
      ["Visitas no mês", p => Number(p.visitas) || 0],
      ["Vídeos editados", p => Number(p.videos) || 0],
      ["Cards", p => Number(p.cards) || 0],
      ["Total de conteúdos", p => total(p)],
      ["Você escolhe o lugar", p => !!p.lugar],
      algumLivre && ["Dias livres", p => !!p.diasLivres],
      d.limpeza && ["Limpeza do perfil", () => true],
      algumGestao && ["Gestão das redes (a gente posta)", p => !!p.gestao],
      ["Valor por conteúdo", p => p.gestao ? "inclui gestão" : total(p) ? brl(Math.round(p.preco / total(p))) : "—"],
    ].filter(Boolean);
    const tabela = P.length > 1 ? `<section style="padding-top:8px"><div class="wrap rv"><h2 class="h2">Compare os pacotes</h2>
      <div class="scroll"><table class="cmp"><thead><tr><th></th>${P.map((p, i) => `<th class="${i === fi ? "hl" : ""}">${esc(p.nome)}<small>${brl(p.preco)}/mês</small></th>`).join("")}</tr></thead>
      <tbody>${linhas.map(r => `<tr><td>${r[0]}</td>${P.map((p, i) => cell(r[1](p), i)).join("")}</tr>`).join("")}</tbody></table></div></div></section>` : "";

    const glos = [
      ["Visita", "Um encontro de gravação no lugar que você escolher. Em cada visita a gente grava material pra vários conteúdos."],
      ["Vídeo", "Vídeo curto vertical pro Reels, editado pela Visto e entregue pronto pra postar."],
      ["Card", "Post de imagem: arte ou foto tratada, no formato do feed."],
      algumLivre && ["Dias livres", "As visitas podem cair em fim de semana, feriado ou à noite, sem custo a mais."],
      d.limpeza && ["Limpeza do perfil", "No começo do trabalho, tiramos boa parte do que já está no perfil pra ele recomeçar com cara nova."],
      algumGestao && ["Gestão das redes", "A Visto publica os conteúdos no seu perfil, seguindo um calendário do mês, com as legendas prontas."],
      d.diaria?.ativa && ["Diária avulsa", "Uma visita extra, fora do pacote, pra um momento específico."],
    ].filter(Boolean);

    const inclusos = [...(d.limpeza ? ["Limpeza do perfil no início do trabalho"] : []), ...(d.inclusos || []).filter(Boolean)];
    const passos = [
      d.limpeza ? ["Limpeza do perfil", "Tiramos boa parte do que já está lá pra o perfil recomeçar com cara nova."] : ["Conversa", "Alinhamos o que você quer mostrar e o estilo dos vídeos."],
      ["Agenda", "Você escolhe os lugares e a gente marca as visitas do mês."],
      ["Captação", "Em cada visita gravamos vários conteúdos, sem travar o seu dia."],
      ["Equilíbrio", "O conteúdo novo entra aos poucos, num ritmo constante, sem encher o feed de uma vez."],
    ];

    return `
<header class="top"><div class="wrap">
  <div class="brand">VISTO<span>.</span>STUDIO</div>
  <div class="tb"><a class="btn ghost" href="${site}" target="_blank" rel="noopener">Ver portfólio</a><a class="btn wa-link" href="${wa}" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
</div></header>
<div class="hero"><div class="wrap rv">
  ${d.cliente ? `<p class="for">Proposta preparada para <b>${esc(d.cliente)}</b></p>` : ""}
  <h1 class="display">Conteúdo<br><span class="out">todo</span> <span class="acc">mês.</span></h1>
  <p class="lead">${esc(d.intro)}</p>
  <div class="ctas"><a class="btn" href="#planos">Ver os pacotes</a><a class="btn ghost" href="${site}" target="_blank" rel="noopener">Ver nossos trabalhos</a></div>
</div></div>
${(d.diagnostico || []).length ? `<section style="padding-top:8px"><div class="wrap rv"><h2 class="h2">${esc(d.tituloDiagnostico || "O que vimos no seu perfil")}</h2>
  <div class="glos diag">${d.diagnostico.map(g => `<div><h3>${esc(g.titulo)}</h3><p>${esc(g.texto)}</p></div>`).join("")}</div></div></section>` : ""}
${(d.ideias || []).length ? `<section style="padding-top:8px"><div class="wrap rv"><h2 class="h2">Ideias de conteúdo pra você</h2>
  <ol class="ideias">${d.ideias.map(i => `<li>${esc(i)}</li>`).join("")}</ol></div></section>` : ""}
<section id="planos">${(d.diagnostico || []).length || (d.ideias || []).length ? `<div class="wrap"><h2 class="h2 rv">Pacotes</h2></div>` : ""}<div class="wrap"><div class="plans n${P.length}" style="--n:${Math.max(P.length, 1)}">${planos}</div></div></section>
${d.diaria?.ativa ? `<section style="padding-top:8px"><div class="wrap rv"><div class="day">
  <div><h3>Diária avulsa</h3><p>${esc(d.diaria.descricao)}</p></div>
  <div class="price">${brl(d.diaria.preco)}<small>por diária</small></div></div></div></section>` : ""}
<section style="padding-top:8px"><div class="wrap rv"><div class="port">
  <div><h3>Quer ver o que<br>já gravamos?</h3><p>No nosso site estão os vídeos que a Visto gravou e editou pra outros clientes. Dá o play e veja o estilo antes de fechar.</p></div>
  <a class="btn" href="${site}" target="_blank" rel="noopener">▶ Ver os vídeos no site</a></div></div></section>
${tabela}
<section style="padding-top:8px"><div class="wrap rv"><h2 class="h2">O que é cada coisa</h2>
  <div class="glos">${glos.map(g => `<div><h3>${g[0]}</h3><p>${g[1]}</p></div>`).join("")}</div></div></section>
<section style="padding-top:8px"><div class="wrap">
  ${inclusos.length ? `<div class="incl rv"><b>Incluso em todos os pacotes</b>${inclusos.map(i => `<span>${esc(i)}</span>`).join("")}</div>` : ""}
  ${d.nota ? `<p class="note">${esc(d.nota)}</p>` : ""}
  <div class="steps rv">${passos.map((s, i) => `<div class="step"><b>${i + 1}</b><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}</div>
</div></section>
<div class="final"><div class="wrap rv">
  <h2 class="display">Bora<br><span>começar?</span></h2>
  <p>Chama a gente no WhatsApp e fechamos o pacote e a agenda do primeiro mês.</p>
  <div class="ctas"><a class="btn" href="${wa}" target="_blank" rel="noopener">Falar no WhatsApp</a>
  <a class="btn ghost" href="${site}" target="_blank" rel="noopener">Ver o portfólio</a>
  <a class="btn ghost" href="${esc(d.instagram)}" target="_blank" rel="noopener">Ver o Instagram</a></div>
</div></div>
<footer><div class="wrap"><span>© Visto Studio · Audiovisual</span><span>vistostudio.com.br · (81) 98535-7559 · @visto_studio</span></div></footer>`;
  }

  function animar(root) {
    const els = root.querySelectorAll(".rv");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
    els.forEach(el => io.observe(el));
  }

  function render(d, root) {
    root = root || document.getElementById("app") || document.body;
    root.innerHTML = corpo(d);
    animar(root);
  }

  // HTML completo de uma proposta (o gerador usa pra publicar)
  function pagina(d, assets) {
    assets = assets || "../assets/";
    const titulo = "Proposta Visto Studio" + (d.cliente ? " · " + d.cliente : "");
    const json = JSON.stringify(d, null, 2).replace(/</g, "\\u003c");
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(titulo)}</title>
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="Pacotes de vídeo e conteúdo da Visto Studio">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${assets}proposta.css">
</head>
<body>
<div id="app"></div>
<script id="dados" type="application/json">
${json}
</script>
<script src="${assets}proposta.js"></script>
</body>
</html>
`;
  }

  function lerDados(html) {
    const m = /<script id="dados" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
    return m ? JSON.parse(m[1]) : null;
  }

  (typeof window !== "undefined" ? window : globalThis).VistoProposta = { render, pagina, lerDados, corpo, PADRAO };

  const el = typeof document !== "undefined" && document.getElementById("dados");
  if (el) {
    const go = () => render(JSON.parse(el.textContent));
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
  }
})();
