# node-docs-generator

Практическая работа №4.3 — генерация PDF (pdfkit + qrcode) и Excel (exceljs) в Express.

## Запуск

1. Скопировать шрифты с поддержкой кириллицы в `fonts/`:
   `regular.ttf` и `bold.ttf` (например, Arial / Arial Bold из `C:\Windows\Fonts`).
2. `npm install`
3. `npm run dev` → http://localhost:3000

## Маршруты

- `GET /api/orders?status=paid`
- `GET /api/orders/:id`
- `GET /api/orders/:id/pdf` (`?download=1` — attachment)
- `GET /api/orders/export/xlsx?status=...`

## Скриншоты

`docs/pdf.png`, `docs/excel.png`, `docs/network.png`