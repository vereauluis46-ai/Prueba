// Matemática solar para Little Oklahoma
// Coordenadas configurables, fórmulas de astronomía solar

const SolarMath = (() => {
  function toRad(d) { return d * Math.PI / 180; }
  function toDeg(r) { return r * 180 / Math.PI; }

  // Posición solar para una ubicación, mes y hora dada
  function position(lat, lon, month, hourDecimal) {
    const doy = [0,31,59,90,120,151,181,212,243,273,304,334][month] + 15;
    const B = toRad(360 / 365 * (doy - 81));
    const decl = toDeg(Math.asin(Math.sin(toRad(23.45)) * Math.sin(B)));
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const solarTime = hourDecimal + (lon - (-75)) / 15 + eot / 60;
    const ha = toRad(15 * (solarTime - 12));
    const latR = toRad(lat);
    const declR = toRad(decl);
    const sinAlt = Math.sin(latR) * Math.sin(declR) + Math.cos(latR) * Math.cos(declR) * Math.cos(ha);
    const alt = toDeg(Math.asin(Math.max(-1, Math.min(1, sinAlt))));

    if (alt <= 0) {
      return { alt: 0, az: 0, up: false, decl: Math.round(decl * 10) / 10 };
    }

    const cosAz = (Math.sin(declR) - Math.sin(latR) * Math.sin(toRad(alt))) /
                  (Math.cos(latR) * Math.cos(toRad(alt)));
    let az = toDeg(Math.acos(Math.max(-1, Math.min(1, cosAz))));
    if (solarTime > 12) az = 360 - az;

    return {
      alt:  Math.round(alt * 10) / 10,
      az:   Math.round(az * 10) / 10,
      up:   true,
      decl: Math.round(decl * 10) / 10,
    };
  }

  // Diferencia angular entre dos azimuts (0-180)
  function angDiff(a, b) {
    let d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  }

  // Estado de una pared dado el sol
  function wallStatus(wall, pos, parapetoAlt) {
    if (!pos.up) return 'night';
    const diff = angDiff(wall.az, pos.az);
    if (diff > 90) return 'shadow';
    if (wall.obs > 0 && pos.alt < wall.obs) return 'shadow';
    if (pos.alt < parapetoAlt) return 'low';
    const inc = Math.cos(toRad(diff)) * Math.sin(toRad(pos.alt));
    return inc > 0.5 ? 'strong' : 'moderate';
  }

  // Nombre de dirección desde azimut
  function azName(az) {
    const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
    return dirs[Math.round(az / 22.5) % 16];
  }

  // Calcular ángulo del parapeto
  function parapetoAngle(heightCm, distCm) {
    return Math.round(Math.atan(heightCm / distCm) * 180 / Math.PI * 10) / 10;
  }

  // Formatear hora decimal como HH:MM
  function fmtHour(h) {
    const hh = Math.floor(h);
    const f = h % 1;
    const mm = f < 0.125 ? '00' : f < 0.375 ? '15' : f < 0.625 ? '30' : '45';
    return `${String(hh).padStart(2, '0')}:${mm}`;
  }

  return { position, angDiff, wallStatus, azName, parapetoAngle, fmtHour };
})();

// Colores por estado de pared
const WALL_COLORS = {
  strong:   '#c84030',
  moderate: '#c08030',
  low:      '#a06020',
  shadow:   '#2a5018',
  night:    'rgba(80,76,68,0.25)',
};

const WALL_LABELS = {
  strong:   'Fuerte',
  moderate: 'Moderado',
  low:      'Sol bajo',
  shadow:   'Sombra',
  night:    'Noche',
};
