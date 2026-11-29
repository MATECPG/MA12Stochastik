/* MA12 · Online-Übungen 3.2 – gemeinsame Hilfsfunktionen */
const EW = (() => {
  const fmt = (x, d = 2) => { const r = parseFloat(x.toFixed(d)); return String(Object.is(r, -0) ? 0 : r).replace('.', ','); };
  const fm = (x, d = 2) => fmt(x, d).replace(',', '{,}');
  const fmFix = (x, d = 2) => fmtFix(x, d).replace(',', '{,}');
  const fmtFix = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
  const kenn = (xs, ps) => {
    const mu = xs.reduce((s, x, i) => s + x * ps[i], 0);
    const va = xs.reduce((s, x, i) => s + (x - mu) ** 2 * ps[i], 0);
    return { mu, va, sigma: Math.sqrt(va) };
  };

  /* Histogramm als SVG-String.
     o: {xs, ps, w, h, farbe, xmin, xmax, ymax, mu (Linie), band (true: μ±σ), waage:{s, winkel}, beschr} */
  function histo(o) {
    const w = o.w || 600, h = o.h || 270;
    const L = o.waage ? 20 : 46, R = 16, T = 18, B = o.waage ? 70 : 40;
    const xmin = o.xmin ?? Math.min(...o.xs) - 0.7, xmax = o.xmax ?? Math.max(...o.xs) + 0.7;
    const ymax = o.ymax ?? Math.max(0.1, Math.ceil(Math.max(...o.ps) * 10 + 0.001) / 10);
    const sx = x => L + (x - xmin) / (xmax - xmin) * (w - L - R);
    const by = h - B;
    const sy = y => by - y / ymax * (by - T);
    const farbe = o.farbe || '#B3282D';
    const bw = Math.min(0.62, 0.62 * (o.breite || 1)) * (w - L - R) / (xmax - xmin);
    let s = `<svg class="diagramm" viewBox="0 0 ${w} ${h}" role="img" aria-label="${o.beschr || 'Histogramm'}">`;
    let g = '';
    if (!o.waage) {
      for (let y = 0.1; y <= ymax + 1e-9; y += 0.1) {
        g += `<line x1="${L}" x2="${w - R}" y1="${sy(y)}" y2="${sy(y)}" stroke="#E7DED0"/>`;
        g += `<text x="${L - 6}" y="${sy(y) + 4}" font-size="12" text-anchor="end" fill="#5f5650">${fmtFix(y, 1)}</text>`;
      }
    }
    if (o.band) {
      const k = kenn(o.xs, o.ps);
      g += `<rect x="${sx(k.mu - k.sigma)}" y="${T - 4}" width="${sx(k.mu + k.sigma) - sx(k.mu - k.sigma)}" height="${by - T + 4}" fill="#C9952B" opacity=".18"/>`;
    }
    o.xs.forEach((x, i) => {
      const p = o.ps[i];
      if (p > 0) g += `<rect x="${sx(x) - bw / 2}" y="${sy(p)}" width="${bw}" height="${by - sy(p)}" fill="${farbe}" rx="2"/>`;
      if (o.waage && p > 0) g += `<text x="${sx(x)}" y="${sy(p) - 5}" font-size="12" text-anchor="middle" fill="#5f5650">${fmtFix(p, 2)}</text>`;
    });
    if (o.waage) {
      g += `<rect x="${sx(xmin)}" y="${by}" width="${sx(xmax) - sx(xmin)}" height="18" rx="4" fill="#6B4A2B"/>`;
    } else {
      g += `<line x1="${L}" x2="${w - R}" y1="${by}" y2="${by}" stroke="#2A2420"/>`;
    }
    const ticks = [];
    for (let x = Math.ceil(xmin); x <= xmax; x++) ticks.push(x);
    ticks.forEach(x => {
      g += o.waage ? `<text x="${sx(x)}" y="${by + 14}" font-size="13" font-weight="700" text-anchor="middle" fill="#FFF8EC">${String(x).replace('-', '−')}</text>`
        : `<text x="${sx(x)}" y="${by + 18}" font-size="13" text-anchor="middle" fill="#2A2420">${String(x).replace('-', '−')}</text>`;
    });
    if (o.mu !== undefined) {
      g += `<line x1="${sx(o.mu)}" x2="${sx(o.mu)}" y1="${T - 6}" y2="${by}" stroke="#1E4D3A" stroke-width="2" stroke-dasharray="6 4"/>`;
      g += `<text x="${sx(o.mu) + 5}" y="${T + 8}" font-size="13" fill="#1E4D3A" font-weight="700">μ</text>`;
    }
    if (o.waage) {
      const px = sx(o.waage.s), py = by + 18;
      s += `<g style="transform-origin:${px}px ${py}px;transform:rotate(${o.waage.winkel || 0}deg);transition:transform .9s cubic-bezier(.3,1.4,.5,1)">${g}</g>`;
      s += `<polygon points="${px},${py} ${px - 14},${py + 30} ${px + 14},${py + 30}" fill="#1E4D3A"/>`;
      s += `<rect x="${L}" y="${py + 30}" width="${w - L - R}" height="4" fill="#CBBFAE"/>`;
    } else s += g;
    return s + '</svg>';
  }

  /* Tipps, Fehlversuche, Lösung (Lösung nach 3 Fehlversuchen) */
  function hilfen(box, tipps, loesungHtml) {
    let nT = 0, fehl = 0, loesungGezeigt = false;
    const zeile = document.createElement('div'); zeile.className = 'zeile';
    const bt = document.createElement('button'); bt.className = 'btn zweit'; bt.type = 'button'; bt.textContent = 'Tipp 1 zeigen';
    const bl = document.createElement('button'); bl.className = 'btn loes'; bl.type = 'button'; bl.textContent = 'Lösung zeigen'; bl.hidden = true;
    zeile.append(bt, bl);
    const ziel = document.createElement('div');
    box.append(zeile, ziel);
    bt.addEventListener('click', () => {
      const d = document.createElement('div'); d.className = 'tipp';
      d.innerHTML = `<b>Tipp ${nT + 1}:</b> ${tipps[nT]}`; ziel.append(d); mathe(d);
      nT++;
      if (nT >= tipps.length) bt.hidden = true; else bt.textContent = `Tipp ${nT + 1} zeigen`;
    });
    const zeigeLoesung = () => {
      if (loesungGezeigt) return; loesungGezeigt = true;
      const d = document.createElement('div'); d.className = 'loesung';
      d.innerHTML = `<b>Lösung:</b> ${loesungHtml}`; ziel.append(d); mathe(d); bl.hidden = true;
    };
    bl.addEventListener('click', zeigeLoesung);
    return {
      fehler() { fehl++; if (fehl >= 3 && !loesungGezeigt) bl.hidden = false; },
      geloest() { bt.hidden = true; bl.hidden = true; }
    };
  }

  function mathe(el) {
    if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  }

  function schnee() {
    const h = document.querySelector('header'); if (!h) return;
    for (let i = 0; i < 26; i++) {
      const f = document.createElement('span'); f.className = 'flocke'; f.textContent = i % 3 ? '•' : '❄';
      f.setAttribute('aria-hidden', 'true');
      f.style.left = (Math.random() * 100) + '%';
      f.style.fontSize = (8 + Math.random() * 10) + 'px';
      f.style.animationDuration = (5 + Math.random() * 7) + 's';
      f.style.animationDelay = (-Math.random() * 10) + 's';
      h.append(f);
    }
  }

  const speicher = {
    lies(k) { try { return JSON.parse(localStorage.getItem('ma12-ewsa-' + k) || '{}'); } catch (e) { return {}; } },
    schreib(k, v) { try { localStorage.setItem('ma12-ewsa-' + k, JSON.stringify(v)); } catch (e) { } }
  };


  /* Lichterkette über alle drei Übungen: jede gelöste Runde = ein Licht */
  const UEB = [
    {key: 'mu', seite: 'ewsa-1-mu.html', n: 4, farbe: '#E8443A', name: 'Übung 1'},
    {key: 'streuung', seite: 'ewsa-2-streuung.html', n: 3, farbe: '#3FBF6E', name: 'Übung 2'},
    {key: 'zuordnen', seite: 'ewsa-3-zuordnen.html', n: 2, farbe: '#F2C230', name: 'Übung 3'}
  ];
  function kette(neu) {
    const el = document.getElementById('kette'); if (!el) return;
    let an = 0, gesamt = 0, html = '', k = 0;
    UEB.forEach(u => {
      const st = speicher.lies(u.key);
      for (let i = 0; i < u.n; i++, k++) {
        const lit = !!st[i]; gesamt++; if (lit) an++;
        const tief = [10, 22, 28, 22, 10][k % 5];
        const cls = 'licht' + (lit ? ' an' : '') + (neu && neu.key === u.key && neu.i === i ? ' neu' : '');
        const lbl = `${u.name}, Runde ${i + 1}: ${lit ? 'Licht leuchtet' : 'noch aus'}`;
        html += `<a class="${cls}" href="${u.seite}#r${i + 1}" style="margin-top:${tief}px;--glanz:${u.farbe};animation-delay:${(k * 0.37) % 2}s" aria-label="${lbl}" title="${lbl}">
          <svg viewBox="0 0 24 38" aria-hidden="true"><rect x="8" y="0" width="8" height="8" rx="1.5" fill="#3B3B3B"/>
          <path d="M12 7 C3 13 3 26 12 37 C21 26 21 13 12 7 Z" fill="${lit ? u.farbe : '#6E7D74'}" stroke="${lit ? '#FFF6D6' : '#4C5A51'}" stroke-width="1"/>
          <ellipse cx="9" cy="18" rx="2" ry="4.5" fill="#fff" opacity="${lit ? .55 : .25}"/></svg></a>`;
      }
    });
    el.innerHTML = `<svg class="draht" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q10 26 20 6 Q30 26 40 6 Q50 26 60 6 Q70 26 80 6 Q90 26 100 4" fill="none" stroke="#2B2B2B" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>
      <div class="lichter">${html}</div>
      <p class="zaehler"><b>${an} von ${gesamt}</b> Lichtern leuchten${an === gesamt ? ' · Die Kette leuchtet komplett! Frohe Weihnachten!' : ''}</p>`;
    el.classList.toggle('komplett', an === gesamt);
  }

  /* Runden-Navigation: runden = Array, baue(i, karte, fertig) */
  function runden(key, liste, baue) {
    const nav = document.getElementById('runden'), karte = document.getElementById('karte');
    const stand = speicher.lies(key);
    let akt = 0;
    const zeichneNav = () => {
      nav.innerHTML = '';
      liste.forEach((r, i) => {
        const b = document.createElement('button'); b.type = 'button';
        b.innerHTML = `<span class="stern" aria-hidden="true">★</span> ${r.kurz}`;
        if (stand[i]) { b.classList.add('fertig'); b.setAttribute('aria-label', r.kurz + ', gelöst'); }
        if (i === akt) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', () => zeige(i));
        nav.append(b);
      });
    };
    const fertig = i => { stand[i] = 1; speicher.schreib(key, stand); zeichneNav(); kette({key, i}); };
    const zeige = i => {
      akt = i; zeichneNav(); karte.innerHTML = '';
      baue(liste[i], karte, () => fertig(i), i < liste.length - 1 ? () => zeige(i + 1) : null);
      mathe(karte);
    };
    const m = /^#r(\d+)$/.exec(location.hash || '');
    zeige(m && +m[1] >= 1 && +m[1] <= liste.length ? +m[1] - 1 : 0);
    kette();
    window.addEventListener('hashchange', () => { const h = /^#r(\d+)$/.exec(location.hash || ''); if (h && +h[1] >= 1 && +h[1] <= liste.length) zeige(+h[1] - 1); });
  }

  return { kette, fmt, fm, fmFix, fmtFix, kenn, histo, hilfen, mathe, schnee, runden };
})();

