/* Salassil Express — English / Arabic language switch.
   Loaded in <head> so the saved language and text direction apply before
   the page paints. Pages are authored in English; in Arabic every text node
   and translatable attribute is looked up in AR (exact text), then PATTERNS
   (text with numbers), then translated piece by piece. Content added later
   by other scripts is translated as it appears. To translate new copy, add
   its English text to AR below. */
(function () {
  'use strict';

  const STORE_KEY = 'slx-lang';
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const SKIP = 'script, style, svg, [data-no-i18n]';

  const AR = {
    /* ---------- Header, menus, footer ---------- */
    'Salassil Express | Air, Sea & Road Freight Across UAE, GCC & Sudan': 'سلاسل اكسبريس | شحن جوي وبحري وبري عبر الإمارات والخليج والسودان',
    'Get Quote | Salassil Express': 'طلب عرض سعر | سلاسل اكسبريس',
    'Skip to content': 'انتقل إلى المحتوى',
    'Salassil Express home': 'الصفحة الرئيسية لسلاسل اكسبريس',
    'Salassil': 'سلاسل',
    'Express': 'اكسبريس',
    'Company': 'الشركة',
    'About': 'من نحن',
    'Services': 'الخدمات',
    'Freight': 'الشحن',
    'Coverage': 'التغطية',
    'Open menu': 'فتح القائمة',
    'Close menu': 'إغلاق القائمة',
    'Shipping services': 'خدمات الشحن',
    'Track': 'تتبع',
    'Ship': 'اشحن',
    'Start shipping': 'ابدأ الشحن',
    'Rate Calculator': 'حاسبة الأسعار',
    'Get Quote': 'طلب عرض سعر',
    'Join us': 'انضم إلينا',
    'Customer Service': 'خدمة العملاء',
    'Customer Portal Login': 'دخول بوابة العملاء',
    'Customer Portal': 'بوابة العملاء',
    'Why Us': 'لماذا نحن',
    'Language': 'اللغة',
    'Contact': 'اتصل بنا',
    'Express Delivery': 'التوصيل السريع',
    'Sea & Road Freight': 'الشحن البحري والبري',
    'E-Commerce & 3PL': 'التجارة الإلكترونية والخدمات اللوجستية',
    'Cold Chain': 'سلسلة التبريد',
    'Follow': 'تابعنا',
    'Instagram': 'إنستغرام',
    'LinkedIn': 'لينكدإن',
    'X (Twitter)': 'إكس (تويتر)',
    'Salsel Express Shipping Co. L.L.C. All rights reserved.': 'شركة سلاسل اكسبريس للشحن ذ.م.م. جميع الحقوق محفوظة.',
    'Back to top': 'العودة إلى الأعلى',
    'We connect you to the world — express, freight and fulfilment across the UAE, GCC, Sudan and worldwide.': 'نربطك بالعالم — شحن سريع وشحن بضائع وتنفيذ طلبات عبر الإمارات والخليج والسودان وحول العالم.',

    /* ---------- Hero & service tool ---------- */
    'Air · Sea · Road · Last-mile': 'جوي · بحري · بري · التوصيل الأخير',
    'We link you': 'نربطك',
    'to the world': 'بالعالم',
    'Door-to-door express, freight and fulfilment across the UAE, GCC, Sudan and beyond — powered by our own e-commerce platform, open APIs and AI-assisted courier app.': 'شحن سريع من الباب إلى الباب وشحن بضائع وتنفيذ طلبات عبر الإمارات والخليج والسودان وما بعدها — مدعوم بمنصتنا الخاصة للتجارة الإلكترونية وواجهات برمجية مفتوحة وتطبيق مندوبين مدعوم بالذكاء الاصطناعي.',
    'Explore Services': 'استكشف خدماتنا',
    'Quick actions': 'إجراءات سريعة',
    'Locations': 'المواقع',
    'Ship Now': 'اشحن الآن',
    'Tracking ID': 'رقم التتبع',
    'Enter Tracking ID': 'أدخل رقم التتبع',
    'Track Result': 'نتيجة التتبع',
    'Use 6–20 letters, numbers or dashes.': 'استخدم من 6 إلى 20 حرفًا أو رقمًا أو شرطة.',
    'Emirate': 'الإمارة',
    'Select your city': 'اختر مدينتك',
    'Find': 'بحث',
    'Get an instant price estimate and book a pickup in five quick steps.': 'احصل على تقدير فوري للسعر واحجز الاستلام في خمس خطوات سريعة.',
    'Scroll to next section': 'انتقل إلى القسم التالي',
    '3 retail service centres and 2 warehouses across Saudi Arabia.': '3 مراكز خدمة و2 مستودع في جميع أنحاء المملكة العربية السعودية.',
    'Pickup and delivery available in': 'الاستلام والتوصيل متاحان في',
    'through our courier and partner network.': 'عبر شبكة مندوبينا وشركائنا.',
    'Contact customer service': 'تواصل مع خدمة العملاء',
    'for the nearest drop-off point.': 'لمعرفة أقرب نقطة تسليم.',
    'In transit': 'قيد النقل',
    'Out for delivery — Dubai hub': 'خرجت للتوصيل — مركز دبي',
    'Arrived at sorting facility': 'وصلت إلى مركز الفرز',
    'Picked up by courier': 'استلمها المندوب',
    'Shipment created': 'تم إنشاء الشحنة',
    'Sample data shown — live tracking will appear here once connected.': 'هذه بيانات تجريبية — سيظهر التتبع المباشر هنا بعد الربط.',
    'We couldn’t reach the tracking service. Please try again.': 'تعذّر الوصول إلى خدمة التتبع. يرجى المحاولة مرة أخرى.',

    /* ---------- Stats ---------- */
    'Salassil Express at a glance': 'سلاسل اكسبريس في لمحة',
    'Operations started': 'بداية العمليات',
    'Parcels targeted': 'طرد مستهدف',
    'Retail service centres': 'مراكز خدمة',
    'Warehouses': 'مستودعات',
    'Team members': 'عضو في الفريق',

    /* ---------- Rate calculator ---------- */
    'Get instant shipping rates': 'احصل على أسعار الشحن فورًا',
    'Track Shipment': 'تتبع الشحنة',
    'Follow your parcel in real time': 'تابع طردك لحظة بلحظة',
    'Book a pickup in five steps': 'احجز الاستلام في خمس خطوات',
    'Shipping Rates': 'أسعار الشحن',
    'Shipment scope': 'نطاق الشحنة',
    'International': 'دولي',
    'Domestic': 'محلي',
    'From': 'من',
    'To': 'إلى',
    'Country': 'الدولة',
    'Select country': 'اختر الدولة',
    'Please select a country.': 'يرجى اختيار الدولة.',
    'Select city': 'اختر المدينة',
    'Select a country first': 'اختر الدولة أولًا',
    'Please select the origin city.': 'يرجى اختيار مدينة الإرسال.',
    'Please select the destination city.': 'يرجى اختيار مدينة الوجهة.',
    'Same country? Switch to Domestic.': 'نفس الدولة؟ اختر الشحن المحلي.',
    'Weight': 'الوزن',
    'Enter a weight between 0.1 and 1000.': 'أدخل وزنًا بين 0.1 و1000.',
    'Unit': 'الوحدة',
    'Kg': 'كغ',
    'Lb': 'رطل',
    'Shipment Type': 'نوع الشحنة',
    'Document(s)': 'مستندات',
    'Parcel(s)': 'طرود',
    'Calculate': 'احسب',
    'Service Type': 'نوع الخدمة',
    'Service type': 'نوع الخدمة',
    'Please help us send your shipment with ease and choose a service below:': 'ساعدنا في إرسال شحنتك بسهولة واختر إحدى الخدمات أدناه:',
    'Estimates include fuel surcharge and VAT. The final price is confirmed at pickup after weighing.': 'تشمل التقديرات رسوم الوقود وضريبة القيمة المضافة. يتم تأكيد السعر النهائي عند الاستلام بعد الوزن.',
    'Next business day': 'يوم العمل التالي',
    'Go Back': 'رجوع',
    'Proceed': 'متابعة',
    'Booking progress': 'مراحل الحجز',
    'Shipper details': 'بيانات المرسل',
    'Receiver details': 'بيانات المستلم',
    'Shipment details': 'تفاصيل الشحنة',
    'Payment options': 'خيارات الدفع',
    'Please fill in the shipper details': 'يرجى تعبئة بيانات المرسل',
    'Please fill in the receiver details': 'يرجى تعبئة بيانات المستلم',
    'Please fill in the shipment details': 'يرجى تعبئة تفاصيل الشحنة',
    'Name': 'الاسم',
    'Name is required.': 'الاسم مطلوب.',
    'Email Address': 'البريد الإلكتروني',
    'Phone number': 'رقم الهاتف',
    'City': 'المدينة',
    'City is required.': 'المدينة مطلوبة.',
    'Street name': 'اسم الشارع',
    'Street name is required.': 'اسم الشارع مطلوب.',
    'Building Name/Number': 'اسم/رقم المبنى',
    'Building is required.': 'المبنى مطلوب.',
    'Nearest Landmark or W3W address': 'أقرب معلم أو عنوان W3W',
    'Number of pieces': 'عدد القطع',
    '1–99 pieces.': 'من 1 إلى 99 قطعة.',
    'Declared value (': 'القيمة المصرّح بها (',
    'Enter the value of the goods.': 'أدخل قيمة البضائع.',
    'Description of contents': 'وصف المحتويات',
    'e.g. Contracts, mobile accessories, clothing': 'مثال: عقود، إكسسوارات هواتف، ملابس',
    'Describe what you are shipping.': 'صِف ما تقوم بشحنه.',
    'Your reference': 'مرجعك',
    '(optional)': '(اختياري)',
    'How would you like to pay?': 'كيف تفضّل الدفع؟',
    'Pay at pickup': 'الدفع عند الاستلام من المرسل',
    'Cash or card to the courier when we collect.': 'نقدًا أو بالبطاقة للمندوب عند الاستلام.',
    'Receiver pays': 'الدفع على المستلم',
    'Charges collected from the receiver on delivery.': 'تُحصّل الرسوم من المستلم عند التوصيل.',
    'Business account': 'حساب تجاري',
    'Bill to your Salassil Express account.': 'تُضاف الفاتورة إلى حسابك في سلاسل اكسبريس.',
    'Account number': 'رقم الحساب',
    'Enter your 4–20 character account number.': 'أدخل رقم حسابك المكوّن من 4 إلى 20 حرفًا.',
    'Continue': 'متابعة',
    'Confirm Booking': 'تأكيد الحجز',
    'Booking request received': 'تم استلام طلب الحجز',
    'Your reference is': 'رقمك المرجعي هو',
    '. Our team will call the shipper to confirm the pickup time.': '. سيتصل فريقنا بالمرسل لتأكيد موعد الاستلام.',
    'Calculate another rate': 'احسب سعرًا آخر',
    'Route': 'المسار',
    'Service': 'الخدمة',
    'Shipment': 'الشحنة',
    'Estimated price': 'السعر التقديري',
    'Shipper': 'المرسل',
    'Receiver': 'المستلم',
    'Payment': 'الدفع',
    'Transport charge': 'رسوم النقل',
    'Estimated total': 'الإجمالي التقديري',
    'Sending…': 'جارٍ الإرسال…',

    /* ---------- Services & tariffs ---------- */
    'Express Priority': 'اكسبريس الأولوية',
    'Express Domestic': 'اكسبريس محلي',
    'Economy Domestic': 'اقتصادي محلي',
    'Express GCC': 'اكسبريس الخليج',
    'Road Freight GCC': 'شحن بري للخليج',
    'Express Middle East': 'اكسبريس الشرق الأوسط',
    'Economy Middle East': 'اقتصادي الشرق الأوسط',
    'Express Worldwide': 'اكسبريس دولي',
    'Economy Worldwide': 'اقتصادي دولي',
    'End of Day': 'نهاية اليوم',
    '12:00 PM': '12:00 ظهرًا',

    /* ---------- About ---------- */
    'Salassil Express courier in red uniform holding a branded parcel': 'مندوب سلاسل اكسبريس بالزي الأحمر يحمل طردًا يحمل شعار الشركة',
    'We Connect': 'نربطك',
    'you to the World': 'بالعالم',
    'About Salassil': 'عن سلاسل',
    'Logistics adapted to every client — from Dubai to Khartoum': 'خدمات لوجستية تناسب كل عميل — من دبي إلى الخرطوم',
    'Salassil Express (Salsel Express Shipping Co. L.L.C) provides air and ground freight transportation and logistics solutions tailored to our clients’ needs in the GCC, Sudan and around the world.': 'تقدم سلاسل اكسبريس (شركة سلاسل اكسبريس للشحن ذ.م.م) حلول الشحن الجوي والبري والخدمات اللوجستية المصممة وفق احتياجات عملائنا في الخليج والسودان وحول العالم.',
    'Our Vision': 'رؤيتنا',
    'To be the provider of air and ground freight transportation and logistics solutions adapted to our clients’ needs — evolving with the requirements of customers in Sudan, the UAE and around the world.': 'أن نكون المزوّد لحلول الشحن الجوي والبري والخدمات اللوجستية الملائمة لاحتياجات عملائنا — ونتطور مع متطلبات العملاء في السودان والإمارات وحول العالم.',
    'Our Mission': 'رسالتنا',
    'To be the first-choice company in the UAE, GCC and Sudan by providing state-of-the-art services with advanced technology and the largest coverage.': 'أن نكون الشركة الأولى في الإمارات والخليج والسودان من خلال تقديم خدمات متطورة بأحدث التقنيات وأوسع تغطية.',

    /* ---------- Services ---------- */
    'Our Services': 'خدماتنا',
    'One partner for every link in your supply chain': 'شريك واحد لكل حلقة في سلسلة الإمداد',
    'From a single document to a full container, we move, store and deliver — domestically and internationally.': 'من مستند واحد إلى حاوية كاملة، ننقل ونخزّن ونوصّل — محليًا ودوليًا.',
    'Door-to-Door Express': 'الشحن السريع من الباب إلى الباب',
    'Domestic and international express shipments, collected and delivered to the door.': 'شحنات سريعة محلية ودولية، تُستلم وتُسلّم حتى الباب.',
    'Sea Cargo': 'الشحن البحري',
    'FCL, LCL, break-bulk cargo and RoRo shipping for every load size.': 'حاويات كاملة وجزئية وبضائع سائبة وشحن الدحرجة لكل أحجام الحمولات.',
    'Road Freight': 'الشحن البري',
    'Cross-border trucking (TIR / TRO) to GCC and Middle East countries.': 'نقل بالشاحنات عبر الحدود (TIR / TRO) إلى دول الخليج والشرق الأوسط.',
    'E-Commerce Delivery': 'توصيل التجارة الإلكترونية',
    'End-to-end delivery solutions for online stores, with API integration.': 'حلول توصيل متكاملة للمتاجر الإلكترونية مع الربط عبر الواجهات البرمجية.',
    'Special Delivery Channel': 'قناة التوصيل الخاص',
    'Secure, verified handling for sensitive items including bank card delivery.': 'تعامل آمن وموثّق مع المواد الحساسة بما في ذلك توصيل البطاقات البنكية.',
    'Cold Chain Delivery': 'توصيل سلسلة التبريد',
    'Temperature-controlled delivery for food, pharma and perishables.': 'توصيل بدرجات حرارة مضبوطة للأغذية والأدوية والمواد سريعة التلف.',
    '3PL & Fulfilment': 'الخدمات اللوجستية وتنفيذ الطلبات',
    'Warehouse management, pick & pack and order fulfilment services.': 'إدارة المستودعات والتجهيز والتغليف وتنفيذ الطلبات.',
    'Repair & Returns': 'الإصلاح والمرتجعات',
    'Repair-and-return logistics and full return shipment management.': 'لوجستيات الإصلاح والإرجاع وإدارة كاملة لشحنات المرتجعات.',

    /* ---------- Freight modes ---------- */
    'Multimodal freight': 'شحن متعدد الوسائط',
    'By air, by sea, by road': 'جوًا وبحرًا وبرًا',
    'Sea': 'بحري',
    'Road': 'بري',
    'Air': 'جوي',
    'Red Salassil Express shipping container at port': 'حاوية شحن حمراء لسلاسل اكسبريس في الميناء',
    'Full container (FCL), less-than-container (LCL), break-bulk and RoRo shipments, handled from booking through customs to final delivery.': 'شحنات الحاويات الكاملة (FCL) والجزئية (LCL) والبضائع السائبة والدحرجة، من الحجز مرورًا بالجمارك حتى التسليم النهائي.',
    'FCL & LCL consolidation': 'تجميع الحاويات الكاملة والجزئية',
    'Break-bulk & project cargo': 'البضائع السائبة وشحنات المشاريع',
    'RoRo vehicle shipping': 'شحن المركبات بالدحرجة',
    'Salassil Express branded truck on the highway at sunset': 'شاحنة سلاسل اكسبريس على الطريق السريع عند الغروب',
    'Cross-border road freight to GCC and Middle East countries, plus coverage across the UAE with trusted third-party delivery partners.': 'شحن بري عبر الحدود إلى دول الخليج والشرق الأوسط، مع تغطية جميع أنحاء الإمارات عبر شركاء توصيل موثوقين.',
    'Cross-border TIR / TRO': 'عبور الحدود TIR / TRO',
    'FTL & LTL trucking': 'شحن بشاحنة كاملة أو جزئية',
    'UAE-wide last-mile network': 'شبكة توصيل أخير تغطي الإمارات',
    'Aircraft in blue sky with Salassil Express brand mark': 'طائرة في السماء مع شعار سلاسل اكسبريس',
    'Air Express': 'الشحن الجوي السريع',
    'Time-critical domestic and international express shipments, door to door — when it has to be in the right place at the right time.': 'شحنات سريعة محلية ودولية عاجلة من الباب إلى الباب — حين يجب أن تكون في المكان الصحيح في الوقت المناسب.',
    'International express': 'شحن دولي سريع',
    'Documents & parcels': 'مستندات وطرود',
    'Customs clearance support': 'دعم التخليص الجمركي',

    /* ---------- Strengths ---------- */
    'Smartphone showing the Salassil Express app, held up from a parcel': 'هاتف ذكي يعرض تطبيق سلاسل اكسبريس فوق طرد',
    'Our Strengths': 'نقاط قوتنا',
    'Technology-first logistics, built for growth': 'خدمات لوجستية تقودها التقنية، مصممة للنمو',
    'Customisable e-commerce platform & APIs': 'منصة تجارة إلكترونية قابلة للتخصيص وواجهات برمجية',
    'Plug your store straight into our system with open APIs — create shipments, print labels and sync status automatically.': 'اربط متجرك مباشرة بنظامنا عبر واجهات برمجية مفتوحة — أنشئ الشحنات واطبع الملصقات وزامن الحالة تلقائيًا.',
    'AI-supported courier application': 'تطبيق مندوبين مدعوم بالذكاء الاصطناعي',
    'Our courier app uses artificial intelligence to support routing and real-time delivery updates for faster, more reliable drops.': 'يستخدم تطبيق المندوبين الذكاء الاصطناعي لدعم تحديد المسارات وتحديثات التوصيل الفورية لتسليم أسرع وأكثر موثوقية.',
    'Coverage across the UAE': 'تغطية في جميع أنحاء الإمارات',
    'Our own service centres and warehouses, extended by trusted third-party delivery partners to reach every emirate.': 'مراكز خدمة ومستودعات خاصة بنا، يعززها شركاء توصيل موثوقون للوصول إلى كل إمارة.',
    'Brand promise': 'وعدنا',
    'In the right place,': 'في المكان الصحيح،',
    'at the right time.': 'في الوقت المناسب.',

    /* ---------- Coverage ---------- */
    'We will reach you — wherever you are': 'سنصل إليك — أينما كنت',
    'Headquartered in the UAE with a growing network across the Gulf and Sudan, and international partners for worldwide delivery.': 'مقرنا في الإمارات مع شبكة متنامية في الخليج والسودان، وشركاء دوليين للتوصيل حول العالم.',
    'All emirates · 3 service centres · 2 warehouses': 'جميع الإمارات · 3 مراكز خدمة · 2 مستودع',
    'GCC': 'دول الخليج',
    'Saudi Arabia, Oman, Qatar, Bahrain, Kuwait — by road & air': 'السعودية، عُمان، قطر، البحرين، الكويت — برًا وجوًا',
    'Sudan': 'السودان',
    'Dedicated freight lanes from the UAE': 'خطوط شحن مخصصة من الإمارات',
    'Worldwide': 'حول العالم',
    'International express via global partners': 'شحن دولي سريع عبر شركاء عالميين',

    /* ---------- Contact ---------- */
    'Get in touch': 'تواصل معنا',
    'Let’s move your next shipment': 'لننقل شحنتك القادمة',
    'Tell us what you’re shipping and where — our team will get back to you with a tailored quote.': 'أخبرنا بما تشحنه وإلى أين — وسيعود إليك فريقنا بعرض سعر مخصص.',
    'Send us an enquiry': 'أرسل لنا استفسارك',
    'Full name': 'الاسم الكامل',
    'Please enter your name.': 'يرجى إدخال اسمك.',
    'Email': 'البريد الإلكتروني',
    'Please enter a valid email address.': 'يرجى إدخال بريد إلكتروني صحيح.',
    'Phone': 'الهاتف',
    'Please enter a valid phone number.': 'يرجى إدخال رقم هاتف صحيح.',
    'Choose a service…': 'اختر خدمة…',
    'Sea Cargo (FCL / LCL / Break-bulk / RoRo)': 'الشحن البحري (حاويات كاملة / جزئية / سائبة / دحرجة)',
    'Road Freight (Cross-border)': 'الشحن البري (عبر الحدود)',
    'Special Delivery / Bank Cards': 'التوصيل الخاص / البطاقات البنكية',
    'Please choose a service.': 'يرجى اختيار خدمة.',
    'e.g. Dubai → Khartoum': 'مثال: دبي ← الخرطوم',
    'Please tell us origin and destination.': 'يرجى تحديد نقطة الانطلاق والوجهة.',
    'Weight, dimensions, quantity, timing…': 'الوزن، الأبعاد، الكمية، التوقيت…',
    'Send request': 'إرسال الطلب',
    'We typically reply within one business day.': 'نرد عادةً خلال يوم عمل واحد.',
    'Thank you! Your quote request has been received — we’ll be in touch shortly.': 'شكرًا لك! تم استلام طلب عرض السعر — سنتواصل معك قريبًا.',
    'Something went wrong sending your request. Please try again.': 'حدث خطأ أثناء إرسال طلبك. يرجى المحاولة مرة أخرى.',

    /* ---------- Customer portal ---------- */
    'Create & manage shipments': 'أنشئ شحناتك وأدِرها',
    'Track every parcel in one place': 'تتبع كل طرد في مكان واحد',
    'Download invoices & statements': 'نزّل الفواتير وكشوف الحساب',
    'API keys for your e-commerce store': 'مفاتيح API لمتجرك الإلكتروني',
    'Close': 'إغلاق',
    'Sign in': 'تسجيل الدخول',
    'Welcome back to Salassil Express.': 'مرحبًا بعودتك إلى سلاسل اكسبريس.',
    'Email or account number': 'البريد الإلكتروني أو رقم الحساب',
    'Enter your email or account number.': 'أدخل بريدك الإلكتروني أو رقم حسابك.',
    'Password': 'كلمة المرور',
    'Forgot password?': 'نسيت كلمة المرور؟',
    'Show password': 'إظهار كلمة المرور',
    'Hide password': 'إخفاء كلمة المرور',
    'Password must be at least 6 characters.': 'يجب ألا تقل كلمة المرور عن 6 أحرف.',
    'Caps Lock is on': 'مفتاح الأحرف الكبيرة مفعّل',
    'Keep me signed in': 'تذكرني',
    'New to Salassil Express?': 'جديد في سلاسل اكسبريس؟',
    'Open a business account': 'افتح حسابًا تجاريًا',
    'Back to sign in': 'العودة لتسجيل الدخول',
    'Reset your password': 'إعادة تعيين كلمة المرور',
    'Enter the email linked to your account and we’ll send you a reset link.': 'أدخل البريد الإلكتروني المرتبط بحسابك وسنرسل لك رابط إعادة التعيين.',
    'Enter a valid email address.': 'أدخل بريدًا إلكترونيًا صحيحًا.',
    'Send reset link': 'إرسال رابط إعادة التعيين',
    'Check your inbox': 'تحقق من بريدك الوارد',
    'If an account exists for': 'إذا كان هناك حساب مرتبط بـ',
    ', you’ll receive a reset link shortly.': '، فستتلقى رابط إعادة التعيين قريبًا.',
    'Signing in…': 'جارٍ تسجيل الدخول…',
    'The customer portal isn’t connected yet. Please contact customer service for help with your account.': 'بوابة العملاء غير متصلة بعد. يرجى التواصل مع خدمة العملاء للمساعدة في حسابك.',
    'Too many attempts. Please wait a few minutes and try again.': 'محاولات كثيرة. يرجى الانتظار بضع دقائق ثم المحاولة مرة أخرى.',
    'Incorrect email/account number or password.': 'البريد الإلكتروني/رقم الحساب أو كلمة المرور غير صحيحة.',
    'We couldn’t reach the portal. Check your connection and try again.': 'تعذّر الوصول إلى البوابة. تحقق من اتصالك وحاول مرة أخرى.',

    /* ---------- Get Quote page ---------- */
    'Breadcrumb': 'مسار التنقل',
    'Home': 'الرئيسية',
    'Calculate your cost and get a price estimate in five quick steps.': 'احسب التكلفة واحصل على تقدير للسعر في خمس خطوات سريعة.',
    'Quote progress': 'مراحل عرض السعر',
    'From & To': 'من وإلى',
    'Packaging': 'التغليف',
    'Date & Rates': 'التاريخ والأسعار',
    'Step 1: From and To addresses': 'الخطوة 1: عناوين المرسل والمستلم',
    'Step 2: Shipment details': 'الخطوة 2: تفاصيل الشحنة',
    'Step 3: Packaging': 'الخطوة 3: التغليف',
    'Step 4: Payment': 'الخطوة 4: الدفع',
    'Step 5: Ship date and rates': 'الخطوة 5: تاريخ الشحن والأسعار',
    'Country / Territory': 'الدولة / الإقليم',
    'Contact name': 'اسم جهة الاتصال',
    'Contact name is required.': 'اسم جهة الاتصال مطلوب.',
    'Address line 1': 'سطر العنوان 1',
    'Address line 2': 'سطر العنوان 2',
    'Building, street': 'المبنى، الشارع',
    'Apartment, floor, landmark': 'الشقة، الطابق، معلم قريب',
    'Address is required.': 'العنوان مطلوب.',
    'Postal code': 'الرمز البريدي',
    'Country code': 'رمز الدولة',
    'Enter a valid phone number.': 'أدخل رقم هاتف صحيحًا.',
    'Enter a valid email.': 'أدخل بريدًا إلكترونيًا صحيحًا.',
    'This is a residential address': 'هذا عنوان سكني',
    'Edit': 'تعديل',
    'What are you shipping?': 'ماذا تشحن؟',
    'Shipment type': 'نوع الشحنة',
    'Documents': 'مستندات',
    'Paper documents with no commercial value.': 'مستندات ورقية بدون قيمة تجارية.',
    'Packages': 'طرود',
    'Goods, gifts, samples or any item with value.': 'بضائع أو هدايا أو عينات أو أي غرض ذي قيمة.',
    'Summarize the contents of your shipment (in English)': 'لخّص محتويات شحنتك (باللغة الإنجليزية)',
    'Please describe what you are shipping.': 'يرجى وصف ما تقوم بشحنه.',
    'Shipment reference': 'مرجع الشحنة',
    'e.g. Order #1042': 'مثال: الطلب رقم 1042',
    'Appears on invoices — max 35 characters.': 'يظهر في الفواتير — 35 حرفًا كحد أقصى.',
    'What is the value of your shipment?': 'ما قيمة شحنتك؟',
    'Enter the declared value (needed for customs).': 'أدخل القيمة المصرّح بها (مطلوبة للجمارك).',
    'Protect your shipment': 'احمِ شحنتك',
    '— cover loss or damage up to the declared value (1% of value, min AED 15).': '— تغطية الفقدان أو التلف حتى القيمة المصرّح بها (1% من القيمة، بحد أدنى 15 درهمًا).',
    'Some items cannot be shipped (e.g. dangerous goods, cash, weapons). Contact customer service if unsure.': 'لا يمكن شحن بعض المواد (مثل البضائع الخطرة والنقود والأسلحة). تواصل مع خدمة العملاء إذا لم تكن متأكدًا.',
    'Select packaging': 'اختر التغليف',
    'Volumetric weight = L × W × H ÷ 5000': 'الوزن الحجمي = الطول × العرض × الارتفاع ÷ 5000',
    'Add another package': 'أضف طردًا آخر',
    'Total packages': 'إجمالي الطرود',
    'Total weight': 'الوزن الإجمالي',
    'Chargeable weight': 'الوزن المحتسب',
    'Quantity': 'الكمية',
    'Weight (kg)': 'الوزن (كغ)',
    'Length (cm)': 'الطول (سم)',
    'Width (cm)': 'العرض (سم)',
    'Height (cm)': 'الارتفاع (سم)',
    '1–99': '1–99',
    '0.1–300 kg': '0.1–300 كغ',
    'Required': 'مطلوب',
    'My Own Package': 'تغليفي الخاص',
    'Salassil Envelope': 'ظرف سلاسل',
    'Salassil Box — Small': 'صندوق سلاسل — صغير',
    'Salassil Box — Medium': 'صندوق سلاسل — متوسط',
    'Salassil Box — Large': 'صندوق سلاسل — كبير',
    'How will you pay?': 'كيف ستدفع؟',
    'Payment method': 'طريقة الدفع',
    'Choose…': 'اختر…',
    'Credit / Debit Card': 'بطاقة ائتمان / خصم',
    'Cash on Pickup': 'نقدًا عند الاستلام',
    'Business Account (Invoice)': 'حساب تجاري (فاتورة)',
    'Bank Transfer': 'تحويل بنكي',
    'Please choose a payment method.': 'يرجى اختيار طريقة الدفع.',
    'Enter your Salassil account number.': 'أدخل رقم حسابك في سلاسل.',
    'Card details are collected securely before your shipment is processed — never on this form.': 'تُجمع بيانات البطاقة بشكل آمن قبل معالجة شحنتك — وليس في هذا النموذج أبدًا.',
    'I\'m sending my shipment on': 'سأرسل شحنتي في',
    'Ship date': 'تاريخ الشحن',
    'Pick another date': 'اختر تاريخًا آخر',
    'Choose another date': 'اختر تاريخًا آخر',
    'More': 'المزيد',
    'Today': 'اليوم',
    'Tomorrow': 'غدًا',
    'Delivery Date': 'تاريخ التوصيل',
    'Delivered By': 'التوصيل قبل',
    'Estimated Price': 'السعر التقديري',
    'Discounted Rate': 'السعر بعد الخصم',
    'Transportation charges': 'رسوم النقل',
    'Details': 'التفاصيل',
    'Select': 'اختيار',
    'Selected': 'تم الاختيار',
    'Shipment protection': 'حماية الشحنة',
    'Estimates include fuel surcharge and 5% VAT. Final price is confirmed at pickup after weighing.': 'تشمل التقديرات رسوم الوقود وضريبة القيمة المضافة 5%. يتم تأكيد السعر النهائي عند الاستلام بعد الوزن.',
    'Quote request received': 'تم استلام طلب عرض السعر',
    'Reference': 'المرجع',
    '— our team will confirm your booking and pickup shortly.': '— سيؤكد فريقنا الحجز والاستلام قريبًا.',
    'Est. delivery': 'التوصيل المتوقع',
    'Back': 'رجوع',
    'Next': 'التالي',
    'Submit Request': 'إرسال الطلب',
    'New quote': 'عرض سعر جديد',
    'Back to home': 'العودة إلى الرئيسية',

    /* ---------- Dates ---------- */
    'January': 'يناير', 'February': 'فبراير', 'March': 'مارس', 'April': 'أبريل', 'May': 'مايو', 'June': 'يونيو',
    'July': 'يوليو', 'August': 'أغسطس', 'September': 'سبتمبر', 'October': 'أكتوبر', 'November': 'نوفمبر', 'December': 'ديسمبر',
    'Jan': 'يناير', 'Feb': 'فبراير', 'Mar': 'مارس', 'Apr': 'أبريل', 'Jun': 'يونيو', 'Jul': 'يوليو',
    'Aug': 'أغسطس', 'Sep': 'سبتمبر', 'Sept': 'سبتمبر', 'Oct': 'أكتوبر', 'Nov': 'نوفمبر', 'Dec': 'ديسمبر',
    'Monday': 'الاثنين', 'Tuesday': 'الثلاثاء', 'Wednesday': 'الأربعاء', 'Thursday': 'الخميس', 'Friday': 'الجمعة', 'Saturday': 'السبت', 'Sunday': 'الأحد',
    'Mon': 'الاثنين', 'Tue': 'الثلاثاء', 'Wed': 'الأربعاء', 'Thu': 'الخميس', 'Fri': 'الجمعة', 'Sat': 'السبت', 'Sun': 'الأحد',

    /* ---------- Cities (others stay in English) ---------- */
    'Dubai': 'دبي', 'Abu Dhabi': 'أبوظبي', 'Sharjah': 'الشارقة', 'Ajman': 'عجمان', 'Umm Al Quwain': 'أم القيوين',
    'Ras Al Khaimah': 'رأس الخيمة', 'Fujairah': 'الفجيرة', 'Al Ain': 'العين', 'Khor Fakkan': 'خورفكان',
    'Riyadh': 'الرياض', 'Jeddah': 'جدة', 'Mecca': 'مكة المكرمة', 'Medina': 'المدينة المنورة', 'Dammam': 'الدمام', 'Khobar': 'الخبر',
    'Dhahran': 'الظهران', 'Taif': 'الطائف', 'Tabuk': 'تبوك', 'Abha': 'أبها', 'Buraidah': 'بريدة', 'Hail': 'حائل', 'Jazan': 'جازان', 'Najran': 'نجران',
    'Muscat': 'مسقط', 'Salalah': 'صلالة', 'Sohar': 'صحار', 'Nizwa': 'نزوى', 'Sur': 'صور', 'Ibri': 'عبري',
    'Doha': 'الدوحة', 'Al Wakrah': 'الوكرة', 'Al Khor': 'الخور', 'Al Rayyan': 'الريان', 'Lusail': 'لوسيل',
    'Manama': 'المنامة', 'Muharraq': 'المحرق', 'Riffa': 'الرفاع', 'Isa Town': 'مدينة عيسى', 'Hamad Town': 'مدينة حمد',
    'Kuwait City': 'مدينة الكويت', 'Hawalli': 'حولي', 'Salmiya': 'السالمية', 'Farwaniya': 'الفروانية', 'Jahra': 'الجهراء', 'Ahmadi': 'الأحمدي',
    'Khartoum': 'الخرطوم', 'Omdurman': 'أم درمان', 'Khartoum North': 'الخرطوم بحري', 'Port Sudan': 'بورتسودان', 'Kassala': 'كسلا',
    'Wad Madani': 'ود مدني', 'El Obeid': 'الأبيض',
    'Cairo': 'القاهرة', 'Giza': 'الجيزة', 'Alexandria': 'الإسكندرية', 'Port Said': 'بورسعيد', 'Suez': 'السويس', 'Luxor': 'الأقصر', 'Aswan': 'أسوان',
    'Amman': 'عمّان', 'Zarqa': 'الزرقاء', 'Irbid': 'إربد', 'Aqaba': 'العقبة',
    'Beirut': 'بيروت', 'Tripoli': 'طرابلس', 'Sidon': 'صيدا', 'Tyre': 'صور', 'Jounieh': 'جونية', 'Zahle': 'زحلة',
    'Baghdad': 'بغداد', 'Basra': 'البصرة', 'Erbil': 'أربيل', 'Mosul': 'الموصل', 'Najaf': 'النجف', 'Sulaymaniyah': 'السليمانية', 'Karbala': 'كربلاء'
  };

  // Text containing numbers or names: [pattern, replacement]
  const PATTERNS = [
    [/^Step (\d+) of (\d+)$/, 'الخطوة $1 من $2'],
    [/^(\d+) business days$/, '$1 أيام عمل'],
    [/^([\d.,]+) (kg|lb)$/, (m, n, u) => `${n} ${u === 'kg' ? 'كغ' : 'رطل'}`],
    [/^([\d.,]+) kg \(billed ([\d.,]+) kg\)$/, '$1 كغ (الوزن المحتسب $2 كغ)'],
    [/^([\d.,]+) kg chargeable$/, '$1 كغ محتسبة'],
    [/^Fuel surcharge \((\d+)%\)$/, 'رسوم الوقود ($1%)'],
    [/^Online discount \((\d+)%\)$/, 'خصم الحجز الإلكتروني ($1%)'],
    [/^VAT \((\d+)%\)$/, 'ضريبة القيمة المضافة ($1%)'],
    [/^Total \(([A-Z]{3})\)$/, 'الإجمالي ($1)'],
    [/^Remove package (\d+)$/, 'إزالة الطرد $1'],
    [/^Envelope max ([\d.]+) kg$/, 'الحد الأقصى للظرف $1 كغ'],
    [/^Declared value \(([A-Z]{3})\)$/, 'القيمة المصرّح بها ($1)']
  ];

  // Country names come from the browser's own Arabic locale data
  let regionNames = null;
  try { regionNames = new Intl.DisplayNames(['ar'], { type: 'region' }); } catch (e) { /* older browsers: names stay English */ }
  const countryAr = (name) => {
    const list = window.SalassilTariffs && window.SalassilTariffs.COUNTRIES;
    const c = list && list.find((x) => x[1] === name);
    return c && regionNames ? regionNames.of(c[0]) : null;
  };

  const lookup = (s) => {
    if (Object.prototype.hasOwnProperty.call(AR, s)) return AR[s];
    for (const [re, rep] of PATTERNS) if (re.test(s)) return s.replace(re, rep);
    return countryAr(s) ?? null;
  };
  // Dates such as "24 October": every word must be known
  const byWords = (s) => {
    const words = s.split(' ');
    if (words.length < 2) return null;
    const out = words.map((w) => (/[A-Za-z]/.test(w) ? (Object.prototype.hasOwnProperty.call(AR, w) ? AR[w] : null) : w));
    return out.includes(null) ? null : out.join(' ');
  };
  // Routes and summaries such as "Riyadh → Jeddah, Saudi Arabia" or "Sat, 24 Oct".
  // Unknown pieces (people's names, unlisted cities) are kept as typed.
  const bySeparators = (s) => {
    const parts = s.split(/( · | → |, | — )/);
    if (parts.length < 2) return null;
    let ok = false;
    const out = parts.map((p, i) => {
      if (i % 2) return { ' → ': ' ← ', ', ': '، ' }[p] || p;
      if (!/[A-Za-z]/.test(p)) return p;
      const t = lookup(p) ?? byWords(p);
      if (t == null) return p;
      ok = true;
      return t;
    });
    return ok ? out.join('') : null;
  };
  const translate = (raw) => {
    const s = raw.replace(/\s+/g, ' ').trim();
    if (!s || !/[A-Za-z]/.test(s)) return null;
    const t = lookup(s) ?? bySeparators(s) ?? byWords(s);
    if (t == null) return null;
    return raw.match(/^\s*/)[0] + t + raw.match(/\s*$/)[0];
  };

  /* ---------- Applying a language ---------- */
  const html = document.documentElement;
  const textOrig = new WeakMap();   // text node -> English
  const textDone = new WeakMap();   // text node -> value we wrote
  const attrOrig = new WeakMap();   // element -> { attr: English }
  let lang = 'en';
  let observer = null;

  const skip = (node) => {
    const el = node.nodeType === 1 ? node : node.parentElement;
    return !el || !!el.closest(SKIP);
  };

  // A value we did not write ourselves is new English text from the page or a script.
  // `force` re-applies the current language to text we already handled (language switch).
  const doText = (node, force) => {
    if (skip(node)) return;
    const cur = node.nodeValue;
    if (!textOrig.has(node) || textDone.get(node) !== cur) textOrig.set(node, cur);
    else if (!force) return;
    const t = lang === 'ar' ? translate(textOrig.get(node)) : null;
    const next = t != null ? t : textOrig.get(node);
    textDone.set(node, next);
    if (cur !== next) node.nodeValue = next;
  };
  const doAttrs = (el, force) => {
    if (skip(el)) return;
    ATTRS.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      const cur = el.getAttribute(a);
      const store = attrOrig.get(el) || {};
      if (!store[a] || store[a].done !== cur) store[a] = { en: cur };
      else if (!force) return;
      const t = lang === 'ar' ? translate(store[a].en) : null;
      store[a].done = t != null ? t : store[a].en;
      attrOrig.set(el, store);
      if (cur !== store[a].done) el.setAttribute(a, store[a].done);
    });
  };
  const walk = (root, force) => {
    if (root.nodeType === 3) { doText(root, force); return; }
    if (root.nodeType !== 1 || skip(root)) return;
    doAttrs(root, force);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) doText(n, force); else doAttrs(n, force);
      n = tw.nextNode();
    }
  };

  const titles = { en: null };
  const setDir = (l) => {
    html.lang = l;
    html.dir = l === 'ar' ? 'rtl' : 'ltr';
    const bs = document.querySelector('link[href*="/bootstrap@"][href$=".css"]');
    if (bs) {
      const ltr = bs.href.replace('bootstrap.rtl.min.css', 'bootstrap.min.css');
      const want = l === 'ar' ? ltr.replace('bootstrap.min.css', 'bootstrap.rtl.min.css') : ltr;
      if (bs.href !== want) bs.href = want;
    }
  };

  const apply = (l) => {
    lang = l === 'ar' ? 'ar' : 'en';
    setDir(lang);
    if (!document.body) return;
    if (titles.en === null) titles.en = document.title;
    document.title = lang === 'ar' ? (translate(titles.en) || titles.en) : titles.en;
    if (observer) observer.disconnect();
    walk(document.body, true);
    observe();
    document.querySelectorAll('[data-lang]').forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-lang-current]').forEach((w) => {
      w.querySelector('use').setAttribute('href', `#flag-${lang}`);
      w.querySelector('.lang-name').textContent = lang === 'ar' ? 'العربية' : 'English';
    });
    html.classList.add('i18n-ready');
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang } }));
  };

  const observe = () => {
    observer = new MutationObserver((muts) => {
      observer.disconnect();
      muts.forEach((m) => {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach((n) => walk(n));
      });
      observer.observe(document.body, OPTS);
    });
    observer.observe(document.body, OPTS);
  };
  const OPTS = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS };

  let saved = 'en';
  try { saved = localStorage.getItem(STORE_KEY) || 'en'; } catch (e) { /* storage blocked: default to English */ }
  setDir(saved);   // before first paint
  lang = saved;

  document.addEventListener('DOMContentLoaded', () => {
    apply(saved);
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]');
      if (!b) return;
      try { localStorage.setItem(STORE_KEY, b.dataset.lang); } catch (err) { /* not remembered */ }
      apply(b.dataset.lang);
    });
  });
  // never leave the page hidden if something above fails
  setTimeout(() => html.classList.add('i18n-ready'), 1500);

  // for scripts that need a translated string (e.g. form field values)
  window.SalassilI18n = { t: (s) => (lang === 'ar' ? translate(s) || s : s), lang: () => lang };
})();
