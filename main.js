/*
 * RAWCUT: portada provisoria con intro de forja.
 */
(() => {
  'use strict'

  const html = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
  const $ = (sel, root = document) => root.querySelector(sel)
  const el = (tag, attrs = {}) => {
    const node = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
    return node
  }

  /* ------------------------------ Contenido ------------------------------ */

  // Titular fijo de la portada: una línea por elemento, las dos últimas van en color
  const TITLE = ['Madera', 'cruda.', 'Corte', 'preciso.']

  const PRODUCTS = [
    { label: 'Deck Redondo', blurb: 'Deck circular para equilibrio en todas direcciones.' },
    { label: 'Balance Skate', blurb: 'Balance board con forma de skate.' }
  ]

  let current = PRODUCTS[0]
  let opened = false

  /* ------------------------------ Titular ------------------------------ */

  const title = $('#title')
  const srTitle = el('span', { class: 'sr-only' })
  title.append(srTitle)
  const lines = TITLE.map((_, i) => {
    const mask = el('span', { class: 'mask', 'aria-hidden': 'true' })
    const line = el('span', { class: 'line', style: `--d:${0.2 + i * 0.12}s` })
    mask.append(line)
    title.append(mask)
    return line
  })

  // Cada línea rueda letra por letra: las viejas salen hacia arriba, las nuevas suben desde abajo
  const setTitle = (words, animate) => {
    srTitle.textContent = words.join(' ')
    lines.forEach((line, i) => {
      const version = (line._v = (line._v || 0) + 1)
      const build = () => {
        if (line._v !== version) return
        line.textContent = ''
        ;[...words[i]].forEach((char, j) => {
          const span = el('span', { class: animate ? 'ch in' : 'ch' })
          if (animate) span.style.animationDelay = `${i * 0.09 + j * 0.03}s`
          if (char === ' ') span.textContent = ' '
          else {
            const inner = el('i')
            inner.textContent = char
            span.append(inner)
          }
          line.append(span)
        })
      }
      const old = [...line.children]
      if (animate && old.length && !reduced) {
        old.forEach((span, j) => {
          span.classList.remove('in')
          span.style.animationDelay = `${j * 0.02}s`
          span.classList.add('out')
        })
        setTimeout(build, 260 + old.length * 20)
      } else build()
    })
  }

  /* ------------------------------ Selector ------------------------------ */

  const picker = $('#picker')
  const pill = $('#pill')
  const buttons = PRODUCTS.map(p => {
    const b = el('button', { type: 'button', role: 'radio', class: 'focus', 'aria-checked': 'false', tabindex: '-1' })
    b.textContent = p.label
    b.addEventListener('click', () => select(p))
    picker.append(b)
    return b
  })

  const movePill = () => {
    const b = buttons[PRODUCTS.indexOf(current)]
    pill.style.left = `${b.offsetLeft}px`
    pill.style.width = `${b.offsetWidth}px`
  }

  picker.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (PRODUCTS.indexOf(current) + step + PRODUCTS.length) % PRODUCTS.length
    select(PRODUCTS[next])
    buttons[next].focus()
  })

  /* ------------------------------ Espacio de foto ------------------------------ */

  const board = $('#board')
  const sweep = $('.sweep', board)
  const flash = () => {
    if (reduced) return
    sweep.classList.remove('run')
    void sweep.offsetWidth
    sweep.classList.add('run')
  }

  // Lámpara: un brillo suave sigue al mouse
  let lampFrame = 0
  let lamp = { x: 22, y: 12 }
  const moveLamp = (x, y) => {
    lamp = { x, y }
    if (lampFrame) return
    lampFrame = requestAnimationFrame(() => {
      lampFrame = 0
      board.style.setProperty('--lx', `${lamp.x}%`)
      board.style.setProperty('--ly', `${lamp.y}%`)
    })
  }
  if (finePointer && !reduced) {
    board.addEventListener('pointermove', e => {
      const r = board.getBoundingClientRect()
      moveLamp(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
    })
    board.addEventListener('pointerleave', () => moveLamp(22, 12))
  }

  /* ------------------------------ Elegir tabla ------------------------------ */

  function select(p, force) {
    if (p === current && !force) return
    current = p
    buttons.forEach((b, i) => {
      const on = PRODUCTS[i] === p
      b.setAttribute('aria-checked', String(on))
      b.tabIndex = on ? 0 : -1
    })
    movePill()
    board.setAttribute('aria-label', `Espacio para la foto: ${p.label}`)
    if (opened) flash()
  }

  /* ------------------------------ Tarjetas ------------------------------ */

  const cards = $('#cards')
  PRODUCTS.forEach(p => {
    const card = el('article', { class: 'card' })
    const photo = el('div', { class: 'photo', role: 'img', 'aria-label': `Espacio para la foto: ${p.label}` })
    const h3 = el('h3')
    h3.textContent = p.label
    const blurb = el('p')
    blurb.textContent = p.blurb
    const go = el('a', { href: '#', class: 'btn btn-ghost focus' })
    go.innerHTML = 'Ver arriba <span aria-hidden="true">→</span>'
    go.addEventListener('click', e => {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
      setTimeout(() => select(p, true), reduced ? 0 : 450)
    })
    card.append(photo, h3, blurb, go)
    cards.append(card)
  })

  /* ------------------------------ Menú y luz ------------------------------ */

  const nav = $('#nav')
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12)
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', movePill)
  document.fonts?.ready.then(movePill)

  const beam = $('.beam')
  if (finePointer && !reduced) {
    let beamFrame = 0
    let pos = [30, 30]
    window.addEventListener('pointermove', e => {
      const r = beam.getBoundingClientRect()
      pos = [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]
      if (beamFrame) return
      beamFrame = requestAnimationFrame(() => {
        beamFrame = 0
        beam.style.setProperty('--mx', `${pos[0]}%`)
        beam.style.setProperty('--my', `${pos[1]}%`)
      })
    }, { passive: true })
  }

  /* ------------------------------ Abrir la portada ------------------------------ */

  const openHero = () => {
    if (opened) return
    opened = true
    document.body.classList.add('opened')
    setTitle(TITLE, false)
  }

  // Estado inicial
  select(current, true)

  /* ------------------------------ Intro de forja ------------------------------ */

  const splash = () => {
    const root = $('#splash')
    const stage = $('#splashStage')
    const word = $('#splashWord')
    const heat = $('#splashHeat')
    const eyebrow = $('#splashEyebrow')
    const letters = [...word.querySelectorAll('.l')]
    const timers = []
    const later = (s, fn) => timers.push(setTimeout(fn, s * 1000))
    const FIRST = 0.3
    const EVERY = 0.17
    const STRIKE = 0.42
    const HOLD = 0.55
    const FLIGHT = 0.9
    let done = false

    const remember = () => {
      try { sessionStorage.setItem('rawcut-intro', '1') } catch (e) { /* almacenamiento bloqueado */ }
    }
    const finish = () => {
      html.classList.remove('has-splash')
      root.remove()
    }

    // Chispas siempre iguales: un hash con semilla en vez de Math.random
    const rand = n => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
      return x - Math.floor(x)
    }
    const sparks = (host, seed, count, at) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.1 + 0.8 * rand(seed * 31 + i))
        const speed = 50 + 90 * rand(seed * 17 + i * 3)
        const x = Math.cos(angle) * speed
        const y = Math.sin(angle) * speed
        const fall = 30 + 50 * rand(seed * 7 + i * 11)
        const size = 2 + 2.5 * rand(seed * 5 + i)
        const s = el('span', { class: 'spark', style: `width:${size}px;height:${size}px` })
        host.append(s)
        s.animate(
          [
            { opacity: 0, transform: 'translate(0,0)', offset: 0 },
            { opacity: 1, transform: 'translate(0,0)', offset: 0.02 },
            { opacity: 1, transform: `translate(${x * 0.6}px, ${y * 0.6}px)`, offset: 0.4 },
            { opacity: 0, transform: `translate(${x}px, ${y + fall}px)`, offset: 1 }
          ],
          { duration: (0.55 + 0.35 * rand(seed * 13 + i * 5)) * 1000, delay: at * 1000, fill: 'both', easing: 'ease-out' }
        )
      }
    }
    const jolt = strength => stage.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${-strength}px)` }, { transform: `translateX(${strength * 0.6}px)` }, { transform: 'translateX(0)' }],
      { duration: 160 }
    )

    const handoff = () => {
      if (done) return
      done = true
      remember()
      heat.classList.remove('on')
      eyebrow.classList.remove('on')
      const logo = $('#logo img')
      const from = word.getBoundingClientRect()
      const to = logo.getBoundingClientRect()
      openHero()
      $('#splashBg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: FLIGHT * 850, easing: 'ease-in-out', fill: 'forwards' })
      // La palabra forjada vuela hasta donde está el logo del menú y se convierte en él
      word.animate(
        [
          { transform: 'none' },
          { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})` }
        ],
        { duration: FLIGHT * 1000, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }
      ).finished.then(() => {
        html.classList.remove('has-splash')
        return root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished
      }).then(finish, finish)
    }

    const skip = () => {
      if (done) return
      done = true
      timers.forEach(clearTimeout)
      remember()
      openHero()
      root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(finish, finish)
    }

    const begin = () => {
      heat.classList.add('on')
      letters.forEach((letter, i) => {
        const at = FIRST + i * EVERY
        const impact = at + STRIKE * 0.35
        letter.animate(
          [
            { opacity: 0, transform: 'translateY(-.32em) scale(.94, 1.1)' },
            { opacity: 1, transform: 'translateY(0) scale(1.14, .82)', offset: 0.35 },
            { opacity: 1, transform: 'none' }
          ],
          { duration: STRIKE * 1000, delay: at * 1000, fill: 'both', easing: 'ease-out' }
        )
        // El metal se enfría: blanco, naranjo, acento y luego el crema del logo
        letter.animate(
          [
            { color: '#fff6dd', textShadow: '0 0 34px rgba(255,190,120,.95)' },
            { color: '#ffc285', textShadow: '0 0 22px rgba(232,131,58,.6)', offset: 0.2 },
            { color: '#e8833a', textShadow: '0 0 8px rgba(232,131,58,.2)', offset: 0.55 },
            { color: '#f4f1ea', textShadow: '0 0 0 rgba(232,131,58,0)' }
          ],
          { duration: 1300, delay: (at + 0.1) * 1000, fill: 'both' }
        )
        const flash = el('span', { class: 'flash' })
        letter.append(flash)
        flash.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: 500, delay: impact * 1000, fill: 'both' })
        sparks(letter, i + 1, 9, impact)
        later(impact, () => jolt(i === letters.length - 1 ? 3.5 : 2))
      })
      const lastImpact = FIRST + (letters.length - 1) * EVERY + STRIKE * 0.35
      later(lastImpact - 0.1, () => eyebrow.classList.add('on'))
      later(lastImpact + HOLD + 0.6, handoff)
    }

    root.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', skip, { once: true })

    // Espera la tipografía para no forjar letras que cambian a mitad del golpe
    let started = false
    const start = () => {
      if (started || done) return
      started = true
      begin()
    }
    document.fonts ? document.fonts.ready.then(start) : start()
    setTimeout(start, 700)
  }

  if (html.classList.contains('has-splash')) splash()
  else requestAnimationFrame(() => requestAnimationFrame(openHero))
})()
