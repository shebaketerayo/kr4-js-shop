const PRODUCT_CATEGORIES = {
  keyboard: 'Клавиатуры',
  mouse: 'Мыши',
  mat: 'Коврики',
  accessory: 'Аксессуары',
};

const PROMO_CODES = {
  STUDY10: {
    type: 'percent',
    value: 10,
    minTotal: 0,
    description: 'Скидка 10% на весь заказ',
  },
  DESK500: {
    type: 'fixed',
    value: 500,
    minTotal: 3000,
    description: 'Скидка 500 ₽ при заказе от 3 000 ₽',
  },
};

const products = [
  {
    id: 1,
    title: 'Механическая клавиатура Keyra K1',
    category: 'keyboard',
    price: 5990,
    isAvailable: true,
    rating: 4.9,
    badge: 'Хит',
    shortDescription: 'Формат 75%, тихие переключатели и белая подсветка.',
    description:
      'Компактная механическая клавиатура для работы и учёбы: тихие линейные переключатели, белая подсветка клавиш и подключение по кабелю USB-C или Bluetooth.',
    image: 'images/keyboard.svg',
    specs: [
      { label: 'Формат', value: '75%, 84 клавиши' },
      { label: 'Переключатели', value: 'линейные, тихие' },
      { label: 'Подключение', value: 'USB-C, Bluetooth 5.0' },
      { label: 'Подсветка', value: 'белая, три уровня яркости' },
      { label: 'Вес', value: '720 г' },
    ],
  },
  {
    id: 2,
    title: 'Беспроводная мышь Glide M2',
    category: 'mouse',
    price: 2490,
    isAvailable: true,
    rating: 4.7,
    badge: 'Хит',
    shortDescription: 'Тихие кнопки и оптический датчик до 3200 DPI.',
    description:
      'Лёгкая беспроводная мышь для повседневных задач: тихий клик, переключение чувствительности датчика и работа до 60 дней от одного заряда.',
    image: 'images/mouse.svg',
    specs: [
      { label: 'Подключение', value: '2.4 ГГц и Bluetooth 5.0' },
      { label: 'Датчик', value: 'оптический, до 3200 DPI' },
      { label: 'Кнопки', value: '6 кнопок, тихий ход' },
      { label: 'Зарядка', value: 'USB-C' },
      { label: 'Вес', value: '78 г' },
    ],
  },
  {
    id: 3,
    title: 'Коврик для стола Deskmat L',
    category: 'mat',
    price: 1290,
    isAvailable: true,
    rating: 4.8,
    badge: 'Хит',
    shortDescription: 'Поверхность 80 x 30 см, прошитые края и нескользящая основа.',
    description:
      'Большой тканевый коврик под клавиатуру и мышь: ровное скольжение, аккуратно прошитые края и резиновое основание, которое не смещается на столе.',
    image: 'images/mat.svg',
    specs: [
      { label: 'Размер', value: '800 x 300 мм' },
      { label: 'Толщина', value: '4 мм' },
      { label: 'Поверхность', value: 'плотная микрофибра' },
      { label: 'Основание', value: 'нескользящая резина' },
      { label: 'Края', value: 'прошиты в цвет коврика' },
    ],
  },
  {
    id: 4,
    title: 'Компактная клавиатура Keyra Mini 65',
    category: 'keyboard',
    price: 4790,
    isAvailable: true,
    rating: 4.6,
    badge: 'Новинка',
    shortDescription: 'Формат 65% с отдельными стрелками и съёмным кабелем USB-C.',
    description:
      'Ещё более компактный вариант для небольшого стола и поездок: сохраняет блок стрелок, оснащена износостойкими PBT-кейкапами и горячей заменой переключателей.',
    image: 'images/keyboard.svg',
    specs: [
      { label: 'Формат', value: '65%, 68 клавиш' },
      { label: 'Переключатели', value: 'тактильные, hot-swap' },
      { label: 'Подключение', value: 'USB-C (съёмный кабель)' },
      { label: 'Кейкапы', value: 'PBT, двойное литьё' },
      { label: 'Вес', value: '610 г' },
    ],
  },
  {
    id: 5,
    title: 'Низкопрофильная клавиатура SlimType S1',
    category: 'keyboard',
    price: 3890,
    isAvailable: false,
    rating: 4.5,
    badge: '',
    shortDescription: 'Тонкий корпус 14 мм, ножничный механизм и быстрое переключение устройств.',
    description:
      'Тонкая беспроводная клавиатура для длительного набора текста: короткий тихий ход клавиш и память на три устройства Bluetooth.',
    image: 'images/keyboard.svg',
    specs: [
      { label: 'Формат', value: 'TKL, 87 клавиш' },
      { label: 'Механизм', value: 'ножничный, низкий профиль' },
      { label: 'Подключение', value: 'Bluetooth 5.1 (до 3 устройств)' },
      { label: 'Толщина корпуса', value: '14 мм' },
      { label: 'Вес', value: '490 г' },
    ],
  },
  {
    id: 6,
    title: 'Эргономичная мышь ErgoTilt M4',
    category: 'mouse',
    price: 3290,
    isAvailable: true,
    rating: 4.8,
    badge: 'Новинка',
    shortDescription: 'Наклонный корпус 55° для снижения нагрузки на запястье.',
    description:
      'Вертикальная беспроводная мышь для долгой работы за компьютером: поддерживает естественное положение кисти и имеет отдельную кнопку смены DPI.',
    image: 'images/mouse.svg',
    specs: [
      { label: 'Форма', value: 'вертикальная, наклон 55°' },
      { label: 'Подключение', value: '2.4 ГГц и Bluetooth' },
      { label: 'Датчик', value: 'оптический, до 4000 DPI' },
      { label: 'Зарядка', value: 'USB-C' },
      { label: 'Вес', value: '95 г' },
    ],
  },
  {
    id: 7,
    title: 'Проводная мышь Precision M1',
    category: 'mouse',
    price: 1590,
    isAvailable: true,
    rating: 4.4,
    badge: '',
    shortDescription: 'Симметричный корпус, мягкий кабель в оплётке и 2400 DPI.',
    description:
      'Простая и надёжная проводная мышь для учёбы и офисных задач: подходит под правую и левую руку, не требует подзарядки.',
    image: 'images/mouse.svg',
    specs: [
      { label: 'Подключение', value: 'USB-A, кабель 1.8 м' },
      { label: 'Датчик', value: 'оптический, 800-2400 DPI' },
      { label: 'Форма', value: 'симметричная' },
      { label: 'Кнопки', value: '4 кнопки' },
      { label: 'Вес', value: '82 г' },
    ],
  },
  {
    id: 8,
    title: 'Фетровый коврик Deskmat Wool XL',
    category: 'mat',
    price: 1890,
    isAvailable: true,
    rating: 4.9,
    badge: '',
    shortDescription: 'Размер 90 x 40 см из плотного мягкого фетра.',
    description:
      'Широкий настольный коврик из износостойкого фетра: защищает столешницу, приглушает звук клавиатуры и визуально объединяет рабочую зону.',
    image: 'images/mat.svg',
    specs: [
      { label: 'Размер', value: '900 x 400 мм' },
      { label: 'Толщина', value: '3.5 мм' },
      { label: 'Материал', value: 'синтетический фетр' },
      { label: 'Основание', value: 'антискользящие точки' },
      { label: 'Уход', value: 'сухая чистка щёткой' },
    ],
  },
  {
    id: 9,
    title: 'Подставка для ноутбука Stand Air',
    category: 'accessory',
    price: 2790,
    isAvailable: true,
    rating: 4.7,
    badge: 'Хит',
    shortDescription: 'Складная алюминиевая подставка для ноутбуков от 13 до 16 дюймов.',
    description:
      'Поднимает экран ноутбука на комфортный уровень глаз и улучшает охлаждение за счёт открытой конструкции. Складывается в плоский чехол.',
    image: 'images/stand.svg',
    specs: [
      { label: 'Совместимость', value: 'ноутбуки 13-16"' },
      { label: 'Материал', value: 'анодированный алюминий' },
      { label: 'Регулировка', value: '6 уровней наклона' },
      { label: 'Накладки', value: 'силиконовые, от скольжения' },
      { label: 'Вес', value: '290 г' },
    ],
  },
  {
    id: 10,
    title: 'USB-C хаб DeskHub 7-in-1',
    category: 'accessory',
    price: 2190,
    isAvailable: false,
    rating: 4.6,
    badge: '',
    shortDescription: 'HDMI 4K, три порта USB 3.0, кардридер и зарядка PD 100 Вт.',
    description:
      'Компактный металлический адаптер, который подключает монитор, флешки, мышь и зарядку через один разъём USB-C ноутбука.',
    image: 'images/hub.svg',
    specs: [
      { label: 'Интерфейс', value: 'USB-C' },
      { label: 'Видеовыход', value: 'HDMI 4K @ 30 Гц' },
      { label: 'USB-порты', value: '3 x USB-A 3.0' },
      { label: 'Питание', value: 'USB-C Power Delivery до 100 Вт' },
      { label: 'Дополнительно', value: 'слоты SD и microSD' },
    ],
  },
];

function getCategoryLabel(category) {
  return PRODUCT_CATEGORIES[category] || category;
}

function formatPrice(price) {
  return `${Number(price).toLocaleString('ru-RU')} ₽`;
}

function findProductById(id) {
  const numericId = Number(id);
  return products.find((item) => item.id === numericId) || null;
}
