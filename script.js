'use strict';

/* ===================================
   СКРЫТИЕ НЕЗАГРУЖЕННЫХ ИЗОБРАЖЕНИЙ
=================================== */

document.querySelectorAll('.intro img').forEach((image) => {

  const update = () => {
    image.classList.toggle(
      'is-missing',
      image.naturalWidth === 0
    );
  };

  image.addEventListener('load', update);
  image.addEventListener('error', update);

  if (image.complete) {
    update();
  }

});


/* ===================================
   АНИМАЦИЯ ОБРУЧАЛЬНЫХ КОЛЕЦ
=================================== */
/* ===================================
   АНИМАЦИЯ ОБРУЧАЛЬНЫХ КОЛЕЦ
=================================== */

(() => {

  const rings = document.querySelector('.intro__rings');
  const welcome = document.querySelector('#welcome');

  if (!rings) return;

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  if (reduceMotion.matches) return;

  rings.classList.add('motion-ready');
  rings.classList.remove('is-visible');

  let initialized = false;


  /* Запуск наблюдения за кольцами */

  function initRings() {

    if (initialized) return;

    initialized = true;

    if (!('IntersectionObserver' in window)) {

      rings.classList.add('is-visible');

      return;

    }

    const ringObserver = new IntersectionObserver(

      (entries, observer) => {

        entries.forEach(entry => {

          if (
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.2
          ) {

            rings.classList.add('is-visible');

            observer.unobserve(rings);

          }

        });

      },

      {
        threshold: 0.2
      }

    );

    ringObserver.observe(rings);

  }


  /* Ждём полного открытия конверта */

  if (welcome && !welcome.hidden) {

    const welcomeObserver = new MutationObserver(() => {

      if (welcome.hidden) {

        welcomeObserver.disconnect();

        requestAnimationFrame(initRings);

      }

    });

    welcomeObserver.observe(welcome, {

      attributes: true,

      attributeFilter: ['hidden']

    });

  } else {

    initRings();

  }

})();

/* ===================================
   ПОЯВЛЕНИЕ ТЕКСТА ПРИ ПРОКРУТКЕ
=================================== */

(() => {

  const motionDisabled = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (
    motionDisabled ||
    !('IntersectionObserver' in window)
  ) {
    return;
  }


  const revealElements = document.querySelectorAll(`
        .wedding-site h1,
        .wedding-site h2,
        .wedding-site h3,
        .wedding-site h4,
        .wedding-site h5,
        .wedding-site h6,
        .wedding-site p,
        .intro__label,
        [data-reveal]
    `);


  const textObserver = new IntersectionObserver(

    (entries, observer) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {

          entry.target.classList.add(
            'is-revealed'
          );

          observer.unobserve(entry.target);

        }

      });

    },

    {
      threshold: 0.1,
      rootMargin: '0px 0px -12px 0px'
    }

  );


  revealElements.forEach((element) => {

    /* Не скрываем текст в окошке анкеты */

    if (element.closest('.rsvp-modal')) return;

    element.classList.add('site-reveal');

    textObserver.observe(element);

  });


  /* ===================================
     АНИМАЦИЯ СЕРДЦА НА ДАТЕ СВАДЬБЫ
  =================================== */

  const weddingDate = document.querySelector(
    '.date-mark'
  );

  if (weddingDate) {

    weddingDate.classList.add('date-motion-ready');

    const dateObserver = new IntersectionObserver(

      (entries, observer) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add(
              'is-date-visible'
            );

            observer.unobserve(entry.target);

          }

        });

      },

      {
        threshold: 0.7
      }

    );

    dateObserver.observe(weddingDate);

  }


  /* ===================================
     БЛОК 3. СВАДЕБНЫЕ БИЛЕТИКИ
     ИНТЕРАКТИВНАЯ ДОРОЖКА
  =================================== */

  (() => {

    const section = document.querySelector('.timing');

    if (!section) {
      return;
    }

    const route = section.querySelector(
      '.timing__route'
    );

    const traveler = section.querySelector(
      '.timing__traveler'
    );

    const progressLine = section.querySelector(
      '.timing__rail-progress'
    );

    const rows = Array.from(
      section.querySelectorAll('.timing__row')
    );


    if (
      !route ||
      !traveler ||
      !progressLine ||
      !rows.length
    ) {
      return;
    }


    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
      return;
    }


    /* Настройки движения */

    let current = 0;

    let target = 0;

    let animationFrame = null;

    let lastTime = null;

    let routeHeight = 0;

    let ticketPositions = [];

    const smoothness = 110;


    const clamp = (value, min, max) => {

      return Math.max(
        min,
        Math.min(max, value)
      );

    };


    /* Положение билетиков */

    function measureTickets() {

      routeHeight = route.clientHeight;

      ticketPositions = rows.map((row) => {

        return {

          center:
            row.offsetTop +
            row.offsetHeight / 2,

          activationDistance:
            row.offsetHeight * 0.65

        };

      });

    }


    /* Положение сердечка при прокрутке */

    function updateTarget() {

      measureTickets();

      const rect = route.getBoundingClientRect();

      const scrollY = window.scrollY;

      const viewportHeight = window.innerHeight;

      const routeTop = rect.top + scrollY;

      const screenPosition =
        viewportHeight * 0.55;


      const startScroll = Math.max(

        0,

        routeTop - screenPosition

      );


      const maxScroll = Math.max(

        0,

        document.documentElement.scrollHeight -
        viewportHeight

      );


      const endScroll = Math.min(

        maxScroll,

        routeTop +
        routeHeight -
        screenPosition

      );


      const progress = clamp(

        (scrollY - startScroll) /
        Math.max(1, endScroll - startScroll),

        0,
        1

      );


      target = routeHeight * progress;

      current = clamp(current, 0, routeHeight);


      if (animationFrame === null) {

        animationFrame =
          requestAnimationFrame(animate);

      }

    }


    /* Плавное движение сердечка */

    function animate(time) {

      const deltaTime = lastTime === null

        ? 16.7

        : Math.min(time - lastTime, 50);


      lastTime = time;


      const smoothing = 1 - Math.exp(

        -deltaTime / smoothness

      );


      current += (target - current) * smoothing;


      if (Math.abs(target - current) < 0.1) {

        current = target;

      }


      traveler.style.top = `${current}px`;

      progressLine.style.height = `${current}px`;


      /* Активация билетиков */

      rows.forEach((row, index) => {

        const position = ticketPositions[index];

        const distance = Math.abs(

          current - position.center

        );

        const isActive =

          distance < position.activationDistance;


        row.classList.toggle(

          'is-active',

          isActive

        );


        row.classList.toggle(

          'is-passed',

          current >= position.center

        );

      });


      /* Продолжение анимации */

      if (current !== target) {

        animationFrame =
          requestAnimationFrame(animate);

      } else {

        animationFrame = null;

        lastTime = null;

      }

    }


    /* Отслеживание прокрутки */

    window.addEventListener(

      'scroll',

      updateTarget,

      { passive: true }

    );


    window.addEventListener(

      'resize',

      updateTarget

    );


    window.addEventListener(

      'load',

      updateTarget

    );


    window.addEventListener(

      'pageshow',

      updateTarget

    );


    if ('ResizeObserver' in window) {

      const timingResizeObserver =
        new ResizeObserver(updateTarget);

      timingResizeObserver.observe(route);

    }


    if (document.fonts) {

      document.fonts.ready.then(updateTarget);

    }


    updateTarget();

  })();

})();


/* ===================================
   БЛОК 5. ДРЕСС-КОД
   БЕСКОНЕЧНАЯ КАРУСЕЛЬ
=================================== */

(() => {

  function initGallery() {

    const gallery = document.querySelector(
      '.dress-gallery'
    );

    if (!gallery) return;


    const viewport = gallery.querySelector(
      '.dress-gallery__viewport'
    );

    const track = gallery.querySelector(
      '.dress-gallery__track'
    );

    const prev = gallery.querySelector(
      '.dress-gallery__prev'
    );

    const next = gallery.querySelector(
      '.dress-gallery__next'
    );

    const dots = Array.from(

      gallery.querySelectorAll(
        '.dress-gallery__dot'
      )

    );

    const pauseButton = gallery.querySelector(
      '.dress-gallery__pause'
    );

    const originals = Array.from(

      track.querySelectorAll(
        '.dress-gallery__slide'
      )

    );

    const count = originals.length;

    if (count < 2) return;


    /* Настройки */

    const autoplaySpeed = 2700;

    const transitionSpeed = 650;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );


    let current = 2;

    let moving = false;

    let visible = !('IntersectionObserver' in window);

    let paused = reducedMotion.matches;

    let timer = null;

    let finishTimer = null;

    let pointer = null;


    /* Копии для бесконечной карусели */

    function cloneSlide(slide) {

      const clone = slide.cloneNode(true);

      clone.setAttribute('aria-hidden', 'true');

      return clone;

    }


    /* Последние два фото перед первым */

    const before = document.createDocumentFragment();

    originals.slice(-2).forEach(slide => {

      before.appendChild(cloneSlide(slide));

    });

    track.prepend(before);


    /* Первые два фото после последнего */

    originals.slice(0, 2).forEach(slide => {

      track.appendChild(cloneSlide(slide));

    });


    const slides = Array.from(

      track.querySelectorAll(
        '.dress-gallery__slide'
      )

    );


    /* Активные фотографии */

    function updateClasses() {

      slides.forEach((slide, index) => {

        slide.classList.toggle(

          'is-active',

          index === current

        );

        slide.classList.toggle(

          'is-prev',

          index === current - 1

        );

        slide.classList.toggle(

          'is-next',

          index === current + 1

        );

      });


      /* Обновляем три точки */

      const realIndex =

        ((current - 2) % count + count) % count;


      const activeDot = Math.min(

        2,

        Math.floor(realIndex / 3)

      );


      dots.forEach((dot, index) => {

        dot.classList.toggle(

          'is-active',

          index === activeDot

        );

      });

    }


    /* Центрирование фотографии */

    function position(animate = true) {

      const instant =
        !animate || reducedMotion.matches;


      if (instant) {

        gallery.classList.add('is-jumping');

      }


      updateClasses();


      const slide = slides[current];

      const center =

        slide.offsetLeft +
        slide.offsetWidth / 2;


      const offset =

        center - viewport.clientWidth / 2;


      track.style.transform =

        `translate3d(${-offset}px, 0, 0)`;


      if (instant) {

        void track.offsetWidth;

        gallery.classList.remove('is-jumping');

      }

    }


    /* Бесконечное зацикливание */

    function finish() {

      clearTimeout(finishTimer);

      if (!moving) return;

      moving = false;


      if (current < 2) {

        current += count;

        position(false);

      } else if (current >= count + 2) {

        current -= count;

        position(false);

      }

    }


    /* Перелистывание */

    function move(direction) {

      if (moving) return;

      moving = true;

      current += direction;

      position(true);


      if (reducedMotion.matches) {

        finish();

      } else {

        finishTimer = setTimeout(

          finish,

          transitionSpeed + 100

        );

      }

    }


    track.addEventListener('transitionend', event => {

      if (

        event.target === track &&

        event.propertyName === 'transform'

      ) {

        finish();

      }

    });


    /* Автоматическое перелистывание */

    function stopAutoplay() {

      clearInterval(timer);

      timer = null;

    }


    function startAutoplay() {

      stopAutoplay();


      if (

        !visible ||

        document.hidden ||

        pointer ||

        paused

      ) return;


      timer = setInterval(() => {

        move(1);

      }, autoplaySpeed);

    }


    /* Пауза при нажатии на фотографию */

    function togglePause() {

      paused = !paused;


      pauseButton.textContent = paused

        ? 'Запустить автопрокрутку'

        : 'Остановить автопрокрутку';


      startAutoplay();

    }


    pauseButton.addEventListener(

      'click',

      togglePause

    );


    pauseButton.textContent = paused

      ? 'Запустить автопрокрутку'

      : 'Остановить автопрокрутку';


    /* Стрелочки на фотографиях */

    prev.addEventListener('click', () => {

      move(-1);

      startAutoplay();

    });


    next.addEventListener('click', () => {

      move(1);

      startAutoplay();

    });


    /* Свайпы пальцем */

    viewport.addEventListener('pointerdown', event => {

      if (!event.isPrimary || event.button !== 0) {
        return;
      }


      pointer = {

        x: event.clientX,

        y: event.clientY,

        id: event.pointerId

      };


      stopAutoplay();

      viewport.setPointerCapture(event.pointerId);

    });


    viewport.addEventListener('pointerup', event => {

      if (!pointer || pointer.id !== event.pointerId) {
        return;
      }


      const dx = event.clientX - pointer.x;

      const dy = event.clientY - pointer.y;


      pointer = null;


      if (

        Math.abs(dx) > 30 &&

        Math.abs(dx) > Math.abs(dy) * 1.2

      ) {

        move(dx < 0 ? 1 : -1);

      } else if (

        Math.abs(dx) < 8 &&

        Math.abs(dy) < 8

      ) {

        togglePause();

      }


      startAutoplay();

    });


    viewport.addEventListener('pointercancel', () => {

      pointer = null;

      startAutoplay();

    });


    viewport.addEventListener('lostpointercapture', () => {

      pointer = null;

      startAutoplay();

    });


    /* Управление клавиатурой */

    viewport.addEventListener('keydown', event => {

      if (event.key === 'ArrowLeft') {

        event.preventDefault();

        move(-1);

        startAutoplay();

      }


      if (event.key === 'ArrowRight') {

        event.preventDefault();

        move(1);

        startAutoplay();

      }

    });


    /* Автопрокрутка только на экране */

    if ('IntersectionObserver' in window) {

      const observer = new IntersectionObserver(

        entries => {

          visible =

            entries[0].intersectionRatio >= 0.25;


          startAutoplay();

        },

        {
          threshold: 0.25
        }

      );

      observer.observe(gallery);

    }


    document.addEventListener(

      'visibilitychange',

      startAutoplay

    );


    /* Адаптация под размер экрана */

    function resizeGallery() {

      finish();

      position(false);

    }


    window.addEventListener(

      'resize',

      resizeGallery

    );


    if ('ResizeObserver' in window) {

      const resizeObserver =

        new ResizeObserver(resizeGallery);

      resizeObserver.observe(viewport);

    }


    /* Запуск карусели */

    position(false);

    startAutoplay();

  }


  if (document.readyState === 'loading') {

    document.addEventListener(

      'DOMContentLoaded',

      initGallery

    );

  } else {

    initGallery();

  }

})();


/* ===================================
   БЛОК 7. АНКЕТА ГОСТЯ
=================================== */

(() => {

  const form = document.querySelector('#rsvp-form');

  if (!form) return;


  const drinksGroup = document.querySelector(
    '#rsvp-drinks'
  );

  const noAlcohol = document.querySelector(
    '#rsvp-no-alcohol'
  );

  const attendanceInputs = form.querySelectorAll(
    'input[name="attendance"]'
  );

  const drinkInputs = form.querySelectorAll(
    'input[name="drinks"]'
  );

  const submitButton = form.querySelector(
    '.rsvp__submit'
  );

  const errorMessage = document.querySelector(
    '#rsvp-error'
  );

  const modal = document.querySelector(
    '#rsvp-modal'
  );

  const modalText = document.querySelector(
    '#rsvp-modal-text'
  );

  const closeButton = modal.querySelector(
    '.rsvp-modal__close'
  );

  const confetti = modal.querySelector(
    '.rsvp-modal__confetti'
  );


  /* ===================================
     АДРЕС ДЛЯ ОТПРАВКИ АНКЕТЫ
  =================================== */

  const RSVP_ENDPOINT = '';


  /* ===================================
     ПРИСУТСТВИЕ НА СВАДЬБЕ
  =================================== */

  function updateAttendance() {

    const selected = form.querySelector(

      'input[name="attendance"]:checked'

    );


    const isAbsent = selected &&

      selected.value === 'К сожалению, не смогу';


    drinksGroup.hidden = Boolean(isAbsent);

    drinksGroup.disabled = Boolean(isAbsent);


    if (isAbsent) {

      drinkInputs.forEach(input => {

        input.checked = false;

      });

    }


    errorMessage.hidden = true;

  }


  attendanceInputs.forEach(input => {

    input.addEventListener(

      'change',

      updateAttendance

    );

  });


  /* ===================================
     ВЫБОР НАПИТКОВ
  =================================== */

  drinkInputs.forEach(input => {

    input.addEventListener('change', () => {

      errorMessage.hidden = true;


      /* Не употребляю алкоголь */

      if (input === noAlcohol && input.checked) {

        drinkInputs.forEach(other => {

          if (other !== noAlcohol) {

            other.checked = false;

          }

        });

      }


      /* Если выбран алкоголь */

      if (input !== noAlcohol && input.checked) {

        noAlcohol.checked = false;

      }

    });

  });


  /* ===================================
     РАЗНОЦВЕТНЫЕ СЕРДЕЧКИ
  =================================== */

  function createConfetti() {

    confetti.innerHTML = '';


    if (

      window.matchMedia(

        '(prefers-reduced-motion: reduce)'

      ).matches

    ) {

      return;

    }


    const colors = [

      '#e52c78',

      '#ff7938',

      '#f8c230',

      '#a2b8e4',

      '#f7acc5'

    ];


    for (let i = 0; i < 24; i++) {

      const heart = document.createElement('span');

      heart.className = 'rsvp-confetti-heart';

      heart.textContent = '♥';


      heart.style.setProperty(

        '--heart-color',

        colors[i % colors.length]

      );


      heart.style.setProperty(

        '--heart-size',

        `${10 + Math.random() * 17}px`

      );


      heart.style.setProperty(

        '--heart-x',

        `${Math.random() * 290 - 145}px`

      );


      heart.style.setProperty(

        '--heart-y',

        `${-30 - Math.random() * 75}px`

      );


      heart.style.setProperty(

        '--heart-rotate',

        `${Math.random() * 180 - 90}deg`

      );


      heart.style.setProperty(

        '--heart-delay',

        `${1.65 + Math.random() * 0.7}s`

      );


      confetti.appendChild(heart);

    }

  }


  /* ===================================
     ОКОШКО БЛАГОДАРНОСТИ
  =================================== */

  function showSuccess(attendance) {

    if (attendance === 'К сожалению, не смогу') {

      modalText.textContent =

        'Спасибо, что сообщили! ' +

        'Нам будет не хватать вас в этот день, ' +

        'но мы обязательно будем мысленно ' +

        'обнимать вас!';

    } else {

      modalText.textContent =

        'Твой ответ уже летит к нам! ' +

        'С нетерпением ждём нашей встречи ' +

        'и очень рады, что разделим ' +

        'этот день вместе!';

    }


    createConfetti();

    modal.showModal();

  }


  /* ===================================
     ЗАКРЫТИЕ ОКОШКА
  =================================== */

  closeButton.addEventListener('click', () => {

    modal.close();

  });


  modal.addEventListener('click', event => {

    if (event.target === modal) {

      modal.close();

    }

  });


  modal.addEventListener('close', () => {

    confetti.innerHTML = '';

  });


  /* ===================================
     ОТПРАВКА АНКЕТЫ
  =================================== */

  form.addEventListener('submit', async event => {

    event.preventDefault();

    errorMessage.hidden = true;


    const formData = new FormData(form);


    const data = {

      name: String(

        formData.get('name') || ''

      ).trim(),

      attendance: formData.get('attendance'),

      drinks: formData.getAll('drinks')

    };


    /* Проверяем имя */

    if (!data.name) {

      errorMessage.textContent =

        'Пожалуйста, укажите ваше имя и фамилию.';


      errorMessage.hidden = false;

      form.querySelector('#rsvp-name').focus();

      return;

    }


    /* Проверяем выбор напитков */

    if (

      data.attendance === 'Да, с удовольствием!' &&

      data.drinks.length === 0

    ) {

      errorMessage.textContent =

        'Пожалуйста, выберите предпочтения в напитках.';


      errorMessage.hidden = false;

      drinkInputs[0].focus();

      return;

    }


    /* ===================================
       ТЕСТОВЫЙ РЕЖИМ ОТПРАВКИ
    =================================== */

    if (!RSVP_ENDPOINT) {

      submitButton.disabled = true;

      submitButton.textContent = 'ОТПРАВЛЯЕМ...';


      setTimeout(() => {

        form.reset();

        updateAttendance();

        showSuccess(data.attendance);


        submitButton.disabled = false;

        submitButton.innerHTML =

          '<span>ОТПРАВИТЬ</span><span>♡</span>';

      }, 800);


      return;

    }


    /* ===================================
       РЕАЛЬНАЯ ОТПРАВКА АНКЕТЫ
    =================================== */

    submitButton.disabled = true;

    submitButton.textContent = 'ОТПРАВЛЯЕМ...';


    try {

      const response = await fetch(RSVP_ENDPOINT, {

        method: 'POST',

        headers: {

          'Content-Type': 'application/json'

        },

        body: JSON.stringify(data)

      });


      if (!response.ok) {

        throw new Error('Ошибка отправки');

      }


      const result = await response.json();


      if (

        result.ok !== true &&

        result.success !== true

      ) {

        throw new Error('Отправка не подтверждена');

      }


      /* Успешная отправка */

      form.reset();

      updateAttendance();

      showSuccess(data.attendance);


    } catch (error) {

      errorMessage.textContent =

        'Не удалось отправить анкету. ' +

        'Пожалуйста, попробуйте ещё раз.';


      errorMessage.hidden = false;


    } finally {

      submitButton.disabled = false;

      submitButton.innerHTML =

        '<span>ОТПРАВИТЬ</span><span>♡</span>';

    }

  });


  updateAttendance();

})();
/* ===================================
   БЕСКОНЕЧНАЯ БЕГУЩАЯ СТРОКА
=================================== */

(() => {

  const ticker = document.querySelector('.intro__ticker');

  if (!ticker) return;

  const track = ticker.querySelector('.intro__ticker-track');

  if (!track) return;

  const group = track.querySelector('.intro__ticker-group');

  if (!group) return;

  const items = Array.from(group.children);

  if (!items.length) return;


  /* Скорость движения */

  const speed = 45;

  let position = 0;
  let distance = 0;
  let lastTime = null;


  /* Создаём две абсолютно одинаковые ленты */

  function prepareTicker() {

    group.replaceChildren(
      ...items.map(item => item.cloneNode(true))
    );

    if (!ticker.clientWidth) return;

    /* Заполняем всю ширину экрана */

    while (
      group.getBoundingClientRect().width <
      ticker.clientWidth + 1
    ) {

      items.forEach(item => {

        group.appendChild(item.cloneNode(true));

      });

    }

    const duplicate = group.cloneNode(true);

    duplicate.setAttribute('aria-hidden', 'true');

    track.replaceChildren(group, duplicate);

    distance = group.getBoundingClientRect().width;

    position = distance ? position % distance : 0;

  }


  /* Бесконечное плавное движение */

  function animate(time) {

    if (lastTime === null) {

      lastTime = time;

    }

    const delta = Math.min(
      (time - lastTime) / 1000,
      0.05
    );

    lastTime = time;


    if (
      distance > 0 &&
      !document.hidden &&
      !window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {

      position += speed * delta;

      position %= distance;

      track.style.transform =
        `translate3d(${-position}px, 0, 0)`;

    }

    requestAnimationFrame(animate);

  }


  /* Пересчёт после загрузки шрифтов */

  if (document.fonts) {

    document.fonts.ready.then(prepareTicker);

  }


  /* Пересчёт при изменении экрана */

  window.addEventListener('resize', prepareTicker);


  /* Возобновление после возвращения на сайт */

  document.addEventListener('visibilitychange', () => {

    lastTime = null;

  });


  /* Запуск */

  prepareTicker();

  requestAnimationFrame(animate);

})();
/* ===================================
   БЛОК 9. ЛЮБОВЬ ПО РЕЦЕПТУ
=================================== */

(() => {

  const recipe = document.querySelector('#recipe');

  if (!recipe) return;


  const stage = recipe.querySelector('.recipe__stage');

  const glass = recipe.querySelector(
    '.recipe__glass--first'
  );

  const ingredients = Array.from(
    recipe.querySelectorAll('.recipe__ingredient')
  );

  const dots = Array.from(
    recipe.querySelectorAll('.recipe__dot')
  );

  const status = recipe.querySelector('.recipe__status');

  const result = recipe.querySelector('.recipe__result');

  const resetButton = recipe.querySelector('.recipe__reset');

  const confetti = recipe.querySelector('.recipe__confetti');


  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );


  /* ===================================
     НАСТРОЙКИ ИГРЫ
  =================================== */

  const total = ingredients.length;

  let completed = 0;

  let finished = false;

  let finishTimer = null;

  let version = 0;


  /* ===================================
     ПОЛЁТ ИНГРЕДИЕНТА В БОКАЛ
  =================================== */

  async function flyIngredient(button) {

    if (button.disabled || finished) return;

    const currentVersion = version;


    const originalImage = button.querySelector('img');

    if (!originalImage) return;


    /* Получаем положение предмета */

    const stageRect = stage.getBoundingClientRect();

    const imageRect = originalImage.getBoundingClientRect();

    const glassRect = glass.getBoundingClientRect();


    if (!imageRect.width || !glassRect.width) return;


    /* Создаём отдельную летящую копию */

    const flying = document.createElement('img');

    flying.src = originalImage.currentSrc || originalImage.src;

    flying.alt = '';

    flying.className = 'recipe__flying';


    flying.style.width = `${imageRect.width}px`;

    flying.style.left =
      `${imageRect.left - stageRect.left}px`;

    flying.style.top =
      `${imageRect.top - stageRect.top}px`;


    stage.appendChild(flying);


    /* Скрываем исходный предмет */

    button.disabled = true;

    button.classList.add('is-used');


    /* Рассчитываем центр бокала */

    const startX =
      imageRect.left + imageRect.width / 2;

    const startY =
      imageRect.top + imageRect.height / 2;


    const targetX =
      glassRect.left + glassRect.width / 2;

    const targetY =
      glassRect.top + glassRect.height * 0.13;


    const dx = targetX - startX;

    const dy = targetY - startY;


    /* Плавная траектория полёта */

    try {

      if (
        !reducedMotion.matches &&
        typeof flying.animate === 'function'
      ) {

        const animation = flying.animate(

          [

            {
              transform:
                'translate(0, 0) rotate(0deg) scale(1)',

              opacity: 1,

              offset: 0
            },

            {
              transform:
                `translate(${dx * 0.45}px, ${dy * 0.4 - 35}px)
                                 rotate(-15deg)
                                 scale(1.05)`,

              opacity: 1,

              offset: 0.4
            },

            {
              transform:
                `translate(${dx}px, ${dy - 20}px)
                                 rotate(12deg)
                                 scale(0.75)`,

              opacity: 1,

              offset: 0.7
            },

            {
              transform:
                `translate(${dx}px, ${dy + 25}px)
                                 rotate(5deg)
                                 scale(0.2)`,

              opacity: 0,

              offset: 1
            }

          ],

          {
            duration: 850,

            easing: 'cubic-bezier(.2,.65,.3,1)',

            fill: 'forwards'
          }

        );

        await animation.finished;

      }

    } catch (error) {

      // Анимация могла быть прервана.

    } finally {

      flying.remove();

    }


    if (currentVersion !== version) return;


    /* Ингредиент попал в бокал */

    completed++;

    updateGlass();


    /* Проверяем завершение игры */

    if (completed === total) {

      finishGame();

    }

  }


  /* ===================================
     НАПОЛНЕНИЕ БОКАЛА
  =================================== */

  function updateGlass() {

    const progress = completed / total;

    const fillTop = 40 * (1 - progress);


    glass.classList.add('has-drink');

    glass.style.setProperty(
      '--fill-top',
      `${fillTop}%`
    );


    /* Заполняем маленькие точки */

    dots.forEach((dot, index) => {

      dot.classList.toggle(
        'is-active',
        index < completed
      );

    });


    /* Меняем подсказку */

    const messages = [

      'Отличное начало!',

      'Уже что-то получается...',

      'Кажется, это будет вкусно!',

      'Последний штрих!',

      'Готово!'

    ];


    status.textContent =
      messages[Math.min(completed - 1, messages.length - 1)];


    if (completed === total) {

      glass.classList.add('is-full');

    }

  }


  /* ===================================
     КОНФЕТТИ ИЗ СЕРДЕЧЕК
  =================================== */

  function createConfetti() {

    confetti.replaceChildren();


    if (reducedMotion.matches) return;


    const colors = [

      '#e52c78',

      '#f06c28',

      '#f8c230',

      '#a2b8e4',

      '#f7acc5'

    ];


    for (let i = 0; i < 28; i++) {

      const heart = document.createElement('span');

      heart.className = 'recipe__confetti-heart';


      /* SVG вместо эмодзи */

      heart.innerHTML = `
                <svg viewBox="0 0 100 100">
                    <path d="
                        M50 94
                        C37 82 4 56 4 30
                        C4 4 32 -3 50 20
                        C68 -3 96 4 96 30
                        C96 56 63 82 50 94Z
                    "/>
                </svg>
            `;


      heart.style.setProperty(

        '--heart-color',

        colors[i % colors.length]

      );


      heart.style.setProperty(

        '--heart-size',

        `${2 + Math.random() * 3.5}cqw`

      );


      heart.style.setProperty(

        '--heart-x',

        `${Math.random() * 80 - 40}cqw`

      );


      heart.style.setProperty(

        '--heart-y',

        `${Math.random() * 35 - 27}cqw`

      );


      heart.style.setProperty(

        '--heart-rotate',

        `${Math.random() * 220 - 110}deg`

      );


      heart.style.setProperty(

        '--heart-delay',

        `${1.1 + Math.random() * 0.4}s`

      );


      confetti.appendChild(heart);

    }

  }


  /* ===================================
     ЗАВЕРШЕНИЕ ИГРЫ
  =================================== */

  function finishGame() {

    if (finished) return;

    finished = true;


    /* Даём коктейлю наполниться */

    finishTimer = setTimeout(() => {

      /* Появляется второй бокал */

      recipe.classList.add('is-complete');

      /* Разлетаются сердечки */

      createConfetti();


      /* Показываем финальный текст */

      finishTimer = setTimeout(() => {

        result.hidden = false;

      }, reducedMotion.matches ? 0 : 1500);


    }, reducedMotion.matches ? 0 : 550);

  }


  /* ===================================
     НАЧАТЬ ИГРУ ЗАНОВО
  =================================== */

  function resetGame() {

    version++;

    clearTimeout(finishTimer);

    completed = 0;

    finished = false;


    recipe.classList.remove('is-complete');

    glass.classList.remove(
      'has-drink',
      'is-full'
    );


    glass.style.setProperty(
      '--fill-top',
      '40%'
    );


    ingredients.forEach(button => {

      button.disabled = false;

      button.classList.remove('is-used');

    });


    dots.forEach(dot => {

      dot.classList.remove('is-active');

    });


    stage.querySelectorAll(
      '.recipe__flying'
    ).forEach(image => {

      image.getAnimations?.().forEach(
        animation => animation.cancel()
      );

      image.remove();

    });


    confetti.replaceChildren();

    result.hidden = true;


    status.textContent =
      'Нажимай на ингредиенты';

  }


  /* ===================================
     НАЖАТИЯ
  =================================== */

  ingredients.forEach(button => {

    button.addEventListener('click', () => {

      flyIngredient(button);

    });

  });


  resetButton.addEventListener(
    'click',
    resetGame
  );


})();

/* КОНЕЦ БЛОКА 9 */
/* ===================================
   ОТКРЫТИЕ КОНВЕРТА И МУЗЫКА
=================================== */

(() => {

  function initEnvelope() {

    const welcome =
      document.querySelector('#welcome');

    const openButton =
      document.querySelector('#open-envelope');

    const music =
      document.querySelector('#wedding-music');

    const musicButton =
      document.querySelector('#music-toggle');

    const site =
      document.querySelector('.wedding-site');


    if (
      !welcome ||
      !openButton ||
      !music ||
      !musicButton
    ) {
      return;
    }


    let opened = false;


    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;


    /* ===================================
       БЛОКИРУЕМ ПРОКРУТКУ
    =================================== */

    document.documentElement.classList.add(
      'envelope-locked'
    );

    if (site) {
      site.inert = true;
    }

    window.scrollTo(0, 0);


    /* ===================================
       СОСТОЯНИЕ КНОПКИ МУЗЫКИ
    =================================== */

    function updateMusicButton() {

      const playing =
        !music.paused && !music.ended;

      musicButton.classList.toggle(
        'is-playing',
        playing
      );

      musicButton.setAttribute(
        'aria-pressed',
        String(playing)
      );

      musicButton.setAttribute(
        'aria-label',
        playing
          ? 'Выключить музыку'
          : 'Включить музыку'
      );

    }


    /* ===================================
       ЗАПУСК МУЗЫКИ
    =================================== */
    function playMusic() {

      music.muted = false;
      music.volume = 1;

      music.play()
        .then(() => {

          console.log('Музыка успешно запущена');

          updateMusicButton();

        })
        .catch(error => {

          console.error('Ошибка запуска музыки:', error);
          console.error('Путь к музыке:', music.currentSrc);
          console.error('Ошибка аудиофайла:', music.error);

          updateMusicButton();

        });

    }

    /* ===================================
       ЗАВЕРШЕНИЕ ОТКРЫТИЯ
    =================================== */

    function finishOpening() {

      welcome.hidden = true;

      document.documentElement.classList.remove(
        'envelope-locked'
      );

      if (site) {
        site.inert = false;
      }

      window.scrollTo(0, 0);

      musicButton.hidden = false;

      updateMusicButton();

      musicButton.focus({
        preventScroll: true
      });

    }


    /* ===================================
       ОТКРЫТИЕ КОНВЕРТА
    =================================== */
    function openEnvelope() {

      if (opened) return;

      opened = true;

      /* Запускаем музыку */

      playMusic();

      openButton.disabled = true;


      if (reducedMotion) {

        finishOpening();

        return;

      }


      /* Начинаем плавное открытие */

      welcome.classList.add('is-opening');


      /* Постепенно открываем сайт */

      setTimeout(() => {

        welcome.classList.add('is-revealing');

      }, 1100);


      /* Плавное исчезновение конверта */

      setTimeout(() => {

        welcome.classList.add('is-leaving');

      }, 3000);


      /* Завершение анимации */

      setTimeout(() => {

        finishOpening();

      }, 4300);

    }

    /* ===================================
       УПРАВЛЕНИЕ МУЗЫКОЙ
    =================================== */

    musicButton.addEventListener('click', () => {

      if (music.paused) {

        playMusic();

      } else {

        music.pause();

      }

    });


    music.addEventListener(
      'playing',
      updateMusicButton
    );

    music.addEventListener(
      'pause',
      updateMusicButton
    );

    music.addEventListener(
      'ended',
      updateMusicButton
    );

    music.addEventListener(
      'error',
      updateMusicButton
    );


    /* Нажатие на конверт */

    openButton.addEventListener(
      'click',
      openEnvelope
    );


    updateMusicButton();

  }


  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      initEnvelope
    );

  } else {

    initEnvelope();

  }

})();

/* КОНЕЦ КОНВЕРТА И МУЗЫКИ */
/* ===================================
   ОБРАТНЫЙ ОТСЧЁТ ДО СВАДЬБЫ
=================================== */

(() => {

  const countdown = document.querySelector(
    '#wedding-countdown'
  );

  if (!countdown) return;


  /* Дата и время свадьбы.
     Красноярское время — UTC+7 */

  const weddingDate = new Date(
    '2027-05-25T15:00:00+07:00'
  ).getTime();


  const daysElement =
    document.querySelector('#countdown-days');

  const hoursElement =
    document.querySelector('#countdown-hours');

  const minutesElement =
    document.querySelector('#countdown-minutes');

  const secondsElement =
    document.querySelector('#countdown-seconds');


  const celebration = document.querySelector(
    '.finale__celebration'
  );


  let timer = null;


  /* Правильные окончания слов */

  function plural(number, words) {

    const lastTwo = number % 100;

    const lastOne = number % 10;

    if (lastTwo >= 11 && lastTwo <= 14) {
      return words[2];
    }

    if (lastOne === 1) {
      return words[0];
    }

    if (lastOne >= 2 && lastOne <= 4) {
      return words[1];
    }

    return words[2];

  }


  /* Добавляем ноль перед однозначными числами */

  function format(number) {

    return String(number).padStart(2, '0');

  }


  /* Обновление обратного отсчёта */

  function updateCountdown() {

    const difference = weddingDate - Date.now();

    const totalSeconds = Math.max(
      0,
      Math.ceil(difference / 1000)
    );


    const days = Math.floor(
      totalSeconds / 86400
    );

    const hours = Math.floor(
      (totalSeconds % 86400) / 3600
    );

    const minutes = Math.floor(
      (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;


    /* Обновляем цифры */

    daysElement.textContent = format(days);

    hoursElement.textContent = format(hours);

    minutesElement.textContent = format(minutes);

    secondsElement.textContent = format(seconds);


    /* Обновляем окончания */

    document.querySelector(
      '#countdown-days-label'
    ).textContent = plural(
      days, ['ДЕНЬ', 'ДНЯ', 'ДНЕЙ']
    );

    document.querySelector(
      '#countdown-hours-label'
    ).textContent = plural(
      hours, ['ЧАС', 'ЧАСА', 'ЧАСОВ']
    );

    document.querySelector(
      '#countdown-minutes-label'
    ).textContent = plural(
      minutes, ['МИНУТА', 'МИНУТЫ', 'МИНУТ']
    );

    document.querySelector(
      '#countdown-seconds-label'
    ).textContent = plural(
      seconds, ['СЕКУНДА', 'СЕКУНДЫ', 'СЕКУНД']
    );


    /* Когда день свадьбы наступит */

    if (difference <= 0) {

      clearInterval(timer);

      if (celebration) {

        celebration.hidden = false;

      }

    }

  }


  /* Запускаем отсчёт */

  timer = setInterval(updateCountdown, 1000);

  updateCountdown();


  /* Обновляем время при возвращении на сайт */

  document.addEventListener(
    'visibilitychange',
    () => {

      if (!document.hidden) {

        updateCountdown();

      }

    }
  );

})();

/* КОНЕЦ ОБРАТНОГО ОТСЧЁТА */