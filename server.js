const path = require('path');
const express = require('express');
const { orders } = require('./data/orders');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

const filterOrders = (status) =>
  status ? orders.filter((order) => order.status === status) : orders;

const findOrder = (id) => orders.find((order) => String(order.id) === String(id));

app.get('/api/orders', (req, res) => {
  res.json(filterOrders(req.query.status));
});

app.get('/api/orders/export/xlsx', async (req, res) => {
  const filtered = filterOrders(req.query.status);

  if (filtered.length === 0) {
    return res.status(404).json({ error: 'Заказы не найдены' });
  }

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', 'attachment; filename="orders-report.xlsx"');

  try {
    await streamOrdersExcel(filtered, res);
  } catch (error) {
    console.error('Excel generation failed:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Не удалось сформировать Excel' });
    } else {
      res.end();
    }
  }
});

app.get('/api/orders/:id', (req, res) => {
  const order = findOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  res.json(order);
});

app.get('/api/orders/:id/pdf', async (req, res) => {
  const order = findOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }

  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `${disposition}; filename="order-${order.number}.pdf"`);

  const verifyUrl = `${req.protocol}://${req.get('host')}/api/orders/${order.id}`;

  try {
    await streamOrderPdf(order, verifyUrl, res);
  } catch (error) {
    console.error('PDF generation failed:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Не удалось сформировать PDF' });
    } else {
      res.end();
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});