(function () {
  'use strict';

  /* ═══════════════════════════════════════
     CONFIG
  ═══════════════════════════════════════ */
  const CFG = {
    v60: {
      ratio: 15, ideal: 16, min: 10, max: 25,
      temp: '95°C', grind: 'Média-fina', ratioLbl: '1 : 15',
      navSub: 'Ninho do Gavião · V60',
      stepsTtl: 'Pré-infusão e<br>um despejo,<br><em>xícara limpa.</em>',
      warnAt: 180,
      times:  [30, 75, 180],
      starts: [ 0, 30,  75],
      labels: ['Pré-infusão', 'Despejo principal', 'Drenagem'],
      igorNote: '"O Ninho do Gavião tem uma doçura natural tão pronunciada que qualquer erro de extração vai contra o café. Escolhi <em>95°C</em> porque temperaturas menores apagam o morango. Escolhi <em>1:15</em> de janela de despejo porque mais tempo turva a acidez cítrica que dá vida à xícara."',
      whyItems: [
        { n:'1', t:'<strong>95°C</strong> — temperatura que abre os açúcares do Natural Fermentado sem queimar a acidez delicada.' },
        { n:'2', t:'<strong>Pré-infusão de 30s</strong> — o CO₂ precisa ser liberado antes para a extração ser homogênea.' },
        { n:'3', t:'<strong>Razão 1:15</strong> — concentração que realça o morango sem deixar a xícara pesada.' }
      ],
      tipHTML: '<p><strong>Calibração:</strong> terminou antes de 2:30? Moa mais fino. Passou de 3:00? Mais grosso.</p><p>A água a <strong>95°C</strong> realça a doçura de morango e mascavo sem extrair amargor.</p>'
    },
    prensa: {
      ratio: 17, ideal: 18, min: 12, max: 36,
      temp: '95°C', grind: 'Média-grossa', ratioLbl: '1 : 17',
      navSub: 'Ninho do Gavião · Prensa',
      stepsTtl: 'Despejo único,<br><em>corpo aveludado.</em>',
      warnAt: 330,
      times:  [15, 240, 270, 300, 315],
      starts: [ 0,  15, 240, 270, 300],
      labels: ['Despejo', 'Infusão', 'Quebrar crosta', 'Limpar', 'Prensar'],
      igorNote: '"Na prensa, a imersão total é o que traz o corpo aveludado que faz o morango do Ninho do Gavião parecer quase mastigável. Os <em>4 minutos</em> são inegociáveis. A limpeza da crosta é o detalhe que 90% das pessoas pulam — e é exatamente aí que a xícara muda de nível."',
      whyItems: [
        { n:'1', t:'<strong>4 minutos exatos</strong> — menos e a xícara fica rasa, mais e começa a amarelar.' },
        { n:'2', t:'<strong>Limpar a crosta</strong> — remove os óleos oxidados e deixa a bebida limpa e redonda.' },
        { n:'3', t:'<strong>Servir imediatamente</strong> — a prensa continua extraindo. Cada minuto a mais adiciona amargor.' }
      ],
      tipHTML: '<p><strong>Calibração:</strong> café amargo? Moa mais grosso. Aguado? Moa mais fino. Os <strong>4 minutos</strong> são sagrados.</p><p>A <strong>limpeza da crosta</strong> é o detalhe que separa a prensa especial da comum.</p>'
    }
  };

  let cur = 'v60';
  let cfg = CFG.v60;
  let steps = document.querySelectorAll('#stepsV60 .step');

  /* ═══════════════════════════════════════
     METHOD SWITCH
  ═══════════════════════════════════════ */
  function initPill() {
    const btn = document.querySelector('.method-switch button.on');
    if (btn) document.getElementById('mPill').style.width = btn.offsetWidth + 'px';
  }
  initPill();

  window.setMethod = (m) => {
    if (m === cur) return;
    if (running) toggleTimer();
    resetTimer();

    const mc = document.getElementById('mContent');
    mc.style.transition = 'opacity .3s, filter .3s';
    mc.style.opacity = '0'; mc.style.filter = 'blur(10px)';

    setTimeout(() => {
      cur = m; cfg = CFG[m];

      document.getElementById('navSub').textContent = cfg.navSub;

      document.querySelectorAll('.method-switch button').forEach(b => b.classList.toggle('on', b.dataset.m === m));

      const activBtn = document.querySelector(`.method-switch button[data-m="${m}"]`);
      const v60Btn = document.querySelector('.method-switch button[data-m="v60"]');
      document.getElementById('mPill').style.width = activBtn.offsetWidth + 'px';
      document.getElementById('mPill').style.transform = m === 'v60' ? '' : `translateX(${activBtn.offsetLeft - v60Btn.offsetLeft}px)`;
      document.getElementById('mSwitch').dataset.m = m;

      document.getElementById('pTemp').textContent = cfg.temp;
      document.getElementById('pGrind').textContent = cfg.grind;
      document.getElementById('ratioPill').textContent = cfg.ratioLbl;
      document.getElementById('stepsTitle').innerHTML = cfg.stepsTtl;
      document.getElementById('tipTxt').innerHTML = cfg.tipHTML;
      document.getElementById('igorNote').innerHTML = cfg.igorNote;

      const wi = document.getElementById('whyItems');
      wi.innerHTML = cfg.whyItems.map(i => `<div class="why-item"><div class="why-num">${i.n}</div><div class="why-text">${i.t}</div></div>`).join('');

      slider.min = cfg.min; slider.max = cfg.max; slider.value = cfg.ideal;
      document.getElementById('sMin').textContent = cfg.min + 'g';
      document.getElementById('sMax').textContent = cfg.max + 'g';
      positionMark();

      document.getElementById('blockV60').style.display = m === 'v60' ? '' : 'none';
      document.getElementById('blockPrensa').style.display = m === 'prensa' ? '' : 'none';
      document.getElementById('stepsV60').style.display = m === 'v60' ? '' : 'none';
      document.getElementById('stepsPrensa').style.display = m === 'prensa' ? '' : 'none';

      steps = document.querySelectorAll(`#steps${m === 'v60' ? 'V60' : 'Prensa'} .step`);

      render(); goStep(0);

      mc.style.opacity = '1'; mc.style.filter = 'blur(0)';
    }, 280);
  };

  /* ═══════════════════════════════════════
     DOSE RENDER
  ═══════════════════════════════════════ */
  const slider = document.getElementById('slider');

  function positionMark() {
    const pct = (cfg.ideal - cfg.min) / (cfg.max - cfg.min) * 100;
    document.getElementById('iMark').style.left = `calc(${pct}% - 1px)`;
  }

  function setAll(sel, val) {
    document.querySelectorAll(sel).forEach(el => el.textContent = val);
  }

  function render() {
    const c = +slider.value;
    const w = Math.round(c * cfg.ratio);
    const isIdeal = c === cfg.ideal;

    document.getElementById('pCoffee').textContent = c + 'g';
    document.getElementById('pWater').textContent = w + 'g';
    document.getElementById('doseN').textContent = c;
    document.getElementById('doseW').textContent = w;
    document.getElementById('idealTxt').textContent = `Nossa receita · ${cfg.ideal}g`;
    document.getElementById('doseN').classList.toggle('ideal', isIdeal);
    document.getElementById('idealTag').classList.toggle('on', isIdeal);
    slider.classList.toggle('ideal-pos', isIdeal);

    if (cur === 'v60') {
      const bloom = Math.round(w * 35 / 240);
      const main = w - bloom;
      const bPct = bloom / w * 100;
      document.getElementById('w0').textContent = bloom;
      document.getElementById('w1').textContent = main;
      document.getElementById('w2').textContent = w;
      document.getElementById('fBloom').style.cssText = `left:0;width:${bPct}%`;
      document.getElementById('fMain').style.cssText = `left:${bPct}%;width:${100 - bPct}%`;
      setAll('#stepsV60 .t-bloom', bloom + 'g');
      setAll('#stepsV60 .t-main', main + 'g');
      setAll('#stepsV60 .t-total', w + 'g');
      const bs = document.querySelectorAll('#stepsV60 .step-badge[data-b]');
      if (bs[0]) bs[0].textContent = `+${bloom}g`;
      if (bs[1]) bs[1].textContent = `+${main}g`;
    } else {
      document.getElementById('pw0').textContent = w;
      setAll('#stepsPrensa .t-pour', w + 'g');
      const b = document.querySelector('#stepsPrensa .step-badge[data-b="pour"]');
      if (b) b.textContent = `+${w}g`;
    }

    const diff = c - cfg.ideal;
    let cursorPct;
    const zone = document.getElementById('calibZone');
    if (diff < -1) {
      cursorPct = Math.max(2, 30 - Math.abs(diff + 1) * 8);
      zone.className = 'calib-zone under';
      zone.textContent = 'Sub-extração — tente moa mais fino';
    } else if (diff > 1) {
      cursorPct = Math.min(98, 70 + (diff - 1) * 8);
      zone.className = 'calib-zone over';
      zone.textContent = 'Sobre-extração — tente moa mais grosso';
    } else {
      cursorPct = 35 + (diff + 1) * 15;
      zone.className = 'calib-zone ideal';
      zone.textContent = diff === 0 ? '✦ Zona ideal — nossa receita' : 'Próximo do ideal';
    }
    document.getElementById('calibCursor').style.left = cursorPct + '%';
  }

  slider.addEventListener('input', render);
  render();

  /* ═══════════════════════════════════════
     STEPS
  ═══════════════════════════════════════ */
  window.goStep = (idx) => {
    steps.forEach((s, i) => {
      s.classList.remove('active');
      s.classList.toggle('done', i < idx);
    });
    if (steps[idx]) steps[idx].classList.add('active');
    document.getElementById('timerLabel').textContent = cfg.labels[idx] || '';
    if (navigator.vibrate) navigator.vibrate([40]);
  };

  /* ═══════════════════════════════════════
     TIMER
  ═══════════════════════════════════════ */
  let sec = 0, running = false, iv = null;
  const clockEl = document.getElementById('clock');
  const tPlay = document.getElementById('tPlay');
  const fmt = s => `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;

  window.toggleTimer = () => {
    if (running) {
      clearInterval(iv); running = false;
      tPlay.textContent = '▶'; tPlay.classList.remove('active');
    } else {
      running = true;
      tPlay.textContent = '❚❚'; tPlay.classList.add('active');
      iv = setInterval(() => {
        sec++;
        clockEl.textContent = fmt(sec);
        clockEl.classList.toggle('warn', sec >= cfg.warnAt);
        tick();
      }, 1000);
    }
  };

  window.resetTimer = () => {
    clearInterval(iv); running = false; sec = 0;
    clockEl.textContent = '0:00'; clockEl.classList.remove('warn');
    tPlay.textContent = '▶'; tPlay.classList.remove('active');
    document.querySelectorAll('.step-prog-fill').forEach(f => f.style.width = '0%');
    steps.forEach(s => s.classList.remove('done'));
    goStep(0);
  };

  function tick() {
    const sel = `#steps${cur === 'v60' ? 'V60' : 'Prensa'} .step-prog-fill`;
    document.querySelectorAll(sel).forEach((fill, i) => {
      const dur = cfg.times[i] - cfg.starts[i];
      const el = sec - cfg.starts[i];
      if (el < 0) fill.style.width = '0%';
      else if (el >= dur) {
        fill.style.width = '100%';
        if (i < cfg.times.length - 1 && sec === cfg.times[i]) {
          goStep(i + 1);
        }
      } else {
        fill.style.width = Math.round(el / dur * 100) + '%';
      }
    });
  }

  /* ═══════════════════════════════════════
     FOCUS MODE
  ═══════════════════════════════════════ */
  window.toggleFocus = () => {
    const on = document.body.classList.toggle('focus-mode');
    document.getElementById('focusNavBtn').classList.toggle('focus-active', on);
    if (on) {
      document.getElementById('stepsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /* ═══════════════════════════════════════
     FLAVOR BARS
  ═══════════════════════════════════════ */
  const flavorObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.flavor-int-fill').forEach(f => {
        f.style.width = f.dataset.w + '%';
      });
      flavorObs.unobserve(e.target);
    });
  }, { threshold: .3 });

  const fg = document.getElementById('flavorGrid');
  if (fg) flavorObs.observe(fg);

  /* ═══════════════════════════════════════
     TEMPERATURE JOURNEY
  ═══════════════════════════════════════ */
  let activeTemp = null;

  document.querySelectorAll('.temp-item').forEach(item => {
    item.addEventListener('click', function () {
      const idx = +this.dataset.idx;
      const deg = this.dataset.deg;
      const title = this.dataset.title;
      const text = this.dataset.text;
      const notes = this.dataset.notes;
      const detail = document.getElementById('tempDetail');

      if (activeTemp === idx) {
        detail.classList.remove('on');
        this.classList.remove('active');
        activeTemp = null;
        return;
      }

      document.querySelectorAll('.temp-item').forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      activeTemp = idx;

      detail.innerHTML = `
        <div class="temp-detail-deg">${deg}</div>
        <div class="temp-detail-title">${title}</div>
        <div class="temp-detail-text">${text}</div>
        <div class="temp-detail-notes">
          ${notes.split(' · ').map(n => `<span class="temp-note-pill">${n}</span>`).join('')}
        </div>`;
      detail.classList.add('on');
    });
  });

  /* ═══════════════════════════════════════
     RADAR CHART
  ═══════════════════════════════════════ */
  const SCORES = [
    { key: 'Aroma', val: 4, max: 5 },
    { key: 'Sabor', val: 4, max: 5 },
    { key: 'Acidez', val: 4, max: 5 },
    { key: 'Corpo', val: 4, max: 5 },
    { key: 'Doçura', val: 5, max: 5 },
    { key: 'Retrogosto', val: 5, max: 5 },
  ];

  const N = SCORES.length;
  const CX = 100;
  const CY = 100;
  const RADIUS = 80;

  function angle(i) {
    return (Math.PI * 2 * i / N) - Math.PI / 2;
  }
  function point(i, r) {
    return [CX + r * Math.cos(angle(i)), CY + r * Math.sin(angle(i))];
  }
  function pts(r) {
    return Array.from({ length: N }, (_, i) => point(i, r).join(',')).join(' ');
  }

  [5, 4, 3, 2, 1].forEach((step) => {
    const el = document.getElementById('ring' + step);
    if (el) el.setAttribute('points', pts(RADIUS * step / 5));
  });

  const axisG = document.getElementById('axisLines');
  if (axisG) {
    SCORES.forEach((_, i) => {
      const [x, y] = point(i, RADIUS);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', CX); line.setAttribute('y1', CY);
      line.setAttribute('x2', x); line.setAttribute('y2', y);
      axisG.appendChild(line);
    });
  }

  const labelsG = document.getElementById('axisLabels');
  if (labelsG) {
    SCORES.forEach((s, i) => {
      const [x, y] = point(i, RADIUS + 16);
      const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      txt.setAttribute('x', x);
      txt.setAttribute('y', y + 3);
      txt.setAttribute('dominant-baseline', 'middle');
      txt.textContent = s.key;
      labelsG.appendChild(txt);
    });
  }

  let radarAnimated = false;
  function drawRadar() {
    if (radarAnimated) return;
    radarAnimated = true;

    const polyEl = document.getElementById('dataPolygon');
    const dotsG = document.getElementById('dataDots');

    let start = null;
    const dur = 900;
    function frame(ts) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const animPts = SCORES.map((s, i) => {
        const r = ease * (s.val / s.max) * RADIUS;
        return point(i, r).join(',');
      }).join(' ');
      polyEl.setAttribute('points', animPts);

      if (dotsG) {
        dotsG.innerHTML = '';
        SCORES.forEach((s, i) => {
          const r = ease * (s.val / s.max) * RADIUS;
          const [x, y] = point(i, r);
          const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          circle.setAttribute('cx', x); circle.setAttribute('cy', y);
          circle.setAttribute('r', p > .8 ? '4' : '2');
          circle.setAttribute('fill', 'var(--red)');
          circle.setAttribute('stroke', 'white');
          circle.setAttribute('stroke-width', '1.5');
          dotsG.appendChild(circle);
        });
      }

      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const radarRows = document.getElementById('radarRows');
  if (radarRows) {
    radarRows.innerHTML = SCORES.map(s => `
      <div class="radar-row">
        <span class="radar-row-key">${s.key}</span>
        <div class="radar-row-val">
          <div class="radar-row-bar"><div class="radar-row-fill" data-w="${s.val / s.max * 100}"></div></div>
          <span class="radar-row-n ${s.val === 5 ? 'hi' : ''}">${s.val}</span>
        </div>
      </div>`).join('');
  }

  const radarObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      drawRadar();
      e.target.querySelectorAll('.radar-row-fill').forEach(f => {
        f.style.width = f.dataset.w + '%';
      });
      radarObs.unobserve(e.target);
    });
  }, { threshold: .25 });

  const rs = document.getElementById('radarSection');
  if (rs) radarObs.observe(rs);

  /* ═══════════════════════════════════════
     SCORE COUNTER
  ═══════════════════════════════════════ */
  let scoreAnimated = false;
  function animateScore() {
    if (scoreAnimated) return;
    scoreAnimated = true;
    const el = document.getElementById('scoreNum');
    if (!el) return;
    el.classList.add('counting');
    const dur = 1600;
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = ease * 87.5;
      const dec = val % 1 >= .45 && p > .88 ? ',5' : ',0';
      el.innerHTML = `${Math.floor(val)}<span>${dec}</span>`;
      if (p < 1) { requestAnimationFrame(step); }
      else {
        el.innerHTML = '87<span>,5</span>';
        el.classList.remove('counting');
      }
    }
    requestAnimationFrame(step);
  }

  const scoreObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateScore(); scoreObs.unobserve(e.target); }
    });
  }, { threshold: .4 });

  const ss = document.getElementById('scoreStamp');
  if (ss) scoreObs.observe(ss);

  /* ═══════════════════════════════════════
     CARD SELECTION (Comparison)
  ═══════════════════════════════════════ */
  window.selectCard = (m) => {
    document.querySelectorAll('.cmp-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.m === m);
    });

    document.getElementById('ctaV60').classList.toggle('active', m === 'v60');
    document.getElementById('ctaPrensa').classList.toggle('active', m === 'prensa');

    setMethod(m);

    setTimeout(() => {
      document.querySelector('.method-wrap').scrollIntoView({
        behavior: 'smooth', block: 'start'
      });
    }, 320);
  };

  /* ═══════════════════════════════════════
     DECISION HELPER
  ═══════════════════════════════════════ */
  const DECISION_ICONS = { v60: '☕', prensa: '🫙' };
  const DECISION_NAMES = { v60: 'V60 — Filtrado', prensa: 'Prensa Francesa' };

  document.querySelectorAll('.decide-opt').forEach(btn => {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.decide-opt').forEach(b => b.classList.remove('chosen'));
      this.classList.add('chosen');

      const rec = this.dataset.rec;
      const reason = this.dataset.reason;
      const icon = DECISION_ICONS[rec];

      document.getElementById('decideIcon').textContent = icon;
      document.getElementById('decideMethod').textContent = DECISION_NAMES[rec];
      document.getElementById('decideReason').textContent = reason;

      const cta = document.getElementById('decideCta');
      cta.onclick = () => selectCard(rec);

      document.getElementById('decideResult').classList.add('on');
    });
  });

  /* ═══════════════════════════════════════
     TRAIT BARS (Compare)
  ═══════════════════════════════════════ */
  const traitObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.cmp-trait-fill').forEach(f => {
          f.style.width = f.dataset.w + '%';
        });
        traitObs.unobserve(e.target);
      }
    });
  }, { threshold: .25 });

  const cmpCards = document.getElementById('cmpCards');
  if (cmpCards) traitObs.observe(cmpCards);

  /* ═══════════════════════════════════════
     STOCK BAR
  ═══════════════════════════════════════ */
  function animateStock() {
    const el = document.getElementById('stockFill');
    if (el) el.style.width = el.dataset.pct + '%';
  }

  /* ═══════════════════════════════════════
     REVEAL OBSERVER
  ═══════════════════════════════════════ */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); revealObs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -48px 0px', threshold: .05 });
  document.querySelectorAll('.r').forEach(el => revealObs.observe(el));

  /* ═══════════════════════════════════════
     STOCK OBSERVER
  ═══════════════════════════════════════ */
  const stockObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { animateStock(); stockObs.unobserve(e.target); } });
  }, { threshold: .3 });
  const stockEl = document.querySelector('.stock');
  if (stockEl) stockObs.observe(stockEl);

  /* ═══════════════════════════════════════
     TIMER OBSERVER (sticky)
  ═══════════════════════════════════════ */
  const timerObs = new IntersectionObserver(entries => {
    entries.forEach(e => document.getElementById('timer').classList.toggle('on', e.isIntersecting));
  }, { rootMargin: '-60px 0px 0px 0px', threshold: .01 });
  timerObs.observe(document.getElementById('stepsSection'));

  /* ═══════════════════════════════════════
     HERO PARALLAX
  ═══════════════════════════════════════ */
  const heroBg = document.getElementById('heroBg');
  function parallax() {
    const y = window.scrollY;
    if (heroBg) heroBg.style.transform = `translateY(${y * 0.28}px)`;
  }

  /* ═══════════════════════════════════════
     KEYBOARD SHORTCUTS
  ═══════════════════════════════════════ */
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') { e.preventDefault(); toggleTimer(); }
    if (e.code === 'KeyR') resetTimer();
    if (e.code === 'KeyF') toggleFocus();
  });

  /* ═══════════════════════════════════════
     SCROLL HANDLERS
  ═══════════════════════════════════════ */
  const nav = document.getElementById('nav');
  const fab = document.getElementById('fab');
  window.addEventListener('scroll', () => {
    const s = window.scrollY;
    const h = document.body.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle('solid', s > 60);
    document.getElementById('prog').style.width = (s / h * 100) + '%';
    if (fab) fab.classList.toggle('on', s > 300);
    parallax();
  }, { passive: true });

  /* ═══════════════════════════════════════
     SHARE FUNCTION
  ═══════════════════════════════════════ */
  window.doShare = () => {
    if (navigator.share) {
      navigator.share({ title: 'Ninho do Gavião · Lucca', url: location.href });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(() => alert('Link copiado!'));
    }
  };

  /* ═══════════════════════════════════════
     INIT
  ═══════════════════════════════════════ */
  setTimeout(() => {
    const hero = document.getElementById('hero');
    if (hero) hero.classList.add('loaded');
  }, 80);
})();