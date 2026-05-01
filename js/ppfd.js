// Módulo PPFD — Little Oklahoma
const PPFD = (() => {
  const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const MONTHS_F = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  let currentTab = 'hora';
  let currentMonth = new Date().getMonth() + 1;
  let currentYear = 0;

  function init() {
    document.getElementById('l-raschel').addEventListener('change', render);
    document.getElementById('l-type').addEventListener('change', render);

    document.querySelectorAll('#ppfd-tabs .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentTab = tab.getAttribute('data-tab');
        document.querySelectorAll('#ppfd-tabs .tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        render();
      });
    });
  }

  function getRaschel() {
    const pct = parseInt(document.getElementById('l-raschel').value) || 65;
    return (100 - pct) / 100;
  }

  function getRange() {
    const t = document.getElementById('l-type').value;
    return CACTUS_RANGES[t] || CACTUS_RANGES.collection;
  }

  function pCol(v, min, max) {
    if (v > max * 1.3) return '#c84030';
    if (v >= min)      return '#5aaa2a';
    if (v >= min * 0.5)return '#c09030';
    if (v > 0)         return '#3a6818';
    return 'transparent';
  }

  function pSt(v, min, max) {
    if (v > max * 1.3) return 'Exceso';
    if (v >= min)      return 'Ideal';
    if (v >= min * 0.5)return 'Aceptable';
    if (v > 0)         return 'Bajo';
    return '';
  }

  function render() {
    const r = getRaschel();
    const { pMin, pMax, dMin, dMax } = getRange();
    const pts = interp15(currentMonth, r);
    const dli = calcDLI(currentMonth, r);
    const peak = Math.max(...pts.map(p => p.r));
    const iPts = pts.filter(p => p.r >= pMin && p.r <= pMax * 1.3);
    const iS = iPts.length ? iPts[0].label : '—';
    const iE = iPts.length ? iPts[iPts.length - 1].label : '—';

    // Stats
    document.getElementById('l-stats').innerHTML = `
      <div class="stat">
        <div class="stat__label">PPFD pico</div>
        <div class="stat__value" style="color:${pCol(peak,pMin,pMax)}">${peak}<span class="stat__unit">μmol/m²/s</span></div>
        <div class="stat__sub">Ideal: ${pMin}–${pMax}</div>
      </div>
      <div class="stat">
        <div class="stat__label">DLI diario</div>
        <div class="stat__value" style="color:${pCol(dli,dMin,dMax)}">${dli}<span class="stat__unit">mol/m²/d</span></div>
        <div class="stat__sub">Ideal: ${dMin}–${dMax}</div>
      </div>
      <div class="stat">
        <div class="stat__label">Horas ideales</div>
        <div class="stat__value" style="font-size:13px;">${iS}–${iE}</div>
        <div class="stat__sub">PPFD ≥${pMin} μmol/m²/s</div>
      </div>
      <div class="stat">
        <div class="stat__label">Transmisión raschel</div>
        <div class="stat__value">${Math.round(r*100)}<span class="stat__unit">%</span></div>
        <div class="stat__sub">Bloqueo ${100-Math.round(r*100)}%</div>
      </div>
    `;

    // Selector de mes
    document.getElementById('l-months').innerHTML = MONTHS.map((m, i) =>
      `<button class="month-btn${i+1===currentMonth?' active':''}" onclick="PPFD.setMonth(${i+1})">${m}</button>`
    ).join('');

    let html = '', note = '';

    if (currentTab === 'hora') {
      const maxV = Math.max(...pts.map(p => p.ext)) || 1;
      html = pts.filter(p => p.ext > 0 || p.r > 0).map(p => {
        const pE = Math.round(p.ext / maxV * 100);
        const pR = Math.round(p.r / maxV * 100);
        const hr = parseInt(p.label);
        const bg = hr >= 10 && hr <= 14 ? 'rgba(200,64,48,0.08)' : hr >= 8 ? 'rgba(192,128,48,0.06)' : 'transparent';
        return `<div class="bar-row">
          <span class="bar-row__name" style="background:${bg};border-radius:2px;padding:1px 4px;">${p.label}</span>
          <div class="bar-row__track">
            <div style="position:absolute;top:0;left:0;height:100%;width:${pE}%;background:rgba(255,255,255,0.05);border-radius:3px;"></div>
            <div class="bar-row__fill" style="width:${pR}%;background:${pCol(p.r,pMin,pMax)};"></div>
            <div class="bar-marker" style="left:${Math.round(pMin/maxV*100)}%;"></div>
            <div class="bar-marker" style="left:${Math.round(pMax/maxV*100)}%;"></div>
          </div>
          <span class="bar-row__value">${p.r} μmol/m²/s</span>
          <span class="bar-row__status" style="color:${pCol(p.r,pMin,pMax)}">${pSt(p.r,pMin,pMax)}</span>
        </div>`;
      }).join('');
      note = `Barra gris = exterior sin raschel. Color = bajo raschel ${100-Math.round(r*100)}%. Líneas blancas = rango ideal. En ${MONTHS_F[currentMonth-1]} la luz ideal va de ${iS} a ${iE}.`;

    } else if (currentTab === 'dli') {
      const allDLI = Array.from({length:12}, (_,i) => calcDLI(i+1, r));
      const maxD = Math.max(...allDLI);
      html = `<p style="font-size:11px;color:var(--tx-2);margin-bottom:12px;line-height:1.6;">
        DLI mensual bajo raschel ${100-Math.round(r*100)}% transmisión — ideal: ${dMin}–${dMax} mol/m²/día
      </p>` + allDLI.map((d, i) => `
        <div class="bar-row">
          <span class="bar-row__name">${MONTHS[i]}</span>
          <div class="bar-row__track">
            <div class="bar-row__fill" style="width:${Math.round(d/maxD*100)}%;background:${pCol(d,dMin,dMax)};"></div>
            <div class="bar-marker" style="left:${Math.round(dMin/maxD*100)}%;"></div>
            <div class="bar-marker" style="left:${Math.round(dMax/maxD*100)}%;"></div>
          </div>
          <span class="bar-row__value">${d} mol/m²/d</span>
          <span class="bar-row__status" style="color:${pCol(d,dMin,dMax)}">${pSt(d,dMin,dMax)}</span>
        </div>`).join('');
      note = `Sep–Nov son los meses con más luz en Lambayeque. Jun es el más bajo. Datos reales NASA 2022–2025 incluyendo días nublados.`;

    } else {
      const YEARS = [2022, 2023, 2024, 2025];
      const dliY = {};
      YEARS.forEach(yr => {
        dliY[yr] = NASA_DATA.dli_by_year[yr].map(v => Math.round(v * (r / 0.35) * 10) / 10);
      });
      const maxV = Math.max(...YEARS.flatMap(y => dliY[y]));
      html = `<div class="tabs mb-16" style="margin-bottom:14px;">
        <button class="tab${currentYear===0?' active':''}" onclick="PPFD.setYear(0)">Promedio</button>
        ${YEARS.map(y => `<button class="tab${y===currentYear?' active':''}${y===2023?' c-red':''}" onclick="PPFD.setYear(${y})">${y}${y===2023?' 🌊':''}</button>`).join('')}
      </div>` + MONTHS.map((m, i) => {
        const ys = currentYear === 0 ? YEARS : [currentYear];
        return `<div style="padding:6px 0;border-bottom:1px solid var(--bd-1);">
          <div style="font-size:10px;color:var(--tx-3);margin-bottom:4px;">${m}</div>
          ${ys.map(y => {
            const v = dliY[y][i];
            return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
              <span style="font-size:9px;min-width:44px;color:${y===2023?'#c84030':'var(--tx-3)'};">${y}${y===2023?' 🌊':''}</span>
              <div style="flex:1;height:10px;background:var(--bg-3);border-radius:2px;overflow:hidden;">
                <div style="width:${Math.round(v/maxV*100)}%;height:100%;background:${pCol(v,dMin,dMax)};border-radius:2px;"></div>
              </div>
              <span style="font-size:11px;min-width:52px;text-align:right;color:${pCol(v,dMin,dMax)};">${v} mol</span>
            </div>`;
          }).join('')}
        </div>`;
      }).join('');
      note = `El Niño 2023 🌊 redujo el DLI hasta un 20% en mayo–julio. Los años normales son bastante consistentes.`;
    }

    document.getElementById('l-content').innerHTML = html;
    document.getElementById('l-note').textContent = note;
  }

  function setMonth(m) { currentMonth = m; render(); }
  function setYear(y)  { currentYear = y; render(); }

  return { init, render, setMonth, setYear };
})();
