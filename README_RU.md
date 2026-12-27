<div align="center">

<img src="assets/logo.svg" alt="Логотип Sub2API" width="128" />

# Sub2API

[![Go](https://img.shields.io/badge/Go-1.27.5-00ADD8.svg)](https://golang.org/)
[![Vue](https://img.shields.io/badge/Vue-3.4+-4FC08D.svg)](https://vuejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791.svg)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7+-DC382D.svg)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

**Платформа AI API Gateway для распределения квот подписок**

[English](README.md) | [中文](README_CN.md) | [日本語](README_JA.md) | Русский

</div>

> [!NOTE]
> Это сопровождаемый русифицированный fork проекта [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api).
> Русские сборки, обновления и контейнеры публикуются в [YLeon2007/sub2api](https://github.com/YLeon2007/sub2api).

## Ресурсы fork

- [Исходный код](https://github.com/YLeon2007/sub2api)
- [Русские релизы](https://github.com/YLeon2007/sub2api/releases)
- [GHCR-контейнер](https://github.com/YLeon2007/sub2api/pkgs/container/sub2api)
- [Сообщить о проблеме](https://github.com/YLeon2007/sub2api/issues)
- [Оригинальный upstream](https://github.com/Wei-Shaw/sub2api)

Текущий русифицированный релиз: `v0.2.33-ru.1`.

## Партнёры

<details open>
<summary>Свернуть список</summary>

<p align="center"><a href="https://wandapi.com/go/sub2api"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/partners/banners/wandapi-en-dark.svg"><img src="assets/partners/banners/wandapi-en.svg" alt="WandAPI" width="100%"></picture></a></p>

**[WandAPI](https://wandapi.com/go/sub2api)**. Этот API-шлюз создал один из основных участников проекта. Один ключ даёт доступ более чем к 30 моделям, включая Claude, GPT и Gemini. Шлюз поддерживает Claude Code и Codex. По словам партнёра, сервис не подменяет модели и не снижает качество ответов, распределяет нагрузку между несколькими каналами и при сбое переключается за миллисекунды. Среди сценариев применения партнёр называет рефакторинг больших проектов, работу с длинным контекстом и длительные задачи автономных агентов.

**Бесплатный пробный баланс** можно получить при регистрации по [ссылке партнёра](https://wandapi.com/go/sub2api).

---

<table>
<tr>
<td width="180"><a href="https://codex-everywhere.com"><img src="assets/partners/logos/codex-everywhere.jpg" alt="CodexEverywhere" width="150"></a></td>
<td>Серия GPT-5.6 по цене 3% от тарифа OpenAI — <a href="https://codex-everywhere.com">CodexEverywhere</a> делает frontier models (передовые модели) доступнее разработчикам по всему миру. Сервис заявляет transparency (прозрачность) и honesty (честность), а качество моделей в течение нескольких месяцев проверяется active community oversight (активным контролем сообщества). Поддерживаются USD и crypto (криптовалюта). Начать можно с бесплатного trial (пробного баланса) $20 на <a href="https://codex-everywhere.com">codex-everywhere.com</a>.</td>
</tr>


<tr>
<td width="180"><a href="https://www.axisnow.io/zh/docs/guide/sub2api"><img src="assets/partners/logos/axisnow.jpg" alt="AxisNow" width="150"></a></td>
<td>AxisNow — партнёр оригинального проекта. По описанию партнёра, сервис защищает и ускоряет Sub2API: оптимизирует маршруты для пользователей из материкового Китая, защищает точку входа API с помощью WAF и ограничения частоты запросов, поддерживает собственные пограничные узлы CDN или узлы по подписке. <a href="https://www.axisnow.io/zh/docs/guide/sub2api">Руководство по подключению Sub2API →</a></td>
</tr>

<tr>
<td width="180"><a href="https://pp.dog/register?aff=SUB2API"><img src="assets/partners/logos/ppdog.png" alt="PP.dog" width="150"></a></td>
<td><a href="https://pp.dog/register?aff=SUB2API">PP.dog</a> — source-level API gateway (API-шлюз с собственным пулом аккаунтов) для downstream relay (нижестоящих ретрансляторов) и разработчиков с высокой частотой запросов. По данным спонсора, сервис использует собственный account pool без посреднической наценки, предлагает суммарный rate multiplier от 0,03x и first-token latency (задержку первого токена) менее 1 секунды. <a href="https://www.pp.dog/register?aff=SUB2API">Страница подключения PP.dog</a>.</td>
</tr>

<tr>
<td width="180"><a href="https://colaproxy.com/?utm_source=sub2api&utm_medium=sub2api&ref=sub2api"><img src="assets/partners/logos/cola-proxy.jpg" alt="ColaProxy" width="150"></a></td>
<td>ColaProxy предоставляет residential proxies (резидентские прокси) для web scraping (сбора открытых веб-данных), автоматизации и управления несколькими аккаунтами. По данным спонсора, доступны пробный доступ, трафик без срока действия, цены от $0,3/GB, неограниченные concurrent connections (параллельные подключения) и автоматическая ротация IP. Промокод COLA10 даёт скидку 10% — <a href="https://colaproxy.com/?utm_source=sub2api&utm_medium=sub2api&ref=sub2api">страница ColaProxy</a>.</td>
</tr>

<tr>
<td width="180"><a href="https://x.com/chenju_ai"><img src="assets/partners/logos/chenju_ai.png" alt="Chenju" width="150"></a></td>
<td>Спасибо <a href="https://x.com/chenju_ai">Chenju</a> за поддержку оригинального проекта! В описании спонсора отмечено: пожалуй, это единственное объявление в разделе, которое не предлагает нигде регистрироваться. Хорошие проекты с открытым кодом заслуживают оплаты, поэтому Chenju вносит свой вклад и поднимает бокал за автора. Найдите <a href="https://x.com/chenju_ai">Chenju</a> в X, чтобы поговорить об API-ретрансляторах, вышестоящих провайдерах или просто пообщаться.</td>
</tr>

<tr>
<td width="180"><a href="https://t.me/AACC8888888"><img src="assets/partners/logos/ooko.ai.png" alt="ooko.ai" width="150"></a></td>
<td>Предложение спонсора: 🔑 покупка аккаунтов ИИ по высоким ценам | Gemini · Claude · GPT | Основные и дополнительные аккаунты, любые каналы | Возможна оплата по использованию | Поиск прямых ресурсов крупных провайдеров: «KEY предоставлю».<br>WeChat: Liuyou-zawd | Telegram: <a href="https://t.me/AACC8888888">AACC8888888</a></td>
</tr>

<tr>
<td width="180"><a href="https://soleapi.com/r/sub2api"><img src="assets/partners/logos/soleapi.png" alt="SoleAPI" width="150"></a></td>
<td>Спасибо <a href="https://soleapi.com/r/sub2api">SoleAPI</a> за поддержку оригинального проекта! По описанию спонсора, это шлюз моделей ИИ для разработчиков и предприятий: один API-ключ открывает доступ к более чем 30 ведущим моделям, включая Claude, GPT и Gemini. Нативная совместимость с протоколами OpenAI и Anthropic позволяет использовать Claude Code, Codex, Cursor и существующие SDK, изменив только базовый URL. Заявлены маршрутизация в реальном времени по задержке и состоянию вышестоящего сервиса, переключение на резервные каналы за миллисекунды, доступность 99,99% и круглосуточная техническая поддержка. Все вызовы учитываются в одном счёте с доступной для проверки детализацией токенов и стоимости каждого запроса. Регистрация по <a href="https://soleapi.com/r/sub2api">реферальной ссылке оригинального проекта</a> даёт пробный баланс; приглашение друзей, пополняющих счёт, — регулярный возврат части средств.</td>
</tr>
<tr>
<td width="180"><a href="https://api.aigocode.dev/invite/SUB2API"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/partners/logos/aigocode-dark.png"><img src="assets/partners/logos/aigocode.png" alt="AIGoCode" width="150"></picture></a></td>
<td>Спасибо AIGoCode за поддержку оригинального проекта! По описанию спонсора, это платформа программирования с ИИ по подписке, а не только с оплатой токенов: один аккаунт и месячный тариф для Claude Code, Codex и Gemini, прямое подключение из материкового Китая и быстрые ответы. Подписка по <a href="https://api.aigocode.dev/invite/SUB2API">этой ссылке</a> даёт дополнительные 10% средств на балансе.</td>
</tr>

<tr>
<td width="180"><a href="https://api.muteki.site/register?aff=Sub2"><img src="assets/partners/logos/marucode.jpg" alt="MaruCode" width="150"></a></td>
<td><a href="https://api.muteki.site/register?aff=Sub2">MaruCode</a> — небольшой непритязательный API-сервис, который иногда проводит благотворительные акции. По описанию спонсора, каждый четверг действуют ограниченные по времени акции с тарифными множителями; сервис работает более полугода, основная группа насчитывает 3000 участников. Заявлены стабильность и готовность сотрудничать с вузами и предприятиями, собственный пул аккаунтов без маркетинговых уловок с пополнением, Codex (GPT 6.2 Astra), Claude Code (Claude Opus 5.5), GPT Image 2.6, поддержка WebSocket, открытые тарифы (Codex 0,3×, CC 1,7×) и прозрачный обменный курс 1:1.</td>
</tr>

<tr>
<td width="180"><a href="https://massivetokens.com/signup?ref=SUB2API"><img src="assets/partners/logos/massivetokens.jpg" alt="Massive Tokens" width="150"></a></td>
<td>По описанию спонсора, <a href="https://massivetokens.com/signup?ref=SUB2API">Massive Tokens</a> предоставляет Claude API предприятиям и разработчикам с большим объёмом запросов по оптовой цене за токен. Стандартный Anthropic Messages API совместим с Claude Code, Sub2API, LiteLLM и One API без изменения кода. Регистрация с кодом SUB2API даёт скидку 5% на каждый вызов. После регистрации можно вступить в Telegram-группу @massivetokens (<a href="https://t.me/massivetokens">https://t.me/massivetokens</a>) и запросить у администратора 10 долларов в виде средств на балансе.</td>
</tr>
<tr>
<td width="180"><a href="https://www.dataeyes.vip/?promoter_code=9dkfv2r3"><img src="assets/partners/logos/DataEyesAI.png" alt="DataEyesAI" width="150"></a></td>
<td>По описанию спонсора, <a href="https://www.dataeyes.vip/?promoter_code=9dkfv2r3">DataEyesAI</a> — единая платформа API искусственного интеллекта для разработчиков и предприятий. Общий интерфейс предоставляет доступ к OpenAI, Claude, Gemini и другим моделям для программирования и создания текста, изображений, аудио и видео. Поддерживаются Claude Code и Codex, оплата по факту использования, наблюдение за расходами и использованием в реальном времени и круглосуточная техническая поддержка. Новые пользователи, зарегистрировавшиеся по <a href="https://www.dataeyes.vip/?promoter_code=9dkfv2r3">этой ссылке</a>, могут получить средства для пробного использования.</td>
</tr>

<tr>
<td width="180"><a href="https://flewip.com/?utm_source=sub2api&utm_medium=referral&utm_campaign=sub2api"><img src="assets/partners/logos/flewip.jpg" alt="FlewIP" width="150"></a></td>
<td><a href="https://flewip.com/?utm_source=sub2api&utm_medium=referral&utm_campaign=sub2api">FlewIP</a> предлагает резидентские прокси и статические адреса интернет-провайдеров более чем в 190 странах. Поддерживает смену и закрепление адреса на время сессии, HTTP(S) и SOCKS5. Среди задач: сбор данных, автоматизация, работа с ИИ, мониторинг поисковой выдачи и исследования интернет-торговли. По тарифам партнёра резидентский трафик стоит от $0,18 за ГБ и не сгорает, статический IP в США стоит от $2 в месяц. Есть безлимитные тарифы и <a href="https://flewip.com/?utm_source=sub2api&utm_medium=referral&utm_campaign=sub2api">бесплатный пробный период</a>.</td>
</tr>

<tr>
<td width="180"><a href="https://modelflare.dev/sign-up?utm_source=github&utm_campaign=sub2api"><img src="assets/partners/logos/modelflare.png" alt="Modelflare" width="150"></a></td>
<td>Modelflare (Havenbyte LLC, США) предоставляет доступ к GPT, Claude, Gemini, Grok и другим моделям через совместимые протоколы, а также более чем к 40 моделям для изображений и видео. Для отдельных групп OpenAI (экономичной, стабильной и премиальной) партнёр гарантирует за сутки 65%, 75% и 85% попаданий в кэш соответственно. Если доля по подходящим запросам ниже, сервис возвращает разницу и показывает её в статистике после расчёта. По условиям акции разовое пополнение на $20 открывает доступ к группе GPT с коэффициентом 0,015, на $50 к группе Claude с коэффициентом 0,03. <a href="https://modelflare.dev/sign-up?utm_source=github&utm_campaign=sub2api">Регистрация по ссылке партнёра</a>.</td>
</tr>

<tr>
<td width="180"><a href="https://modelgo.ai/?utm_source=sub2api&utm_medium=sponsorship&utm_content=readme&campaign_id=sub2api&ad_group_id=readme"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/partners/logos/modelgo-dark.svg"><img src="assets/partners/logos/modelgo.svg" alt="ModelGo" width="150"></picture></a></td>
<td><a href="https://modelgo.ai/?utm_source=sub2api&utm_medium=sponsorship&utm_content=readme&campaign_id=sub2api&ad_group_id=readme">ModelGo</a> даёт доступ к Claude, GPT, Gemini, DeepSeek и моделям для генерации изображений, аудио и видео по одному API-ключу. Сервис совместим с API OpenAI и Anthropic, работает с Claude Code, Codex и Cursor. В панели можно отслеживать расход по каждому вызову, смотреть статистику и задавать бюджет и лимиты. Спонсор заявляет о доступности 99,99% и круглосуточной поддержке. Предложение при регистрации: скидка 50% на DeepSeek V4.1 Flash 1214 и до 25 долларов бонусом при первом пополнении.</td>
</tr>

<tr>
<td width="180"><a href="https://apione.ai/?source=sub2api"><img src="assets/partners/logos/apione.png" alt="APIONE" width="150"></a></td>
<td><a href="https://apione.ai/?source=sub2api">APIONE</a> поддерживает оригинальный проект. По словам спонсора, сервис не подменяет модели и не добавляет инструкции к запросам. Поддерживаются Claude, GPT и Gemini, а также инструменты разработки Claude Code и Codex. Для посредников, которые направляют запросы через APIONE, предусмотрены отдельные тарифы и скидки за объём.</td>
</tr>

</table>

</details>

## ⚠️ Важное уведомление

Перед использованием внимательно ознакомьтесь со следующими условиями:

- **Риск нарушения условий сервисов.** Использование проекта может противоречить условиям Anthropic и других upstream-провайдеров. Пользователь самостоятельно оценивает и принимает этот риск.
- **Законное использование.** Используйте проект только в соответствии с законодательством вашей страны или региона.
- **Отказ от гарантий.** Проект предоставляется для технического обучения и исследований. Авторы не отвечают за блокировку аккаунтов, перерывы в работе, потерю данных и другой прямой или косвенный ущерб.
- **Нет коммерческой авторизации.** Разработчики не выдавали разрешение на коммерческую деятельность от имени проекта. Ответственность за такую деятельность несёт соответствующая сторона.

Полные обязательства администратора опубликованы в [`docs/legal/admin-compliance.ru.md`](docs/legal/admin-compliance.ru.md).

## О проекте

Sub2API — это AI API Gateway для распределения и управления API-квотами подписок на AI-продукты. Пользователи работают через созданные платформой API-ключи, а Sub2API выполняет аутентификацию, тарификацию, балансировку нагрузки и передачу запросов upstream-провайдерам.

Русская версия сохраняет совместимость с официальным upstream и добавляет:

- русский интерфейс администратора и пользователя;
- русские системные сообщения и юридические документы;
- обновление из fork-owned GitHub Releases;
- immutable RU-теги формата `vX.Y.Z-ru.N`;
- multi-arch GHCR-образы для `linux/amd64` и `linux/arm64`;
- автоматические проверки EN/RU ключей и placeholders;
- проверяемые release, security и rollback-процедуры.

## Возможности

- **Управление несколькими аккаунтами** — OAuth и API Key аккаунты разных провайдеров.
- **Выдача API-ключей** — создание и управление ключами пользователей.
- **Точный биллинг** — учёт токенов, расходов и стоимости запросов.
- **Умное планирование** — выбор аккаунтов, sticky sessions и failover.
- **Ограничение параллельности** — лимиты пользователей и upstream-аккаунтов.
- **Rate limits** — ограничения количества запросов и токенов.
- **Встроенная оплата** — EasyPay, Alipay, WeChat Pay, Stripe и Airwallex; см. [`docs/PAYMENT_RU.md`](docs/PAYMENT_RU.md).
- **Панель администратора** — управление пользователями, аккаунтами, группами и мониторингом.
- **Ограниченные административные API-ключи** — разрешения по операциям и ресурсам, сроки действия и ограничения IP; см. [`docs/admin-api-keys_RU.md`](docs/admin-api-keys_RU.md).
- **Composite Groups** — маршрутизация запросов между несколькими провайдерами; см. [`docs/COMPOSITE_GROUPS_RU.md`](docs/COMPOSITE_GROUPS_RU.md).
- **MiniMax, Kimi, Zhipu GLM, DeepSeek, Grok/xAI, Antigravity, Gemini, Claude и OpenAI-совместимые API**.
- **Асинхронные задачи изображений** — см. [`docs/ASYNC_IMAGE_TASKS_RU.md`](docs/ASYNC_IMAGE_TASKS_RU.md).
- **Batch Image MVP** — пакетная генерация Gemini/Vertex; см. [`docs/BATCH_IMAGE_MVP_RU.md`](docs/BATCH_IMAGE_MVP_RU.md).

Для управления через ИИ-помощника см. [MCP с OAuth](docs/mcp_RU.md); по умолчанию интеграция отключена. Ограничения памяти и тайм-аутов описаны в [защите ресурсов](docs/agent-resource-safety_RU.md), пакетная обработка JSON — в [руководстве MoeGo](docs/moego-json-batching_RU.md).

## System One: TypeSafe и Ollama Cloud

Метод `POST /v1/systemone` принимает запросы по протоколу System One без потоковой передачи. Для доступа нужен аккаунт с API-ключом.

- Для TypeSafe (`typesafe`) по умолчанию используется `https://api.typesafe.ai`. Клиент видит имена моделей из ключей `credentials.model_mapping`. Если список пуст, доступна `jev-latest`. Для групп TypeSafe её также возвращает `/v1/models`. Можно открыть клиентам `jev-1.16.0` под собственным именем или сопоставить `jev-latest` с `jev-1.16.0`.
- Для Ollama Cloud (`ollama_cloud`) шлюз обращается к адресу, который вы указали в настройках. Задайте модели в ключах `model_mapping` или в `extra.allowed_models`, например `clef-2`.
- Для модели нужна базовая цена либо цена группы или канала. Если шлюз не найдёт цену, он вернёт HTTP `400` до отправки запроса провайдеру.

Типы вопросов: `noul`, `choice`, `score`. Запросы и успешные ответы сохраняют структуру JSON протокола System One. Метод не поддерживает Chat Completions, Responses, Anthropic Messages и потоковую передачу.

Проверка вопросов соответствует TypeSafe OpenAPI и SDK v0.5.7. `instructions` можно опустить или передать как `null`. Для `noul` поле `criteria` также можно опустить или передать как `null`; описания `true`/`false` и описания `choice` принимают строки, объекты, массивы или `null`. Для `score` требуется непустой массив описаний, каждый элемент — строка, объект или массив; один уровень допустим. SDK преобразует карты Score с целочисленными ключами в массивы перед отправкой.

За миллион входных токенов `jev-latest`, `jev-preview` и версий `jev-*` (например, `jev-1.16.0`, `jev-1.14.0`, `jev-1.13.0`) встроенный тариф составляет `$0.042`. Для Clef и Clef-2 он составляет `$0.24`. Выходные токены бесплатны (`$0`). Базовые цены (LiteLLM или резервные тарифы), цены группы и канала могут изменить эти ставки.

Ошибки учётных данных, оплаты, прав, ограничений, перегрузки, сервера и сети (`401`, `402`, `403`, `429`, `529`, `5xx`, транспортные ошибки) обрабатываются действующей политикой ошибок аккаунта, включая пользовательские коды и временную недоступность, с переключением на другой аккаунт. Ошибки запроса `400`, `413`, `422` возвращаются без такого повторения и без изменения состояния аккаунта. TypeSafe-группы, в том числе запросы Composite, направленные в TypeSafe, отвечают `404` на Messages, Chat Completions, Responses и count_tokens.

## Форматы изображений OpenAI

На `/v1/images/generations` и `/v1/images/edits` запросы OAuth / Setup Token используют нативные эндпоинты Codex Images, если сопоставленная модель провайдера относится к поддерживаемым GPT Image 1.5, 2, 2.5 или 2.6. Модели до 2.6 могут перейти на Responses при ответе нативного эндпоинта 404 или 405.

Sub2API передаёт `output_format` и `output_compression`, но их действие зависит от аккаунта и эндпоинта провайдера. Провайдер может отклонить формат ошибкой 4xx либо вернуть HTTP 200 с другим форматом: например, при запросе `jpeg` или `svg` вернуть `output_format: "png"` и данные PNG. Такое поведение отмечено и при запросе `jpeg` у `gpt-image-2.5-flare`.

Перед сохранением или выдачей изображения сравните возвращённый `output_format` (в том числе для отдельного изображения) с запросом и проверьте фактический формат данных. Используйте фактический формат для расширения файла и MIME-типа. Успешный ответ с другим форматом сохраняет статус, изображение и данные использования; он может тарифицироваться. Автоматический повтор может создать и тарифицировать ещё одно изображение.

Об особенностях HTTP-статусов нативного клиента Codex и согласовании тайм-аутов см. [`docs/OPENAI_IMAGES_CODEX_RU.md`](docs/OPENAI_IMAGES_CODEX_RU.md).

## Модели изображений OpenAI

Поддерживаются `gpt-image-2.6-flare`, `gpt-image-2.6-sunburst`, а также `gpt-image-2.5-flare`, `gpt-image-2.5-sunburst` и снимки версии 2.5 от `2026-09-08` через `/v1/images/generations` и `/v1/images/edits`. Явно заданный `complexity` (`low` / `medium` / `high`) сохраняется; при отсутствии параметра значение по умолчанию не добавляется. Параметры `quality`, пользовательские размеры и детализация использования изображений передаются без изменений.

Запросы изображений версий 1.5, 2, 2.5 и 2.6 через OAuth / Setup Token используют нативные эндпоинты Codex Images. Для старых моделей при ответе эндпоинта 404 / 405 сохраняется переход на Responses; версия 2.6 не переходит на Responses, чтобы мост не проигнорировал модель изображений и не добавил неподдерживаемый `complexity`. Остальные модели используют инструмент `image_generation` через Responses; текстовая управляющая модель по умолчанию — `gpt-5.6-luna`, её можно изменить через `SUB2API_IMAGES_MAIN_MODEL`. Эта настройка влияет только на мост Responses.

Нативные эндпоинты сохраняют `markup` (URL изображения или загруженный файл) при редактировании в JSON / multipart, параметры кадров GIF и параметр автора SVG. Для `response_format=url` используется MIME-тип фактического выходного формата провайдера. Доступность GIF / SVG и действие параметров зависят от прав аккаунта и эндпоинта провайдера: поддержка передачи не гарантирует получение этого формата. Если эндпоинт редактирования отвечает на потоковый запрос полным JSON, шлюз преобразует его в событие завершения с сохранением данных использования.

После обновления аккаунты без ограничений моделей автоматически поддерживают новые модели. В явно заданные сопоставления аккаунтов или списки разрешённых моделей групп нужно самостоятельно добавить обе модели 2.6; обновление не расширяет сохранённые права. Встроенные официальные тарифы 2.6 для входного текста, входных изображений, кэша и выходных изображений служат резервом при отсутствии удалённой таблицы или недоступности службы динамических цен. Действующая настройка группы/канала по-прежнему определяет оплату за изображение или за токены. Для этой поддержки изображений не нужны миграция базы данных или новые переменные окружения.

## Примечания к v0.2.31

В Unix по умолчанию управляющий процесс запускает рабочий процесс и передаёт ему открытые сокеты. При обновлении с версии без управляющего процесса нужен обычный перезапуск. Для последующих перезагрузок в режиме с управляющим процессом можно использовать `SIGUSR2` или `systemctl reload sub2api`, если в службе настроен `ExecReload`. Старый процесс по умолчанию ждёт завершения текущих HTTP-запросов и соединений SSE и WebSocket до 600 секунд (`server.graceful_reload_timeout_seconds`). После этого соединения могут прерваться. Чтобы вернуться к одному процессу, задайте `SUB2API_NO_SUPERVISOR=1` и перезапустите службу.

Миграция `253` добавляет цену генерации изображений 8K (`groups.image_price_8k`). Если группа использует отдельный коэффициент для генерации изображений с оплатой по токенам, теперь он действует только на токены изображения. Для текста и кэша применяется базовый коэффициент группы.

## Примечания к v0.2.25

- **Заголовки для провайдера:** аккаунты с API-ключом могут подставлять `{{user_id}}`, `{{api_key_id}}`, `{{group_id}}` и `{{request_id}}` в исходящие заголовки. `{{api_key_id}}` содержит ID записи, не секретный ключ. Перед включением проверьте, какие идентификаторы допустимо передавать провайдеру. В деталях ошибок отображаются фактически отправленные заголовки с идентификаторами; постоянные фрагменты их значений скрыты.
- **Сведения о группе:** название и описание группы провайдера можно скопировать в название и заметки аккаунта. Автоматическое копирование выключено по умолчанию и при включении работает вместе с проверкой тарифного коэффициента; применение самого коэффициента настраивается отдельно. Поля, которые провайдер не вернул, не перезаписываются. `GET /v1/sub2api/billing?include=group` возвращает эти сведения для группы, к которой привязан ключ.
- **Ошибки OpenAI:** в режиме прямой передачи применяются настроенные администратором правила обработки. Для `invalid_encrypted_content` и превышения длины контекста сохраняются структурированные поля `type`, `code` и `param`; при перегрузке во время потокового сжатия контекста клиент может повторить запрос. Новых миграций БД относительно v0.2.24 нет.

## Примечания к v0.2.24

- **Веб-поиск:** в настройках эмуляции поиска можно выбрать Exa и указать его API-ключ. Имя провайдера в результате `web_search` показывает, какой сервис выполнил поиск.
- **Аккаунты Claude:** в окнах использования OAuth и Setup Token оценка показывает расчётную стоимость при 100% использования, а не фактическое списание. Она появляется, когда известны текущий расход и ненулевая доля использования; для Setup Token окно за 7 дней зависит от наличия пассивных данных.
- **OAuth:** токены обновляются в фоне. Повторное ручное обновление того же аккаунта менее чем через минуту вызывает предупреждение, но не блокируется. Не повторяйте операцию без необходимости: пересечение с фоновым обновлением может сделать токен недействительным и приостановить аккаунт.
- **Настройки:** лимиты платформ по умолчанию применяются и к обычным пользователям, которых создаёт администратор, и к тем, кто регистрируется сам. Существующие пользователи не затронуты. Запросы Claude Code на сжатие контекста сохраняют TTL записи кэша 5 минут даже при включённом принудительном TTL 1 час для Anthropic OAuth и Setup Token.
- **Совместимость:** перед обновлением проверьте собственных API- и WebSocket-клиентов: неоднозначные запросы с повторяющимися полями больше не принимаются. Новых миграций базы данных относительно v0.2.23 нет.

## Что изменилось в v0.2.7

### Новые возможности

- **Seedance (Ark) native video API** — нативный API видео для Volcano Ark: асинхронные операции создания, запроса статуса и удаления задач без преобразования `content[]` в OpenAI `messages` или Grok `prompt`. Billing выполняется по upstream `usage.completion_tokens`, ответы сохраняют native format. Подробности: [`docs/seedance-api_RU.md`](docs/seedance-api_RU.md).
- **Plugin HostService** — общий host service для локальных plugins. Добавлены namespace-isolated KV storage через Redis и account directory, ограниченный capabilities, объявленными plugin-ом. Старые plugins без `InitHostServices` остаются совместимыми.
- **Read-only plugin status** — добавлены `GET /admin/plugins/:id/status` и UI channel `plugin.status`. Plugin UI может безопасно опрашивать `Health` и получать непрозрачный `status_json` без повторной проверки администратора и без side effects.

### Улучшения

- В mobile portrait layout верхняя панель сохраняет иконку входа в model marketplace.

### Исправления

- Исправлена отправка Antigravity Gemini bare model names вместе с `thinkingConfig`, которая могла приводить к upstream HTTP `404`.
- Исправлены SSE comment heartbeats в native stream Antigravity Gemini: они больше не прерывают stream в клиентах `go-genai` и `python-genai`.
- Для Kimi China Coding Plan ошибка quota exhaustion HTTP `403` больше не приводит к permanent disable account: account ставится на временную паузу до reset time текущего окна.
- Исправлен HTTP `400` при преобразовании Codex built-in tools с root-level union schema (`oneOf` / `anyOf` / `allOf`) из `/v1/responses` в `/v1/messages`.
- Исправлен HTTP `400` для DeepSeek reasoning mode при Chat fallback: теперь сохраняется обязательное поле `reasoning_content`.
- В Antigravity converter точечно удаляется проблемная строка `x-anthropic-billing-header:` из начала top-level `system`, не затрагивая user messages, tools, authentication и native Anthropic path. Подробности: [`docs/ANTIGRAVITY_ATTRIBUTION_429_RU.md`](docs/ANTIGRAVITY_ATTRIBUTION_429_RU.md).

## Что изменилось в v0.2.5

- **OpenCode** стал полноценной платформой: режим `Zen` работает по pay-as-you-go (оплата по факту), а `GO` — по подписке с окнами 5h/weekly/monthly. Adaptive routing (адаптивная маршрутизация) выбирает нативный `Responses`, `Chat Completions` или `Anthropic Messages` по модели; платформа доступна также в Composite Groups, quota monitoring и Channel Monitor.
- **Site Billing Mode** объединяет два прежних переключателя в три операторских режима: `Recharge & Subscription` (по умолчанию), `Recharge only` и `Subscription only`. Режимы согласованно меняют навигацию и purchase page; `Subscription only` запрещает balance top-up orders, но не затрагивает redeem codes, affiliate payouts и другие начисления баланса.
- Для subscriptions добавлены batch assignment (назначение до 100 пользователям) и bulk actions: изменение срока, reset quota, revoke и restore. Для API keys доступно bulk edit лимитов, срока, IP-правил и rate windows; администратор может массово удалять обычных пользователей, но не admin accounts.
- **OpenAI OAuth / Codex Images**: явно поддержанные GPT Image models направляются на нативные `/images/generations` и `/images/edits`, включая streaming и usage accounting; неизвестные/будущие модели не отправляются туда автоматически и сохраняют Responses fallback.
- Для OpenAI Responses WebSocket коэффициенты динамической ёмкости OAuth/API Key pools по умолчанию повышены с `1.0` до `5.0`. Это именно множитель `ceil(account concurrency × factor)`, ограниченный `max_conns_per_account`, а не фиксированные пять соединений; также улучшены пробуждение очереди и очистка закрытых connections.
- Модель для OpenAI `/responses/compact` по умолчанию изменена с `gpt-5.4` на `gpt-5.5`; тот же default указан во всех Compose-вариантах через `GATEWAY_OPENAI_COMPACT_MODEL`.
- Apple `container` теперь поддерживает update-and-restart из Web UI: активный binary хранится в named volume и переживает обычный recreate, встроенный supervisor перезапускает процесс, а смена image ID снова делает binary из образа authoritative (приоритетным). Host-level autostart по-прежнему отсутствует.
- Релиз содержит две разные миграции с номером `238`: `238_opencode_go_platform.sql` добавляет `opencode_go` в ограничения платформ, а `238_purge_unlimited_user_platform_quotas.sql` удаляет записи квот, где все три лимита равны `NULL`. Runner отслеживает полный filename, поэтому применяет обе по порядку; перед обновлением сделайте проверенный PostgreSQL backup.
- Официальный upstream не меняет `backend/go.mod`, `backend/go.sum`, `frontend/package.json` или `frontend/pnpm-lock.yaml`. Русский release дополнительно обновляет `google.golang.org/grpc` с `v1.82.1` до `v1.83.2`, закрывая `GO-2026-6443` (panic из-за отсутствующего `authority`/`Host`) и `GO-2026-6348` (исчерпание heap через фрагментацию HTTP/2 DATA frames); совместимые transitive dependencies (транзитивные зависимости) обновлены `go mod tidy`.
- **Release hardening** (усиление публикации): tracked `.goreleaser.yaml` (отслеживаемая конфигурация) теперь разрешает только immutable GHCR version tag (неизменяемый тег конкретной версии), создаёт GitHub Release как draft (черновик) и исключает Docker Hub/mutable aliases (изменяемые псевдотеги); `sync-runtime-from-image.sh` автоматически восстанавливает прежний binary и перезапускает сервис при сбое atomic replacement (атомарной замены), включая отказ второго `mv`.

## Что изменилось в v0.2.4

- **MiniMax** добавлен как полноценная платформа: аккаунты, composite routing (композитная маршрутизация), channel monitoring (мониторинг каналов) и quota monitoring (контроль квот). Миграция `237_add_minimax_platform.sql` расширяет соответствующие ограничения платформ в БД.
- Upstream добавил transport profile `long_stream` для HTTP/2 PING keepalive (проверки соединения): PING после 10 секунд без чтения и ожидание ответа 5 секунд. В `v0.2.4` production-пути ещё не выбирают новый profile, поэтому это не означает включение PING для всех providers; действующий OpenAI HTTP/2 path сохраняет проверку соединения.
- OpenAI image generation поддерживает Image 2.5; для Grok можно управлять media eligibility (допуском к медиавызовам), а список OpenAI-аккаунтов показывает оценку недельных расходов.
- В Channel Monitor V2 можно скрыть пользовательский рейтинг от неадминистраторов; справка по оплате поддерживает очищенный Markdown, а кнопку внешней ссылки на custom page можно перемещать перетаскиванием.
- Для Apple `container` добавлена переменная `APPLE_CONTAINER_NETWORK_SUBNET`: пустое значение сохраняет автоматический выбор сети, а заданный CIDR применяется только при создании управляемой сети. Инструкция: [`deploy/APPLE_CONTAINER_RU.md`](deploy/APPLE_CONTAINER_RU.md).
- Ограничен рост системных логов, cache invalidation (сброс кэша) каналов распространяется по кластеру, а отмена длинного upstream stream (потока) при отключении клиента обрабатывается до закрытия соединения.
- Исправлены ошибки OAuth image routing, параметра Grok `external_web_access`, cooldown после 429, частичного обновления и backup/fallback прокси, проверок диапазонов дат, видимости групп/регистрации, выбора аккаунтов и Windows plugin ZIP.
- `github.com/redis/go-redis/v9` обновлён с `v9.17.2` до `v9.22.0`, включая исправление panic при `nil` context в connection pool (пуле соединений).

## Исправления в v0.2.3

- **Alert rules / Alert events** — правила и события оповещений: исправлено отображение восьми стандартных китайских названий и описаний в русском списке и редакторе, а также в старых и новых событиях. Локализация выполняется при отображении; история БД и пользовательские тексты не переписываются.
- Уточнены оставшиеся обычные английские подписи в русских настройках квот и формах аккаунтов; технические identifiers — идентификаторы, модели и числовые лимиты сохранены.

- **Schema repair** — восстановление структуры БД: миграция `236_group_model_allowlist_repair.sql` восстанавливает `groups.model_allowlist`, если после отката или частичного восстановления базы осталась старая структура. При наличии только `models_list_config` столбец переименовывается с сохранением данных. Если существуют оба столбца, непустая старая конфигурация переносится только в пустой новый столбец, а старый сохраняется. Если нового столбца нет, он создаётся; затем обеспечиваются `NOT NULL` и значение по умолчанию `{}`. Это исправляет HTTP 500 на страницах API-ключей и подписок. Ограничение моделей из v0.2.2 не отменяется.
- **Ollama Cloud / DeepSeek**: ограничение выходных токенов применяется также к Anthropic Messages и нативному `/v1/responses`; завершающий `/` в base URL больше не мешает обработке. Для Anthropic-совместимого входа с Ollama Cloud автоматически выбирается Bearer-аутентификация.
- **Connection test** — проверка соединения аккаунта: исправлены пустые названия моделей в списке OpenAI OAuth / API Key.

## Изменения поведения в v0.2.2

- **Group Model Allowlist** — список разрешённых моделей группы — теперь ограничивает не только выдачу списка моделей, но и допуск запросов к gateway. Миграция `235_group_model_allowlist.sql` переименовывает `groups.models_list_config` в `groups.model_allowlist`, сохраняя данные. Поэтому ранее настроенный список отображаемых моделей после обновления становится ограничением доступа: перед установкой проверьте все группы. Отключённый allowlist не ограничивает модели; включить его с пустым списком через управление группами нельзя.
- **Grok media eligibility** — допуск аккаунта к генерации изображений/видео — больше не требует положительного подтверждения платного тарифа при неопределённом результате billing probe (проверки тарифа). API Key аккаунты остаются допустимыми. OAuth аккаунты исключаются при явном подтверждении Free или запрещённого доступа; отсутствующие или некорректные результаты проверяются перед отправкой запроса. Успешный, но неполный ответ биллинга получает статус `billing_inconclusive` и не исключает аккаунт: неизвестная схема ответа не доказывает отсутствие прав на медиа. Через `extra.grok_media_eligible=false` оператор может исключить проблемный аккаунт, через `true` — явно разрешить проверенный; `null` при обновлении возвращает автоматическую проверку, отсутствие поля сохраняет текущую настройку. Импорт выполняет предварительную проверку биллинга. Обычный чат и получение статуса видео не затрагиваются. Если подходящих аккаунтов нет, возвращается HTTP `503` с типом ошибки `grok_media_no_eligible_account`.

## Технологии

| Компонент | Технология |
|---|---|
| Backend | Go, Gin, Ent |
| Frontend | Vue 3, Vite, TailwindCSS |
| База данных | PostgreSQL 15+ |
| Кэш и очереди | Redis 7+ |
| Контейнеры | Docker Compose, GHCR |

## Nginx и заголовки с подчёркиванием

При использовании Nginx с Codex CLI добавьте в блок `http`:

```nginx
underscores_in_headers on;
```

Без этой настройки Nginx удаляет заголовки вроде `session_id`, что нарушает sticky routing в конфигурации с несколькими аккаунтами.

## Политика Codex Fast/Flex

Настройка `Системные настройки -> Gateway service -> OpenAI Fast/Flex policy` обрабатывает только поле `service_tier` в request body. Она не изменяет model catalog клиента Codex и сама по себе не добавляет в Codex UI пункт Speed или команду `/fast`.

- `pass` сохраняет переданный клиентом `service_tier`; значение `fast` нормализуется в upstream-значение `priority`.
- `filter` удаляет `service_tier` и отправляет запрос с обычным приоритетом.
- `block` отклоняет совпавший Fast/Flex request.
- `force_priority` принудительно задаёт `priority`, что тарифицируется по Priority/Fast цене. Чтобы не менять смысл существующих правил при обновлении, selector `all` совпадает только с явно переданным tier. Для OpenAI request без `service_tier` создайте отдельное правило `service_tier=missing + force_priority`; для non-OpenAI platforms отсутствующий tier не подставляется.

Пункт `/fast` зависит от model catalog самого Codex: в нём должны присутствовать `additional_speed_tiers: ["fast"]` и соответствующие `service_tiers`. При API Key или custom provider настройка `force_priority` может реально отправлять request как Fast, но UI не покажет Speed, если этих полей нет в catalog.

Default tier можно задать в `~/.codex/config.toml`:

```toml
service_tier = "fast"

[features]
fast_mode = true
```

`service_tier = "fast"` добавляет Fast-настройку в request, а `features.fast_mode` лишь включает клиентскую функцию. Итоговое upstream-значение `priority` проверяйте в usage records Sub2API.

## Установка

### Вариант 1: установка binary через скрипт

Требования:

- Linux `amd64` или `arm64`;
- PostgreSQL 15+;
- Redis 7+;
- права root.

```bash
umask 077
tmpdir="$(mktemp -d)"
curl -fsSLo "$tmpdir/install.sh" https://raw.githubusercontent.com/YLeon2007/sub2api/v0.2.33-ru.1/deploy/install.sh
less "$tmpdir/install.sh"
read -r -p "Run the inspected installer? [y/N] " confirm
case "$confirm" in
  [yY]) sudo bash "$tmpdir/install.sh" ;;
  *) echo "Cancelled"; rm -rf "$tmpdir"; exit 1 ;;
esac
rm -rf "$tmpdir"
```

Скрипт:

1. определяет ОС и архитектуру;
2. получает последний русский релиз из `YLeon2007/sub2api`;
3. проверяет checksum;
4. устанавливает binary в `/opt/sub2api`;
5. создаёт systemd service.

После установки:

```bash
sudo systemctl enable --now sub2api
sudo systemctl status sub2api
sudo journalctl -u sub2api -f
```

Откройте `http://SERVER_IP:8080` и завершите мастер первоначальной настройки.

Удаление:

```bash
umask 077
tmpdir="$(mktemp -d)"
curl -fsSLo "$tmpdir/install.sh" https://raw.githubusercontent.com/YLeon2007/sub2api/v0.2.33-ru.1/deploy/install.sh
less "$tmpdir/install.sh"
read -r -p "Run the inspected uninstaller? [y/N] " confirm
case "$confirm" in
  [yY]) sudo bash "$tmpdir/install.sh" uninstall -y ;;
  *) echo "Cancelled"; rm -rf "$tmpdir"; exit 1 ;;
esac
rm -rf "$tmpdir"
```

### Вариант 2: Docker Compose

Требования:

- Docker 20.10+;
- Docker Compose v2+.

#### Быстрый старт

```bash
mkdir -p sub2api-deploy
cd sub2api-deploy
umask 077
tmpdir="$(mktemp -d)"
curl -fsSLo "$tmpdir/docker-deploy.sh" https://raw.githubusercontent.com/YLeon2007/sub2api/v0.2.33-ru.1/deploy/docker-deploy.sh
less "$tmpdir/docker-deploy.sh"
read -r -p "Run the inspected deployment script? [y/N] " confirm
case "$confirm" in
  [yY]) chmod +x "$tmpdir/docker-deploy.sh"; "$tmpdir/docker-deploy.sh" ;;
  *) echo "Cancelled"; rm -rf "$tmpdir"; exit 1 ;;
esac
rm -rf "$tmpdir"
docker compose up -d
docker compose ps
docker compose logs -f sub2api
```

Скрипт скачивает fork-owned Compose и `.env.example`, создаёт стойкие каталоги данных и генерирует случайные `JWT_SECRET`, `TOTP_ENCRYPTION_KEY` и `POSTGRES_PASSWORD`.

По умолчанию используется immutable образ:

```text
ghcr.io/yleon2007/sub2api:0.2.33-ru.1
```

#### Ручная установка

```bash
git clone --branch v0.2.33-ru.1 https://github.com/YLeon2007/sub2api.git
cd sub2api/deploy
cp .env.example .env
chmod 600 .env
nano .env

docker compose up -d
docker compose ps
```

Обязательно задайте надёжный `POSTGRES_PASSWORD`. Рекомендуется также явно сохранить постоянные значения `JWT_SECRET` и `TOTP_ENCRYPTION_KEY`.

Сгенерировать секреты можно так:

```bash
openssl rand -hex 32
```

### Вариант 3: Apple container

Для Mac с Apple silicon, macOS 26 и Apple `container` 1.1.0+:

```bash
git clone --branch v0.2.33-ru.1 https://github.com/YLeon2007/sub2api.git
cd sub2api/deploy
./apple-container.sh init
./apple-container.sh up
./apple-container.sh status
```

Подробности: [`deploy/APPLE_CONTAINER_RU.md`](deploy/APPLE_CONTAINER_RU.md) ([English](deploy/APPLE_CONTAINER.md)).

### Вариант 4: сборка из исходного кода

Для сборки и тестов интерфейса нужны Node.js 22.12.0 или новее и pnpm.

```bash
git clone --branch v0.2.33-ru.1 https://github.com/YLeon2007/sub2api.git
cd sub2api

cd frontend
pnpm install
pnpm run build

cd ../backend
VERSION="$(./scripts/resolve-version.sh)"
go build -tags embed -ldflags="-X main.Version=${VERSION}" -o sub2api ./cmd/server
```

Флаг `-tags embed` обязателен: без него frontend не будет встроен в binary.

## Обновление через веб-интерфейс

Панель проверяет релизы именно в `YLeon2007/sub2api`.

В панели администратора:

1. нажмите **«Проверить обновления»**;
2. убедитесь, что показан новый тег `vX.Y.Z-ru.N`;
3. создайте свежий backup;
4. нажмите **«Обновить»**;
5. выполните штатный restart из панели;
6. проверьте версию и health status.

Панель поддерживает локальный и versioned rollback. Для Docker после успешной проверки рекомендуется также pin нового immutable GHCR-тега в Compose, чтобы обычный recreate не вернул старый binary из образа.

## Обновление Docker-образа вручную

Используйте только опубликованный тег из [релизов форка](https://github.com/YLeon2007/sub2api/releases).

1. Измените `image:`:

   ```yaml
   image: ghcr.io/yleon2007/sub2api:0.2.33-ru.1
   ```

2. Из каталога установки выберите фактически используемый файл Compose, проверьте конфигурацию и посмотрите монтирование `/app` у **существующего** контейнера (скрипт подготовки сохраняет локальный вариант под именем `docker-compose.yml`):

   ```bash
   export COMPOSE_FILE=docker-compose.yml
   docker compose config --quiet
   docker compose pull sub2api
   docker inspect sub2api --format '{{range .Mounts}}{{if eq .Destination "/app"}}{{.Type}} {{.Name}}{{end}}{{end}}'
   ```

   Вместо этого задайте `COMPOSE_FILE=docker-compose.local.yml` или `COMPOSE_FILE=docker-compose.standalone.yml`, если развёрнута установка с таким именем файла. Сохраняйте этот выбор для всех команд, включая вспомогательный скрипт ниже.

3. **Именованный том в `/app`: перед завершением обновления синхронизируйте исполняемый файл.** Стандартный `docker-compose.yml` использует том `sub2api_runtime`, перекрывающий `/app` нового образа. Вариант с локальными каталогами и стандартный автономный вариант не монтируют том среды выполнения в `/app`. Простые загрузка образа и пересоздание контейнера сохраняют старый бинарник; скрипт запуска его не заменяет. Не удаляйте том ради обновления.

   Скачайте вспомогательный скрипт из неизменяемого релиза, изучите его и явно подтвердите запуск:

   ```bash
   umask 077
   tmpdir="$(mktemp -d)"
   curl -fsSLo "$tmpdir/sync-runtime-from-image.sh" \
     https://raw.githubusercontent.com/YLeon2007/sub2api/v0.2.33-ru.1/deploy/sync-runtime-from-image.sh
   less "$tmpdir/sync-runtime-from-image.sh"
   read -r -p "Запустить проверенный скрипт синхронизации? [y/N] " confirm
   case "$confirm" in
     [yY]) bash "$tmpdir/sync-runtime-from-image.sh" "" "$PWD" ;;
     *) echo "Отменено"; rm -rf "$tmpdir"; exit 1 ;;
   esac
   rm -rf "$tmpdir"
   ```

   Пустой первый аргумент означает выбор образа из итоговой конфигурации Compose. Скрипт подготавливает бинарник из этого образа, останавливает и запускает только приложение, сравнивает SHA-256 установленного файла и при успехе выводит `RUNTIME_IMAGE_SYNC_PASS`. Он сохраняет предыдущий бинарник для отката и при ошибке пытается восстановить его; это **не** откат миграций базы данных. Ошибка скрипта означает неуспешное обновление, а не разрешение продолжать вслепую.

4. **Монтирования в `/app` нет** (вариант с локальными каталогами и стандартный автономный вариант): бинарник берётся непосредственно из образа, поэтому вместо скрипта синхронизации тома пересоздайте только приложение:

   ```bash
   docker compose up -d --no-deps --force-recreate sub2api
   ```

   Если обнаружено нестандартное монтирование каталога хоста в `/app`, остановитесь и подготовьте отдельный порядок обновления: ни один из двух стандартных вариантов не подходит.

5. В обоих поддерживаемых вариантах проверьте фактическую установленную версию и коммит по метаданным опубликованного релиза, а не только тег образа контейнера:

   ```bash
   docker exec sub2api /app/sub2api --version
   docker compose ps
   docker compose logs --tail=200 sub2api
   ```

Обычный `pull` не изменит закреплённую неизменяемую версию. Не пересоздавайте PostgreSQL/Redis при обновлении только приложения, если примечания к релизу этого не требуют.

Полный порядок подготовки и резервного копирования: [инструкция развёртывания](deploy/README_RU.md). Плавающий тег `latest` не публикуется. Перед изменением версии сохраните прежний `image:` и проверенную резервную копию PostgreSQL.

## Резервное копирование и перенос

### Встроенный S3-backup из панели

Начиная с `v0.1.175`, встроенный S3-backup сначала создаёт полный локальный gzip-архив. Если сжатый архив имеет размер свыше 4 ГиБ, сервер разбивает его на `payload.part-*` перед загрузкой в object storage. Во время разбиения предусмотрите свободное место примерно для двух сжатых копий; на всю операцию действует существующий тайм-аут 30 минут. Архив и части создаются через `os.TempDir()` (обычно каталог из `TMPDIR`), поэтому до крупного backup проверьте свободное место именно на этой файловой системе; она может отличаться от файловой системы приложения.

Для конфигурации с локальными каталогами:

```bash
# Новые backup-файлы должны быть доступны только текущему пользователю.
umask 077

# Сначала остановите запись в приложение.
docker compose stop sub2api

# Логический backup PostgreSQL.
docker compose exec -T postgres \
  pg_dump -U "${POSTGRES_USER:-sub2api}" "${POSTGRES_DB:-sub2api}" \
  > sub2api.sql

# Backup конфигурации без файла секретов .env и файлов приложения.
tar --exclude='.env' -czf sub2api-data.tar.gz data docker-compose.yml
chmod 600 sub2api.sql sub2api-data.tar.gz

docker compose start sub2api
```

`.env` намеренно не включён в архив. Передавайте его отдельно по защищённому каналу и восстановите права `0600`; не коммитьте и не помещайте его в общий backup.

Перед восстановлением обязательно проверьте архив, чтение SQL dump и совместимость версии схемы.

Миграции базы данных выполняются вперёд. Один только откат контейнерного образа не отменяет уже применённую SQL-миграцию — для полного rollback может понадобиться восстановление backup.

## Безопасность production

- Используйте только HTTPS.
- Ограничьте доступ к PostgreSQL и Redis внутренней сетью контейнеров.
- Храните `.env` с правами `0600`.
- Сохраните постоянные `JWT_SECRET` и `TOTP_ENCRYPTION_KEY`.
- Настройте точные `server.trusted_proxies`.
- Не доверяйте необработанным forwarding headers от внешних клиентов.
- Ограничьте исходящие подключения к разрешённым upstream domains.
- Перед обновлением делайте свежий DB backup и проверяйте rollback path.
- Не используйте `docker compose down -v`, если не собираетесь удалить данные.

Дополнительные рекомендации:

- [`deploy/EDGE_SECURITY_RU.md`](deploy/EDGE_SECURITY_RU.md)
- [`deploy/README_RU.md`](deploy/README_RU.md)
- [`docs/legal/admin-compliance.ru.md`](docs/legal/admin-compliance.ru.md)

## Simple Mode

Для индивидуального или внутреннего использования без полного SaaS-функционала:

```dotenv
RUN_MODE=simple
SIMPLE_MODE_CONFIRM=true
```

`SIMPLE_MODE_CONFIRM=true` обязателен в production mode.

Дополнительные опции Simple Mode (появились в v0.2.8):

- Группы по умолчанию создаются при каждом запуске. Чтобы управлять группами самостоятельно, установите `SIMPLE_MODE_AUTO_CREATE_DEFAULT_GROUPS=false` (или YAML `simple_mode.auto_create_default_groups: false`). По умолчанию `true`; отключение не удаляет существующие группы и не меняет автопривязку и настройки concurrency администратора.
- Опциональные окна расхода по API-ключам: `SIMPLE_MODE_KEY_RATE_LIMIT_ENABLED=true` включает настроенные для каждого ключа лимиты расхода за 5 часов, день и 7 дней. По умолчанию `false`; списание баланса и подписки по-прежнему не выполняется.
- Контроль окон ведётся по базе данных и учитывает только использование окон API-ключей. Это «мягкий» пост-запросный лимит: параллельные выполняющиеся запросы могут превысить окно на свою итоговую стоимость. Историческое использование в simple-режиме не восполняется.

## Структура проекта

```text
sub2api/
├── backend/                  # Go backend
├── frontend/                 # Vue frontend и локализации
├── deploy/                   # Compose, installer и deployment docs
├── docs/                     # Техническая и юридическая документация
├── tools/                    # Release и security guards
└── .github/workflows/        # CI, security, upstream watcher и release
```

## Синхронизация с upstream

Новые русские версии строятся только от проверенных official tags `Wei-Shaw/sub2api`. Русификация переносится поверх exact official tree, после чего выполняются:

- проверка locale keys и placeholders;
- backend/frontend tests;
- lint, typecheck и production build;
- security scans;
- GoReleaser и multi-arch image build;
- независимый review frozen diff;
- публикация нового immutable RU-тега.

Official upstream: [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api).

## Экосистема и спонсоры

Список интеграций и спонсоров оригинального проекта сохранён в [английском README](README.md) и [китайском README](README_CN.md). Сторонние сервисы не являются частью русифицированного fork и должны оцениваться отдельно.

## Лицензия

Проект распространяется по [GNU Lesser General Public License v3.0](LICENSE) или более поздней версии.

Copyright (c) 2026 Wesley Liddick.
Русификация и fork-specific release automation поддерживаются в `YLeon2007/sub2api`.
