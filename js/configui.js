// ConfigUI — formulario de configuración
const ConfigUI = (() => {
  function init() {
    const cfg = Config.get();
    document.getElementById('c-lat').value = cfg.lat;
    document.getElementById('c-lon').value = cfg.lon;
    buildWallForm(cfg.walls);
  }

  function buildWallForm(walls) {
    document.getElementById('c-walls-form').innerHTML = walls.map((w, i) => `
      <div style="background:var(--bg-3);border-radius:var(--r);padding:16px;margin-bottom:12px;">
        <div class="label-sm mb-12" style="color:var(--sun);">${w.name}</div>
        <div class="input-grid" style="margin-bottom:0;">
          <div class="field">
            <label class="field__label">Nombre</label>
            <input type="text" id="cw-name-${i}" value="${w.name}">
          </div>
          <div class="field">
            <label class="field__label">Azimut (°)</label>
            <input type="number" id="cw-az-${i}" value="${w.az}" min="0" max="359">
            <span class="field__hint">0°=N · 90°=E · 180°=S · 270°=O</span>
          </div>
          <div class="field">
            <label class="field__label">Descripción</label>
            <input type="text" id="cw-desc-${i}" value="${w.desc}">
          </div>
          <div class="field">
            <label class="field__label">Obstáculo cercano</label>
            <select id="cw-obs-${i}">
              <option value="0"  ${w.obs===0?'selected':''}>Sin obstáculo</option>
              <option value="10" ${w.obs>0&&w.obs<=15?'selected':''}>Edificio lejano (+30m)</option>
              <option value="22" ${w.obs>15&&w.obs<=25?'selected':''}>Edificio a ~25m</option>
              <option value="27" ${w.obs>25?'selected':''}>Pared o muro cercano</option>
            </select>
            <span class="field__hint">Bloquea el sol cuando está bajo en esa dirección.</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  function apply() {
    const lat  = parseFloat(document.getElementById('c-lat').value);
    const lon  = parseFloat(document.getElementById('c-lon').value);
    const parH = parseFloat(document.getElementById('c-par-h').value) || 50;
    const parD = parseFloat(document.getElementById('c-par-d').value) || 120;

    const walls = Config.get().walls.map((_, i) => ({
      name: document.getElementById(`cw-name-${i}`).value,
      az:   parseFloat(document.getElementById(`cw-az-${i}`).value) || 0,
      desc: document.getElementById(`cw-desc-${i}`).value,
      obs:  parseFloat(document.getElementById(`cw-obs-${i}`).value) || 0,
    }));

    Config.update({ lat, lon, parapetoH: parH, parapetoDist: parD, walls });
    Config.save();

    navigateTo('sombras');
  }

  return { init, apply };
})();
