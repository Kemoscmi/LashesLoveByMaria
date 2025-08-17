
  // Contacto.html

  // ===== Edad visible y oculta =====
const fechaNac = document.getElementById('fechaNac');
const edadVisible = document.getElementById('edad');
const edadOculta = document.getElementById('edadOculta');

fechaNac?.addEventListener('change', () => {
  if(!fechaNac.value) return;
  const hoy = new Date();
  const fn = new Date(fechaNac.value);
  let edad = hoy.getFullYear() - fn.getFullYear();
  const m = hoy.getMonth() - fn.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fn.getDate())) edad--;
  edadVisible.value = `${edad} años`;
  edadOculta.value = edad;
});


// ===== Envío por email (mailto) =====
document.getElementById('formCita')?.addEventListener('submit', function(e){
  e.preventDefault();

  const tel   = document.getElementById('telefono').value.trim();
  const email = document.getElementById('email').value.trim();   // correo del cliente
  const telOk = /^\d{4}-?\d{4}$/.test(tel);
  const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if(!telOk){ alert('Teléfono debe tener 8 dígitos (####-####).'); return; }
  if(!mailOk){ alert('Correo inválido.'); return; }

  const to = 'keitymosc@gmail.com'; // correo de la lashista / negocio
  const subject = 'Nueva cita - Lashes Love';

  const genero = document.querySelector('input[name="genero"]:checked')?.value || '';
  const grados = Array.from(document.querySelectorAll('#formCita input[type="checkbox"]:checked')).map(cb => cb.value);

  const body = `
Nombre: ${document.getElementById('nombre').value}
Teléfono: ${tel}
Email: ${email}
Fecha Nac: ${document.getElementById('fechaNac').value}
Edad: ${document.getElementById('edadOculta').value}
Servicio: ${document.getElementById('servicio').value}
Día: ${document.getElementById('dia').value}
Hora: ${document.getElementById('hora').value}
Ingreso aprox: ₡${document.getElementById('ingreso').value}
Género: ${genero}
Grado académico: ${grados.join(', ')}
Comentarios: ${document.getElementById('comentarios').value}
`.trim();

  // mailto con CC al cliente
  const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&cc=${encodeURIComponent(email)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;

  // (Opcional) también preparar botones de Gmail/Outlook por si prefiere webmail:
  const gmailURL   = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&cc=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const outlookURL = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(to)}&cc=${encodeURIComponent(email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById('btnGmail')?.setAttribute('href', gmailURL);
  document.getElementById('btnOutlook')?.setAttribute('href', outlookURL);

  // (Opcional) WhatsApp de respaldo con el mismo texto:
  const waText = `Hola, quiero agendar una cita:%0A%0A${encodeURIComponent(body)}`;
  const waLink = `https://wa.me/50663299589?text=${waText}`;
  document.getElementById('btnWhats')?.setAttribute('href', waLink);
});



// llenar servicios en contacto con el json 

document.addEventListener('DOMContentLoaded', () => {
  // ===== Poblar combo de servicios desde JSON y preseleccionar por querystring =====
  const selServicio = document.getElementById('servicio');
  if (!selServicio) return;

  // Lee el parámetro `servicio` de la URL
  const params = new URLSearchParams(window.location.search);
  const servicioQS = params.get('servicio'); // puede venir URL-encoded

  // Carga JSON y construye las opciones
  fetch('../js/servicios.json')
    .then(r => r.json())
    .then(lista => {
      // Limpia opciones actuales dejando el placeholder
      selServicio.innerHTML = '<option disabled selected>Elegí un servicio</option>';

      // Agrega cada servicio como opción
      lista.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.nombre;
        opt.textContent = item.nombre; // podrías incluir precio si querés
        selServicio.appendChild(opt);
      });

      // Si vino ?servicio= en la URL, intenta seleccionarlo
      if (servicioQS) {
        // Busca coincidencia exacta o ignore-case/espacios
        const normal = s => s.trim().toLowerCase();
        const match = Array.from(selServicio.options).find(o => normal(o.value) === normal(servicioQS));
        if (match) {
          selServicio.value = match.value;
        }
      }
    })
    .catch(err => {
      console.error('Error cargando servicios.json:', err);
      // Si falla el fetch, el combo queda con las opciones fijas del HTML
      // (opcional: podrías mostrar un mensaje)
    });
});
// fin de contacto.html 





// SERVICIO.HTML
// ====== SERVICIOS (render desde JSON + filtro + deep-link a Contacto) ======
document.addEventListener('DOMContentLoaded', () => {
  // Detecta si estamos en la página de Servicios
  const accordion = document.getElementById('serviciosAccordion');
  if (!accordion) return;

  const pestanasContainer = document.getElementById('pestanas-container');
  const cejasContainer    = document.getElementById('cejas-container');
  const promosContainer   = document.getElementById('promos-container');
  const searchInput       = document.getElementById('searchInput');

// Render de tarjetas desde JSON (con imagen)
fetch('../js/servicios.json')
  .then(r => r.json())
  .then(data => {
    // Fallbacks si el JSON no trae "img"
    const FALLBACKS = [
      { test: /ceja|cejas/i,               src: "../img/servicios/_fb-cejas.jpg" },
      { test: /lift|lifting/i,             src: "../img/servicios/_fb-lift.jpg" },
      { test: /promo/i,                    src: "../img/servicios/_fb-promo.jpg" },
      { test: /mega|volumen/i,             src: "../img/servicios/_fb-volumen.jpg" },
      { test: /cl[aá]sica|cl[aá]sicas/i,   src: "../img/servicios/_fb-clasicas.jpg" },
      { test: /.*/,                        src: "../img/servicios/_fb-pestanas.jpg" }
    ];
    const pickImage = (serv) => {
      if (serv.img) return serv.img;
      const n = serv.nombre || '';
      for (const f of FALLBACKS) { if (f.test.test(n)) return f.src; }
      return "../img/servicios/_fb-pestanas.jpg";
    };

    data.forEach(servicio => {
      const col = document.createElement('div');
      col.classList.add('col-md-6', 'col-lg-4');

      const srcImg = pickImage(servicio);
      const precio = isNaN(Number(servicio.precio))
        ? servicio.precio
        : `₡${Number(servicio.precio).toLocaleString('es-CR')}`;

      col.innerHTML = `
        <div class="card h-100 shadow-sm border-0">
          <img class="card-img-top" src="${srcImg}" alt="${servicio.nombre}">
          <div class="card-body">
            <h5 class="card-title">${servicio.nombre}</h5>
            <p class="card-text mb-1"><i class="bi bi-clock me-1"></i>${servicio.duracion}</p>
            <p class="card-price">${precio}</p>
            <div class="d-grid mt-3">
              <a href="contacto.html?servicio=${encodeURIComponent(servicio.nombre)}#agendar"
                 class="btn btn-pink">
                Agendar servicio
              </a>
            </div>
          </div>
        </div>
      `;

      const n = (servicio.nombre || '').toLowerCase();
      if (n.includes('ceja')) {
        cejasContainer.appendChild(col);
      } else if (n.includes('promo')) {
        promosContainer.appendChild(col);
      } else {
        // por defecto a pestañas
        pestanasContainer.appendChild(col);
      }
    });
  })
  .catch(err => console.error('Error al cargar servicios.json:', err));

  // Filtro por texto + apertura de la categoría correspondiente
  function handleFilter() {
    const q = (searchInput.value || '').toLowerCase();
    const allCards = accordion.querySelectorAll('.card');

    allCards.forEach(card => {
      const title = card.querySelector('.card-title')?.textContent?.toLowerCase() || '';
      card.closest('.col-md-6')?.style.setProperty('display', title.includes(q) ? 'block' : 'none');
    });

    const pestanasSection = document.getElementById('pestanas');
    const cejasSection    = document.getElementById('cejas');
    const promosSection   = document.getElementById('promos');

    // Abre/cierra acordeones según la búsqueda
    const open  = sec => sec && new bootstrap.Collapse(sec, { toggle: true });
    const close = sec => sec && new bootstrap.Collapse(sec, { toggle: false });

    if (q.includes('pestañ')) { open(pestanasSection); } else { close(pestanasSection); }
    if (q.includes('ceja'))   { open(cejasSection);    } else { close(cejasSection); }
    if (q.includes('promo'))  { open(promosSection);   } else { close(promosSection); }
  }

  // Enlaza el input del buscador
  if (searchInput) {
    searchInput.addEventListener('input', handleFilter);
  }
});
    // FIN DEL SERVICIO.HTML



    // Sombrita al hacer scroll
  (function(){
    const nav = document.querySelector('.lashes-nav');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
    onScroll(); window.addEventListener('scroll', onScroll);
  })();

  // Dropdown Idioma -> actualiza etiqueta y llama a translatePage()
  (function(){
    const names = { es:'Español', en:'English', fr:'Français', de:'Deutsch' };
    const current = document.getElementById('langCurrent');
    const hiddenInput = document.getElementById('language'); // lo usa tu Translate.js
    document.querySelectorAll('.lang-menu [data-lang]').forEach(a=>{
      a.addEventListener('click', (e)=>{
        e.preventDefault();
        const lang = a.getAttribute('data-lang');
        current.textContent = names[lang] || lang.toUpperCase();
        if (hiddenInput) hiddenInput.value = lang;
        if (typeof translatePage === 'function') translatePage();
      });
    });
  })();



  // =====================
// GALERÍA - LIGHTBOX
// =====================
(function(){
  const grid = document.getElementById('galleryGrid');
  const modalEl = document.getElementById('galleryModal');
  if(!grid || !modalEl) return;

  const imgs = Array.from(grid.querySelectorAll('img[data-index]'));
  const modal = new bootstrap.Modal(modalEl);
  const modalImg = document.getElementById('modalImage');
  const modalCaption = document.getElementById('modalCaption');
  const btnPrev = modalEl.querySelector('.btn-prev');
  const btnNext = modalEl.querySelector('.btn-next');

  let current = 0;

  function show(idx){
    const it = imgs[idx];
    if(!it) return;
    current = idx;
    modalImg.src = it.src;
    modalImg.alt = it.alt || 'Vista ampliada';
    modalCaption.textContent = it.dataset.caption || '';
    modal.show();
  }

  imgs.forEach(img => {
    img.addEventListener('click', () => show(parseInt(img.dataset.index,10)));
  });

  btnPrev.addEventListener('click', () => show((current - 1 + imgs.length) % imgs.length));
  btnNext.addEventListener('click', () => show((current + 1) % imgs.length));

  modalEl.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft') btnPrev.click();
    if(e.key === 'ArrowRight') btnNext.click();
  });

  modalEl.addEventListener('shown.bs.modal', () => modalEl.focus());
})();

// =====================
// FAB - MÚSICA FLOTANTE
// =====================
(function(){
  const btn   = document.getElementById('fabMusic');
  const icon  = btn?.querySelector('i');
  const audio = document.getElementById('bgAudio');
  if(!btn || !audio) return;

  function setPlayingUI(on) {
    if (on) {
      btn.classList.add('is-playing');
      btn.setAttribute('aria-label','Pausar música');
      btn.title = 'Pausar música';
      icon.className = 'bi bi-pause-fill';
    } else {
      btn.classList.remove('is-playing');
      btn.setAttribute('aria-label','Reproducir música');
      btn.title = 'Reproducir música';
      icon.className = 'bi bi-music-note-beamed';
    }
  }

  btn.addEventListener('click', async () => {
    try {
      if (audio.paused) {
        await audio.play();
        setPlayingUI(true);
      } else {
        audio.pause();
        setPlayingUI(false);
      }
    } catch (err) {
      console.error('No se pudo reproducir el audio:', err);
    }
  });

  audio.addEventListener('ended', () => setPlayingUI(false));
})();