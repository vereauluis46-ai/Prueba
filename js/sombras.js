// Módulo Sombras — Little Oklahoma
const Sombras = (() => {
  const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const MONTHS_F = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  let month = 3, hour = 12;

  function init() {
    document.getElementById('s-month').addEventListener('input', e => {
      month = parseInt(e.target.value);
      render();
    });
    document.getElementById('s-hour').addEventListener('input', e => {
      hour = parseFloat(e.target.value);
      render();
    });
  }

  function render() {
    const cfg = Config.get();
    const pos = SolarMath.position(cfg.lat, cfg.lon, month, hour);
    const wallStats = cfg.walls.map(w => ({
      ...w, status: SolarMath.wallStatus(w, pos, cfg.parapetoAlt)
    }));

    document.getElementById('s-month-val').textContent = MONTHS[month];
    const hEl = document.getElementById('s-hour-val');
    hEl.textContent = SolarMath.fmtHour(hour);
    hEl.style.color = hour >= 10 && hour <= 14 ? '#c84030'
                    : hour >= 8  && hour <= 16 ? '#c08030'
                    : 'var(--tx-2)';

    renderStats(pos, cfg);
    drawCanvas(pos, wallStats, cfg);
    renderWalls(wallStats);
    renderTimeline(cfg, month);
    renderNote(pos, wallStats, month, hour);
  }

  function renderStats(pos, cfg) {
    document.getElementById('s-stats').innerHTML = `
      <div class="stat">
        <div class="stat__label">Altitud solar</div>
        <div class="stat__value" style="color:var(--sun)">${pos.up ? pos.alt + '°' : '—'}</div>
        <div class="stat__sub">${pos.up ? 'Sobre el horizonte' : 'Noche / sin sol'}</div>
      </div>
      <div class="stat">
        <div class="stat__label">Azimut solar</div>
        <div class="stat__value">${pos.up ? pos.az + '°' : '—'}</div>
        <div class="stat__sub">${pos.up ? 'Dirección: ' + SolarMath.azName(pos.az) : ''}</div>
      </div>
      <div class="stat">
        <div class="stat__label">Declinación</div>
        <div class="stat__value">${pos.decl}°</div>
        <div class="stat__sub">${pos.decl > 0 ? 'Sol inclinado al Norte' : 'Sol inclinado al Sur'}</div>
      </div>
      <div class="stat">
        <div class="stat__label">Borde del techo</div>
        <div class="stat__value" style="color:${pos.up && pos.alt < cfg.parapetoAlt ? '#c08030' : '#5aaa2a'}">
          ${pos.up ? (pos.alt < cfg.parapetoAlt ? 'Bloquea' : 'Libre') : '—'}
        </div>
        <div class="stat__sub">Umbral ${cfg.parapetoAlt.toFixed(1)}°</div>
      </div>
    `;
  }

  function drawCanvas(pos, wallStats, cfg) {
    const cv = document.getElementById('s-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = 260, H = 260, cx = 130, cy = 130, R = 100;
    ctx.clearRect(0, 0, W, H);

    // Fondo circular
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255,255,255,0.02)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.55, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.stroke();

    // Ejes
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(cx, cy - R + 5); ctx.lineTo(cx, cy + R - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - R + 5, cy); ctx.lineTo(cx + R - 5, cy); ctx.stroke();

    // Cardinales
    ctx.font = 'bold 13px Syne, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText('N', cx, cy - R - 13);
    ctx.fillText('S', cx, cy + R + 13);
    ctx.fillText('E', cx + R + 13, cy);
    ctx.fillText('O', cx - R - 13, cy);

    // Marcas 45°
    for (let a = 0; a < 360; a += 45) {
      const ar = a * Math.PI / 180;
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + (R - 5) * Math.sin(ar), cy - (R - 5) * Math.cos(ar));
      ctx.lineTo(cx + (R + 3) * Math.sin(ar), cy - (R + 3) * Math.cos(ar));
      ctx.stroke();
    }

    // Vivero cuadrado
    const sq = 46;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(cx - sq, cy - sq, sq * 2, sq * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 0.5;
    ctx.strokeRect(cx - sq, cy - sq, sq * 2, sq * 2);

    // Paredes coloreadas
    // Posiciones: P1=abajo(S), P2=derecha(SE), P3=arriba(NE), P4=izquierda(NW)
    const wallRects = [
      { wi: 0, x: cx - sq,      y: cy + sq - 9,  w: sq * 2, h: 9 },
      { wi: 1, x: cx + sq - 9,  y: cy - sq,      w: 9,      h: sq * 2 },
      { wi: 2, x: cx - sq,      y: cy - sq,      w: sq * 2, h: 9 },
      { wi: 3, x: cx - sq,      y: cy - sq,      w: 9,      h: sq * 2 },
    ];

    wallRects.forEach(r => {
      ctx.fillStyle = WALL_COLORS[wallStats[r.wi].status];
      ctx.fillRect(r.x, r.y, r.w, r.h);
    });

    // Labels de paredes
    ctx.font = '500 10px DM Mono, monospace'; ctx.textAlign = 'center';
    const wPos = [[cx, cy + sq + 16], [cx + sq + 18, cy], [cx, cy - sq - 16], [cx - sq - 18, cy]];
    wallStats.forEach((w, i) => {
      ctx.fillStyle = WALL_COLORS[w.status] === 'rgba(80,76,68,0.25)'
        ? 'rgba(255,255,255,0.2)' : WALL_COLORS[w.status];
      ctx.fillText(w.name, wPos[i][0], wPos[i][1]);
    });

    // Sol
    if (pos.up) {
      const azR = pos.az * Math.PI / 180;
      const sr = R * 0.76;
      const sx = cx + sr * Math.sin(azR), sy = cy - sr * Math.cos(azR);

      ctx.strokeStyle = 'rgba(242,168,34,0.25)'; ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.setLineDash([]);

      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 16);
      g.addColorStop(0, 'rgba(242,168,34,0.85)');
      g.addColorStop(0.45, 'rgba(242,168,34,0.25)');
      g.addColorStop(1, 'rgba(242,168,34,0)');
      ctx.beginPath(); ctx.arc(sx, sy, 16, 0, 2 * Math.PI);
      ctx.fillStyle = g; ctx.fill();

      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#f2a822'; ctx.fill();

      ctx.fillStyle = 'rgba(242,168,34,0.85)';
      ctx.font = 'bold 10px DM Mono, monospace';
      ctx.textAlign = sx > cx ? 'left' : 'right';
      ctx.fillText(`${pos.az}° ${SolarMath.azName(pos.az)}`, sx + (sx > cx ? 10 : -10), sy - 10);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.font = '11px DM Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText('Sin sol', cx, cy);
    }

    // Centro
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill();
  }

  function renderWalls(wallStats) {
    document.getElementById('s-walls').innerHTML = wallStats.map(w => {
      const pct = w.status === 'strong' ? 100 : w.status === 'moderate' ? 65 : w.status === 'low' ? 35 : 0;
      return `<div class="tl-row" style="margin-bottom:8px;">
        <span class="tl-name">${w.name} <span style="color:var(--tx-3);font-size:10px;">${w.desc}</span></span>
        <div style="flex:1;height:8px;background:var(--bg-3);border-radius:3px;overflow:hidden;">
          <div style="width:${pct}%;height:100%;background:${WALL_COLORS[w.status]};border-radius:3px;transition:width 0.4s;"></div>
        </div>
        <span style="font-size:11px;min-width:64px;text-align:right;color:${WALL_COLORS[w.status]};">${WALL_LABELS[w.status]}</span>
      </div>`;
    }).join('');
  }

  function renderTimeline(cfg, mo) {
    const hours = [];
    for (let h = 5; h <= 19; h += 0.25) hours.push(h);
    const span = 14;

    document.getElementById('s-timeline').innerHTML = cfg.walls.map(wall => {
      const segs = hours.map(h => {
        const p = SolarMath.position(cfg.lat, cfg.lon, mo, h);
        return SolarMath.wallStatus(wall, p, cfg.parapetoAlt);
      });
      const bars = segs.map((st, i) => {
        const lp = ((hours[i] - 5) / span * 100).toFixed(2);
        const wp = (0.25 / span * 100).toFixed(2);
        return `<div class="tl-seg" style="left:${lp}%;width:${wp}%;background:${WALL_COLORS[st]};"></div>`;
      }).join('');
      const now = ((hour - 5) / span * 100).toFixed(2);
      const ticks = [6, 8, 10, 12, 14, 16, 18].map(h => {
        const lp = ((h - 5) / span * 100).toFixed(2);
        return `<div style="position:absolute;left:${lp}%;top:2px;font-size:9px;color:rgba(255,255,255,0.3);transform:translateX(-50%)">${h}h</div>`;
      }).join('');
      return `<div class="tl-row" style="margin-bottom:4px;">
        <span class="tl-name">${wall.name}</span>
        <div class="tl-bar">${bars}${ticks}
          <div class="tl-cursor" style="left:${now}%;"></div>
        </div>
      </div>`;
    }).join('');
  }

  function renderNote(pos, wallStats, mo, hr) {
    const activas = wallStats.filter(w => w.status === 'strong' || w.status === 'moderate').map(w => w.name);
    const note = pos.up
      ? `${MONTHS_F[mo]}, ${SolarMath.fmtHour(hr)} — Sol a ${pos.az}° (${SolarMath.azName(pos.az)}), altitud ${pos.alt}°. `
        + (pos.decl > 0 ? 'El sol se mueve hacia el Norte este mes.' : 'El sol se mueve hacia el Sur este mes.')
        + (activas.length ? ` Sol directo en: ${activas.join(', ')}.` : ' Ninguna pared con sol directo ahora.')
        + (pos.alt < Config.get().parapetoAlt ? ' El borde del techo está bloqueando el sol lateral.' : '')
      : `A las ${SolarMath.fmtHour(hr)} en ${MONTHS_F[mo]} el sol está bajo el horizonte.`;
    document.getElementById('s-note').textContent = note;
  }

  return { init, render };
})();
