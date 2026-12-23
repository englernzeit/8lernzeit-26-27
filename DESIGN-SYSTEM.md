# ENGLISH ADVENTURE — ДИЗАЙН-СИСТЕМА

Единый визуальный язык проекта. Все изображения, интерфейсные элементы и
анимации создаются строго по этому документу. Эталон — главная страница
(ночная карта острова, `assets/map/map-plate.png`). Отклонения от системы
= визуальный дрейф между юнитами, чего допускать нельзя.

> Проект 9-го класса (`9_lernzeit_26-27`) использует акварельный
> «дневник путешественника». Здесь — **другой мир**: ночь, вода, стекло
> и свет. Движок общий, визуальный язык — нет. Не смешивать.
>
> From Unit 3 on, the week pages use the Klasse 9 page engine and its
> structure (one card at a time, Back · Check · Next) by the teacher's
> decision of 22 Dec 2026, drawn in this world's night, glass and light.
> See "New-system pages" at the end.

---

## 1. Художественная концепция

**«Ночная карта приключений» (The Night Island).**

Сайт — это подсвеченная карта острова, разложенная в темноте: глубокая
вода, четыре освещённых региона, над ними парят стеклянные карточки-панели
и светящиеся маркеры-пины. Настроение: вечернее, кинематографичное,
загадочное, зовущее в путь.

Аудитория — школьники ~8 класса; стиль взрослый и «дорогой», но не
мрачный: свет всегда тёплый и приветливый, темнота — это глубина, а не
угроза. Никакого хоррора, неона-киберпанка и «геймерского» RGB.

Три кита стиля:
1. **Свет рисует, темнота держит.** Всё читается за счёт источников
   света: окна, фонари, пины, свечение стекла. Тьма — фон, не объект.
2. **Всё сделано из стекла и воды.** Интерфейсные плоскости —
   полупрозрачное тёмное стекло с подсвеченной кромкой, лежащее над картой.
3. **Один остров, четыре мира.** Каждый юнит — свой регион и свой цвет;
   на экране юнита звучит только его оттенок.

---

## 2. Цветовая палитра

### Основа (вода и ночь)
| Токен | HEX | Роль |
|---|---|---|
| `--navy-deepest` | `#070E1A` | самый глубокий фон, поля вокруг сцены |
| `--navy-deep` | `#0B1526` | фон сцены под картой |
| `--navy-base` | `#0D1B2E` | фон страниц юнита/компетенции |
| `--indigo` | `#14243C` | плоскость стеклянной карточки |
| `--slate` | `#1C3050` | приподнятая плоскость, чипы |
| `--steel` | `#27405E` | разделители, штриховка |

### Свет на воде
| Токен | HEX | Роль |
|---|---|---|
| `--foam-core` | `#E8EEF4` | самый яркий блик |
| `--foam-mid` | `#B9C9DA` | вторичный текст |
| `--foam-thread` | `#7E96B0` | кромки, тонкие границы |
| `--ripple` | `#6E86A0` | приглушённый декор |
| `--grid-line` | `#3A5578` | сетка карты |

### Акценты юнитов (жёстко закреплены)
| Токен | HEX | Юнит | Регион карты |
|---|---|---|---|
| `--unit1` | `#A46CF5` | 1 · In New York City | неоновый небоскрёбный мыс |
| `--unit2` | `#F5B94A` | 2 · The best days of your life | школьная деревня на гряде |
| `--unit3` | `#5FB4F5` | 3 · On the road to California | прибрежное шоссе |
| `--unit4` | `#5AD98F` | 4 · Stories from the Deep South | болото-байу |

У каждого — тройка: `--unitN` (сам цвет), `--unitN-deep` (нижняя точка
градиента), `--unitN-text` (осветлённый, для текста на тёмном).
Плюс `--unitN-rgb` — тот же цвет тройкой чисел, для `rgba()`/`color-mix()`.

Правила:
- Цвета **светятся, а не заливают**: акцент почти всегда живёт в кромке,
  свечении или тексте, а не как большая плашка.
- Чистый белый `#FFFFFF` — только как блик (`rgba(255,255,255,.1–.4)`) и
  как текст на цветном чипе. Как фон — запрещён.
- Чистый чёрный запрещён; самое тёмное — `--navy-deepest`.
- Цвет юнита — единственный «громкий» акцент своего экрана.

## 3. Стиль карты

- **Карта = нарисованный изометрический остров ночью**, не географическая
  проекция. Четыре региона освещены, между ними — тёмный лес и вода.
- Сцена — **самый большой прямоугольник 3:2, помещающийся в экран**,
  отцентрованный на `--navy-deepest`. Всё внутри задано в `cqw`
  (container query units), поэтому композиция масштабируется целиком и
  пины не «уползают» со своих регионов.
- **Виньетка** (`.map-stage__vignette`) утапливает края карты в глубину —
  у сцены не должно быть жёсткой рамки.
- Стиль иллюстрации: мягкая цифровая живопись, тёплые окна на холодном
  фоне, отражения в воде, без фотореализма и без 3D-рендера.

## 4. Стиль пинов (маркеры юнитов)

- Классический «каплевидный» маркер с номером `01…04`, залитый градиентом
  `--unitN` → `--unitN-deep`, с тёмной внутренней линзой и бликом слева.
- Под пином — **лужа света** (`.map-pin__glow`, `mix-blend-mode: screen`)
  цвета юнита: пин physически освещает землю под собой.
- Точка привязки — **кончик ножки** (`translate(-50%, -100%)`), пин
  «стоит» на своём регионе.
- Пин никогда не прячется под своей карточкой — проверять на 1440×960.
- Дыхание: `pin-breath` 3.2 с + `pool-breath` 4.8 с, у соседей сдвиг фазы
  0.8 с, чтобы карта жила, а не мигала синхронно.

## 5. Стиль стекла (карточки, панели)

Плоскость интерфейса — **тёмное стекло над картой**:

- Заливка `--glass-fill`: диагональный градиент из подкраски юнита
  (10%) в тёмный скрим `rgba(13,21,38,.66→.76)`. Скрим намеренно плотный —
  карточка обязана читаться над самой светлой частью карты.
- `backdrop-filter: blur(14px) saturate(1.2)` + обязательный
  `@supports not` фолбэк на непрозрачный `rgba(13,21,38,.88)`.
- Кромка: `--glass-edge` (внутренний блик сверху и слева) + обводка
  `0 0 0 1px rgba(var(--glass-tint), .28)`.
- Скругление 16–20 px. Наклонов и «бумажных» поворотов нет — это стекло.
- Подкраска задаётся **одной переменной** `--glass-tint` на предке;
  компоненты внутри её наследуют.

## 6. Стиль теней и свечения

Две разные вещи, не путать:

| Уровень | Употребление | CSS |
|---|---|---|
| lift-1 | мелкий чип, тонкая плашка | `0 2px 6px rgba(7,14,26,.45)` |
| lift-2 | карточки, панели | `0 8px 24px rgba(7,14,26,.5)` |
| lift-3 | поднятая (hover) / оверлей | `0 16px 48px rgba(7,14,26,.55)` |
| glow-soft | лёгкий отклик | `0 0 24px rgba(var(--glass-tint), .18)` |
| glow-strong | активное/выбранное | `0 0 32px rgba(var(--glass-tint), .3)` |

- **Тень** — всегда цвета глубокой воды `rgba(7,14,26,…)`, только вниз.
- **Свечение** — всегда цвета юнита, симметричное.
- Тёплые/чёрные тени запрещены.

## 7. Стиль кнопок и иконок

- **Кнопка** — стеклянная пилюля или карточка: `rest` лежит,
  `hover/focus` поднимается на `translateY(-3px)` и загорается кромкой +
  `glow-strong`, `active` прижимается `scale(.97)`.
- Никаких bevel-рамок, глянцевых бликов и смены цвета фона как
  единственной реакции. Минимальная тап-зона 44×44 px (iPad-палец).
- **Иконки** — тонкая линейная графика на сетке 44×44:
  `fill: none`, `stroke: currentColor`, `stroke-width: 1.4`, круглые
  скругления. Заливок нет.
- Иконку **инлайнят в DOM**, а не вставляют `<img>` — только так штрих
  наследует `currentColor` и красится в цвет юнита.
  Вариант через CSS-маску допустим, но URL обязан быть абсолютным
  (`new URL(path, document.baseURI)`): относительный `url()` внутри
  кастомного свойства резолвится от файла стилей, а не от документа.
- Запрещены: emoji, иконки из библиотек (Material, FontAwesome),
  пиксель-арт.

## 8. Стиль типографики

| Роль | Шрифт | Токен |
|---|---|---|
| Заголовки, названия юнитов | Playfair Display (600) | `--font-display` |
| Интерфейс и учебный текст | Inter (400/500) | `--font-ui` |
| Рукописный голос: цитаты, подзаголовки-теглайны | Caveat | `--font-script` |

- **Заголовок главной** — градиентный леттеринг
  `--headline-from → --headline-mid → --headline-to` (сиреневый в розовый).
  Это *бренд*, он не меняется от юнита.
- **Заголовок страницы юнита** — градиент из цвета юнита:
  `--tint-text → --text-bright → --tint-text`. Юнит звучит своим цветом.
- Кегли (iPad landscape): H1 карты 4.6cqw, H1 юнита 1.9–3.1rem,
  заголовок карточки 1.67cqw, текст карточки 1cqw, интерфейс 0.9–1.05rem.
- Рукописный Caveat **не используется** для длинного учебного текста —
  только цитаты, теглайны, номера шагов и заголовки заданий.
- Текст всегда светлый на тёмном. Тёмный-на-светлом не используется
  (кроме `#fff` на цветном чипе).

## 9. Стиль анимаций

Принцип: **свет дышит, объекты не прыгают.** Только `transform`/`opacity`
(спека: 60 FPS на iPad).

- **Длительности:** микро-отклики 150–250 мс (`--motion-micro`);
  переходы панелей 300–400 мс (`--motion-panel`).
- **Изинг:** `ease` / `ease-out`; без bounce-пружин и overshoot > 2%.
- **Словарь движений:**
  - *lift* — подъём на hover (кнопки, карточки);
  - *press* — прижатие на tap;
  - *pin-breath / pool-breath* — медленное дыхание свечения пинов;
  - *ink-tick* — галочка чек-листа прорисовывается от угла (200 мс);
  - *page-turn-fade* — смена вью: лёгкий сдвиг + fade 350 мс.
- Запрещены: parallax-слои, WebGL, canvas-частицы, бесконечные крутилки,
  мигание.
- Уважать `prefers-reduced-motion`: idle-анимации отключаются.

---

## Мастер-промпт для генерации ассетов

Каждый новый ассет генерируется с этой базой (EN), меняется только
предметная часть:

> Painted isometric night-map illustration, warm lit windows against deep
> cool darkness, muted cinematic palette (deep navy #070E1A–#1C3050, water
> blues, warm lantern amber), soft light pools and reflections on water,
> gentle atmospheric haze, no photorealism, no 3D render, no harsh neon,
> no pure black, no text. Transparent background where the element is an
> overlay. Subject: **[предмет]**.

Для линейных иконок:

> Minimal line icon on a 44×44 grid, single-weight 1.4px stroke, round
> caps and joins, no fill, no shading, `currentColor` stroke only.
> Subject: **[предмет]**.

Чек-лист приёмки ассета: палитра из §2 · свет тёплый, тень холодная (§6) ·
никакого чистого чёрного и белого фона · прозрачный фон, если элемент
накладной · читается на 1440×960 и на iPad.

---

## Связь с кодом

Все значения продублированы в [css/tokens.css](css/tokens.css) — это
единственный источник токенов для вёрстки. Менять цвет/тень/шрифт =
менять токен, не локальные значения в компонентах.

Токены живут двумя группами:
1. **NATIVE** — имена этой системы (`--navy-*`, `--unitN`, `--glass-*`).
   Весь новый код пишется на них.
2. **BRIDGE** — старые имена, унаследованные вместе с движком от проекта
   9-го класса (`--paper`, `--ink`, `--shadow-lift-*`, `--font-hand`…),
   перенаправленные на ночные значения. Они существуют только чтобы
   унаследованные компоненты выглядели частью этой системы; **новых
   ссылок на них добавлять не нужно**.

Страница компетенции держит свою локальную подпалитру `--j-*`
(см. [css/views/section.css](css/views/section.css)) — она тоже выведена
из §2 и меняется там же, одним блоком.

---

## New-system pages (Unit 3 on)

Unit 3 ("A travel guide for the Beckers") is the first unit built as a
nine-week project. Its week pages are new-system pages: the teacher chose to
"keep the class 8 personality, but take the best from class 9". The structure
comes from Klasse 9; every colour, light and material comes from this document.

**From Klasse 9 (structure):** one card fills the screen and fits an iPad
(1024×768 and 768×1024) without scrolling the page; the bar at the bottom is
always Back · Check · Next; exactly one key in a bar is lit, the thing to do
next; pressables are raised keys that sink; what you type into is a well; a
stamp lands on a finished task; Help opens a note in three tiers (hint, more
help, example); "Show the text" opens the reading text beside a task.

**From this project (look):**
- The ground is the unit's stretch of the island at night (Unit 3: the coast
  road, `assets/images/unit3/coast-road.jpg`) under a navy veil, and the card
  is one pane of dark glass over it (§5), with a hairline in the unit colour.
- Text is light on dark, in three roles: `--text`, `--text-2`, `--text-3`.
- The unit colour (§2) is the only loud colour. It lights the current place in
  the path, a chosen answer (a ring and a glow, never a flat fill), the lit key
  and the stamp. A wrong answer after Check is a soft red (`--wrong`).
- **Keys:** dark glass, `#223a5c` to `#1a2e4b`, a lit top edge, radius 14,
  sinking 2 px when pressed. The lit key is the unit colour with navy text.
- **Wells:** `rgba(7,14,26,.55)`, an inner shadow and a line of light in the
  unit colour along the bottom.
- **Signature, the ring of light:** everything finished gets a ring in
  `--accent-text`: the path slots, the ticks, right answers, the stamp.
- **Moment, the map in light:** the California map is drawn from Natural Earth
  data (public domain) as a lit coastline over dark land; the towns are warm
  lights (`--lamp: #f5cf8a`), the only warm colour on the page. Zones are
  translucent, in the colours of the teacher's map sheet: coast blue, forest
  green, mountains brown, desert yellow. The slots for the ocean and the
  states are dashed lines of light, as the lines on the sheet.
- **The teacher's pictures** (the comic, the Beckers, Bruno's trip) are
  painted on cream; they sit in a thin lit frame and carry the colour of
  their card, the glass around them stays quiet.
- Type: Playfair Display 600 for titles, Inter for the interface and the
  tasks, Caveat for the human voice only (the Beckers' own words,
  the week line, the heads of groups and keys).
- Motion: presses and choices only, 150 ms, one easing; the stamp is the one
  entrance. Reduced motion turns it all off.
- Week 2 additions: the example slides are white, as in a presentation
  app, so the student sees what they will really make; the agency sign is
  the one lit name on the page; in Bruno's tips the two choices for a gap
  are small keys inside the line (LE), the words a box of chips (G), typing
  for E. The route on the map is a line of light with numbered rings.
- Week 3 additions: in the blog, a useful tip is a warm highlighter stroke
  and a crossed-out sentence a red line, as a pen on paper; the sheet's
  "Good helpers" rules sit in one warm tinted box over the task, in the
  hand font. The info card reads in three columns on a wide card, two on
  the iPad in portrait and one in a side pane. The city slide is white like
  slides 1 and 2, the photo on the left with its source, the tips on the
  right and the safety tip in red. Faces beside the Beckers' questions are
  week 1's portraits, round.
- Week 4 additions: the bar chart lies down, as on the sheet, on a quiet
  grid of hairlines with the money under it; each part keeps one pencil
  colour wherever it appears (the plan, the chart, slide 7). While the
  learner draws, each bar has its own lane and the mark sits at its end. In
  the price list a circled place gets a ring of lamp light, as a pen circle
  on paper; a fifth place shakes once and stays out. The three chart types
  on the first card are drawn by hand on cream, like the teacher's
  pictures. The film of the comic stands in the comic's place behind one
  quiet button, "Watch the film"; nothing plays on its own.
- Weeks 5 and 6 additions: the MISSING poster is the one piece of paper on
  its card (sand, red frame), and the chosen words are circled in red.
  Pictures A to F are raised keys; a pair shares one edge colour. The
  recording sits in one quiet bar over the task: play, the line, the time,
  five seconds back. In the booklet was/were is blue and the 3rd form coral.
  In landscape the title and the tools share a row and the instruction runs
  under both. Upright, a scene picture is shown whole, never cropped.
- Weeks 7 to 9 additions: what the Beckers write by hand is a sand postcard
  (Caveat, a painted stamp, a postmark); what the learner writes to them is
  a sheet of the same paper in blue ink, set in Inter so it stays readable.
  Talk cards are small paper cards; card 8 waits, dimmed, until week 9. The
  three parts of an answer keep one colour each (green, blue, amber). While
  the Beckers ask, the one who speaks is lit. With a sheet open beside the
  task, the place keys lose their pictures and stay readable.

Files: `css/views/lesson.css` (the page), `css/components/kit.css` and
`css/components/kit-talk.css` (the widgets). Design pass guided by unslop by Damir Sokolovsky (@heydamir),
CC BY 4.0.
