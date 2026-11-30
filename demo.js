/* A DEMONSTRAÇÃO DA HOME (v5, 10/11/2026) e a barra fixa do celular.

   Por quê: quem chega do Instagram decide em segundos. Em vez de pedir a conta antes de mostrar
   qualquer coisa, a página deixa a pessoa VER um orçamento se montando: o cliente pergunta, o
   pedido é contado, os itens entram com os preços e sai o PDF. Depois disso, o convite é "faça
   com os seus preços".

   Desde 13/11/2026 (v5.2) tudo acontece dentro de um celular desenhado com a cara da Início do
   app (index.html e inicio.css): a pergunta chega como notificação, o botão "Montar" é o
   microfone do campo de falar, no pé da tela, e um balão aponta para ele até o primeiro toque.

   Não chama a IA nem o app: os três exemplos são fixos, aqui embaixo, com preços fictícios. Assim
   não gasta o limite da Groq, não abre porta para abuso e funciona sem conta. Os itens e o fluxo
   espelham o que o app faz de verdade (conferir antes de salvar, PDF, PIX, link de aceite).

   Medição (Umami, sem cookies): "demo-montar" (com o ramo) a cada orçamento montado. O toque em
   "Criar conta" continua sendo o "cta-signup" do medicao.js. */
(function () {
  var EXEMPLOS = {
    oficina: {
      cliente: 'Carla Mendes',
      balao: 'Oi! Quanto fica a revisão do Onix? Óleo, pastilha da frente e amortecedor.',
      frase: 'Orçamento pra Carla Mendes. Troca de óleo com filtro, pastilha de freio da frente e amortecedores da frente.',
      itens: [[1, 'Troca de óleo 5W30 + filtro', 28990], [1, 'Pastilha de freio dianteira (par)', 34000], [1, 'Amortecedores dianteiros (par)', 129000]],
      // o bilhete do herói: o mesmo pedido anotado às pressas (1ª linha = título, última = a dúvida)
      bilhete: ['Onix da Carla', 'óleo + filtro ...... 290?', 'pastilha frente <s>340</s> 360??', 'amortecedor — ver preço', 'total = ??? ligar pra ela']
    },
    salao: {
      cliente: 'Júlia Prado',
      balao: 'Oi! Quanto fica progressiva com corte e hidratação?',
      frase: 'Orçamento pra Júlia Prado. Progressiva, corte e hidratação.',
      itens: [[1, 'Progressiva (cabelo médio)', 18000], [1, 'Corte feminino', 7000], [1, 'Hidratação', 6000]],
      bilhete: ['Júlia — sábado?', 'progressiva médio ...... 180?', 'corte <s>60</s> 70??', 'hidratação — ver se tem', 'total = ??? responder ela']
    },
    eletrica: {
      cliente: 'Renato Dias',
      balao: 'Boa tarde! Quanto fica trocar 6 tomadas e instalar 2 ventiladores de teto?',
      frase: 'Orçamento pro Renato Dias. Trocar seis tomadas, instalar dois ventiladores de teto e um disjuntor novo.',
      itens: [[6, 'Troca de tomada', 3500], [2, 'Instalação de ventilador de teto', 12000], [1, 'Troca de disjuntor', 9000]],
      bilhete: ['Casa do Renato', '6 tomadas x 35 ...... 210?', 'ventilador <s>100</s> 120 cada??', 'disjuntor — ver na loja', 'total = ??? ligar pra ele']
    }
  };

  var demo = document.getElementById('demo');
  if (demo) iniciarDemo();
  iniciarBarra();

  function iniciarDemo() {
    var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ramos = demo.querySelectorAll('[data-ramo]');
    var balao = document.getElementById('demo-balao');
    var frase = document.getElementById('demo-frase');
    var nomes = demo.querySelectorAll('[data-cliente]'); // na notificação e na folha
    var bilhete = demo.querySelector('.bilhete'); // acompanha o ramo
    var inicial = demo.querySelector('[data-inicial]');
    var lista = document.getElementById('demo-itens');
    var total = document.getElementById('demo-total');
    var procurando = document.getElementById('demo-procurando');
    var aviso = document.getElementById('demo-aviso');
    var botao = document.getElementById('demo-montar');
    var deNovo = document.getElementById('demo-de-novo');
    var atual = 'oficina';
    var vez = 0; // cada montagem nova cancela a anterior

    function brl(centavos) {
      return 'R$ ' + (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    function soma(ex) {
      return ex.itens.reduce(function (s, i) { return s + i[0] * i[2]; }, 0);
    }
    function depois(ms, minhaVez, fn) {
      setTimeout(function () { if (minhaVez === vez) fn(); }, calmo ? 0 : ms);
    }

    function preparar(ramo) {
      vez++;
      atual = ramo;
      var ex = EXEMPLOS[ramo];
      ramos.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ramo') === ramo)); });
      demo.dispatchEvent(new CustomEvent('ramo', { detail: ramo })); // o aparelho gira para a pose do ramo
      demo.classList.remove('montando', 'pronto');
      balao.textContent = ex.balao;
      nomes.forEach(function (el) { el.textContent = ex.cliente; });
      if (inicial) inicial.textContent = ex.cliente.charAt(0);
      if (bilhete) bilhete.innerHTML = ex.bilhete.map(function (l, i, ls) {
        var classe = i === 0 ? ' class="bilhete-titulo"' : i === ls.length - 1 ? ' class="bilhete-duvida"' : '';
        return '<p' + classe + '>' + l + '</p>'; // textos fixos deste arquivo, nada vem de fora
      }).join('');
      frase.textContent = '';
      lista.textContent = '';
      total.textContent = brl(0);
      procurando.textContent = '';
      botao.disabled = false;
    }

    function montar() {
      var minhaVez = ++vez;
      var ex = EXEMPLOS[atual];
      botao.disabled = true;
      demo.classList.add('montando', 'tocou'); // 'tocou': o balão de dica não volta mais
      if (window.umami && typeof window.umami.track === 'function') {
        try { window.umami.track('demo-montar', { ramo: atual }); } catch (e) {}
      }

      // 1. O pedido aparece como se estivesse sendo contado.
      var texto = ex.frase;
      if (calmo) {
        frase.textContent = texto;
        procurar();
      } else {
        var passo = Math.max(1, Math.ceil(texto.length / 45)); // ~0,9 s, qualquer tamanho
        var n = 0;
        (function digitar() {
          if (minhaVez !== vez) return;
          n = Math.min(texto.length, n + passo);
          frase.textContent = texto.slice(0, n);
          if (n < texto.length) setTimeout(digitar, 20);
          else procurar();
        })();
      }

      // 2. "Procurando na sua tabela" e os itens entrando, um a um.
      function procurar() {
        procurando.textContent = 'Procurando na sua tabela de preços…';
        depois(450, minhaVez, function () {
          procurando.textContent = '';
          ex.itens.forEach(function (it, i) {
            var li = document.createElement('li');
            li.className = 'item';
            var q = document.createElement('span'); q.className = 'item-qtd'; q.textContent = it[0] + '×';
            var nome = document.createElement('span'); nome.textContent = it[1];
            var p = document.createElement('span'); p.className = 'item-preco'; p.textContent = brl(it[0] * it[2]);
            li.appendChild(q); li.appendChild(nome); li.appendChild(p);
            lista.appendChild(li);
            depois(40 + i * 120, minhaVez, function () { li.classList.add('entra'); });
          });
          depois(40 + ex.itens.length * 120, minhaVez, contarTotal);
        });
      }

      // 3. O total conta até o valor, e então aparece o que sai dali (PDF, PIX, link).
      function contarTotal() {
        var alvo = soma(ex);
        var fim = function () {
          total.textContent = brl(alvo);
          demo.classList.remove('montando');
          demo.classList.add('pronto');
          aviso.textContent = 'Orçamento montado: ' + ex.itens.length + ' itens, total ' + brl(alvo) + '.';
        };
        if (calmo || !window.requestAnimationFrame) return fim();
        var inicio = null;
        var dur = 600;
        requestAnimationFrame(function quadro(t) {
          if (minhaVez !== vez) return;
          if (inicio === null) inicio = t;
          var k = Math.min(1, (t - inicio) / dur);
          var suave = 1 - Math.pow(1 - k, 3);
          total.textContent = brl(Math.round(alvo * suave));
          if (k < 1) requestAnimationFrame(quadro);
          else fim();
        });
      }
    }

    ramos.forEach(function (b) {
      b.addEventListener('click', function () {
        preparar(b.getAttribute('data-ramo'));
        montar();
      });
    });
    // O microfone continua na tela depois de montar: tocar de novo recomeça, como "Montar de novo".
    botao.addEventListener('click', function () {
      if (demo.classList.contains('pronto')) preparar(atual);
      montar();
    });
    deNovo.addEventListener('click', function () { preparar(atual); montar(); });

    preparar('oficina');
    demo.classList.add('vivo');
  }

  // A BARRA FIXA (só no celular, pelo CSS): aparece quando o botão do herói sai da tela e some
  // quando o convite final aparece, para não haver dois botões iguais à vista.
  function iniciarBarra() {
    var barra = document.getElementById('barra');
    var heroi = document.getElementById('heroi-acao');
    var final = document.getElementById('final');
    if (!barra || !heroi || !final || !('IntersectionObserver' in window)) return;
    var heroiVisivel = true;
    var finalVisivel = false;
    function atualizar() {
      var mostrar = !heroiVisivel && !finalVisivel;
      barra.classList.toggle('visivel', mostrar);
      barra.setAttribute('aria-hidden', String(!mostrar));
      barra.querySelectorAll('a').forEach(function (a) { a.tabIndex = mostrar ? 0 : -1; });
    }
    new IntersectionObserver(function (e) { heroiVisivel = e[0].isIntersecting; atualizar(); }).observe(heroi);
    new IntersectionObserver(function (e) { finalVisivel = e[0].isIntersecting; atualizar(); }).observe(final);
    atualizar();
  }
})();

// O APARELHO 3D E O GIRO ENTRE OS RAMOS (29/11/2026). Cada ramo tem uma pose: Eletricista virado para
// um lado, Salão (o do meio) de frente e Oficina para o outro. Trocar de ramo GIRA o aparelho, e a tela,
// que é HTML de verdade (dá para tocar), gira junto:
// - o corpo vem de demo-giro-<tema>.webp: 17 quadros do modelo 3D lado a lado, de s = -1 (Eletricista)
//   a s = +1 (Oficina), pedidos depois do "load". Entre dois quadros, o seguinte entra por cima com a
//   fração que falta, e o giro não salta;
// - a tela é levada ao vidro de cada quadro por uma homografia (matrix3d) calculada dos 4 cantos do
//   vidro, medidos no render (CANTOS, em px do quadro de 470 x 880). Entre dois quadros, os cantos são
//   interpolados junto com a imagem.
// Gerador: oravio scripts/landing/heroi3d (video.mjs --grupo giro e giro.py). Sem JavaScript fica a
// foto de frente com a tela posicionada pelo CSS. Com "reduzir movimento" a pose troca sem girar.
(function () {
  var cel = document.querySelector(".celular"), tela = cel && cel.querySelector(".tela"), demo = document.getElementById("demo");
  if (!cel || !tela || !demo || !window.ResizeObserver) return;
  var CANTOS = [[[67.7,73.3],[397.6,53.8],[397.6,826.1],[67.7,806.7]],[[66.0,72.2],[399.9,55.0],[399.9,825.0],[66.0,807.8]],[[64.5,71.0],[402,56.2],[402,823.8],[64.5,809.0]],[[63.4,69.8],[403.8,57.5],[403.8,822.5],[63.4,810.2]],[[62.5,68.6],[405.3,58.7],[405.3,821.3],[62.5,811.4]],[[61.8,67.3],[406.5,59.9],[406.5,820.1],[61.8,812.7]],[[61.4,66.1],[407.5,61.2],[407.5,818.8],[61.4,813.9]],[[61.3,64.9],[408.2,62.4],[408.2,817.6],[61.3,815.1]],[[61.4,63.6],[408.6,63.6],[408.6,816.4],[61.4,816.4]],[[61.8,62.4],[408.7,64.9],[408.7,815.1],[61.8,817.6]],[[62.5,61.2],[408.6,66.1],[408.6,813.9],[62.5,818.8]],[[63.5,59.9],[408.2,67.3],[408.2,812.7],[63.5,820.1]],[[64.7,58.7],[407.6,68.6],[407.6,811.4],[64.7,821.3]],[[66.2,57.5],[406.6,69.8],[406.6,810.2],[66.2,822.5]],[[68,56.2],[405.4,71.0],[405.4,809.0],[68,823.8]],[[70.1,55.0],[404.0,72.2],[404.0,807.8],[70.1,825.0]],[[72.4,53.8],[402.3,73.3],[402.3,806.7],[72.4,826.1]]];
  var POSE = { eletrica: -1, salao: 0, oficina: 1 };
  var N = CANTOS.length - 1, QW = 470, QH = 880;
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var escuro = window.matchMedia && matchMedia("(prefers-color-scheme: dark)");
  var s = 0, alvo = POSE.oficina, folha = null, tela2d = null, anim = 0;
  cel.classList.add("giro-js");

  // a homografia que leva o retângulo da tela (tw x th) aos 4 cantos q (sup. esq., sup. dir., inf. dir., inf. esq.)
  function matriz(q, tw, th) {
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    return "matrix3d(" + [a / tw, d / tw, 0, g / tw, b / th, e / th, 0, h / th, 0, 0, 1, 0, x0, y0, 0, 1].join(",") + ")";
  }
  function desenhar() {
    var cw = cel.clientWidth, ch = cel.clientHeight, k = cw / QW;
    var f = (s + 1) * N / 2, i = Math.min(N - 1, Math.floor(f)), t = f - i;
    var q = CANTOS[i].map(function (p, j) { var r = CANTOS[i + 1][j]; return [(p[0] + (r[0] - p[0]) * t) * k, (p[1] + (r[1] - p[1]) * t) * (ch / QH)]; });
    tela.style.transform = matriz(q, tela.offsetWidth, tela.offsetHeight);
    if (!folha || !tela2d) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), c = tela2d.canvas;
    if (c.width !== Math.round(cw * dpr)) { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr); }
    var fw = folha.width / (N + 1);
    tela2d.clearRect(0, 0, c.width, c.height);
    tela2d.globalAlpha = 1; tela2d.drawImage(folha, i * fw, 0, fw, folha.height, 0, 0, c.width, c.height);
    if (t > 0.01) { tela2d.globalAlpha = t; tela2d.drawImage(folha, (i + 1) * fw, 0, fw, folha.height, 0, 0, c.width, c.height); }
  }
  // giro de s até alvo: entra e sai devagar (um objeto com peso), ~420 ms por ramo de distância
  function girar() {
    cancelAnimationFrame(anim);
    if (calmo || !folha) { s = alvo; desenhar(); return; }
    var de = s, dur = 300 + 210 * Math.abs(alvo - de), t0 = null;
    tela.style.willChange = "transform";
    anim = requestAnimationFrame(function quadro(agora) {
      if (t0 === null) t0 = agora;
      var x = Math.min(1, (agora - t0) / dur), m = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      s = de + (alvo - de) * m; desenhar();
      if (x < 1) anim = requestAnimationFrame(quadro); else tela.style.willChange = "";
    });
  }
  function carregar() {
    var img = new Image();
    img.onload = function () {
      folha = img;
      if (!tela2d) { var c = document.createElement("canvas"); c.className = "giro"; c.setAttribute("aria-hidden", "true"); cel.insertBefore(c, cel.firstChild); tela2d = c.getContext("2d"); }
      cel.classList.add("giro-pronto"); desenhar();
      // entra de frente e gira para o ramo escolhido quando a demonstração aparece
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); girar(); } }, { threshold: 0.4 });
        io.observe(cel);
      } else girar();
    };
    img.src = "demo-giro-" + (escuro && escuro.matches ? "escuro" : "claro") + ".webp";
  }
  demo.addEventListener("ramo", function (e) { if (e.detail in POSE) { alvo = POSE[e.detail]; if (folha) girar(); } });
  alvo = POSE[(demo.querySelector("[aria-pressed=\"true\"]") || {}).getAttribute ? demo.querySelector("[aria-pressed=\"true\"]").getAttribute("data-ramo") : "oficina"];
  if (alvo === undefined) alvo = 1;
  desenhar();
  new ResizeObserver(desenhar).observe(cel);
  if (escuro && escuro.addEventListener) escuro.addEventListener("change", carregar);
  if (document.readyState === "complete") carregar(); else window.addEventListener("load", carregar);
})();

// A ENTRADA DOS PASSOS (29/11/2026): as quatro telas sobem uma depois da outra quando a seção aparece,
// uma vez só. Sem IntersectionObserver ou com "reduzir movimento", ficam paradas no lugar desde o início.
(function () {
  var passos = document.querySelector(".passos");
  if (!passos || !("IntersectionObserver" in window)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  passos.classList.add("anima");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
  }, { threshold: 0.3 });
  passos.querySelectorAll(".passo").forEach(function (p) { io.observe(p); });
})();
