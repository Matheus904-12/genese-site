/* Movimento da Gênese: rolagem suave (Lenis), revelações (GSAP + ScrollTrigger) e navegação fluida.
   Sem GSAP ou com prefers-reduced-motion, a página fica estática e totalmente legível. */
(() => {
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (semMovimento || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const $ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
  const rolagem = criarRolagemSuave();

  ligarNavegacaoPorAncora(rolagem);
  dividirTitulosEmPalavras();
  animarCabecalhoEProgresso();
  animarHero();
  animarSecoes();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  function criarRolagemSuave() {
    if (!window.Lenis) return null;
    const lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tempo => lenis.raf(tempo * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  function ligarNavegacaoPorAncora(lenis) {
    $('a[href^="#"]').forEach(link => link.addEventListener('click', evento => {
      const id = link.getAttribute('href');
      const alvo = id.length > 1 ? document.querySelector(id) : null;
      if (!alvo) return;
      evento.preventDefault();
      document.querySelector('.menu')?.removeAttribute('open');
      if (lenis) lenis.scrollTo(alvo, { offset: -68, duration: 1.6 });
      else window.scrollTo({ top: alvo.getBoundingClientRect().top + scrollY - 68, behavior: 'smooth' });
      history.replaceState(null, '', id);
    }));
  }

  // Cada palavra ganha uma máscara para subir de baixo, como numa legenda de cinema.
  function dividirTitulosEmPalavras() {
    const quebrar = no => [...no.childNodes].forEach(filho => {
      if (filho.nodeType !== 3) return quebrar(filho);
      const fragmento = document.createDocumentFragment();
      filho.textContent.split(/(\s+)/).forEach(parte => {
        if (!parte.trim()) return fragmento.append(parte);
        const mascara = document.createElement('span');
        const palavra = document.createElement('span');
        mascara.className = 'pal';
        palavra.className = 'pal-i';
        palavra.textContent = parte;
        mascara.append(palavra);
        fragmento.append(mascara);
      });
      filho.replaceWith(fragmento);
    });
    $('h1, section h2').forEach(quebrar);
  }

  function animarCabecalhoEProgresso() {
    const topo = document.querySelector('.topbar');
    ScrollTrigger.create({ start: 10, onUpdate: () => topo.classList.toggle('rolou', scrollY > 10) });
    gsap.to('.progresso', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
    $('main section[id]').forEach(secao => {
      const link = document.querySelector(`.nav a[href="#${secao.id}"]`);
      if (!link) return;
      ScrollTrigger.create({ trigger: secao, start: 'top 45%', end: 'bottom 45%', onToggle: self => link.classList.toggle('ativo', self.isActive) });
    });
  }

  function animarHero() {
    const entrada = gsap.timeline({ defaults: { ease: 'power3.out' } });
    entrada
      .from('.hero .eyebrow', { y: 18, opacity: 0, duration: 0.6 })
      .from('.hero h1 .pal-i', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.09 }, '-=0.3')
      .from('.hero .lead', { y: 26, opacity: 0, duration: 0.8 }, '-=0.6')
      .from('.hero .actions .btn', { y: 22, opacity: 0, duration: 0.7, stagger: 0.1 }, '-=0.5')
      .from('.hero .sinal', { opacity: 0, duration: 0.6 }, '-=0.3')
      .from('.orbita > circle, .orbita > text', { scale: 0.6, opacity: 0, svgOrigin: '260 262', duration: 1.2, stagger: 0.12 }, 0.2)
      .from('.orbita .no', { opacity: 0, scale: 0.4, svgOrigin: '260 262', duration: 0.9, stagger: 0.12 }, 0.9);

    const aneis = $('.orbita > circle').slice(1, 3);
    gsap.to(aneis[0], { rotation: 360, svgOrigin: '260 262', duration: 150, repeat: -1, ease: 'none' });
    gsap.to(aneis[1], { rotation: -360, svgOrigin: '260 262', duration: 220, repeat: -1, ease: 'none' });
    gsap.to($('.orbita > circle')[3], { scale: 1.07, svgOrigin: '260 262', duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to('.orbita .no', { y: i => (i % 2 ? -9 : 9), duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: { each: 0.35, from: 'random' } });

    gsap.to('.hero', { '--gy': '14%', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.orbita', { y: -50, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  function animarSecoes() {
    $('main section').forEach(secao => {
      const gatilho = { trigger: secao, start: 'top 78%' };
      const cabecalho = $(':scope > .wrap > .eyebrow, :scope > .wrap > .sec-lead', secao);
      if (cabecalho.length) gsap.from(cabecalho, { y: 34, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.15, scrollTrigger: gatilho });
      const palavras = $(':scope > .wrap > h2 .pal-i', secao);
      if (palavras.length) gsap.from(palavras, { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.07, scrollTrigger: gatilho });
    });

    gsap.fromTo('.tempo', { '--linha': 0 }, { '--linha': 1, ease: 'none', scrollTrigger: { trigger: '.tempo', start: 'top 80%', end: 'bottom 60%', scrub: true } });
    gsap.from('.tempo li', { y: 56, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.2, scrollTrigger: { trigger: '.tempo', start: 'top 82%' } });

    gsap.from('.painel--antes', { x: -70, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.versus', start: 'top 80%' } });
    gsap.from('.painel--depois', { x: 70, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.versus', start: 'top 80%' } });
    gsap.from('.painel--depois li', { x: 24, opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.14, delay: 0.5, scrollTrigger: { trigger: '.versus', start: 'top 80%' } });

    gsap.from('.tile', { y: 64, opacity: 0, scale: 0.95, duration: 0.95, ease: 'power3.out', stagger: 0.13, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.bento', start: 'top 82%' } });

    gsap.from('.prod > div > *', { y: 32, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.prod', start: 'top 78%' } });
    gsap.from('.zap', { y: 90, rotate: 3, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.prod', start: 'top 78%' } });
    gsap.from('.zap .balao, .zap .pix', { y: 16, opacity: 0, duration: 0.7, stagger: 0.35, delay: 0.7, scrollTrigger: { trigger: '.prod', start: 'top 78%' } });
    gsap.to('.zap', { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.prod', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.futuro', { y: 30, opacity: 0, duration: 0.8, scrollTrigger: { trigger: '.futuro', start: 'top 92%' } });

    gsap.from('details', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: '.faq', start: 'top 85%' } });

    gsap.from('.faixa-final', { y: 70, scale: 0.94, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.faixa-final', start: 'top 88%' } });
    gsap.fromTo('.faixa-final', { '--gl': '-110%' }, { '--gl': '-45%', ease: 'none', scrollTrigger: { trigger: '.faixa-final', start: 'top bottom', end: 'bottom 40%', scrub: true } });
  }
})();
