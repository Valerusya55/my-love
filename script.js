/* ==========================================================
   ТВОЙ ЛИЧНЫЙ НОВОГОДНИЙ КАЛЕНДАРЬ
   25–31 декабря 2026

   Фотографии положи в папку photos:
   photos/day25.jpg
   photos/day26.jpg
   ...
   photos/day31.jpg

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
    subtitle: "Семь маленьких секретов. Только твоих."
  },

  days: {
    25: {
      emoji: "💌",
      title: "Начнём с самого главного",
      message:
        "Мой любимый,\n\n" +
        "Я приготовила для тебя кое-что особенное. " +
        "Семь дней, семь маленьких сюрпризов и немного моего волшебства.\n\n" +
        "Сегодня первый секрет. И он очень простой: " +
        "ты — один из самых прекрасных подарков в моей жизни.\n\n" +
        "Я люблю тебя. ♥",
      image: ""
    },

    26: {
      emoji: "💋",
      title: "Мой любимый взгляд",
      message:
        "Есть вещи, к которым невозможно привыкнуть.\n\n" +
        "Например, к тому, как я смотрю на тебя. " +
        "Или к тому, как мне нравится быть рядом с тобой.\n\n" +
        "Сегодня оставлю тебе маленькое напоминание о нас.",
      image: "photos/day26.jpg"
    },

    27: {
      emoji: "♥",
      title: "Немного ближе",
      message:
        "Сегодняшний подарок — обещание одного вечера только для нас.\n\n" +
        "Без спешки, без телефонов, без лишних мыслей.\n\n" +
        "Только ты, я, долгие объятия и поцелуи, " +
        "которые совсем не хочется заканчивать.",
      coupon: true
    },

    28: {
      emoji: "💌",
      title: "Маленькая слабость",
      message:
        "Знаешь, что мне особенно нравится?\n\n" +
        "Когда ты рядом. Когда смотришь на меня именно так. " +
        "Когда случайное прикосновение вдруг перестаёт быть случайным.\n\n" +
        "Кажется, у меня есть одна очень милая слабость. " +
        "И ты прекрасно знаешь какая.",
      image: "photos/day28.jpg"
    },

    29: {
      emoji: "✨",
      title: "Только для твоих глаз",
      message:
        "Сегодня я решила немного побаловать тебя.\n\n" +
        "Этот маленький сюрприз предназначен только тебе.\n\n" +
        "Надеюсь, он заставит тебя улыбнуться… " +
        "и, возможно, захочет увидеть меня поскорее.",
      image: "photos/day29.jpg"
    },

    30: {
      emoji: "♥",
      title: "Сегодня я хочу тебя особенно сильно",
      message:
        "Оставлю тебе кое-что личное.\n\n" +
        "Пусть это будет маленьким напоминанием о том, " +
        "как сильно ты меня притягиваешь.\n\n" +
        "И о том, что некоторые желания гораздо приятнее исполнять вместе.",
      image: "photos/day30.jpg"
    },

    31: {
      emoji: "∞",
      title: "Мой самый желанный подарок",
      message:
        "Вот и последний день нашего маленького календаря.\n\n" +
        "Я могла бы подарить тебе тысячу вещей, " +
        "но больше всего хочу подарить тебе себя, " +
        "своё время, свои поцелуи и ещё множество прекрасных воспоминаний.\n\n" +
        "Спасибо за этот год. За нас. За всё, что ещё впереди.\n\n" +
        "С Новым годом, любимый.\n\n" +
        "Твоя, ♥",
      image: "photos/day31.jpg"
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
      if (value >= 25 && value <= 31) {
        return value - 24;
      }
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

    image.hidden = true;
    image.removeAttribute("src");

    if (item.image) {
      image.onload = () => {
        image.hidden = false;
      };

      image.onerror = () => {
        image.hidden = true;
      };

      image.src = item.image;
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
