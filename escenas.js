// Ejemplos animados: cada cuadro tiene data-bucle con la duración de cada momento.
// Corren solos mientras se ven. data-veces="1" corre una vez y queda en el final.
// Sin JavaScript o con movimiento reducido se ve el último momento, quieto.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('[data-bucle]').forEach(function (cuadro) {
    var tiempos = cuadro.getAttribute('data-bucle').split(',').map(Number);
    var unaVez = cuadro.getAttribute('data-veces') === '1';
    var paso = 1, reloj = null, visible = false, pausa = false, termino = false;
    var clientes = cuadro.querySelectorAll('.panal span');
    var cuenta = cuadro.querySelector('[data-cuenta]');
    var mano = cuadro.querySelector('[data-mano]'), solo = cuadro.querySelector('[data-solo]');

    function mostrar() {
      cuadro.setAttribute('data-paso', paso);
      clientes.forEach(function (c, i) { c.classList.toggle('caido', i < paso - 1); });
      if (cuenta) cuenta.textContent = ('0' + (paso - 1)).slice(-2);
      if (mano) {
        mano.textContent = paso === tiempos.length ? 1 : 0;
        mano.nextElementSibling.textContent = paso === tiempos.length ? 'cargado' : 'cargados';
      }
      if (solo) solo.textContent = paso - 1;
    }
    function seguir() {
      clearTimeout(reloj);
      var anda = visible && !pausa && !termino;
      cuadro.classList.toggle('corre', anda);
      if (!anda) return;
      reloj = setTimeout(function () {
        if (unaVez && paso === tiempos.length) { termino = true; seguir(); return; }
        paso = paso % tiempos.length + 1;
        mostrar();
        seguir();
      }, tiempos[paso - 1]);
    }

    var barra = cuadro.querySelector('.demo-barra');
    if (barra && !unaVez) {
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'demo-pausa';
      boton.setAttribute('aria-label', 'Pausar la animación');
      boton.addEventListener('click', function () {
        pausa = !pausa;
        boton.classList.toggle('en-pausa', pausa);
        boton.setAttribute('aria-label', pausa ? 'Seguir la animación' : 'Pausar la animación');
        seguir();
      });
      barra.appendChild(boton);
    }

    mostrar();
    new IntersectionObserver(function (entradas) {
      visible = entradas[entradas.length - 1].isIntersecting;
      seguir();
    }, { threshold: 0.35 }).observe(cuadro);
  });
})();

// La opción elegida (A, B o C) se ve en el contacto y viaja igual por los dos WhatsApp y el formulario.
(function () {
  var lado = document.querySelector('.contacto-lado'), form = document.getElementById('contactForm');
  if (!lado || !form) return;
  var enlaces = [lado.querySelector('a[href^="https://wa.me/"]'), document.querySelector('.floating-whatsapp')].filter(Boolean);
  var bases = enlaces.map(function (a) { return a.getAttribute('href'); });

  var campo = document.createElement('input');
  campo.type = 'hidden';
  campo.name = 'opcion';
  campo.disabled = true;
  form.appendChild(campo);

  var aviso = document.createElement('div');
  aviso.className = 'elegida';
  aviso.setAttribute('role', 'status');
  lado.insertBefore(aviso, lado.firstElementChild.nextSibling);

  function elegir(opcion) {
    campo.value = opcion;
    campo.disabled = !opcion;
    enlaces.forEach(function (a, i) {
      a.setAttribute('href', bases[i] + (opcion ? encodeURIComponent(' Me interesa la opción ' + opcion + '.') : ''));
    });
    aviso.textContent = '';
    if (!opcion) return;
    var texto = document.createElement('p');
    texto.textContent = 'Elegiste la opción ' + opcion;
    var cambiar = document.createElement('a');
    cambiar.href = '#opciones';
    cambiar.textContent = 'Cambiar';
    var quitar = document.createElement('button');
    quitar.type = 'button';
    quitar.textContent = 'Quitar';
    quitar.addEventListener('click', function () {
      elegir('');
      if (enlaces[0]) enlaces[0].focus({ preventScroll: true });
    });
    aviso.append(texto, cambiar, quitar);
  }

  document.querySelectorAll('a[href="#contacto"]').forEach(function (boton) {
    var seccion = boton.closest('section');
    var letra = seccion && boton.parentElement.parentElement.querySelector('.text-6xl');
    var nombre = letra && letra.nextElementSibling;
    if (nombre) seccion.id = 'opciones';
    // Desde una opción la guarda; desde un pedido general la borra.
    boton.addEventListener('click', function () {
      elegir(nombre ? letra.textContent.trim() + ' (' + nombre.textContent.trim() + ')' : '');
    });
  });
})();
