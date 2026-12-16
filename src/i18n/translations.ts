export type Language = "en" | "ar";

export const CATEGORY_TRANSLATIONS: Record<
  string,
  { name: string; description: string }
> = {
  "printers-office": {
    name: "الطابعات والمكاتب",
    description: "طابعات ليزر ولاسلكية وماسحات ضوئية ومستلزمات المكاتب الذكية.",
  },
  "smart-devices-security": {
    name: "الأجهزة الذكية والأمن",
    description: "كاميرات مراقبة ذكية وأقفال أبواب وأجهزة استشعار متصلة.",
  },
  "laptops-computers": {
    name: "اللابتوب والكمبيوتر",
    description: "أجهزة ألترا بوك ومحطات عمل محمولة وشاشات مكتبية فائقة الأداء.",
  },
  "mobiles-tablets": {
    name: "الهواتف والأجهزة اللوحية",
    description: "أحدث هواتف الجيل الخامس 5G والأجهزة اللوحية عالية الدقة.",
  },
  "headphones-speakers": {
    name: "السماعات ومكبرات الصوت",
    description: "سماعات عزل الضوضاء الاحترافية ومكبرات الصوت اللاسلكية.",
  },
  "tv-audio": {
    name: "التلفزيون والصوتيات",
    description: "شاشات 4K OLED وأنظمة المسرح المنزلي ومضخمات الصوت.",
  },
  "general-electronics": {
    name: "إلكترونيات عامة",
    description: "كاميرات احترافية وأدوات ذكية ومعدات تصوير متعددة الاستخدام.",
  },
  "watch-smart-fitness-bands": {
    name: "الساعات وأساور اللياقة",
    description: "ساعات ذكية وأساور تتبع الصحة واللياقة البدنية بدقة عالية.",
  },
  games: {
    name: "الألعاب",
    description: "وحدات تحكم احترافية وملحقات ألعاب عالية الاستجابة.",
  },
  "home-appliances": {
    name: "الأجهزة المنزلية",
    description: "منقيات هواء ذكية ومكانس روبوتية وحلول راحة المنزل.",
  },
  "kitchen-appliances": {
    name: "أجهزة المطبخ",
    description: "قلايات هوائية وماكينات قهوة وخلاطات ذكية للمطبخ العصري.",
  },
  "mobile-tablet-accessories": {
    name: "ملحقات الهواتف والتابلت",
    description: "أغطية حماية وشواحن سريعة وكابلات وحوامل أجهزة لوحية.",
  },
  "car-accessories": {
    name: "ملحقات السيارات",
    description: "حوامل هواتف مغناطيسية وشواحن سيارة وكاميرات قيادة.",
  },
};

export const PRODUCT_TRANSLATIONS: Record<
  string,
  { name: string; shortDescription: string; description: string }
> = {
  "el-101": {
    name: "هاتف AeroPhone 16 Pro تيتانيوم 256 جيجابايت",
    shortDescription:
      "هيكل من التيتانيوم، شاشة OLED بتردد 120Hz، ونظام كاميرا ثلاثي احترافي بدقة 48 ميجابكسل.",
    description:
      "مصمم لصنّاع المحتوى والأداء اليومي الفائق، يقدم AeroPhone 16 Pro معالجاً قوياً، وبطارية تدوم طوال اليوم، ونقل بيانات فائق السرعة عبر USB-C في إطار أنيق من التيتانيوم.",
  },
  "el-102": {
    name: "هاتف Google Pixel 9 Pro 5G سعة 256 جيجابايت",
    shortDescription:
      "تجربة أندرويد نقية مع التصوير الحاسوبي المتقدم وتحديثات نظام لمدة 7 سنوات.",
    description:
      "يجمع Pixel 9 Pro بين تقنيات الذكاء الاصطناعي المتطورة ونظام الكاميرا الثلاثي لالتقاط صور بألوان طبيعية دقيقة في مختلف ظروف الإضاءة.",
  },
  "el-103": {
    name: "هاتف OnePlus 13 5G سعة 512 جيجابايت",
    shortDescription:
      "شحن فائق السرعة بقوة 100 واط، بطارية 6000mAh، وبصريات Hasselblad.",
    description:
      "مصمم للسرعة والتحمل، يشحن OnePlus 13 من 1% إلى 100% في أقل من 30 دقيقة مع أداء حراري مستقر.",
  },
  "el-104": {
    name: "لابتوب Dell XPS 14 Studio شاشة OLED",
    shortDescription:
      "هيكل ألومنيوم متكامل، شاشة لمس 3.2K OLED، ذاكرة 32 جيجابايت، وسعة 1 تيرابايت SSD.",
    description:
      "لابتوب فائق النحافة مصمم للمهندسين والمصممين والمديرين الذين يبحثون عن أداء هادئ وشاشة OLED فائقة الدقة.",
  },
  "el-105": {
    name: "لابتوب HP Spectre x360 14 قابل للتحويل",
    shortDescription:
      "جهاز 2 في 1 بشاشة OLED، كاميرا ذكية 9 ميجابكسل، وبطارية تدوم حتى 16 ساعة.",
    description:
      "انتقل بسلاسة بين وضع اللابتوب والاستوديو والتابلت بفضل المفصلات الدقيقة ومكبرات الصوت الرباعية.",
  },
  "el-106": {
    name: "سماعة Anker Soundcore Space One Pro بعزل الضوضاء",
    shortDescription:
      "عزل ضوضاء نشط تكيفي من 4 مراحل، بطارية 60 ساعة، وصوت عالي الدقة LDAC.",
    description:
      "اعزل ضوضاء السفر والمكتب بفضل شريحة عزل الضوضاء المزدوجة ووسائد الأذن المريحة للاستخدام طوال اليوم.",
  },
  "el-107": {
    name: "سماعة JBL Tour One M2 اللاسلكية",
    shortDescription:
      "عزل ضوضاء تكيفي حقيقي مع صوت JBL المكاني وميزة Smart Ambient.",
    description:
      "مصممة لعشاق الصوتيات والمسافرين، مع 4 ميكروفونات لمكالمات فائقة الوضوح واتصال Bluetooth 5.3 متعدد النقاط.",
  },
  "el-108": {
    name: "سماعة Beats Studio Pro اللاسلكية مطفية",
    shortDescription:
      "صوت غير مضغوط عبر USB-C، وصوت مكاني مخصص مع تتبع حركة الرأس.",
    description:
      "منصة صوتية مخصصة تقدم صوتاً غنياً ومتوازناً مع توافق سلس مع أجهزة iOS وAndroid.",
  },
  "el-109": {
    name: "ساعة Garmin Epix Pro تيتانيوم الذكية",
    shortDescription:
      "شاشة AMOLED بزجاج الياقوت، نظام GPS متعدد النطاقات، بطارية 16 يوماً، ومصباح LED مدمج.",
    description:
      "مصممة للرياضيين والدقة اليومية، تجمع بين متانة التيتانيوم ومراقبة الصحة والنوم والجاهزية على مدار الساعة.",
  },
  "el-110": {
    name: "ساعة Huawei Watch GT 5 Pro سيراميك",
    shortDescription:
      "مراقبة صحية متقدمة TruSense، تخطيط القلب ECG، وبطارية تدوم 14 يوماً.",
    description:
      "مصنوعة من التيتانيوم والسيراميك وزجاج الياقوت المقاوم للخدش مع اقتران سلس مع iOS وAndroid.",
  },
  "el-111": {
    name: "كاميرا Lumix S9 بدون مرآة مع عدسة 35mm",
    shortDescription:
      "مستشعر إطار كامل 24.2 ميجابكسل، تثبيت خماسي المحاور، وفيديو بدقة 6K.",
    description:
      "مدمجة للتصوير اليومي وقوية بما يكفي لإنتاج الفيديو الاحترافي بدقة 4:2:2 10-bit.",
  },
  "el-112": {
    name: "كاميرا الجيب Powerology 4K لصنّاع المحتوى",
    shortDescription:
      "مانع اهتزاز ميكانيكي ثلاثي المحاور مع تصوير بطيء 4K 120fps.",
    description:
      "كاميرا جيب مستقرة مع شاشة OLED قابلة للطي ودعم الميكروفون اللاسلكي.",
  },
  "el-113": {
    name: "يد تحكم Logitech G Pro اللاسلكية للألعاب",
    shortDescription:
      "عصي تحكم Hall-Effect بدون انحراف، استجابة 1000Hz، وأزرار خلفية قابلة للبرمجة.",
    description:
      "مصممة للألعاب التنافسية على الكمبيوتر والمنصات بتقنية LIGHTSPEED منخفضة التأخير.",
  },
  "el-114": {
    name: "يد تحكم Green Lion Pro ثنائية الوضع",
    shortDescription:
      "محركات اهتزاز مزدوجة، جيروسكوب سداسي المحاور، وتوافق متعدد المنصات.",
    description:
      "قبضة مريحة بملمس مانع للانزلاق وأزرار سريعة الاستجابة لأجهزة PC وSwitch وiOS وAndroid.",
  },
  "el-115": {
    name: "أداة الطاقة متعددة الوظائف Porodo Lifestyle 6 في 1",
    shortDescription:
      "مفك دقيق لاسلكي ومنفاخ وأداة متعددة الاستخدامات مع شحن سريع USB-C.",
    description:
      "من الأكثر مبيعاً في إلكترو عُمان: أداة مدمجة عالية العزم للمهام المنزلية والسيارة والورشة.",
  },
  "el-116": {
    name: "غطاء حماية Beats 18 ProMax المقاوم للصدمات - أبيض مطفي",
    shortDescription:
      "حماية متينة متوافقة مع MagSafe مع حواف مرتفعة للكاميرا وبطانة ناعمة.",
    description:
      "مصمم للحماية من الصدمات دون زيادة الحجم مع مغناطيس MagSafe مدمج.",
  },
  "el-117": {
    name: "حامل الهاتف المغناطيسي للسيارة Brave BHL-57",
    shortDescription:
      "مغناطيس نيوديميوم N52 قوي مع مفصل كروي من الألومنيوم بزاوية 360 درجة.",
    description:
      "يثبت هاتفك الذكي بأمان على الطرق الوعرة مع سهولة التركيب بيد واحدة.",
  },
  "el-118": {
    name: "مكبر الصوت المنزلي الذكي Baseus Aeon 360",
    shortDescription:
      "صوت محيطي 360 درجة مع مركز تحكم Matter للمنزل الذكي واتصال Wi-Fi 6.",
    description:
      "تصميم أسطواني أنيق يقدم صوتاً عميقاً ونقياً ويعمل كمركز ربط لأجهزة المنزل الذكي.",
  },
  "el-119": {
    name: "منقي الهواء الذكي Anker PureAir HEPA-13",
    shortDescription:
      "فلترة HEPA H13 طبية مع مستشعر ليزر للغبار ووضع نوم هادئ 21dB.",
    description:
      "مصمم للغرف والاستوديوهات حتى 45 متر مربع لإزالة 99.97% من الغبار والملوثات.",
  },
};

export const ORDER_STATUS_AR: Record<string, string> = {
  "Order Placed": "تم استلام الطلب",
  Processing: "قيد التجهيز",
  Shipped: "تم الشحن",
  "Out for Delivery": "خارج للتوصيل",
  Delivered: "تم التوصيل",
};

export const UI_TEXT = {
  en: {
    topPromo: "Free delivery across Oman on orders over OMR 50.000",
    trackOrder: "Track Order",
    helpCenter: "Help Center",
    contact: "Contact",
    shop: "Shop",
    categories: "Categories",
    newArrivals: "New Arrivals",
    bestSellers: "Best Sellers",
    about: "About",
    searchPlaceholder: "Search smartphones, laptops...",
    searchMobilePlaceholder: "Search electronics, brands...",
    searchBtn: "Search",
    browseCategories: "Browse Categories",
    viewAllProducts: "View all products",
    noMatchingProducts: "No matching products found.",
    viewAllResultsFor: "View all results for",
    cart: "Cart",
    wishlist: "Wishlist",
    myAccount: "My Account",
    signIn: "Sign In",
    menuTitle: "Electro Menu",
    home: "Home",
    shopAllProducts: "Shop All Products",
    aboutUs: "About Us",
    contactUs: "Contact Us",
    faq: "FAQ",
    // Hero
    heroBadge: "2026 Flagship Collection",
    heroTitle: "Precision Tech for Everyday Life.",
    heroDesc:
      "Discover flagship smartphones, studio-grade audio, ultrabooks, and smart devices curated for performance, backed by official warranty across Oman.",
    shopNow: "Shop Now",
    exploreProducts: "Explore Products",
    // Sections
    shopByCategory: "Shop by Category",
    shopByCategoryDesc:
      "Explore curated electronics across eight essential departments.",
    allCategories: "All Categories",
    featuredProducts: "Featured Products",
    featuredProductsDesc:
      "Handpicked devices engineered for reliability and daily speed.",
    viewAll: "View All",
    promoBadge: "Studio Audio Event",
    promoTitle: "Pure Silence. Studio Clarity.",
    promoDesc:
      "Save up to 20% on adaptive active noise-cancelling headphones from Anker Soundcore, JBL, and Beats.",
    shopHeadphones: "Shop Headphones",
    newArrivalsDesc: "The latest releases freshly stocked at Electro Oman.",
    exploreNewArrivals: "Explore New Arrivals",
    bestSellersDesc: "Most-loved electronics trusted by customers nationwide.",
    shopBestSellers: "Shop Best Sellers",
    whyChooseTitle: "Why Choose Electro",
    whyChooseDesc:
      "Built around authentic hardware, transparent pricing in OMR, and dependable local service.",
    trustItems: [
      {
        title: "Free Shipping",
        description:
          "Complimentary delivery across Oman on orders over OMR 50.",
      },
      {
        title: "Secure Payments",
        description:
          "Encrypted gateway checkout and Cash on Delivery options.",
      },
      {
        title: "Genuine Products",
        description:
          "100% authentic electronics with official brand warranty.",
      },
      {
        title: "Easy Returns",
        description: "Hassle-free 14-day return and exchange policy.",
      },
      {
        title: "Customer Support",
        description: "Dedicated Oman-based specialists ready to assist daily.",
      },
    ],
    // Newsletter
    newsletterBadge: "Newsletter",
    newsletterTitle: "Stay Ahead with Electro",
    newsletterDesc:
      "Get early access to flagship launches, seasonal offers in Oman, and curated tech drops.",
    newsletterPlaceholder: "Enter your email address",
    subscribe: "Subscribe",
    newsletterError: "Please enter a valid email address.",
    newsletterSuccess:
      "You're subscribed. Watch your inbox for new arrivals and exclusive offers.",
    // Product Card
    inStock: "In Stock",
    onlyLeft: "Only {count} left",
    outOfStock: "Out of Stock",
    newBadge: "New",
    addToCart: "Add to Cart",
    added: "Added",
    unavailable: "Unavailable",
    savePercent: "Save {percent}%",
    reviewsLabel: "reviews",
    viewFullSpecs: "View Full Specifications",
    // Footer
    footerDesc:
      "Discover flagship smartphones, precision laptops, studio audio, and everyday electronics in Oman with official warranty and fast delivery.",
    footerAddress: "Al Qurum Commercial Center, Muscat, Oman",
    quickLinks: "Quick Links",
    shopAll: "Shop All",
    shoppingCart: "Shopping Cart",
    checkout: "Checkout",
    customerSupport: "Customer Support",
    trackYourOrder: "Track Your Order",
    faqFull: "Frequently Asked Questions",
    aboutElectro: "About Electro",
    contactSupport: "Contact Support",
    acceptedPayments: "Accepted Payment Methods",
    cod: "Cash on Delivery",
    copyright: "© 2026 Electro. All Rights Reserved.",
    // Shop / Filters
    shopTitle: "Shop All Electronics",
    shopDesc:
      "Explore our full 2026 catalog of authentic electronics, backed by official warranty and fast delivery across Oman.",
    filters: "Filters",
    showing: "Showing",
    productsCountLabel: "products",
    filterKeywordPlaceholder: "Filter by keyword...",
    sortFeatured: "Sort: Featured",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    sortRating: "Top Rated",
    sortNewest: "Newest Arrivals",
    collection: "Collection",
    all: "All",
    category: "Category",
    allCategoriesOpt: "All Categories",
    maxPrice: "Max Price",
    brand: "Brand",
    inStockOnly: "In Stock Only",
    resetFilters: "Reset Filters",
    noMatchingTitle: "No matching products found",
    noMatchingDesc:
      "Try adjusting your price range, clearing brand filters, or searching with a different keyword.",
    clearAllFilters: "Clear All Filters",
    searchTitle: "Search Products",
    searchTitleQuery: 'Search: "{query}"',
    searchDesc:
      "Search across smartphones, laptops, audio, wearables, gaming, and accessories.",
    searchDescQuery:
      'Showing electronics matching "{query}". Refine by category, brand, or price below.',
    // Product Details
    available: "available",
    currentlyOutOfStock: "Currently Out of Stock",
    customerReviewsCount: "customer reviews",
    addedToCart: "Added to Cart",
    fastOmanDelivery: "Fast Oman Delivery",
    freeOver50: "Free on orders over OMR 50.000",
    officialWarranty: "Official Warranty",
    genuineHardware: "100% genuine sealed hardware",
    techSpecs: "Technical Specifications",
    customerReviews: "Customer Reviews",
    noReviewsYet: "No reviews yet. Be the first to review this product.",
    writeReview: "Write a Review",
    yourName: "Your Name",
    enterYourName: "Enter your name",
    rating: "Rating",
    reviewTitle: "Review Title",
    summarizeExp: "Summarize your experience",
    yourReview: "Your Review",
    shareExp: "Share what you liked about build quality, performance, or delivery...",
    reviewError: "Please fill in your name, review title, and comment.",
    submitReview: "Submit Review",
    relatedProducts: "Related Products",
    recentlyViewed: "Recently Viewed",
    // Wishlist
    myWishlist: "My Wishlist",
    itemsSavedForLater: "saved for later.",
    itemSingular: "item",
    itemsPlural: "items",
    addAllToCart: "Add All to Cart",
    clearWishlist: "Clear Wishlist",
    wishlistEmptyTitle: "Your wishlist is empty",
    wishlistEmptyDesc:
      "Tap the heart icon on any product to save it here and compare devices later.",
    // Cart
    cartDesc: "Review your items before proceeding to checkout.",
    clearCart: "Clear Cart",
    addMoreFreeShipping: "Add {amount} more for complimentary delivery across Oman.",
    unlockedFreeDelivery: "You have unlocked Free Delivery!",
    orderSummary: "Order Summary",
    subtotal: "Subtotal",
    delivery: "Delivery",
    free: "Free",
    total: "Total",
    proceedToCheckout: "Proceed to Checkout",
    continueShopping: "Continue Shopping",
    cartEmptyTitle: "Your shopping cart is empty",
    cartEmptyDesc:
      "Browse our latest smartphones, laptops, and audio gear to get started.",
    startShopping: "Start Shopping",
    // Checkout
    checkoutDesc:
      "Complete your shipping details and choose your preferred payment method.",
    shippingInfo: "Shipping Information",
    fullNameReq: "Full Name *",
    emailReq: "Email Address *",
    phoneReq: "Phone Number *",
    cityRegion: "City / Region",
    streetAddressReq: "Street Address / Way & Villa *",
    paymentMethod: "Payment Method",
    codTitle: "Cash on Delivery (COD)",
    codDesc: "Pay in cash or mobile POS when your order arrives at your door.",
    cardGatewayTitle: "Online Card Gateway (OmanNet / Visa / Mastercard)",
    cardGatewayDesc:
      "Processed via encrypted server-side payment gateway redirect. Card details are never stored in browser storage.",
    checkoutError: "Please complete all required shipping fields.",
    placeOrder: "Place Order",
    delivery13Days: "1–3 Day Delivery",
    orderConfirmed: "Order Confirmed",
    orderConfirmedDesc:
      "Thank you, {name}. Your order {id} has been registered for delivery to {city}.",
    gatewayNote:
      "Online Gateway Note: In production, this step redirects to your configured server-side payment gateway session (e.g. OmanNet / Stripe) without storing card credentials in the browser.",
    orderNumber: "Order Number",
    estimatedDelivery: "Estimated Delivery",
    totalAmount: "Total Amount",
    // Account & Login
    signInAccountTitle: "Sign in to Your Electro Account",
    signInAccountDesc:
      "Access your saved shipping details, view past orders, and manage your wishlist.",
    signInRegister: "Sign In / Register",
    welcomeUser: "Welcome, {name}",
    signOut: "Sign Out",
    accountDetails: "Account Details",
    fullName: "Full Name",
    emailAddress: "Email Address",
    phone: "Phone",
    city: "City",
    address: "Address",
    saveChanges: "Save Changes",
    savedWishlistItems: "Saved Wishlist Items",
    recentOrders: "Recent Orders",
    deliveryTo: "Delivery to",
    createAccount: "Create Account",
    welcomeBack: "Welcome Back",
    joinElectro: "Join Electro",
    loginDesc: "Sign in to manage orders, addresses, and wishlist.",
    registerDesc: "Create an account for faster checkout and order tracking.",
    password: "Password",
    loginError: "Please enter your email and password.",
    registerNameError: "Please enter your full name.",
    // About
    aboutBadge: "About Electro",
    aboutTitle: "Modern Tech, Built on Trust.",
    aboutP1:
      "Electro was founded in Muscat with a clear purpose: to make flagship electronics, mobile accessories, and smart home hardware effortless to discover and dependable to own across Oman.",
    aboutP2:
      "From Apple, Dell, Garmin, and JBL to everyday power and mobility gear from Anker, Porodo, and Baseus, we pair curated hardware with responsive local support.",
    exploreCatalog: "Explore Catalog",
    contactOurTeam: "Contact Our Team",
    aboutPillars: [
      {
        title: "100% Genuine Hardware",
        text: "Every device is sourced directly from authorized regional distributors with verifiable serial numbers and official warranty.",
      },
      {
        title: "Curated 2026 Lineup",
        text: "We filter out clutter and stock only high-reliability smartphones, ultrabooks, audio gear, and smart home essentials.",
      },
      {
        title: "Transparent OMR Pricing",
        text: "Clear pricing in Omani Rial with zero hidden fees, fast nationwide shipping, and straightforward 14-day returns.",
      },
      {
        title: "Oman-Wide Reach",
        text: "Same-day dispatch in Muscat and reliable 1–3 day courier delivery to Salalah, Sohar, Nizwa, Sur, and beyond.",
      },
    ],
    // Contact
    contactBadge: "Customer Care",
    contactTitle: "Contact Electro",
    contactDesc:
      "Have a question about an order, product compatibility, or warranty claim? Reach our Muscat support team directly.",
    contactInfoCards: [
      {
        title: "Showroom & Pickup",
        detail: "Al Qurum Commercial Center, Muscat, Sultanate of Oman",
      },
      { title: "Phone Support", detail: "+968 2456 7890" },
      { title: "Email", detail: "electro@example.com" },
      {
        title: "Working Hours",
        detail: "Saturday – Thursday: 9:00 AM – 9:00 PM",
      },
    ],
    messageReceived: "Message Received",
    messageReceivedDesc:
      "Thank you for contacting Electro. A specialist will reply to your email within one business day.",
    sendAnother: "Send Another Message",
    sendMessageTitle: "Send a Message",
    subject: "Subject",
    subjectPlaceholder: "Order inquiry, warranty, or product question",
    messageReq: "Message *",
    messagePlaceholder: "How can we help?",
    contactError: "Please fill in your name, email, and message.",
    sendMessageBtn: "Send Message",
    // FAQ
    faqBadge: "Help Center",
    faqTitle: "Frequently Asked Questions",
    faqDesc:
      "Answers to common questions about shipping, warranty coverage, payments, and returns.",
    stillNeedHelp: "Still need assistance?",
    muscatTeamHelp: "Our Muscat support team is happy to help.",
    faqs: [
      {
        q: "How fast is delivery across Oman?",
        a: "Orders placed before 2:00 PM in Muscat are eligible for same-day or next-day delivery. Deliveries to Salalah, Sohar, Nizwa, Sur, and other governorates arrive within 1–3 business days.",
      },
      {
        q: "When do I qualify for free shipping?",
        a: "All orders totaling OMR 50.000 or more qualify for complimentary delivery across Oman. Orders below OMR 50.000 carry a flat OMR 2.500 delivery fee.",
      },
      {
        q: "Are all electronics covered by an official warranty?",
        a: "Yes. Every smartphone, laptop, smartwatch, camera, and audio device sold on Electro is 100% genuine, factory-sealed, and backed by an official 1-year or 2-year warranty.",
      },
      {
        q: "What is your return and exchange policy?",
        a: "You may request a return or exchange within 14 days of delivery provided the item is unused, in its original sealed packaging, and accompanied by your Electro invoice.",
      },
      {
        q: "How can I track my order?",
        a: "Visit our Track Order page and enter your Electro Order ID (for example, ELC-2026-8492) to view live dispatch and delivery milestones.",
      },
      {
        q: "Which payment methods are accepted?",
        a: "We support Cash on Delivery (COD) across Oman as well as secure server-side Online Card Gateway payments (OmanNet, Visa, and Mastercard).",
      },
    ],
    // Track Order
    liveStatus: "Live Status",
    trackOrderTitle: "Track Your Order",
    trackOrderDesc:
      "Enter your Electro Order ID (e.g. ELC-2026-8492) to check current delivery progress.",
    enterOrderIdPlaceholder: "Enter Order ID (e.g. ELC-2026-8492)",
    deliveryDestination: "Delivery Destination",
    orderItems: "Order Items",
    orderNotFound: "Order not found",
    orderNotFoundDesc:
      'No order matched "{id}". Try ELC-2026-8492 or check your order confirmation number.',
  },
  ar: {
    topPromo: "توصيل مجاني في جميع أنحاء عُمان للطلبات فوق 50.000 ر.ع.",
    trackOrder: "تتبع الطلب",
    helpCenter: "مركز المساعدة",
    contact: "اتصل بنا",
    shop: "المتجر",
    categories: "التصنيفات",
    newArrivals: "وصل حديثاً",
    bestSellers: "الأكثر مبيعاً",
    about: "من نحن",
    searchPlaceholder: "ابحث عن الهواتف، اللابتوب...",
    searchMobilePlaceholder: "ابحث عن الإلكترونيات والماركات...",
    searchBtn: "بحث",
    browseCategories: "تصفح التصنيفات",
    viewAllProducts: "عرض جميع المنتجات",
    noMatchingProducts: "لم يتم العثور على منتجات مطابقة.",
    viewAllResultsFor: "عرض جميع النتائج لـ",
    cart: "السلة",
    wishlist: "المفضلة",
    myAccount: "حسابي",
    signIn: "تسجيل الدخول",
    menuTitle: "قائمة إلكترو",
    home: "الرئيسية",
    shopAllProducts: "تسوق جميع المنتجات",
    aboutUs: "من نحن",
    contactUs: "اتصل بنا",
    faq: "الأسئلة الشائعة",
    // Hero
    heroBadge: "تشكيلة 2026 الرائدة",
    heroTitle: "تقنية دقيقة لحياتك اليومية.",
    heroDesc:
      "اكتشف أحدث الهواتف الذكية، الصوتيات الاحترافية، أجهزة اللابتوب فائقة الأداء، والأجهزة الذكية المختارة بعناية مع ضمان رسمي في عُمان.",
    shopNow: "تسوق الآن",
    exploreProducts: "استكشف المنتجات",
    // Sections
    shopByCategory: "تسوق حسب التصنيف",
    shopByCategoryDesc:
      "استكشف إلكترونيات مختارة عبر ثمانية أقسام رئيسية.",
    allCategories: "جميع التصنيفات",
    featuredProducts: "منتجات مميزة",
    featuredProductsDesc:
      "أجهزة منتقاة بعناية مصممة للاعتمادية والسرعة اليومية.",
    viewAll: "عرض الكل",
    promoBadge: "عروض الصوتيات الاحترافية",
    promoTitle: "هدوء نقي. وضوح استوديو.",
    promoDesc:
      "وفّر حتى 20% على سماعات عزل الضوضاء النشط من Anker Soundcore وJBL وBeats.",
    shopHeadphones: "تسوق السماعات",
    newArrivalsDesc: "أحدث الإصدارات التي وصلت حديثاً إلى إلكترو عُمان.",
    exploreNewArrivals: "استكشف الواصل حديثاً",
    bestSellersDesc: "الأجهزة الأكثر طلباً وموثوقية لدى عملائنا في السلطنة.",
    shopBestSellers: "تسوق الأكثر مبيعاً",
    whyChooseTitle: "لماذا تختار إلكترو",
    whyChooseDesc:
      "أجهزة أصلية مضمونة، تسعير شفاف بالريال العُماني، وخدمة محلية موثوقة.",
    trustItems: [
      {
        title: "شحن مجاني",
        description: "توصيل مجاني في جميع أنحاء عُمان للطلبات فوق 50 ر.ع.",
      },
      {
        title: "دفع آمن",
        description: "بوابة دفع مشفرة وخيار الدفع عند الاستلام.",
      },
      {
        title: "منتجات أصلية",
        description: "إلكترونيات أصلية 100% مع ضمان العلامة التجارية الرسمي.",
      },
      {
        title: "إرجاع سهل",
        description: "سياسة استبدال وإرجاع ميسرة خلال 14 يوماً.",
      },
      {
        title: "دعم العملاء",
        description: "فريق متخصص في عُمان جاهز لمساعدتك يومياً.",
      },
    ],
    // Newsletter
    newsletterBadge: "النشرة البريدية",
    newsletterTitle: "كن على اطلاع دائم مع إلكترو",
    newsletterDesc:
      "احصل على وصول مبكر لأحدث الإطلاقات والعروض الموسمية في عُمان.",
    newsletterPlaceholder: "أدخل بريدك الإلكتروني",
    subscribe: "اشترك الآن",
    newsletterError: "يرجى إدخال بريد إلكتروني صحيح.",
    newsletterSuccess:
      "تم اشتراكك بنجاح. ترقب أحدث المنتجات والعروض الحصرية في بريدك.",
    // Product Card
    inStock: "متوفر",
    onlyLeft: "متبقي {count} فقط",
    outOfStock: "غير متوفر",
    newBadge: "جديد",
    addToCart: "أضف إلى السلة",
    added: "تمت الإضافة",
    unavailable: "غير متاح",
    savePercent: "خصم {percent}%",
    reviewsLabel: "تقييم",
    viewFullSpecs: "عرض المواصفات الكاملة",
    // Footer
    footerDesc:
      "اكتشف الهواتف الرائدة وأجهزة اللابتوب والصوتيات والإلكترونيات اليومية في عُمان مع ضمان رسمي وتوصيل سريع.",
    footerAddress: "مركز القرم التجاري، مسقط، سلطنة عُمان",
    quickLinks: "روابط سريعة",
    shopAll: "تسوق الكل",
    shoppingCart: "سلة التسوق",
    checkout: "إتمام الطلب",
    customerSupport: "خدمة العملاء",
    trackYourOrder: "تتبع طلبك",
    faqFull: "الأسئلة الشائعة",
    aboutElectro: "عن إلكترو",
    contactSupport: "تواصل مع الدعم",
    acceptedPayments: "طرق الدفع المقبولة",
    cod: "الدفع عند الاستلام",
    copyright: "© 2026 إلكترو. جميع الحقوق محفوظة.",
    // Shop / Filters
    shopTitle: "تسوق جميع الإلكترونيات",
    shopDesc:
      "تصفح كتالوج 2026 الكامل من الإلكترونيات الأصلية بضمان رسمي وتوصيل سريع في عُمان.",
    filters: "التصفية",
    showing: "عرض",
    productsCountLabel: "منتج",
    filterKeywordPlaceholder: "تصفية بكلمة مفتاحية...",
    sortFeatured: "الترتيب: المميزة",
    sortPriceAsc: "السعر: من الأقل إلى الأعلى",
    sortPriceDesc: "السعر: من الأعلى إلى الأقل",
    sortRating: "الأعلى تقييماً",
    sortNewest: "الأحدث وصولاً",
    collection: "المجموعة",
    all: "الكل",
    category: "التصنيف",
    allCategoriesOpt: "جميع التصنيفات",
    maxPrice: "الحد الأقصى للسعر",
    brand: "العلامة التجارية",
    inStockOnly: "المتوفر فقط",
    resetFilters: "إعادة ضبط الفلاتر",
    noMatchingTitle: "لم يتم العثور على منتجات مطابقة",
    noMatchingDesc:
      "جرّب تعديل نطاق السعر أو إزالة فلاتر العلامة التجارية أو البحث بكلمة أخرى.",
    clearAllFilters: "مسح جميع الفلاتر",
    searchTitle: "البحث عن المنتجات",
    searchTitleQuery: 'نتائج البحث: "{query}"',
    searchDesc:
      "ابحث في الهواتف الذكية واللابتوب والصوتيات والساعات الذكية والألعاب والإكسسوارات.",
    searchDescQuery:
      'عرض الإلكترونيات المطابقة لـ "{query}". يمكنك التصفية حسب التصنيف أو العلامة أو السعر أدناه.',
    // Product Details
    available: "متوفر",
    currentlyOutOfStock: "غير متوفر حالياً",
    customerReviewsCount: "تقييم العملاء",
    addedToCart: "تمت الإضافة إلى السلة",
    fastOmanDelivery: "توصيل سريع داخل عُمان",
    freeOver50: "مجاني للطلبات فوق 50.000 ر.ع.",
    officialWarranty: "ضمان رسمي",
    genuineHardware: "أجهزة أصلية مختومة 100%",
    techSpecs: "المواصفات التقنية",
    customerReviews: "آراء العملاء",
    noReviewsYet: "لا توجد تقييمات بعد. كن أول من يقيّم هذا المنتج.",
    writeReview: "أضف تقييمك",
    yourName: "الاسم",
    enterYourName: "أدخل اسمك",
    rating: "التقييم",
    reviewTitle: "عنوان التقييم",
    summarizeExp: "لخّص تجربتك",
    yourReview: "تقييمك",
    shareExp: "شاركنا رأيك في الجودة أو الأداء أو التوصيل...",
    reviewError: "يرجى تعبئة الاسم وعنوان التقييم والتعليق.",
    submitReview: "إرسال التقييم",
    relatedProducts: "منتجات ذات صلة",
    recentlyViewed: "شوهدت مؤخراً",
    // Wishlist
    myWishlist: "قائمة المفضلة",
    itemsSavedForLater: "محفوظة لوقت لاحق.",
    itemSingular: "منتج",
    itemsPlural: "منتجات",
    addAllToCart: "إضافة الكل للسلة",
    clearWishlist: "مسح المفضلة",
    wishlistEmptyTitle: "قائمة المفضلة فارغة",
    wishlistEmptyDesc:
      "اضغط على أيقونة القلب في أي منتج لحفظه هنا ومقارنته لاحقاً.",
    // Cart
    cartDesc: "راجع منتجاتك قبل المتابعة إلى إتمام الطلب.",
    clearCart: "إفراغ السلة",
    addMoreFreeShipping:
      "أضف {amount} للحصول على توصيل مجاني في جميع أنحاء عُمان.",
    unlockedFreeDelivery: "لقد حصلت على توصيل مجاني!",
    orderSummary: "ملخص الطلب",
    subtotal: "المجموع الفرعي",
    delivery: "التوصيل",
    free: "مجاني",
    total: "الإجمالي",
    proceedToCheckout: "المتابعة لإتمام الطلب",
    continueShopping: "مواصلة التسوق",
    cartEmptyTitle: "سلة التسوق فارغة",
    cartEmptyDesc:
      "تصفح أحدث الهواتف وأجهزة اللابتوب والصوتيات للبدء.",
    startShopping: "ابدأ التسوق",
    // Checkout
    checkoutDesc: "أكمل بيانات الشحن واختر طريقة الدفع المناسبة.",
    shippingInfo: "بيانات الشحن",
    fullNameReq: "الاسم الكامل *",
    emailReq: "البريد الإلكتروني *",
    phoneReq: "رقم الهاتف *",
    cityRegion: "المدينة / الولاية",
    streetAddressReq: "العنوان / السكة والمنزل *",
    paymentMethod: "طريقة الدفع",
    codTitle: "الدفع عند الاستلام",
    codDesc: "ادفع نقداً أو عبر جهاز الدفع عند وصول الطلب إلى باب منزلك.",
    cardGatewayTitle: "بوابة الدفع الإلكتروني (OmanNet / Visa / Mastercard)",
    cardGatewayDesc:
      "تتم المعالجة عبر بوابة دفع مشفرة من جهة الخادم. لا يتم حفظ بيانات البطاقة في المتصفح مطلقاً.",
    checkoutError: "يرجى إكمال جميع حقول الشحن المطلوبة.",
    placeOrder: "تأكيد الطلب",
    delivery13Days: "توصيل خلال 1–3 أيام",
    orderConfirmed: "تم تأكيد الطلب",
    orderConfirmedDesc:
      "شكراً لك، {name}. تم تسجيل طلبك رقم {id} للتوصيل إلى {city}.",
    gatewayNote:
      "ملاحظة بوابة الدفع: في بيئة الإنتاج، يتم توجيهك إلى جلسة الدفع الآمنة (مثل OmanNet أو Stripe) دون حفظ أي بيانات بطاقة في المتصفح.",
    orderNumber: "رقم الطلب",
    estimatedDelivery: "موعد التوصيل المتوقع",
    totalAmount: "المبلغ الإجمالي",
    // Account & Login
    signInAccountTitle: "سجّل الدخول إلى حسابك في إلكترو",
    signInAccountDesc:
      "اطلع على عناوين الشحن المحفوظة وسجل الطلبات وإدارة المفضلة.",
    signInRegister: "تسجيل الدخول / إنشاء حساب",
    welcomeUser: "مرحباً، {name}",
    signOut: "تسجيل الخروج",
    accountDetails: "بيانات الحساب",
    fullName: "الاسم الكامل",
    emailAddress: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    city: "المدينة",
    address: "العنوان",
    saveChanges: "حفظ التغييرات",
    savedWishlistItems: "المنتجات المحفوظة في المفضلة",
    recentOrders: "الطلبات الأخيرة",
    deliveryTo: "التوصيل إلى",
    createAccount: "إنشاء حساب",
    welcomeBack: "مرحباً بعودتك",
    joinElectro: "انضم إلى إلكترو",
    loginDesc: "سجّل الدخول لإدارة طلباتك وعناوينك وقائمة المفضلة.",
    registerDesc: "أنشئ حساباً لتجربة شراء أسرع وتتبع سهل للطلبات.",
    password: "كلمة المرور",
    loginError: "يرجى إدخال البريد الإلكتروني وكلمة المرور.",
    registerNameError: "يرجى إدخال الاسم الكامل.",
    // About
    aboutBadge: "عن إلكترو",
    aboutTitle: "تقنية حديثة مبنية على الثقة.",
    aboutP1:
      "تأسست إلكترو في مسقط برؤية واضحة: تسهيل اقتناء أحدث الإلكترونيات الرائدة وإكسسوارات الهواتف وأجهزة المنزل الذكي في جميع أنحاء سلطنة عُمان.",
    aboutP2:
      "من Apple وDell وGarmin وJBL إلى حلول الطاقة والتنقل من Anker وPorodo وBaseus، نجمع بين الأجهزة المختارة والدعم المحلي السريع.",
    exploreCatalog: "استكشف الكتالوج",
    contactOurTeam: "تواصل مع فريقنا",
    aboutPillars: [
      {
        title: "أجهزة أصلية 100%",
        text: "جميع الأجهزة مستوردة من الموزعين المعتمدين بأرقام تسلسلية قابلة للتحقق وضمان رسمي.",
      },
      {
        title: "تشكيلة 2026 المختارة",
        text: "ننتقي الهواتف وأجهزة اللابتوب والصوتيات والمنزل الذكي الأعلى موثوقية.",
      },
      {
        title: "تسعير شفاف بالريال العُماني",
        text: "أسعار واضحة دون رسوم مخفية مع شحن سريع وإرجاع ميسر خلال 14 يوماً.",
      },
      {
        title: "تغطية شاملة لعُمان",
        text: "شحن في نفس اليوم داخل مسقط وتوصيل موثوق خلال 1–3 أيام إلى صلالة وصحار ونزوى وصور.",
      },
    ],
    // Contact
    contactBadge: "خدمة العملاء",
    contactTitle: "تواصل مع إلكترو",
    contactDesc:
      "هل لديك استفسار حول طلب أو توافق منتج أو ضمان؟ تواصل مع فريق الدعم في مسقط مباشرة.",
    contactInfoCards: [
      {
        title: "المعرض والاستلام",
        detail: "مركز القرم التجاري، مسقط، سلطنة عُمان",
      },
      { title: "الدعم الهاتفي", detail: "+968 2456 7890" },
      { title: "البريد الإلكتروني", detail: "electro@example.com" },
      {
        title: "ساعات العمل",
        detail: "السبت – الخميس: 9:00 صباحاً – 9:00 مساءً",
      },
    ],
    messageReceived: "تم استلام رسالتك",
    messageReceivedDesc:
      "شكراً لتواصلك مع إلكترو. سيرد عليك أحد المختصين خلال يوم عمل واحد.",
    sendAnother: "إرسال رسالة أخرى",
    sendMessageTitle: "أرسل رسالة",
    subject: "الموضوع",
    subjectPlaceholder: "استفسار عن طلب أو ضمان أو منتج",
    messageReq: "الرسالة *",
    messagePlaceholder: "كيف يمكننا مساعدتك؟",
    contactError: "يرجى تعبئة الاسم والبريد الإلكتروني والرسالة.",
    sendMessageBtn: "إرسال الرسالة",
    // FAQ
    faqBadge: "مركز المساعدة",
    faqTitle: "الأسئلة الشائعة",
    faqDesc:
      "إجابات لأكثر الأسئلة شيوعاً حول الشحن والضمان والدفع والإرجاع.",
    stillNeedHelp: "هل ما زلت بحاجة للمساعدة؟",
    muscatTeamHelp: "فريق الدعم في مسقط يسعد بخدمتك.",
    faqs: [
      {
        q: "ما هي سرعة التوصيل داخل سلطنة عُمان؟",
        a: "الطلبات المقدمة قبل الساعة 2:00 ظهراً في مسقط مؤهلة للتوصيل في نفس اليوم أو اليوم التالي. وتصل الطلبات إلى صلالة وصحار ونزوى وصور وبقية الولايات خلال 1–3 أيام عمل.",
      },
      {
        q: "متى أحصل على شحن مجاني؟",
        a: "جميع الطلبات التي تبلغ قيمتها 50.000 ر.ع. فأكثر تحصل على توصيل مجاني في جميع أنحاء عُمان. الطلبات الأقل من ذلك تخضع لرسوم توصيل ثابتة قدرها 2.500 ر.ع.",
      },
      {
        q: "هل جميع الإلكترونيات مشمولة بضمان رسمي؟",
        a: "نعم. كل هاتف ذكي ولابتوب وساعة ذكية وكاميرا وسماعة في إلكترو أصلية 100% ومختومة من المصنع ومشمولة بضمان رسمي لمدة سنة أو سنتين.",
      },
      {
        q: "ما هي سياسة الإرجاع والاستبدال؟",
        a: "يمكنك طلب الإرجاع أو الاستبدال خلال 14 يوماً من الاستلام بشرط أن يكون المنتج غير مستخدم وفي عبوته الأصلية المختومة مع الفاتورة.",
      },
      {
        q: "كيف يمكنني تتبع طلبي؟",
        a: "قم بزيارة صفحة تتبع الطلب وأدخل رقم الطلب (مثلاً ELC-2026-8492) للاطلاع على حالة التجهيز والتوصيل المباشرة.",
      },
      {
        q: "ما هي طرق الدفع المتاحة؟",
        a: "ندعم الدفع عند الاستلام في جميع أنحاء عُمان بالإضافة إلى بوابة الدفع الإلكتروني الآمنة (OmanNet وVisa وMastercard).",
      },
    ],
    // Track Order
    liveStatus: "الحالة المباشرة",
    trackOrderTitle: "تتبع طلبك",
    trackOrderDesc:
      "أدخل رقم طلبك في إلكترو (مثل ELC-2026-8492) لمتابعة حالة التوصيل الحالية.",
    enterOrderIdPlaceholder: "أدخل رقم الطلب (مثال: ELC-2026-8492)",
    deliveryDestination: "وجهة التوصيل",
    orderItems: "المنتجات المطلوبة",
    orderNotFound: "لم يتم العثور على الطلب",
    orderNotFoundDesc:
      'لا يوجد طلب مطابق للرقم "{id}". جرّب ELC-2026-8492 أو تحقق من رقم تأكيد الطلب.',
  },
};
