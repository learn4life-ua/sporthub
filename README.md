# СпортХаб

[Відкрити сайт](https://learn4life-ua.github.io/sporthub/) · [Навчально-методичні комплекси](https://learn4life-ua.github.io/sporthub/#nmk)

Навчальний простір коледжу для фізичного виховання. Тут є розклад секцій, матеріали чотирьох дисциплін, інструктаж, таймер тренувань, калькулятори, поради, трекер і вікторина.

**Викладачам** · [Як редагувати матеріали](docs/editing.md)  
**Відповідальному за сайт** · [Як опублікувати й підключити редактор](docs/publishing.md)

## Навчально-методичні комплекси

Для кожної дисципліни є окремий файл у папці [content/nmk](content/nmk). Порядок у таблиці відповідає карткам на сайті.

| № | Дисципліна | Файл для редагування | Перегляд |
|---|---|---|---|
| 1 | Фізична культура | [fizkultura.json](content/nmk/fizkultura.json) | [Відкрити](https://learn4life-ua.github.io/sporthub/#nmk/fizkultura) |
| 2 | Фізичне виховання | [fizvyh.json](content/nmk/fizvyh.json) | [Відкрити](https://learn4life-ua.github.io/sporthub/#nmk/fizvyh) |
| 3 | Захист України | [zakhyst-ukrainy.json](content/nmk/zakhyst-ukrainy.json) | [Відкрити](https://learn4life-ua.github.io/sporthub/#nmk/zakhyst-ukrainy) |
| 4 | Основи національного спротиву | [osnovy-sprotyvu.json](content/nmk/osnovy-sprotyvu.json) | [Відкрити](https://learn4life-ua.github.io/sporthub/#nmk/osnovy-sprotyvu) |

Щоб надіслати колезі пряме посилання, відкрийте на опублікованому сайті потрібну дисципліну та скопіюйте адресу з браузера.

Для третьої і четвертої дисциплін додано [модельну програму «Захист України»](https://mon.gov.ua/static-objects/mon/sites/1/zagalna%20serednya/programy-10-11-klas/2025/np-zakhyst-ukrayiny-modelna-navch-prohrama-intehrovanyy-kurs-11-04-2025.pdf) і [наказ МОН про типову програму «Основи національного спротиву»](https://mon.gov.ua/npa/pro-zatverdzhennia-typovoi-prohramy-navchalnoi-dystsypliny-osnovy-natsionalnoho-sprotyvu). Завдання та самоперевірка є прикладами для обговорення. Кількість годин, модулі та форму контролю можна заповнити за навчальним планом коледжу.

## Де змінювати матеріали

| Розділ | Відкрити файл |
|---|---|
| Головна | [Секції й розклад](content/sections.json) · [Виклики дня](content/challenges.json) |
| Безпека | [Правила](content/safety/rules.json) · [Домедична допомога](content/safety/first-aid.json) · [Тест](content/safety/test.json) |
| Тренування | [Вправи та інтервали](content/timer.json) · [Тижневі плани](content/week.json) |
| Калькулятори | [Нормативи за статтю й курсом](content/norms.json) |
| Поради | [Картки](content/tips.json) · [Поради дня](content/daily-tips.json) |
| Спорт-вікторина | [Запитання й відповіді](content/quiz.json) |

## Як відкрити

- **На своєму комп’ютері** розпакуйте архів, відкрийте `index.html` у Chrome або Edge та виберіть папку, в якій лежить цей файл. Браузер прочитає матеріали локально.
- **Після публікації** відкрийте посилання GitHub Pages. Вибирати папку не потрібно.

Для звичайного оновлення матеріалів достатньо папки [content](content). Файли [sections](sections) задають будову сторінок, [styles](styles) — оформлення, [scripts](scripts) — поведінку сайту. У [налаштуваннях Pages CMS](.pages.yml) описано поля редактора.

**Приватність.** Уведені дані та результати, які сайт запам’ятовує, залишаються в браузері на цьому пристрої. Спільного журналу оцінок немає. Не додавайте до відкритого репозиторію списки студентів, заповнені картки чи інші персональні дані.
