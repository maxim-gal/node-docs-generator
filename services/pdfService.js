const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { STATUS_LABELS } = require('../data/orders');

const FONT_REGULAR = path.join(__dirname, '..', 'fonts', 'regular.ttf');
const FONT_BOLD = path.join(__dirname, '..', 'fonts', 'bold.ttf');

const CELL_PADDING = 4;

const COLUMNS = [
  { key: 'index', title: '№', width: 32, align: 'center' },
  { key: 'title', title: 'Наименование', width: 243, align: 'left' },
  { key: 'qty', title: 'Кол-во', width: 55, align: 'right' },
  { key: 'price', title: 'Цена', width: 85, align: 'right' },
  { key: 'sum', title: 'Сумма', width: 100, align: 'right' }
];

const TABLE_WIDTH = COLUMNS.reduce((sum, column) => sum + column.width, 0);

const money = (value) =>
  Number(value).toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const formatDate = (isoDate) => isoDate.split('-').reverse().join('.');

async function streamOrderPdf(order, verifyUrl, res) {
  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 240, margin: 1 });

  const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });
  doc.registerFont('Regular', FONT_REGULAR);
  doc.registerFont('Bold', FONT_BOLD);
  doc.pipe(res);

  const left = doc.page.margins.left;
  const right = doc.page.width - doc.page.margins.right;
  const bottomLimit = doc.page.height - doc.page.margins.bottom - 40;

  const drawHeader = () => {
    const top = doc.page.margins.top;
    const qrSize = 78;

    doc.image(qrBuffer, right - qrSize, top, { width: qrSize });
    doc.font('Regular').fontSize(7).fillColor('#666666').text(
      'Проверить заказ',
      right - qrSize,
      top + qrSize + 3,
      { width: qrSize, align: 'center', lineBreak: false }
    );

    doc.font('Bold').fontSize(15).fillColor('#000000')
      .text('ООО «РПМ Докс»', left, top, { width: right - left - qrSize - 20 });
    doc.font('Regular').fontSize(9).fillColor('#444444');
    doc.text('г. Москва, ул. Примерная, д. 1, офис 210', left, top + 22, { width: 320 });
    doc.text('ИНН 7701234567 · КПП 770101001', left, top + 35);
    doc.text('Тел.: +7 (495) 123-45-67 · info@rpm-docs.ru', left, top + 48);
    doc.fillColor('#000000');

    const infoTop = top + 100;
    doc.font('Bold').fontSize(13).text(`Счёт-накладная ${order.number}`, left, infoTop);
    doc.font('Regular').fontSize(10);
    doc.text(`Дата: ${formatDate(order.date)}`, left, infoTop + 22);
    doc.text(`Клиент: ${order.customer.name}`, left, infoTop + 37);
    doc.text(`Email: ${order.customer.email}`, left, infoTop + 52);
    doc.text(`Статус: ${STATUS_LABELS[order.status] || order.status}`, left, infoTop + 67);

    return infoTop + 92;
  };

  const drawTableHeader = (y) => {
    const height = 24;

    doc.rect(left, y, TABLE_WIDTH, height).fill('#1F1F1F');
    doc.font('Bold').fontSize(9).fillColor('#FFFFFF');

    let x = left;
    for (const column of COLUMNS) {
      doc.text(column.title, x + CELL_PADDING, y + 8, {
        width: column.width - CELL_PADDING * 2,
        align: column.align,
        lineBreak: false
      });
      x += column.width;
    }

    doc.fillColor('#000000');
    return y + height;
  };

  let y = drawHeader();
  y = drawTableHeader(y);

  order.items.forEach((item, index) => {
    const values = {
      index: String(index + 1),
      title: item.title,
      qty: String(item.qty),
      price: money(item.price),
      sum: money(item.qty * item.price)
    };

    doc.font('Regular').fontSize(9);
    let rowHeight = 20;
    for (const column of COLUMNS) {
      const textHeight = doc.heightOfString(values[column.key], {
        width: column.width - CELL_PADDING * 2,
        align: column.align
      });
      rowHeight = Math.max(rowHeight, textHeight + 8);
    }

    if (y + rowHeight > bottomLimit) {
      doc.addPage();
      y = drawTableHeader(doc.page.margins.top);
    }

    if (index % 2 === 1) {
      doc.rect(left, y, TABLE_WIDTH, rowHeight).fill('#F4F4F4');
    }

    doc.font('Regular').fontSize(9).fillColor('#000000');
    let x = left;
    for (const column of COLUMNS) {
      doc.text(values[column.key], x + CELL_PADDING, y + 4, {
        width: column.width - CELL_PADDING * 2,
        align: column.align
      });
      x += column.width;
    }

    doc.moveTo(left, y + rowHeight)
      .lineTo(left + TABLE_WIDTH, y + rowHeight)
      .lineWidth(0.5)
      .strokeColor('#D0D0D0')
      .stroke();

    y += rowHeight;
  });

  const total = order.items.reduce((sum, item) => sum + item.qty * item.price, 0);

  if (y + 90 > bottomLimit) {
    doc.addPage();
    y = doc.page.margins.top;
  }

  y += 16;
  doc.moveTo(right - 230, y).lineTo(right, y).lineWidth(1).strokeColor('#1F1F1F').stroke();
  doc.font('Bold').fontSize(11).fillColor('#000000')
    .text('Итого по счёту:', right - 230, y + 10, { width: 130, lineBreak: false })
    .text(`${money(total)} ₽`, right - 100, y + 10, { width: 100, align: 'right', lineBreak: false });
  doc.font('Regular').fontSize(9).fillColor('#666666')
    .text(`Всего позиций: ${order.items.length}`, left, y + 10, { lineBreak: false });

  const range = doc.bufferedPageRange();

  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const savedBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.font('Regular').fontSize(9).fillColor('#666666').text(
      `Страница ${i + 1} из ${range.count}`,
      left,
      doc.page.height - 25,
      { align: 'center', width: right - left, lineBreak: false }
    );
    doc.page.margins.bottom = savedBottom;
  }

  doc.end();
}

module.exports = { streamOrderPdf };