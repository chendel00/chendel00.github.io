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
      if (mano) mano.textContent = paso === tiempos.length ? 1 : 0;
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

// Si alguien elige una opción (A, B o C), el WhatsApp de contacto ya la nombra.
(function () {
  var wa = document.querySelector('.contacto-lado a[href^="https://wa.me/"]');
  if (!wa) return;
  var base = wa.getAttribute('href');
  document.querySelectorAll('section a[href="#contacto"]').forEach(function (boton) {
    var letra = boton.parentElement.parentElement.querySelector('.text-6xl');
    if (!letra || !letra.nextElementSibling) return;
    boton.addEventListener('click', function () {
      var opcion = letra.textContent.trim() + ' (' + letra.nextElementSibling.textContent.trim() + ')';
      wa.setAttribute('href', base + encodeURIComponent(' Me interesa la opción ' + opcion + '.'));
    });
  });
})();
