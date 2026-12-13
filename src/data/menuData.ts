export type MenuCategory = 'burgers' | 'sides' | 'drinks';

export interface MenuItem {
  id: string;
  category: MenuCategory;
  name: string;
  tag?: string;
  description: string;
  priceToman: number;
  weightOrSize: string;
}

export interface BranchInfo {
  id: string;
  name: string;
  address: string;
  hours: string;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'jordan',
    name: 'شعبه جردن',
    address: 'تهران، بلوار نلسون ماندلا، نبش خیابان ناهید شرقی، پلاک ۱۴',
    hours: 'همه‌روزه ۱۲:۰۰ تا ۲۴:۰۰',
  },
  {
    id: 'fereshteh',
    name: 'شعبه فرشته',
    address: 'تهران، خیابان فرشته، مریم شرقی، مجموعه بوتیک برگر امبر و بان',
    hours: 'همه‌روزه ۱۲:۳۰ تا ۰۱:۰۰ بامداد',
  },
  {
    id: 'shahrak',
    name: 'شعبه شهرک غرب',
    address: 'تهران، شهرک غرب، بلوار دادمان، خیابان درختی، پلاک ۲۸',
    hours: 'همه‌روزه ۱۲:۰۰ تا ۲۴:۰۰',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'truffle',
    category: 'burgers',
    name: 'ترافل دابل اسمش',
    tag: 'پیشنهاد سرآشپز',
    description:
      'دو لایه گوشت تازه گوساله اسمش‌شده، پنیر چدار کهنه، قارچ کاراملی، سس ترافل سیاه و نان بریوش کرهٔ داغ.',
    priceToman: 465000,
    weightOrSize: '۲۲۰ گرم گوشت',
  },
  {
    id: 'classic',
    category: 'burgers',
    name: 'کلاسیک اسمش',
    description:
      'دابل پتی اسمش با لبه‌های برشته، دو ورقه چدار آمریکایی، پیاز تازه، خیارشور خانگی و سس مخصوص امبر.',
    priceToman: 385000,
    weightOrSize: '۲۰۰ گرم گوشت',
  },
  {
    id: 'bacon',
    category: 'burgers',
    name: 'بیکن دودی',
    description:
      'اسمش برگر با بیکن گوشت دودی روی چوب بلوط، پیاز کاراملی‌شده، پنیر گودا و سس باربیکیو دودی.',
    priceToman: 435000,
    weightOrSize: '۲۲۰ گرم گوشت',
  },
  {
    id: 'chicken',
    category: 'burgers',
    name: 'کریسپی چیکن',
    description:
      'فیله ران مرغ سوخاری ترد ادویه‌دار، کاهو کرانچ، خیارشور دست‌ساز و سس خردل عسلی در نان بریوش.',
    priceToman: 365000,
    weightOrSize: '۱۹۰ گرم مرغ',
  },
  {
    id: 'fire',
    category: 'burgers',
    name: 'آتشین هالوپینو',
    description:
      'دابل اسمش با فلفل هالوپینو کبابی، پنیر پپر جک، پیاز کریسپی و سس فلفل دودی تند.',
    priceToman: 410000,
    weightOrSize: '۲۰۰ گرم گوشت',
  },
  {
    id: 'garden',
    category: 'burgers',
    name: 'گاردن برگر',
    description:
      'پتی قارچ پورتوبلو و نخود برشته، پنیر هالومی گریل‌شده، آووکادو تازه، روکولا و سس ریحان لیمویی.',
    priceToman: 345000,
    weightOrSize: 'گیاهی دست‌ساز',
  },
  {
    id: 'truffle-fries',
    category: 'sides',
    name: 'سیب‌زمینی ترافل و پارمزان',
    description:
      'سیب‌زمینی پوست‌دار دوبار سرخ‌شده با روغن ترافل سفید، پارمزان رنده‌شده و جعفری تازه.',
    priceToman: 185000,
    weightOrSize: '۳۰۰ گرم',
  },
  {
    id: 'onion-rings',
    category: 'sides',
    name: 'حلقه‌های پیاز کریسپی',
    description:
      'پیاز شیرین سوخاری‌شده در خمیر طلایی و سبک همراه با دیپ سس مخصوص خانه.',
    priceToman: 165000,
    weightOrSize: '۸ عدد',
  },
  {
    id: 'cheese-fries',
    category: 'sides',
    name: 'سیب‌زمینی با سس چدار داغ',
    description:
      'سیب‌زمینی ترد آغشته به سس چدار غلیظ دست‌ساز و خرده‌بیکن برشته.',
    priceToman: 210000,
    weightOrSize: '۳۲۰ گرم',
  },
  {
    id: 'lemonade',
    category: 'drinks',
    name: 'لیموناد رزماری دودی',
    description:
      'آب لیموترش تازه شیراز، شربت نیشکر، برگ رزماری شعله‌دیده و سودا.',
    priceToman: 125000,
    weightOrSize: '۴۰۰ میلی‌لیتر',
  },
  {
    id: 'craft-cola',
    category: 'drinks',
    name: 'کولا دست‌ساز وانیلی',
    description:
      'کولا با عصاره ادویه‌های گرم، وانیل طبیعی و یخ کریستالی.',
    priceToman: 115000,
    weightOrSize: '۳۵۰ میلی‌لیتر',
  },
  {
    id: 'salted-shake',
    category: 'drinks',
    name: 'شیک کارامل نمکی',
    description:
      'بستنی وانیل دست‌ساز، سس کارامل برشته و نمک دریایی پولکی.',
    priceToman: 195000,
    weightOrSize: '۴۰۰ میلی‌لیتر',
  },
];

export const CONCIERGE_REPLIES: { label: string; answer: string }[] = [
  {
    label: 'شعب تهران',
    answer:
      'ما در سه شعبه جردن (نبش ناهید شرقی)، فرشته (مریم شرقی) و شهرک غرب (بلوار دادمان) میزبان شما هستیم.',
  },
  {
    label: 'پیشنهاد سرآشپز',
    answer:
      'ترافل دابل اسمش با دو لایه گوشت اسمش‌شده، قارچ کاراملی و سس ترافل سیاه محبوب‌ترین انتخاب مهمانان ماست.',
  },
  {
    label: 'ساعت کاری',
    answer:
      'شعب جردن و شهرک غرب همه‌روزه از ۱۲ تا ۲۴ و شعبه فرشته تا ساعت ۱ بامداد باز است.',
  },
  {
    label: 'ارسال آنلاین',
    answer:
      'سفارش‌های آنلاین در محدوده تهران ظرف ۳۰ تا ۴۵ دقیقه با بسته‌بندی حفظ حرارت ارسال می‌شوند.',
  },
];
