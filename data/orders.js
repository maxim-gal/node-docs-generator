const STATUS_LABELS = {
  new: 'Новый',
  paid: 'Оплачен',
  cancelled: 'Отменён'
};

const orders = [
  {
    id: 1,
    number: 'INV-2026-001',
    date: '2026-12-10',
    customer: { name: 'ООО «ТехноСтрой»', email: 'office@technostroy.ru' },
    status: 'new',
    items: [
      { title: 'Ноутбук Lenovo ThinkPad T14 Gen 4, 14" IPS, Intel Core i7-1355U, 32 ГБ ОЗУ, SSD 1 ТБ, Windows 11 Pro', qty: 2, price: 129990 },
      { title: 'Монитор Dell UltraSharp U2723QE, 27" 4K IPS Black, USB-C 90 Вт, регулировка высоты', qty: 2, price: 64990 },
      { title: 'Клавиатура Logitech MX Keys S, беспроводная, подсветка, раскладка RU', qty: 2, price: 11990 },
      { title: 'Мышь Logitech MX Master 3S, 8000 DPI, бесшумные кнопки, USB-C', qty: 2, price: 9990 },
      { title: 'Док-станция Dell WD22TB4 Thunderbolt 4, 130 Вт, 2x DP, HDMI, RJ-45', qty: 2, price: 24990 },
      { title: 'Наушники Jabra Evolve2 65 UC, Bluetooth, шумоподавление микрофона', qty: 2, price: 21500 },
      { title: 'Кабель USB-C — USB-C, 2 м, 100 Вт, Thunderbolt 4', qty: 4, price: 1890 },
      { title: 'Кабель HDMI 2.1, 8K@60Hz, 2 м, позолоченные контакты', qty: 3, price: 1290 },
      { title: 'Коврик для мыши 900x400 мм, ткань, нескользящее основание', qty: 2, price: 1490 },
      { title: 'Подставка для ноутбука алюминиевая, регулируемая по высоте и углу', qty: 2, price: 3490 },
      { title: 'Сетевой фильтр APC SurgeArrest P8U2-RS, 8 розеток, 2 порта USB', qty: 2, price: 3290 },
      { title: 'ИБП APC Back-UPS BX750MI, 750 ВА, 4 розетки, защита линий', qty: 1, price: 12900 },
      { title: 'Внешний SSD Samsung T7 Shield 2 ТБ, USB 3.2 Gen2, защита IP65', qty: 2, price: 21990 },
      { title: 'Веб-камера Logitech Brio 500, Full HD, автофокус, шторка приватности', qty: 2, price: 10990 },
      { title: 'Настольная лампа Xiaomi Mi LED Desk Lamp 1S, регулировка яркости', qty: 2, price: 4490 },
      { title: 'Органайзер для кабелей настольный, 10 отделений, металл', qty: 3, price: 1290 },
      { title: 'Кресло офисное ErgoLine Comfort, сетчатая спинка, подлокотники 4D', qty: 2, price: 27990 },
      { title: 'Стол письменный 1400x700 мм, ЛДСП, металлокаркас, цвет дуб', qty: 2, price: 15990 },
      { title: 'Тумба подкатная с 3 ящиками, замок, антивандальные направляющие', qty: 2, price: 8490 },
      { title: 'Лампа настольная с беспроводной зарядкой 15 Вт, сенсорное управление', qty: 2, price: 5290 },
      { title: 'Термопаста Arctic MX-6, 4 г, шприц, теплопроводность 10.6 Вт/мК', qty: 5, price: 990 },
      { title: 'Набор отвёрток прецизионных, 24 биты, магнитный держатель', qty: 2, price: 1790 },
      { title: 'Сумка для ноутбука 15.6", водоотталкивающая ткань, отделение для документов', qty: 2, price: 3990 },
      { title: 'Замок Kensington NanoSaver, трос 1.8 м, комбинационный', qty: 3, price: 2990 },
      { title: 'Пылесос для клавиатуры и техники, USB, 2 насадки', qty: 2, price: 1590 },
      { title: 'Салфетки для мониторов, 100 шт., безворсовые, антистатик', qty: 5, price: 490 },
      { title: 'Чехол-накидка для кресла, универсальный, водоотталкивающий', qty: 2, price: 2490 },
      { title: 'Вентилятор USB настольный, 3 скорости, поворот 360°', qty: 2, price: 1290 }
    ]
  },
  {
    id: 2,
    number: 'INV-2026-002',
    date: '2026-12-11',
    customer: { name: 'ИП Смирнов Алексей Петрович', email: 'smirnov@mail.ru' },
    status: 'paid',
    items: [
      { title: 'Ноутбук ASUS Zenbook 14 OLED, Ryzen 7 8840HS, 16 ГБ, 1 ТБ', qty: 1, price: 109990 },
      { title: 'Мышь беспроводная Logitech M720 Triathlon, Bluetooth', qty: 1, price: 4590 },
      { title: 'Сумка для ноутбука 14", нейлон, отделение для аксессуаров', qty: 1, price: 2990 }
    ]
  },
  {
    id: 3,
    number: 'INV-2026-003',
    date: '2026-12-12',
    customer: { name: 'АО «Северный Ветер»', email: 'buyer@sevwind.ru' },
    status: 'cancelled',
    items: [
      { title: 'Проектор Epson EB-FH52, Full HD, 4000 лм', qty: 1, price: 79990 },
      { title: 'Экран моторизованный 120", 16:9, с пультом ДУ', qty: 1, price: 24990 }
    ]
  }
];

module.exports = { orders, STATUS_LABELS };