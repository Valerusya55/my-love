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

@@ -132,19 +16,12 @@ window.CALENDAR = {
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
      if (value >= 25 && value <= 31) return value - 24;
    }

    const now = new Date();
@@ -166,16 +43,13 @@ window.CALENDAR = {
  if (params.has("reset")) {
    try {
      localStorage.removeItem(STORE);
    } catch (e) {
      // Хранилище может быть недоступно.
    }
    } catch (e) {}
  }

  let opened = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "[]");

    if (Array.isArray(saved)) {
      opened = new Set(
        saved.filter(day => DAY_NUMBERS.includes(Number(day))).map(Number)
@@ -188,9 +62,7 @@ window.CALENDAR = {
  function saveOpened() {
    try {
      localStorage.setItem(STORE, JSON.stringify([...opened]));
    } catch (e) {
      // Хранилище может быть недоступно.
    }
    } catch (e) {}
  }

  /* ---------- Заголовок ---------- */
@@ -260,7 +132,6 @@ window.CALENDAR = {

  function updateCountdown() {
    const count = getUnlockedCount();
    const now = new Date();

    let message = "";

@@ -313,20 +184,21 @@ window.CALENDAR = {

    const image = $("modalImage");
    const link = $("modalLink");
    const passwordBox = $("modalPassword");
    const passwordValue = $("modalPasswordValue");
    const passwordStatus = $("modalPasswordStatus");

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
@@ -384,8 +256,6 @@ window.CALENDAR = {

  /* ---------- Обновление в полночь ---------- */

  // Проверка каждую минуту, чтобы новые дни открывались
  // без ручного обновления страницы.
  setInterval(refresh, 30000);

  document.addEventListener("visibilitychange", () => {
@@ -402,7 +272,6 @@ window.CALENDAR = {
    } else {
      params.set("preview", String(value));
    }

    location.search = params.toString();
  };

@@ -412,7 +281,5 @@ window.CALENDAR = {
    refresh();
  };

  /* ---------- Первичная отрисовка ---------- */

  refresh();
})();
