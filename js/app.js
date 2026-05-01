// Little Oklahoma — App principal
// Navegación, sidebar responsive, inicialización de módulos

const App = (() => {
  const SECTIONS = ['sombras', 'ppfd', 'inventario', 'config'];

  let currentSection = 'sombras';

  function init() {
    Config.load();
    setupNav();
    setupSidebar();
    navigateTo('sombras');
  }

  function navigateTo(id) {
    if (!SECTIONS.includes(id)) return;
    currentSection = id;

    // Secciones
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(`sec-${id}`);
    if (el) el.classList.add('active');

    // Nav items
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll(`[data-nav="${id}"]`).forEach(n => n.classList.add('active'));

    // Actualizar header
    updatePageHeader(id);

    // Renderizar módulo correspondiente
    if (id === 'sombras' && typeof Sombras !== 'undefined') Sombras.render();
    if (id === 'ppfd'    && typeof PPFD    !== 'undefined') PPFD.render();
    if (id === 'config'  && typeof ConfigUI !== 'undefined') ConfigUI.init();

    // Cerrar sidebar en mobile
    closeSidebar();
  }

  const HEADERS = {
    sombras: {
      eyebrow: 'Posición solar',
      title:   'Sombras del vivero',
      desc:    'Orientación de cada pared respecto al sol, hora a hora y mes a mes.',
    },
    ppfd: {
      eyebrow: 'Luz fotosintética',
      title:   'PPFD & DLI',
      desc:    'Radiación útil para la fotosíntesis basada en datos reales NASA POWER 2022–2025.',
    },
    inventario: {
      eyebrow: 'Mis plantas',
      title:   'Inventario',
      desc:    'Registro de cactus, semillas y el estado de tu colección.',
    },
    config: {
      eyebrow: 'Ajustes',
      title:   'Mi vivero',
      desc:    'Coordenadas, paredes y parámetros de tu vivero específico.',
    },
  };

  function updatePageHeader(id) {
    const h = HEADERS[id] || {};
    const ey = document.getElementById('page-eyebrow');
    const ti = document.getElementById('page-title');
    const de = document.getElementById('page-desc');
    if (ey) ey.textContent = h.eyebrow || '';
    if (ti) ti.textContent = h.title || '';
    if (de) de.textContent = h.desc || '';
  }

  function setupNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-nav');
        if (id) navigateTo(id);
      });
    });
  }

  function setupSidebar() {
    const toggle = document.getElementById('sidebar-toggle');
    const overlay = document.getElementById('sidebar-overlay');
    const sidebar = document.getElementById('sidebar');

    if (toggle) {
      toggle.addEventListener('click', () => {
        const isOpen = sidebar.classList.contains('open');
        isOpen ? closeSidebar() : openSidebar();
      });
    }

    if (overlay) {
      overlay.addEventListener('click', closeSidebar);
    }

    // Cerrar con Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeSidebar();
    });
  }

  function openSidebar() {
    document.getElementById('sidebar')?.classList.add('open');
    document.getElementById('sidebar-overlay')?.classList.add('open');
    document.getElementById('sidebar-toggle')?.classList.add('open');
  }

  function closeSidebar() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('open');
    document.getElementById('sidebar-toggle')?.classList.remove('open');
  }

  // Exponer navegación global
  window.navigateTo = navigateTo;

  return { init, navigateTo };
})();

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => App.init());
