// Configuración del vivero — Little Oklahoma
// Estado global mutable

const Config = (() => {
  const DEFAULT = {
    lat: -6.76012,
    lon: -79.85038,
    parapetoAlt: 22.6, // grados — calculado de 50cm altura, 120cm distancia
    walls: [
      { name: 'Pared 1', az: 196, desc: 'Sur',      obs: 0  },
      { name: 'Pared 2', az: 113, desc: 'Sureste',  obs: 27 },
      { name: 'Pared 3', az: 28,  desc: 'Noreste',  obs: 0  },
      { name: 'Pared 4', az: 297, desc: 'Noroeste', obs: 22 },
    ],
  };

  let state = JSON.parse(JSON.stringify(DEFAULT));

  function get() { return state; }

  function update(newConfig) {
    state = { ...state, ...newConfig };
    // Recalcular parapeto si cambiaron los valores
    if (newConfig.parapetoH !== undefined || newConfig.parapetoDist !== undefined) {
      const h = newConfig.parapetoH ?? state.parapetoH ?? 50;
      const d = newConfig.parapetoDist ?? state.parapetoDist ?? 120;
      state.parapetoAlt = SolarMath.parapetoAngle(h, d);
    }
    return state;
  }

  function reset() {
    state = JSON.parse(JSON.stringify(DEFAULT));
    return state;
  }

  // Guardar en localStorage si disponible
  function save() {
    try {
      localStorage.setItem('lo_config', JSON.stringify(state));
    } catch(e) {}
  }

  function load() {
    try {
      const saved = localStorage.getItem('lo_config');
      if (saved) state = { ...DEFAULT, ...JSON.parse(saved) };
    } catch(e) {}
    return state;
  }

  return { get, update, reset, save, load };
})();
