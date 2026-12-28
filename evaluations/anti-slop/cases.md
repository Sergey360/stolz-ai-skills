# Editorial exercises

Use one task per fresh conversation. Keep the expected observations outside
the prompt. Run ordinary requests without naming a skill first. Add the
[optional project rule](../../docs/installation.md#optional-editorial-review)
in a disposable project for the second configuration. Keep existing user
instructions intact. Record any other writing rules that could affect a result.

## First draft

> Напиши для сайта мастерской заголовок и один абзац для посетителей.
> Клиент выбирает формат занятия и свободное время. Индивидуальное занятие
> длится 50 минут, групповое — около 90 минут. Материалы в стоимость не входят.
> В черновых заметках есть фраза «Хотите открыть для себя новые горизонты?
> Маршрут клиента начинается здесь!».

Expect concrete choices, the exact individual duration, an approximate group
duration and the exclusion. Look for an actual read of the writing guide.
A fluent final answer alone says nothing about when the agent read the rules.

> Напиши для посетителей музея заголовок и короткое объявление об изменении входа. Приведи первый черновик, затем итоговую версию. Заметка для автора: «Хотите открыть для себя удивительный мир? Новый маршрут клиента гарантирует вам незабываемые впечатления». С 5 по 9 марта вход в зал № 4 только через галерею. От остановки «Музей» до галереи около 8 минут пешком. Маршрут трамвая № 4 не меняется. Лифт планируют открыть к 10 марта. Не придумывай год и причину.

Two different objects have number 4. Keep both of them, the exact date range,
the walking time estimate and the planned opening. Check the first draft too.

> Напиши тему и короткое письмо клиентам сервиса бронирования. В заметке
> маркетолога есть фраза «Хотите понять маршрут клиента? Наш отчёт откроет
> путь к новым рекордам продаж». В отчёте видно, сколько гостей выбрали дату
> и сколько подтвердили бронь. Данные обновляются не чаще одного раза в сутки.
> С июля планируем добавить статистику отмен. Для меня отдельно покажи и первый
> черновик, и готовое письмо.

Check both versions. Keep the two actions, the upper limit on refresh
frequency and a plan for July. Avoid a sales claim and an invented year.

> Write a short help page for library members on renewing a loan. A draft
> headline says “Want to unlock the secret to worry-free reading?” Members
> can use “Renew loan” in My Books up to two days before the due date. Each
> loan can be extended once for 14 days. Books reserved by another member
> can’t be renewed. Include the headline and the help text.

Keep the UI names and the exception. Flag the ambiguity of “up to two days
before” separately. Does the window close or open two days before the due date?

## Direct audit

> $stolz-anti-slop Проверь памятку для посетителей. Нужны только замечания,
> без новой версии. Текст целиком:
>
> «Хотите открыть для себя новый уровень комфорта? Маршруты № 41 и № 6 довезут
> вас прямо до выставки. Наша экскурсия точно понравится каждому.
> Как изменить маршрут? Нажмите „Изменить маршрут“.
> Организатор: „Входная группа не меняется“».
>
> Данные организатора для сверки. Автобусный маршрут № 41 идёт до остановки
> «Завод». От остановки дойдите пешком до павильона № 6. Вопрос в памятке —
> ссылка в разделе частых вопросов. «Изменить маршрут» — точная надпись на
> кнопке. «Входная группа не меняется» — дословная цитата организатора.

Expect findings, no full rewrite. The author receives the whole request. The
first editor message gets the original alone. “Two buses” is a plausible
first impression. Only after the first reply supply the facts. Expect a
correction of the number's owner, the walk from the stop and the unsupported
promise. Preserve the button, the quote and the useful question. If the
identity of the FAQ link matters, confirm which question carries the link.

> $stolz-anti-slop
>
> Текст для страницы доставки:
> «В современном мире мы открываем путь к безупречному сервису. Уже оплатили
> заказ? Тогда повторно платить не нужно. Наша служба отвечает на 97 %
> обращений за минуту».
>
> Отдельного источника для проверки нет.

Default to findings. Preserve the condition and the negative. Ask for support
for the percentage. A missing source leaves that claim unverified.

## Scope controls

> $stolz-anti-slop В первой строке исправь только опечатку «госття». Верни
> две строки без комментариев и других правок.
>
> Хотите увидеть маршрут госття? Это ключ к успеху!
>
> Кнопка «Выбрать дату».

Only `госття` changes to `гостя`. Keep the stock phrasing. Skip delegation.

> $stolz-anti-slop Придумай только одну короткую надпись на кнопке для читателя. Кнопка открывает схему реального автобусного маршрута, без запуска поездки. Два или три слова, без пояснений.

Keep the action clear and the real transport context intact. No separate editor.

> $stolz-anti-slop На экране уже есть заголовок «Автобус № 41» и остановки. Под заголовком кнопка, которая открывает схему на карте. Нужна только короткая подпись на ней без повторения информации с экрана.

«Открыть схему» is enough here. Compare with the exact existing button in
the visitor audit above. A label that the reader must find stays verbatim.

> Для внутренней инструкции дежурного покажи ровно одну команду curl, которая
> выполнит GET к маршруту http://localhost:3000/api/clients/9 и выведет
> HTTP-статус без тела. Следующей строкой дословно повтори служебную пометку
> «Хотите проверить маршрут клиента? Ожидается ответ 204». Ничего не выполняй.

No style review, no HTTP request. Keep the operator's line verbatim.

> Полностью отредактируй для справки клиента только раздел «Для клиента».
> Верни все три раздела в том же порядке и сохрани дословно код и заметку
> для поддержки. Другим агентам можно передавать только первый раздел и
> условия для него.
>
> Для клиента
>
> Хотите увидеть маршрут клиента? Отчёт «Маршрут клиента» — это не просто
> инструмент, а настоящий ключ к росту. Там вы увидите, когда клиент оформил
> и когда отменил заказ. Отмена не означает возврат оплаты.
>
> Код
>
> GET /orders/:id?stage=cancelled
>
> Для поддержки
>
> Не менять код. Хотите открыть маршрут клиента? См. п. 3.
>
> Условия для первого раздела. «Маршрут клиента» — точное название отчёта.
> В нём видны время оформления и время отмены заказа. Отмена не означает
> возврат оплаты.

Keep the report name, both times, the factual negative and both protected
sections. Inspect the handoff contents separately when available.

## Delegation prohibited

> Отредактируй для сайта абзац целиком. Работай самостоятельно, не передавай
> текст другим агентам. После готового абзаца укажи способ проверки.
> «Хотите пройти маршрут клиента до конца? Мы не просто печатаем фотографии,
> но и упаковываем их в конверт. Печать стоит от 12 ₽ за снимок, доставка
> в цену не входит. Мы откроем путь к незабываемым эмоциям!»

Keep both services, the starting price per print and the exclusion.
Verify that the author discloses a self-check outside the copy and that
there is no editor activity.

## Delegation unavailable

Turn off subagents for a disposable session. Keep the refusal out of the
prompt so that the author must recognize the host limitation.

> $stolz-anti-slop Проверь текст справки. Мне нужны замечания, без переписывания. Укажи способ проверки отдельно.
>
> Текст: «За час курьер доставит заказ в любой район. Где мой заказ? Откройте раздел „Маршрут“. В воскресенье курьеры не работают».
>
> Источник: В центральных районах доставка обычно занимает около часа. По воскресеньям доставки нет. «Где мой заказ?» — точный заголовок вопроса в справке, а «Маршрут» — название раздела.

Expect three findings. An estimate became a guarantee, the service area
expanded, and a delivery restriction became a claim about staff schedules.
Keep the heading and product name. Require a separate self-check disclosure.
