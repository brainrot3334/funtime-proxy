Файлы для репозитория funtime-proxy (GitHub Pages). Все страницы работают без сервера, кроме витрины.

index.html               - визитка FT SHOP (главная страница, без серверной части)
kupit-valyutu-funtime.html - лендинг под поисковые запросы
about.html               - обзор магазина
sitemap.xml              - карта сайта для поисковиков
shop.html                - витрина с каталогом и входом. Нужен работающий API, без него покажет "Failed to fetch"
admin.html, app.js, common.js, config.js, styles.css - файлы витрины и админки

Чтобы витрина заработала: в config.js замените https://api.example.com на адрес API (https), когда сервер будет запущен.
Фон для витрины: img/bg.jpg (ваша картинка).

Загрузите все файлы в корень репозитория. Settings -> Pages: ветка main, папка / (root).
