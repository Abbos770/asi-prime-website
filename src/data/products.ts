/**
 * Product catalog — single source of truth for the website.
 *
 * Every text below is taken from "ASI PRIME KATALOG 2026.pdf" (Uzbek original)
 * and faithfully translated to Russian and English. Brand / product names as
 * printed on the packaging are never translated.
 *
 * Not in the catalog, therefore intentionally absent: prices, discounts,
 * snack weights, ingredient lists and nutritional values.
 */
import type { Lang } from '../i18n/types';

export type L10n = Record<Lang, string>;
export type Category = 'sweets' | 'snacks';
export type DecorKind =
  | 'chocolate'
  | 'strawberry'
  | 'caramel'
  | 'banana'
  | 'milk'
  | 'chocolate-light'
  | 'salami'
  | 'sourcream'
  | 'cheese'
  | 'bbq';

export interface Feature {
  icon: 'grain' | 'flavor' | 'shield' | 'people' | 'leaf' | 'fire' | 'smoke' | 'bowl' | 'thumb';
  title: L10n;
  text?: L10n;
}

export interface ProductTheme {
  /** Stage gradient: center → edge */
  center: string;
  edge: string;
  accent: string;
  /** Text tone on the stage */
  tone: 'light' | 'dark';
}

export interface Product {
  id: string;
  slug: string;
  category: Category;
  /** Name exactly as printed on the packaging (not translated). */
  name: string;
  /** Brand line printed on the packaging. */
  line: 'A.S.I PRIME' | 'ASI PREMIUM';
  flavor: L10n;
  /** Net weight in grams — only where stated in the catalog. */
  weightG?: number;
  packaging: 'jar' | 'pack';
  image: { src: string; width: number; height: number };
  catalogPage: number;
  tagline: L10n;
  description: L10n;
  features: Feature[];
  /** Catalog states: no trans fats, no artificial colours, no preservatives. */
  freeFromClaims: boolean;
  theme: ProductTheme;
  decor: DecorKind;
  /** Extra search terms (any language / script). */
  keywords: string[];
}


/* ---------- shared catalog feature texts ---------- */
const certified: Feature = {
  icon: 'shield',
  title: { uz: 'Sertifikatlangan sifat', ru: 'Сертифицированное качество', en: 'Certified quality' },
  text: {
    uz: 'Xalqaro sifat standartlariga muvofiq ishlab chiqarilgan.',
    ru: 'Произведено в соответствии с международными стандартами качества.',
    en: 'Produced in accordance with international quality standards.',
  },
};
const forEveryone: Feature = {
  icon: 'people',
  title: { uz: 'Barcha uchun mos', ru: 'Подходит всем', en: 'Suitable for everyone' },
  text: {
    uz: 'Bolalar va kattalar uchun mazali va foydali gazak.',
    ru: 'Вкусный и полезный снек для детей и взрослых.',
    en: 'A tasty snack for children and adults alike.',
  },
};
const selectedKernels: Feature = {
  icon: 'grain',
  title: { uz: 'Tanlangan donalar', ru: 'Отборные зёрна', en: 'Selected kernels' },
  text: {
    uz: 'Faqat eng yaxshi sifatli makkajo‘xori donalaridan.',
    ru: 'Только из кукурузных зёрен лучшего качества.',
    en: 'Made only from the finest quality corn kernels.',
  },
};

export const products: Product[] = [
  /* ===================== SWEETS ===================== */
  {
    id: 'corn-balls-chocolate-100g',
    slug: 'premium-corn-balls-chocolate-100g',
    category: 'sweets',
    name: 'Premium Corn Balls Chocolate',
    line: 'A.S.I PRIME',
    flavor: { uz: 'Shokolad', ru: 'Шоколад', en: 'Chocolate' },
    weightG: 100,
    packaging: 'jar',
    image: { src: '/images/products/choc-jar-100.webp', width: 357, height: 865 },
    catalogPage: 2,
    tagline: { uz: 'Haqiqiy shokolad zavqi!', ru: 'Настоящее шоколадное удовольствие!', en: 'The true joy of chocolate!' },
    description: {
      uz: 'ASI Prime Premium makkajo‘xori shariklari shokolad ta’mi bilan — yuqori sifatli makkajo‘xori donalaridan tayyorlangan, tashqi qismi mazali shokolad bilan qoplangan yengil va to‘yimli gazak mahsulotidir. Har bir donachada yoqimli shirinlik, xushbo‘y hid va qarsildoq tuzilma mujassam.',
      ru: 'Кукурузные шарики ASI Prime Premium со вкусом шоколада — лёгкий и сытный снек из высококачественных кукурузных зёрен, покрытый снаружи вкусным шоколадом. В каждом шарике — приятная сладость, аромат и хрустящая текстура.',
      en: 'ASI Prime Premium corn balls with chocolate flavour — a light, satisfying snack made from high-quality corn kernels and coated in delicious chocolate. Every ball brings pleasant sweetness, a rich aroma and a crunchy texture.',
    },
    features: [
      {
        icon: 'grain',
        title: { uz: 'Yuqori sifatli makkajo‘xori donalari', ru: 'Высококачественные кукурузные зёрна', en: 'High-quality corn kernels' },
        text: {
          uz: 'Tanlangan va saralangan makkajo‘xori donalari ishlatilgan.',
          ru: 'Используются отобранные и отсортированные кукурузные зёрна.',
          en: 'Made with selected, sorted corn kernels.',
        },
      },
      {
        icon: 'flavor',
        title: { uz: 'Haqiqiy shokolad ta’mi', ru: 'Настоящий вкус шоколада', en: 'Real chocolate taste' },
        text: {
          uz: 'Boy va mazali shokolad ta’mi har bir donachada.',
          ru: 'Богатый, насыщенный вкус шоколада в каждом шарике.',
          en: 'A rich, delicious chocolate taste in every ball.',
        },
      },
      certified,
      {
        icon: 'people',
        title: { uz: 'Bolalar va kattalar uchun mos', ru: 'Для детей и взрослых', en: 'For children and adults' },
        text: {
          uz: 'Nonushta, oraliq payt yoki shirinlikka bo‘lgan ishtahani qondiradi.',
          ru: 'Для завтрака, перекуса или когда хочется сладкого.',
          en: 'Perfect for breakfast, a snack break or a sweet craving.',
        },
      },
    ],
    freeFromClaims: true,
    theme: { center: '#5e3118', edge: '#1a0b04', accent: '#d9a066', tone: 'light' },
    decor: 'chocolate',
    keywords: ['chocolate', 'choco', 'shokolad', 'шоколад', 'шоколадный', 'cocoa', 'kakao', 'какао', 'jar', 'banka', 'idish', 'банка', '100'],
  },
  {
    id: 'corn-balls-strawberry-100g',
    slug: 'premium-corn-balls-strawberry-100g',
    category: 'sweets',
    name: 'Premium Corn Balls Strawberry',
    line: 'A.S.I PRIME',
    flavor: { uz: 'Qulupnay', ru: 'Клубника', en: 'Strawberry' },
    weightG: 100,
    packaging: 'jar',
    image: { src: '/images/products/straw-jar-100.webp', width: 329, height: 858 },
    catalogPage: 3,
    tagline: { uz: 'Mevali lazzat, har kuni quvonch!', ru: 'Фруктовое наслаждение — радость каждый день!', en: 'Fruity delight, joy every day!' },
    description: {
      uz: 'ASI Prime Premium makkajo‘xori shariklari qulupnay ta’mi bilan — yuqori sifatli makkajo‘xori donalaridan tayyorlangan, tashqi qismi mazali qulupnay qatlami bilan qoplangan yengil va to‘yimli gazak mahsulotidir.',
      ru: 'Кукурузные шарики ASI Prime Premium со вкусом клубники — лёгкий и сытный снек из высококачественных кукурузных зёрен, покрытый снаружи вкусным клубничным слоем.',
      en: 'ASI Prime Premium corn balls with strawberry flavour — a light, satisfying snack made from high-quality corn kernels and coated with a delicious strawberry layer.',
    },
    features: [
      {
        icon: 'flavor',
        title: { uz: 'Yangi qulupnay ta’mi', ru: 'Свежий вкус клубники', en: 'Fresh strawberry taste' },
        text: {
          uz: 'Tabiiy qulupnay lazzati har bir donachada o‘z ifodasini topgan.',
          ru: 'Естественный клубничный вкус раскрывается в каждом шарике.',
          en: 'Natural strawberry flavour comes through in every ball.',
        },
      },
      {
        icon: 'leaf',
        title: { uz: 'Yengil va qarsildoq', ru: 'Лёгкие и хрустящие', en: 'Light and crunchy' },
        text: {
          uz: 'Og‘izda eriydi, yoqimli qarsildoq tuzilma bilan zavq bag‘ishlaydi.',
          ru: 'Тают во рту и радуют приятной хрустящей текстурой.',
          en: 'Melts in your mouth with a delightfully crunchy texture.',
        },
      },
      certified,
      forEveryone,
    ],
    freeFromClaims: true,
    theme: { center: '#d8423a', edge: '#5c0b10', accent: '#ffd6cc', tone: 'light' },
    decor: 'strawberry',
    keywords: ['strawberry', 'qulupnay', 'клубника', 'клубничный', 'berry', 'ягода', 'jar', 'banka', 'банка', '100'],
  },
  {
    id: 'corn-balls-caramel-100g',
    slug: 'premium-corn-balls-caramel-100g',
    category: 'sweets',
    name: 'Premium Corn Balls Caramel Flavored',
    line: 'A.S.I PRIME',
    flavor: { uz: 'Karamel', ru: 'Карамель', en: 'Caramel' },
    weightG: 100,
    packaging: 'jar',
    image: { src: '/images/products/caramel-jar-100.webp', width: 348, height: 870 },
    catalogPage: 4,
    tagline: { uz: 'Yoqimli karamel zavqi!', ru: 'Нежное карамельное удовольствие!', en: 'A delightful caramel treat!' },
    description: {
      uz: 'ASI Prime Premium makkajo‘xori shariklari karamel ta’mi bilan — tanlangan makkajo‘xori donalaridan tayyorlangan, tashqi qismi mayin karamel bilan qoplangan yengil va to‘yimli gazak mahsulotidir. Har bir donachada yoqimli shirinlik, mayinlik va qarsildoq tuzilma mujassam.',
      ru: 'Кукурузные шарики ASI Prime Premium со вкусом карамели — лёгкий и сытный снек из отборных кукурузных зёрен, покрытый снаружи нежной карамелью. В каждом шарике — приятная сладость, мягкость и хрустящая текстура.',
      en: 'ASI Prime Premium corn balls with caramel flavour — a light, satisfying snack made from selected corn kernels and coated in smooth caramel. Every ball combines pleasant sweetness, softness and a crunchy texture.',
    },
    features: [
      selectedKernels,
      {
        icon: 'flavor',
        title: { uz: 'Mayin karamel ta’mi', ru: 'Нежный вкус карамели', en: 'Smooth caramel taste' },
        text: {
          uz: 'Karamelning boy va yoqimli ta’mi har bir donachada.',
          ru: 'Богатый и приятный вкус карамели в каждом шарике.',
          en: 'The rich, pleasant taste of caramel in every ball.',
        },
      },
      {
        icon: 'shield',
        title: { uz: 'Sifatga kafolat', ru: 'Гарантия качества', en: 'Quality guarantee' },
        text: {
          uz: 'Zamonaviy texnologiyada, xalqaro standartlarga muvofiq ishlab chiqarilgan.',
          ru: 'Произведено по современной технологии в соответствии с международными стандартами.',
          en: 'Made with modern technology in line with international standards.',
        },
      },
      forEveryone,
    ],
    freeFromClaims: true,
    theme: { center: '#b4701f', edge: '#351904', accent: '#f6c983', tone: 'light' },
    decor: 'caramel',
    keywords: ['caramel', 'karamel', 'карамель', 'карамельный', 'toffee', 'iriska', 'ириска', 'jar', 'banka', 'банка', '100'],
  },
  {
    id: 'corn-balls-banana-100g',
    slug: 'premium-corn-balls-banana-100g',
    category: 'sweets',
    name: 'Premium Corn Balls Banana',
    line: 'A.S.I PRIME',
    flavor: { uz: 'Banan', ru: 'Банан', en: 'Banana' },
    weightG: 100,
    packaging: 'jar',
    image: { src: '/images/products/banana-jar-100.webp', width: 324, height: 855 },
    catalogPage: 5,
    tagline: { uz: 'Tabiiy banan ta’mi, har kuni kayfiyat bag‘ishlaydi!', ru: 'Натуральный вкус банана — хорошее настроение каждый день!', en: 'Natural banana taste for a good mood every day!' },
    description: {
      uz: 'ASI Prime Premium makkajo‘xori shariklari banan ta’mi bilan — tanlangan makkajo‘xori donalaridan tayyorlangan, tashqi qismi tabiiy banan ta’mli qoplangan yengil va to‘yimli gazak mahsulotidir. Har bir donachada yoqimli shirinlik, tabiiy meva hidi va qarsildoq tuzilma mujassam.',
      ru: 'Кукурузные шарики ASI Prime Premium со вкусом банана — лёгкий и сытный снек из отборных кукурузных зёрен с покрытием натурального бананового вкуса. В каждом шарике — приятная сладость, натуральный фруктовый аромат и хрустящая текстура.',
      en: 'ASI Prime Premium corn balls with banana flavour — a light, satisfying snack made from selected corn kernels with a natural banana-flavoured coating. Every ball brings pleasant sweetness, a natural fruity aroma and a crunchy texture.',
    },
    features: [
      {
        icon: 'leaf',
        title: { uz: 'Tabiiy banan ta’mi', ru: 'Натуральный вкус банана', en: 'Natural banana taste' },
        text: {
          uz: 'Tabiiy banan ekstrakti bilan boyitilgan mazali ta’m.',
          ru: 'Вкус, обогащённый натуральным банановым экстрактом.',
          en: 'A delicious taste enriched with natural banana extract.',
        },
      },
      selectedKernels,
      certified,
      forEveryone,
    ],
    freeFromClaims: true,
    theme: { center: '#ffe795', edge: '#dfae3e', accent: '#5a3208', tone: 'dark' },
    decor: 'banana',
    keywords: ['banana', 'banan', 'банан', 'банановый', 'jar', 'banka', 'банка', '100'],
  },
  {
    id: 'corn-balls-fresh-milk-60g',
    slug: 'premium-corn-balls-fresh-milk-60g',
    category: 'sweets',
    name: 'Premium Corn Balls Fresh Milk',
    line: 'A.S.I PRIME',
    flavor: { uz: 'Sut', ru: 'Молоко', en: 'Fresh Milk' },
    weightG: 60,
    packaging: 'pack',
    image: { src: '/images/products/milk-pack-60.webp', width: 360, height: 814 },
    catalogPage: 6,
    tagline: { uz: 'Tabiiy sut lazzati, har kuni zavqli boshlanish!', ru: 'Натуральный молочный вкус — приятное начало каждого дня!', en: 'Natural milk taste for a delightful start to every day!' },
    description: {
      uz: 'ASI Prime Premium Corn Balls Fresh Milk — tabiiy makkajo‘xori donasidan tayyorlangan yengil va havodor gazak. Mayin sut ta’mi har bir donachada uyg‘unlashgan holda sizga oila davrasida yoqimli lahzalar va quvvat bag‘ishlaydi.',
      ru: 'ASI Prime Premium Corn Balls Fresh Milk — лёгкий и воздушный снек из натуральных кукурузных зёрен. Нежный молочный вкус в каждом шарике дарит приятные моменты в семейном кругу и заряд энергии.',
      en: 'ASI Prime Premium Corn Balls Fresh Milk — a light, airy snack made from natural corn kernels. A gentle milk taste in every ball brings pleasant family moments and a boost of energy.',
    },
    features: [
      {
        icon: 'grain',
        title: { uz: 'Tabiiy va sifatli', ru: 'Натурально и качественно', en: 'Natural and high quality' },
        text: {
          uz: 'Tanlangan sifatli makkajo‘xori donalaridan tayyorlangan.',
          ru: 'Изготовлено из отборных качественных кукурузных зёрен.',
          en: 'Made from selected, high-quality corn kernels.',
        },
      },
      {
        icon: 'flavor',
        title: { uz: 'Mayin sut ta’mi', ru: 'Нежный молочный вкус', en: 'Gentle milk taste' },
        text: {
          uz: 'Tabiiy sut kukuni bilan boyitilgan maxsus formula.',
          ru: 'Особая рецептура, обогащённая натуральным сухим молоком.',
          en: 'A special recipe enriched with natural milk powder.',
        },
      },
      certified,
      {
        icon: 'people',
        title: { uz: 'Barcha uchun mos', ru: 'Подходит всем', en: 'Suitable for everyone' },
        text: {
          uz: 'Bolalar va kattalar uchun mazali va foydali tanlov.',
          ru: 'Вкусный и полезный выбор для детей и взрослых.',
          en: 'A tasty choice for children and adults alike.',
        },
      },
    ],
    freeFromClaims: true,
    theme: { center: '#ffffff', edge: '#c9def3', accent: '#1661b8', tone: 'dark' },
    decor: 'milk',
    keywords: ['milk', 'fresh milk', 'sut', 'молоко', 'молочный', 'сливки', 'pack', 'paket', 'qadoq', 'пакет', 'упаковка', '60'],
  },
  {
    id: 'corn-balls-chocolate-60g',
    slug: 'premium-corn-balls-chocolate-60g',
    category: 'sweets',
    name: 'Premium Corn Balls Chocolate',
    line: 'A.S.I PRIME',
    flavor: { uz: 'Shokolad', ru: 'Шоколад', en: 'Chocolate' },
    weightG: 60,
    packaging: 'pack',
    image: { src: '/images/products/choc-pack-60.webp', width: 394, height: 742 },
    catalogPage: 7,
    tagline: { uz: 'Haqiqiy shokolad zavqi!', ru: 'Настоящее шоколадное удовольствие!', en: 'The true joy of chocolate!' },
    description: {
      uz: 'ASI Prime Premium Corn Balls Chocolate — yuqori sifatli makkajo‘xori donalaridan tayyorlangan, tashqi qismi mazali shokolad bilan qoplangan yengil va to‘yimli gazak mahsulotidir. Har bir donachada yoqimli shirinlik, xushbo‘y hid va qarsildoq tuzilma mujassam.',
      ru: 'ASI Prime Premium Corn Balls Chocolate — лёгкий и сытный снек из высококачественных кукурузных зёрен, покрытый снаружи вкусным шоколадом. В каждом шарике — приятная сладость, аромат и хрустящая текстура.',
      en: 'ASI Prime Premium Corn Balls Chocolate — a light, satisfying snack made from high-quality corn kernels and coated in delicious chocolate. Every ball brings pleasant sweetness, a rich aroma and a crunchy texture.',
    },
    features: [
      selectedKernels,
      {
        icon: 'flavor',
        title: { uz: 'Haqiqiy shokolad ta’mi', ru: 'Настоящий вкус шоколада', en: 'Real chocolate taste' },
        text: {
          uz: 'Boy va yoqimli shokolad ta’mi har bir donachada.',
          ru: 'Богатый и приятный вкус шоколада в каждом шарике.',
          en: 'A rich, pleasant chocolate taste in every ball.',
        },
      },
      certified,
      forEveryone,
    ],
    freeFromClaims: true,
    theme: { center: '#f1f7fd', edge: '#b4d2ee', accent: '#5b2c12', tone: 'dark' },
    decor: 'chocolate-light',
    keywords: ['chocolate', 'choco', 'shokolad', 'шоколад', 'шоколадный', 'cocoa', 'kakao', 'какао', 'pack', 'paket', 'qadoq', 'пакет', 'упаковка', '60'],
  },

  /* ===================== SNACKS ===================== */
  {
    id: 'salami-supreme',
    slug: 'salami-supreme',
    category: 'snacks',
    name: 'Salami Supreme',
    line: 'ASI PREMIUM',
    flavor: { uz: 'Salami', ru: 'Салями', en: 'Salami' },
    packaging: 'pack',
    image: { src: '/images/products/salami.webp', width: 385, height: 527 },
    catalogPage: 8,
    tagline: { uz: 'Haqiqiy mazada, sifatda etalon!', ru: 'Настоящий вкус — эталон качества!', en: 'Real taste, the benchmark of quality!' },
    description: {
      uz: 'Boy va to‘yimli salami ta’mi, xushbo‘y ziravorlar bilan uyg‘unlashgan. Har bir sharlikda go‘shtning haqiqiy lazzati va qarsildoq zavq!',
      ru: 'Богатый, насыщенный вкус салями в гармонии с ароматными специями. В каждом шарике — настоящий мясной вкус и хрустящее удовольствие!',
      en: 'A rich, hearty salami taste in harmony with aromatic spices. Every ball delivers a genuine meaty flavour and a satisfying crunch!',
    },
    features: [
      { icon: 'flavor', title: { uz: 'Haqiqiy salami lazzati', ru: 'Настоящий вкус салями', en: 'Real salami flavour' } },
      { icon: 'fire', title: { uz: 'Yuqori haroratda qovurilgan', ru: 'Обжарено при высокой температуре', en: 'Roasted at high temperature' } },
      { icon: 'leaf', title: { uz: 'Sifatli va xavfsiz tarkib', ru: 'Качественный и безопасный состав', en: 'Quality, safe composition' } },
    ],
    freeFromClaims: false,
    theme: { center: '#7f2216', edge: '#1d0604', accent: '#ebbd6a', tone: 'light' },
    decor: 'salami',
    keywords: ['salami', 'салями', 'kolbasa', 'колбаса', 'meat', 'go‘sht', 'gosht', 'мясо', 'мясной', 'spicy', 'ziravor', 'специи'],
  },
  {
    id: 'sour-cream-onion-deluxe',
    slug: 'sour-cream-and-onion-deluxe',
    category: 'snacks',
    name: 'Sour Cream & Onion Deluxe',
    line: 'ASI PREMIUM',
    flavor: { uz: 'Smetana va piyoz', ru: 'Сметана и лук', en: 'Sour cream & onion' },
    packaging: 'pack',
    image: { src: '/images/products/sourcream.webp', width: 392, height: 524 },
    catalogPage: 8,
    tagline: { uz: 'Haqiqiy mazada, sifatda etalon!', ru: 'Настоящий вкус — эталон качества!', en: 'Real taste, the benchmark of quality!' },
    description: {
      uz: 'Mayin smetana va piyozning yoqimli ta’mi — yengil, aromatik va beqiyos! Nozik lazzat bilan har lahzani yanada mazali qiling.',
      ru: 'Приятный вкус нежной сметаны и лука — лёгкий, ароматный и неповторимый! Сделайте каждый момент вкуснее с утончённым вкусом.',
      en: 'The pleasant taste of smooth sour cream and onion — light, aromatic and unmatched! Make every moment tastier with a delicate flavour.',
    },
    features: [
      { icon: 'bowl', title: { uz: 'Smetana va piyoz aromati', ru: 'Аромат сметаны и лука', en: 'Sour cream & onion aroma' } },
      { icon: 'leaf', title: { uz: 'Tabiiy ziravorlar bilan', ru: 'С натуральными специями', en: 'With natural seasonings' } },
      { icon: 'shield', title: { uz: 'Sifatga kafolat', ru: 'Гарантия качества', en: 'Quality guarantee' } },
    ],
    freeFromClaims: false,
    theme: { center: '#2f5c1f', edge: '#081405', accent: '#ecd27d', tone: 'light' },
    decor: 'sourcream',
    keywords: ['sour cream', 'onion', 'smetana', 'piyoz', 'сметана', 'лук', 'зелень', 'herbs', 'ko‘kat', 'kokat', 'deluxe'],
  },
  {
    id: 'golden-cheese',
    slug: 'golden-cheese',
    category: 'snacks',
    name: 'Golden Cheese',
    line: 'ASI PREMIUM',
    flavor: { uz: 'Pishloq', ru: 'Сыр', en: 'Cheese' },
    packaging: 'pack',
    image: { src: '/images/products/cheese.webp', width: 397, height: 524 },
    catalogPage: 9,
    tagline: { uz: 'Har lazzat — o‘ziga xos, har bir ta’m — unutilmas zavq!', ru: 'Каждый вкус особенный, каждый — незабываемый!', en: 'Every flavour unique, every taste unforgettable!' },
    description: {
      uz: 'Pishloqning boy va to‘yimli ta’mi — qarsildoq tuzilma bilan birga. Har bir donachada chinakam lazzat!',
      ru: 'Богатый, насыщенный вкус сыра вместе с хрустящей текстурой. Настоящее удовольствие в каждом шарике!',
      en: 'The rich, hearty taste of cheese with a crunchy texture. Genuine delight in every ball!',
    },
    features: [
      { icon: 'flavor', title: { uz: 'Haqiqiy pishloq ta’mi', ru: 'Настоящий вкус сыра', en: 'Real cheese taste' } },
      { icon: 'leaf', title: { uz: 'Sifatli xomashyo', ru: 'Качественное сырьё', en: 'Quality raw materials' } },
      { icon: 'shield', title: { uz: 'Sifat va ta’m kafolati', ru: 'Гарантия качества и вкуса', en: 'Quality and taste guarantee' } },
    ],
    freeFromClaims: false,
    theme: { center: '#b77d1d', edge: '#241204', accent: '#ffd979', tone: 'light' },
    decor: 'cheese',
    keywords: ['cheese', 'pishloq', 'сыр', 'сырный', 'golden', 'oltin', 'золотой'],
  },
  {
    id: 'smoky-grill-bbq',
    slug: 'smoky-grill-bbq',
    category: 'snacks',
    name: 'Smoky Grill BBQ',
    line: 'ASI PREMIUM',
    flavor: { uz: 'Grill BBQ', ru: 'Гриль BBQ', en: 'Smoky grill BBQ' },
    packaging: 'pack',
    image: { src: '/images/products/bbq.webp', width: 401, height: 529 },
    catalogPage: 9,
    tagline: { uz: 'Har lazzat — o‘ziga xos, har bir ta’m — unutilmas zavq!', ru: 'Каждый вкус особенный, каждый — незабываемый!', en: 'Every flavour unique, every taste unforgettable!' },
    description: {
      uz: 'Grilda pishirilgan go‘shtning tutuni va maxsus BBQ ziravorlar aralashmasi — haqiqiy erkaklar tanlovi!',
      ru: 'Дымок мяса на гриле и особая смесь специй BBQ — выбор настоящих ценителей!',
      en: 'The smokiness of grilled meat and a special blend of BBQ seasonings — a bold choice for true grill lovers!',
    },
    features: [
      { icon: 'fire', title: { uz: 'Grill va BBQ mazzasi', ru: 'Вкус гриля и BBQ', en: 'Grill & BBQ flavour' } },
      { icon: 'smoke', title: { uz: 'Xushbo‘y tutun aromati', ru: 'Ароматный дымок', en: 'Fragrant smoky aroma' } },
      { icon: 'thumb', title: { uz: 'Barcha uchun zo‘r tanlov', ru: 'Отличный выбор для всех', en: 'A great choice for everyone' } },
    ],
    freeFromClaims: false,
    theme: { center: '#3f2316', edge: '#0a0604', accent: '#f2a948', tone: 'light' },
    decor: 'bbq',
    keywords: ['bbq', 'barbecue', 'барбекю', 'grill', 'gril', 'гриль', 'smoky', 'tutun', 'дым', 'копчёный', 'meat', 'go‘sht', 'мясо'],
  },
];


export const productsByCategory = (c: Category) => products.filter((p) => p.category === c);
export const getProductBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const productPath = (p: Product) => `/${p.category}/${p.slug}`;
export const productById = new Map(products.map((p) => [p.id, p]));
