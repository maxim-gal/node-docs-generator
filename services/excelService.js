const ExcelJS = require('exceljs');
const { STATUS_LABELS } = require('../data/orders');

const MONEY_FORMAT = '#,##0.00 "₽"';
const BORDER_COLOR = 'FFBFBFBF';

const orderTotal = (order) =>
  order.items.reduce((sum, item) => sum + Number(item.qty) * Number(item.price), 0);

const cellText = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    if (value.formula) return '';
    if (value.richText) return value.richText.map((part) => part.text).join('');
    if (value.text !== undefined) return String(value.text);
    return '';
  }
  return String(value);
};

const applyBorders = (sheet, lastRow, lastColumn) => {
  for (let row = 1; row <= lastRow; row++) {
    for (let column = 1; column <= lastColumn; column++) {
      sheet.getRow(row).getCell(column).border = {
        top: { style: 'thin', color: { argb: BORDER_COLOR } },
        left: { style: 'thin', color: { argb: BORDER_COLOR } },
        bottom: { style: 'thin', color: { argb: BORDER_COLOR } },
        right: { style: 'thin', color: { argb: BORDER_COLOR } }
      };
    }
  }
};

const styleHeader = (sheet) => {
  const header = sheet.getRow(1);
  header.height = 22;
  header.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F1F' } };
  header.alignment = { vertical: 'middle', horizontal: 'center' };
};

const styleTotalRow = (sheet, row, lastColumn) => {
  row.font = { bold: true };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8E8E8' } };
  for (let column = 1; column <= lastColumn; column++) {
    row.getCell(column).alignment = {
      vertical: 'middle',
      horizontal: column === 1 || column === lastColumn ? 'right' : 'center'
    };
  }
};

const autoFitColumns = (sheet, minWidth = 10, maxWidth = 50) => {
  sheet.columns.forEach((column) => {
    let width = minWidth;
    column.eachCell({ includeEmpty: false }, (cell) => {
      const length = cellText(cell.value).length;
      if (length + 2 > width) width = length + 2;
    });
    column.width = Math.min(width, maxWidth);
  });
};

const buildSummarySheet = (workbook, orders) => {
  const sheet = workbook.addWorksheet('Сводка', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  sheet.columns = [
    { header: 'Номер заказа', key: 'number' },
    { header: 'Дата', key: 'date' },
    { header: 'Клиент', key: 'customer' },
    { header: 'Статус', key: 'status' },
    { header: 'Позиций', key: 'itemsCount' },
    { header: 'Итоговая сумма', key: 'total' }
  ];

  orders.forEach((order) => {
    sheet.addRow({
      number: order.number,
      date: order.date,
      customer: order.customer.name,
      status: STATUS_LABELS[order.status] || order.status,
      itemsCount: order.items.length,
      total: orderTotal(order)
    });
  });

  const firstDataRow = 2;
  const lastDataRow = 1 + orders.length;
  const totalRowIndex = lastDataRow + 1;

  const totalRow = sheet.addRow({
    number: 'Итого',
    itemsCount: { formula: `COUNTA(A${firstDataRow}:A${lastDataRow})` },
    total: { formula: `SUM(F${firstDataRow}:F${lastDataRow})` }
  });

  styleHeader(sheet);
  sheet.getColumn('total').numFmt = MONEY_FORMAT;
  sheet.autoFilter = { from: 'A1', to: 'F1' };
  styleTotalRow(sheet, totalRow, 6);
  applyBorders(sheet, totalRowIndex, 6);
  autoFitColumns(sheet);
};

const buildDetailsSheet = (workbook, orders) => {
  const sheet = workbook.addWorksheet('Детализация', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  sheet.columns = [
    { header: 'Номер заказа', key: 'number' },
    { header: 'Клиент', key: 'customer' },
    { header: 'Наименование', key: 'title' },
    { header: 'Кол-во', key: 'qty' },
    { header: 'Цена', key: 'price' },
    { header: 'Сумма', key: 'total' }
  ];

  let rowIndex = 1;
  orders.forEach((order) => {
    order.items.forEach((item) => {
      rowIndex += 1;
      sheet.addRow({
        number: order.number,
        customer: order.customer.name,
        title: item.title,
        qty: Number(item.qty),
        price: Number(item.price),
        total: { formula: `D${rowIndex}*E${rowIndex}` }
      });
    });
  });

  const totalRowIndex = rowIndex + 1;
  const totalRow = sheet.addRow({
    number: 'Итого',
    total: { formula: `SUM(F2:F${rowIndex})` }
  });

  styleHeader(sheet);
  sheet.getColumn('price').numFmt = MONEY_FORMAT;
  sheet.getColumn('total').numFmt = MONEY_FORMAT;
  sheet.autoFilter = { from: 'A1', to: 'F1' };
  styleTotalRow(sheet, totalRow, 6);
  applyBorders(sheet, totalRowIndex, 6);
  autoFitColumns(sheet);
};

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'RPM Docs Service';
  workbook.created = new Date();
  workbook.calcProperties.fullCalcOnLoad = true;

  buildSummarySheet(workbook, orders);
  buildDetailsSheet(workbook, orders);

  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { streamOrdersExcel };