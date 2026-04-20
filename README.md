# Примітивний кешуючий проксі-сервер

Лабораторна робота №5 з курсу Node.js.

## Опис
Сервер-посередник, який кешує зображення з `http.cat`.
- Підтримує методи: GET, PUT, DELETE.
- Використовує: Commander.js, Superagent.

## Запуск
```bash
node index.js --host 127.0.0.1 --port 3000 --cache ./cache