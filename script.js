/* ==========================================================
   ТВОЙ ЛИЧНЫЙ НОВОГОДНИЙ КАЛЕНДАРЬ
   25–31 декабря 2026

   Чтобы проверить календарь:
   ?preview=all — открыть все дни
   ?preview=3   — открыть первые три дня
   ?reset       — сбросить сохранённые открытия
   ========================================================== */

window.CALENDAR = {
  config: {
    year: 2026,
    recipient: "Мой любимый",
    from: "Ханак",
    title: "С любовью, для тебя",
    subtitle: "Семь дней. Семь поводов улыбнуться."
  },

  days: {
    25: {
      emoji: "💌",
      title: "Начнём",
      message:
        "Мой любимый,\n\n" +
        "семь дней, семь маленьких сюрпризов. Каждый день тут будет пароль — " +
        "напиши его мне в тг, и я пришлю кое-что личное.\n\n" +
        "Пароль на сегодня ниже. Не жди до ночи.",
      password: "СНЕЖИНКА"
    },

    26: {
      emoji: "💋",
      title: "Мой любимый взгляд",
      message:
        "Я всё ещё думаю о том, как ты смотришь на меня.\n\n" +
        "Пароль ниже. Напиши.",
      password: "ВЗГЛЯД"
    },

    27: {
      emoji: "♥",
      title: "Немного ближе",
      message:
        "Сегодня никакой спешки. Только мы.\n\n" +
        "Трахни меня сегодня как следует.",
      password: "ВЕЧЕР"
    },

    28: {
      emoji: "💌",
      title: "Маленькая слабость",
      message:
        "Я сегодня весь день думала о твоих руках.\n\n" +
        "И о том, как сильно мне не хватает их на себе. Прямо сейчас.",
      password: "СЛАБОСТЬ"
    },

    29: {
      emoji: "✨",
      title: "Только для твоих глаз",
      message:
        "Это только для тебя.\n\n" +
        "Пароль ниже.",
      password: "СЕКРЕТ"
    },

    30: {
      emoji: "♥",
      title: "Сегодня я хочу тебя особенно сильно",
      message:
        "Сегодня я хочу тебя особенно сильно. Просто знай.\n\n" +
        "Пароль ниже.",
      password: "ЖЕЛАНИЕ"
    },

    31: {
      emoji: "∞",
      title: "Мой самый желанный подарок",
      message:
        "Последний день. Спасибо за этот год. За нас.\n\n" +
        "С Новым годом. Твоя ♥",
      password: "НАВСЕГДА"
    }
  }
};


/* ==========================================================
   ЛОГИКА КАЛЕНДАРЯ
   ========================================================== */

(() => {
  const { config, days } = window.CALENDAR;

  const $ = id => document.getElementById(id);

  const STORE = "private-calendar-opened-" + config.year;
  const params = new URLSearchParams(location.search);

  const DAY_NUMBERS = [25, 26, 27, 28, 29, 30, 31];

  let lastFocus = null;
  let toastTimer = null;

  /* ---------- Доступ по дате ---------- */

  function getUnlockedCount() {
    const preview = params.get("preview");

    // Режим предварительного просмотра
    if (preview === "all") return 7;

    if (preview && /^\d+$/.test(preview)) {
      const value = Number(preview);

      // preview=1 ... preview=7
      if (value >= 1 && value <= 7) return value;

      // preview=25 ... preview=31
      if (value >= 25 && value <= 31) return value - 24;
    }

    const now = new Date();
    const year = now.getFullYear();

    if (year < config.year) return 0;
    if (year > config.year) return 7;

    if (now.getMonth() < 11) return 0;
    if (now.getMonth() > 11) return 7;

    if (now.getDate() < 25) return 0;

    return Math.min(7, now.getDate() - 24);
  }

  /* ---------- Сохранённые открытия ---------- */

  if (params.has("reset")) {
    try {
      localStorage.removeItem(STORE);
    } catch (e) {
      // Хранилище может быть недоступно.
    }
  }

  let opened = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "[]");

    if (Array.isArray(saved)) {
      opened = new Set(
        saved.filter(day => DAY_NUMBERS.includes(Number(day))).map(Number)
      );
    }
  } catch (e) {
    opened = new Set();
  }

  function saveOpened() {
    try {
      localStorage.setItem(STORE, JSON.stringify([...opened]));
    } catch (e) {
      // Хранилище может быть недоступно.
    }
  }

  /* ---------- Заголовок ---------- */

  document.title = config.title;
  $("title").textContent = config.title;
  $("subtitle").textContent = config.subtitle;

  /* ---------- Построение календаря ---------- */

  const calendar = $("calendar");
  const doors = {};

  DAY_NUMBERS.forEach((day, index) => {
    const button = document.createElement("button");

    button.className = "door";
    button.type = "button";
    button.style.setProperty("--i", index);

    button.innerHTML = `
      <span class="door-number">${day}</span>
      <span class="door-symbol">✨</span>
      <span class="door-hint">ОТКРОЙ МЕНЯ</span>
    `;

    button.addEventListener("click", () => openDoor(day));

    doors[day] = button;
    calendar.appendChild(button);
  });

  /* ---------- Обновление доступности ---------- */

  function refresh() {
    const available = getUnlockedCount();

    DAY_NUMBERS.forEach((day, index) => {
      const button = doors[day];
      const unlocked = index < available;
      const isOpened = opened.has(day);

      button.classList.toggle("locked", !unlocked);
      button.classList.toggle("open", isOpened);
      button.classList.toggle(
        "today",
        unlocked && index === available - 1
      );

      button.setAttribute(
        "aria-label",
        `Декабря ${day}: ` +
        (!unlocked
          ? "закрыто"
          : isOpened
            ? "уже открыто"
            : "готово к открытию")
      );

      button.setAttribute("aria-disabled", String(!unlocked));
    });

    updateCountdown();
  }

  /* ---------- Обратный отсчёт ---------- */

  function updateCountdown() {
    const count = getUnlockedCount();
    const now = new Date();

    let message = "";

    if (count === 0) {
      message = "Первый секрет откроется 25 декабря ♥";
    } else if (count < 7) {
      const nextDay = 24 + count + 1;
      message = `Следующий секрет — ${nextDay} декабря`;
    } else {
      message = "Все семь секретов теперь твои ♥";
    }

    $("countdown").textContent = message;
  }

  /* ---------- Клик по окну ---------- */

  function openDoor(day) {
    const index = DAY_NUMBERS.indexOf(day);
    const available = getUnlockedCount();

    if (index >= available) {
      const message = `Этот секрет откроется ${day} декабря ♥`;

      doors[day].classList.remove("shake");
      void doors[day].offsetWidth;
      doors[day].classList.add("shake");

      showToast(message);
      return;
    }

    if (!opened.has(day)) {
      opened.add(day);
      saveOpened();
      refresh();
    }

    showModal(day);
  }

  /* ---------- Модальное окно ---------- */

  function showModal(day) {
    const item = days[day] || {};

    $("modalDate").textContent = `${day} ДЕКАБРЯ`;
    $("modalTitle").textContent = item.title || "";
    $("modalMessage").textContent = item.message || "";

    const image = $("modalImage");
    const link = $("modalLink");
    const passwordBox = $("modalPassword");
    const passwordValue = $("modalPasswordValue");
    const passwordStatus = $("modalPasswordStatus");

    image.hidden = true;
    image.removeAttribute("src");

    // Пароль показываем только если он есть
    if (passwordBox) {
      passwordBox.hidden = !item.password;
      if (passwordValue) passwordValue.textContent = item.password || "";
      if (passwordStatus) {
        passwordStatus.hidden = true;
        passwordStatus.textContent = "";
      }
    }

    link.hidden = !item.link;

    if (item.link) {
      link.href = item.link;
      link.textContent = item.linkLabel || "Открыть";
    } else {
      link.removeAttribute("href");
    }

    const card = document.querySelector(".modal-card");
    card.classList.toggle("coupon", !!item.coupon);

    lastFocus = document.activeElement;

    $("modal").hidden = false;
    document.body.classList.add("modal-open");

    $("modalClose").focus();
  }

  function hideModal() {
    $("modal").hidden = true;
    document.body.classList.remove("modal-open");

    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  $("modalClose").addEventListener("click", hideModal);
  $("modalBackdrop").addEventListener("click", hideModal);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !$("modal").hidden) {
      hideModal();
    }
  });

  /* ---------- Всплывающее сообщение ---------- */

  function showToast(message) {
    const toast = $("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /* ---------- Обновление в полночь ---------- */

  // Проверка каждую минуту, чтобы новые дни открывались
  // без ручного обновления страницы.
  setInterval(refresh, 30000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });

  window.addEventListener("focus", refresh);

  /* ---------- Помощники предпросмотра ---------- */

  window.AdventPreview = value => {
    if (value === "all") {
      params.set("preview", "all");
    } else {
      params.set("preview", String(value));
    }

    location.search = params.toString();
  };

  window.AdventReset = () => {
    opened.clear();
    saveOpened();
    refresh();
  };

  /* ---------- Первичная отрисовка ---------- */

  refresh();
})();
