import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  Shield,
  Coins,
  ShoppingBag,
  User,
  FileText,
  Award,
  BookOpen,
  Scale,
  MessageSquare,
  Newspaper,
  HelpCircle,
  Lock,
  LogOut,
  LogIn,
  UserPlus,
  Search,
  Check,
  X,
  Eye,
  EyeOff,
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  Send,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Menu,
  ChevronRight,
  Palette,
  Crown,
  Users,
  History,
  Settings,
  RefreshCw,
  Upload,
  Info,
  Snowflake,
  Flame,
  Star,
  Globe
} from 'lucide-react';

// ============================================================================
// 1. FIREBASE CONFIGURATION & INITIALIZATION
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : {
      apiKey: "demo-api-key",
      authDomain: "chernihivrp-portal.firebaseapp.com",
      projectId: "chernihivrp-portal",
      storageBucket: "chernihivrp-portal.appspot.com",
      messagingSenderId: "000000000000",
      appId: "1:000000000000:web:000000000000"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'chernihiv-rp-official';

// Helper for strict Firestore public collection paths
const getPublicCol = (colName) => collection(db, 'artifacts', appId, 'public', 'data', colName);
const getPublicDoc = (colName, docId) => doc(db, 'artifacts', appId, 'public', 'data', colName, docId);

// ============================================================================
// 2. TRANSLATIONS (COMPLETE UA | RU DICTIONARY)
// ============================================================================
const TRANSLATIONS = {
  ua: {
    brandSub: 'ОФІЦІЙНИЙ ROLEPLAY ПОРТАЛ',
    serverStatus: 'СЕРВЕР ОНЛАЙН • CHERNIHIV RP',
    nav: {
      home: 'Головна',
      cabinet: 'Кабінет',
      shop: 'Магазин CR',
      rules: 'Правила',
      factionApp: 'Вступ до фракції',
      licenseApp: 'Ліцензії',
      factions: 'Фракції',
      laws: 'Законодавство',
      forum: 'Форум',
      news: 'Новини',
      help: 'Допомога',
      admin: 'Адмін-панель'
    },
    auth: {
      login: 'Вхід',
      register: 'Реєстрація',
      logout: 'Вийти',
      nickname: 'Ігровий нікнейм',
      nicknamePlaceholder: 'Наприклад: Taras_Shevchenko',
      password: 'Пароль порталу',
      passwordPlaceholder: 'Мінімум 6 символів',
      confirmPassword: 'Повторіть пароль',
      confirmPlaceholder: 'Введіть пароль ще раз',
      portalSecurityNote: 'Це окремий пароль від вебпорталу CHERNIHIV RP, а не пароль від гри чи Discord.',
      submitLogin: 'Увійти в кабінет',
      submitRegister: 'Створити акаунт',
      switchToReg: 'Немає акаунта? Зареєструватися',
      switchToLogin: 'Вже є акаунт? Увійти',
      errShortNick: 'Ігровий нікнейм має містити від 3 до 24 символів (латиниця, цифри, _).',
      errNickTaken: 'Цей ігровий нікнейм вже зареєстрований на порталі!',
      errShortPass: 'Пароль має містити щонайменше 6 символів.',
      errPassMismatch: 'Паролі не співпадають!',
      errInvalidCreds: 'Невірний ігровий нікнейм або пароль.',
      welcomeBack: 'З поверненням на портал CHERNIHIV RP!',
      accountCreated: 'Акаунт успішно створено! Ласкаво просимо!'
    },
    home: {
      heroBadge: 'НОВЕ ПОКОЛІННЯ UKRAINIAN ROLEPLAY',
      heroTitle: 'CHERNIHIV RP',
      heroDesc: 'Масштабний рольовий проєкт, де кожен гравець створює власну історію. Державні структури, бізнес, законодавство, система репутації, внутрішня валюта CR та унікальна атмосфера Чернігова.',
      btnCabinet: 'Особистий кабінет',
      btnShop: 'Магазин CR',
      btnRules: 'Правила сервера',
      latestNews: 'Останні новини та оголошення',
      allNews: 'Усі новини',
      quickSections: 'Основні розділи порталу',
      secShopDesc: 'Ексклюзивні фони профілю, сезонні та неонові теми за валюту CR.',
      secFactionDesc: 'Подай електронну анкету на вступ до обраної фракції сервера.',
      secLicenseDesc: 'Оформлення офіційних ліцензій персонажа з автоматичним занесенням у профіль.',
      secRulesDesc: 'Офіційний звід правил проєкту та інтерактивний пошук по пунктах.',
      secLawsDesc: 'Конституція, кримінальний та адміністративний кодекси штату/міста.',
      secForumDesc: 'Спілкування гравців, пропозиції щодо покращення та звернення до адміністрації.'
    },
    cabinet: {
      title: 'Особистий кабінет гравця',
      subtitle: 'Керування профілем, балансом CR, оформленням, фракцією та ліцензіями',
      regDate: 'Дата реєстрації',
      balance: 'Баланс CR',
      faction: 'Поточна фракція',
      noFaction: 'Без фракції',
      rank: 'Посада / Ранг',
      noRank: 'Не встановлено',
      role: 'Статус гравця',
      roleAdmin: 'Адміністратор порталу',
      rolePlayer: 'Гравець сервера',
      tabOverview: 'Огляд та Профіль',
      tabThemes: 'Мої теми оформлення',
      tabApps: 'Мої анкети та Ліцензії',
      tabHistory: 'Історія операцій CR',
      tabSettings: 'Налаштування профілю',
      activeTheme: 'Активна тема профілю',
      defaultTheme: 'Стандартна тема CHERNIHIV RP',
      resetTheme: 'Скинути до стандартної',
      activateTheme: 'Активувати фон',
      currentlyActive: 'Активна зараз',
      noThemesOwned: 'У вас ще немає придбаних тем. Перейдіть до Магазину CR, щоб прикрасити профіль!',
      goToShop: 'Перейти в Магазин CR',
      myLicenses: 'Отримані ліцензії',
      noLicenses: 'Отриманих ліцензій поки немає.',
      issuedDate: 'Дата видачі',
      statusActive: 'Активна',
      statusRevoked: 'Відкликана',
      myFactionApps: 'Подані анкети на вступ до фракції',
      myLicenseApps: 'Подані заявки на ліцензії',
      noAppsYet: 'Ви ще не подавали заявок.',
      adminComment: 'Коментар адміністрації',
      avatarUrlLabel: 'URL аватара або вибір пресету',
      saveAvatar: 'Зберегти аватар',
      avatarSaved: 'Аватар профілю оновлено!',
      grantAdminSelf: 'Активувати права Адміністратора (Режим налаштування)',
      grantAdminHint: 'Для тестування адмін-панелі ви можете видати собі права адміністратора, якщо на сервері ще немає головного адміна або для перевірки функціоналу.'
    },
    shop: {
      title: 'МАГАЗИН ОФОРМЛЕННЯ CR',
      subtitle: 'Купуйте унікальні фони профілю, святкові та неонові теми за внутрішню валюту CR (від 100 до 500 CR)',
      searchPlaceholder: 'Пошук теми за назвою...',
      cats: {
        all: 'Усі теми',
        newyear: 'Новорічні',
        easter: 'Великодні',
        halloween: 'Геловінські',
        colors: 'Кольорові'
      },
      previewBtn: 'Переглянути',
      buyBtn: 'Купити',
      ownedBtn: 'Придбано',
      confirmTitle: 'Підтвердження покупки',
      confirmDesc: 'Ви дійсно бажаєте придбати оформлення профілю',
      priceLabel: 'Вартість',
      yourBalance: 'Ваш поточний баланс',
      afterBalance: 'Залишок після покупки',
      insufficientFunds: 'Недостатньо CR на балансі! Поповнення CR здійснюється адміністрацією сервера.',
      confirmBuyBtn: 'Підтвердити покупку',
      cancelBtn: 'Скасувати',
      purchaseSuccess: 'Тему успішно придбано! Активуйте її в особистому кабінеті.',
      livePreviewTitle: 'Живий попередній перегляд профілю'
    },
    rules: {
      title: 'Правила сервера CHERNIHIV RP',
      officialSourceLabel: 'Офіційне джерело правил проєкту:',
      openOfficialBtn: 'Відкрити офіційний сайт правил',
      noticeTitle: 'Важлива технічна інформація щодо завантаження правил',
      noticeText: 'Зовнішній ресурс https://chernihivrp.onrender.com/ не дозволяє автоматично завантажити повний текст без прямого доступу з браузера (політика CORS/захист сервера). Щоб не спотворювати та не вигадувати правила сервера, портал не генерує вигаданих пунктів. Адміністратор або гравець може вставити скопійований текст із офіційного сайту нижче — система збереже всі розділи, пункти, підпункти та оригінальну нумерацію!',
      searchPlaceholder: 'Пошук по номеру пункту або ключовому слову...',
      allCategories: 'Усі розділи',
      importBtn: 'Імпортувати текст правил із сайту',
      importModalTitle: 'Імпорт офіційних правил CHERNIHIV RP',
      importInstructions: '1. Відкрийте https://chernihivrp.onrender.com/ 2. Виділіть та скопіюйте повний текст правил (Ctrl+A, Ctrl+C). 3. Вставте у поле нижче — структура розділів та оригінальна нумерація будуть збережені.',
      importPlaceholder: 'Вставте сюди скопійований текст правил із chernihivrp.onrender.com...',
      importSaveBtn: 'Зберегти правила на порталі',
      emptyRules: 'Текст правил ще не імпортовано. Натисніть «Відкрити офіційний сайт правил» або скористайтеся кнопкою імпорту.'
    },
    factionApp: {
      title: 'Вступ до фракції',
      subtitle: 'Заповніть електронну анкету для розгляду керівництвом та адміністрацією фракції',
      loginRequired: 'Для подання анкети у фракцію необхідно увійти в акаунт або зареєструватися.',
      selectFaction: 'Оберіть бажану фракцію',
      noFactionsAvailable: 'Список фракцій ще наповнюється адміністрацією сервера.',
      f1: '1. Ігровий нікнейм',
      f2: '2. Ім’я та прізвище персонажа (RP)',
      f3: '3. Вік персонажа',
      f4: '4. Рівень персонажа (якщо потрібен)',
      f5: '5. Досвід у RolePlay (детально)',
      f6: '6. Досвід у вибраній фракції',
      f7: '7. Чому ви хочете вступити саме до цієї фракції?',
      f8: '8. Чому адміністрація фракції повинна прийняти саме вас?',
      f9: '9. Додаткова інформація (Discord, онлайн на день тощо)',
      submitBtn: 'Відправити анкету на розгляд',
      submittedToast: 'Анкету успішно відправлено! Відстежуйте статус в особистому кабінеті.'
    },
    licenseApp: {
      title: 'Отримання офіційної ліцензії',
      subtitle: 'Подайте заяву на отримання ліцензії персонажа. Після схвалення вона автоматично з’явиться у вашому кабінеті.',
      loginRequired: 'Для подання заявки на ліцензію необхідно авторизуватися на порталі.',
      noTypesAvailable: 'Типи ліцензій ще налаштовуються адміністрацією в адмін-панелі.',
      f1: '1. Ігровий нікнейм',
      f2: '2. Ім’я та прізвище персонажа',
      f3: '3. Вік персонажа',
      f4: '4. Яку саме ліцензію бажаєте отримати?',
      f5: '5. Причина отримання ліцензії',
      f6: '6. Додаткова інформація',
      submitBtn: 'Подати заявку на ліцензію',
      submittedToast: 'Заявку на ліцензію подано! Очікуйте рішення адміністрації.'
    },
    extra: {
      factionsTitle: 'Фракції сервера CHERNIHIV RP',
      factionsSub: 'Державні та кримінальні організації, вимоги до кандидатів та подання анкети',
      applyNow: 'Подати анкету',
      lawsTitle: 'Законодавство CHERNIHIV RP',
      lawsSub: 'Офіційні кодекси, закони та нормативно-правові акти сервера',
      forumTitle: 'Офіційний форум спільноти',
      forumSub: 'Обговорення ігрового процесу, пропозиції щодо покращення та звернення гравців',
      newTopicBtn: 'Створити тему',
      topicTitlePlaceholder: 'Заголовок теми обговорення',
      topicBodyPlaceholder: 'Текст вашого повідомлення або звернення...',
      replyPlaceholder: 'Написати відповідь у тему...',
      sendReply: 'Відправити',
      helpTitle: 'Допомога гравцям (FAQ та Старт гри)',
      helpSub: 'Усе, що потрібно знати новачку та досвідченому гравцю на CHERNIHIV RP'
    },
    statuses: {
      pending: 'Очікує розгляду',
      approved: 'Прийнята / Схвалена',
      rejected: 'Відхилена'
    },
    admin: {
      title: 'Адміністративна панель CHERNIHIV RP',
      subtitle: 'Захищений центр керування користувачами, валютою CR, магазином, заявками та контентом',
      accessDenied: 'Доступ заборонено! Цей розділ доступний лише уповноваженим адміністраторам порталу.',
      tabs: {
        users: 'Користувачі',
        cr: 'Валюта CR',
        shop: 'Магазин CR',
        factions: 'Анкети фракцій',
        licenses: 'Ліцензії',
        content: 'Контент і Списки',
        logs: 'Журнал дій'
      }
    }
  },
  ru: {
    brandSub: 'ОФИЦИАЛЬНЫЙ ROLEPLAY ПОРТАЛ',
    serverStatus: 'СЕРВЕР ОНЛАЙН • CHERNIHIV RP',
    nav: {
      home: 'Главная',
      cabinet: 'Кабинет',
      shop: 'Магазин CR',
      rules: 'Правила',
      factionApp: 'Вступление во фракцию',
      licenseApp: 'Лицензии',
      factions: 'Фракции',
      laws: 'Законодательство',
      forum: 'Форум',
      news: 'Новости',
      help: 'Помощь',
      admin: 'Админ-панель'
    },
    auth: {
      login: 'Вход',
      register: 'Регистрация',
      logout: 'Выйти',
      nickname: 'Игровой никнейм',
      nicknamePlaceholder: 'Например: Taras_Shevchenko',
      password: 'Пароль портала',
      passwordPlaceholder: 'Минимум 6 символов',
      confirmPassword: 'Повторите пароль',
      confirmPlaceholder: 'Введите пароль ещё раз',
      portalSecurityNote: 'Это отдельный пароль от веб-портала CHERNIHIV RP, а не пароль от игры или Discord.',
      submitLogin: 'Войти в кабинет',
      submitRegister: 'Создать аккаунт',
      switchToReg: 'Нет аккаунта? Зарегистрироваться',
      switchToLogin: 'Уже есть аккаунт? Войти',
      errShortNick: 'Игровой никнейм должен содержать от 3 до 24 символов (латиница, цифры, _).',
      errNickTaken: 'Этот игровой никнейм уже зарегистрирован на портале!',
      errShortPass: 'Пароль должен содержать минимум 6 символов.',
      errPassMismatch: 'Пароли не совпадают!',
      errInvalidCreds: 'Неверный игровой никнейм или пароль.',
      welcomeBack: 'С возвращением на портал CHERNIHIV RP!',
      accountCreated: 'Аккаунт успешно создан! Добро пожаловать!'
    },
    home: {
      heroBadge: 'НОВОЕ ПОКОЛЕНИЕ UKRAINIAN ROLEPLAY',
      heroTitle: 'CHERNIHIV RP',
      heroDesc: 'Масштабный ролевой проект, где каждый игрок создаёт собственную историю. Государственные структуры, бизнес, законодательство, система репутации, внутренняя валюта CR и уникальная атмосфера Чернигова.',
      btnCabinet: 'Личный кабинет',
      btnShop: 'Магазин CR',
      btnRules: 'Правила сервера',
      latestNews: 'Последние новости и объявления',
      allNews: 'Все новости',
      quickSections: 'Основные разделы портала',
      secShopDesc: 'Эксклюзивные фоны профиля, сезонные и неоновые темы за валюту CR.',
      secFactionDesc: 'Подай электронную анкету на вступление в выбранную фракцию сервера.',
      secLicenseDesc: 'Оформление официальных лицензий персонажа с автоматическим занесением в профиль.',
      secRulesDesc: 'Официальный свод правил проекта и интерактивный поиск по пунктам.',
      secLawsDesc: 'Конституция, уголовный и административный кодексы города/штата.',
      secForumDesc: 'Общение игроков, предложения по улучшению и обращения к администрации.'
    },
    cabinet: {
      title: 'Личный кабинет игрока',
      subtitle: 'Управление профилем, балансом CR, оформлением, фракцией и лицензиями',
      regDate: 'Дата регистрации',
      balance: 'Баланс CR',
      faction: 'Текущая фракция',
      noFaction: 'Без фракции',
      rank: 'Должность / Ранг',
      noRank: 'Не установлена',
      role: 'Статус игрока',
      roleAdmin: 'Администратор портала',
      rolePlayer: 'Игрок сервера',
      tabOverview: 'Обзор и Профиль',
      tabThemes: 'Мои темы оформления',
      tabApps: 'Мои анкеты и Лицензии',
      tabHistory: 'История операций CR',
      tabSettings: 'Настройки профиля',
      activeTheme: 'Активная тема профиля',
      defaultTheme: 'Стандартная тема CHERNIHIV RP',
      resetTheme: 'Сбросить до стандартной',
      activateTheme: 'Активировать фон',
      currentlyActive: 'Активна сейчас',
      noThemesOwned: 'У вас ещё нет купленных тем. Перейдите в Магазин CR, чтобы украсить профиль!',
      goToShop: 'Перейти в Магазин CR',
      myLicenses: 'Полученные лицензии',
      noLicenses: 'Полученных лицензий пока нет.',
      issuedDate: 'Дата выдачи',
      statusActive: 'Активна',
      statusRevoked: 'Отозвана',
      myFactionApps: 'Поданные анкеты во фракцию',
      myLicenseApps: 'Поданные заявки на лицензии',
      noAppsYet: 'Вы ещё не подавали заявок.',
      adminComment: 'Комментарий администрации',
      avatarUrlLabel: 'URL аватара или выбор пресета',
      saveAvatar: 'Сохранить аватар',
      avatarSaved: 'Аватар профиля обновлён!',
      grantAdminSelf: 'Активировать права Администратора (Режим настройки)',
      grantAdminHint: 'Для тестирования админ-панели вы можете выдать себе права администратора, если на сервере ещё нет главного админа или для проверки функционала.'
    },
    shop: {
      title: 'МАГАЗИН ОФОРМЛЕНИЯ CR',
      subtitle: 'Покупайте уникальные фоны профиля, праздничные и неоновые темы за внутреннюю валюту CR (от 100 до 500 CR)',
      searchPlaceholder: 'Поиск темы по названию...',
      cats: {
        all: 'Все темы',
        newyear: 'Новогодние',
        easter: 'Пасхальные',
        halloween: 'Хэллоуинские',
        colors: 'Цветные'
      },
      previewBtn: 'Просмотр',
      buyBtn: 'Купить',
      ownedBtn: 'Куплено',
      confirmTitle: 'Подтверждение покупки',
      confirmDesc: 'Вы действительно хотите приобрести оформление профиля',
      priceLabel: 'Стоимость',
      yourBalance: 'Ваш текущий баланс',
      afterBalance: 'Остаток после покупки',
      insufficientFunds: 'Недостаточно CR на балансе! Пополнение CR осуществляется администрацией сервера.',
      confirmBuyBtn: 'Подтвердить покупку',
      cancelBtn: 'Отмена',
      purchaseSuccess: 'Тема успешно приобретена! Активируйте её в личном кабинете.',
      livePreviewTitle: 'Живой предпросмотр профиля'
    },
    rules: {
      title: 'Правила сервера CHERNIHIV RP',
      officialSourceLabel: 'Официальный источник правил проекта:',
      openOfficialBtn: 'Открыть официальный сайт правил',
      noticeTitle: 'Важная техническая информация о загрузке правил',
      noticeText: 'Внешний ресурс https://chernihivrp.onrender.com/ не позволяет автоматически загрузить полный текст без прямого доступа из браузера (политика CORS/защита сервера). Чтобы не искажать и не выдумывать правила сервера, портал не генерирует вымышленных пунктов. Администратор или игрок может вставить скопированный текст с официального сайта ниже — система сохранит все разделы, пункты, подпункты и оригинальную нумерацию!',
      searchPlaceholder: 'Поиск по номеру пункта или ключевому слову...',
      allCategories: 'Все разделы',
      importBtn: 'Импортировать текст правил с сайта',
      importModalTitle: 'Импорт официальных правил CHERNIHIV RP',
      importInstructions: '1. Откройте https://chernihivrp.onrender.com/ 2. Выделите и скопируйте полный текст правил (Ctrl+A, Ctrl+C). 3. Вставьте в поле ниже — структура разделов и оригинальная нумерация будут сохранены.',
      importPlaceholder: 'Вставьте сюда скопированный текст правил с chernihivrp.onrender.com...',
      importSaveBtn: 'Сохранить правила на портале',
      emptyRules: 'Текст правил ещё не импортирован. Нажмите «Открыть официальный сайт правил» или воспользуйтесь кнопкой импорта.'
    },
    factionApp: {
      title: 'Вступление во фракцию',
      subtitle: 'Заполните электронную анкету для рассмотрения руководством и администрацией фракции',
      loginRequired: 'Для подачи анкеты во фракцию необходимо войти в аккаунт или зарегистрироваться.',
      selectFaction: 'Выберите желаемую фракцию',
      noFactionsAvailable: 'Список фракций ещё наполняется администрацией сервера.',
      f1: '1. Игровой никнейм',
      f2: '2. Имя и фамилия персонажа (RP)',
      f3: '3. Возраст персонажа',
      f4: '4. Уровень персонажа (если требуется)',
      f5: '5. Опыт в RolePlay (подробно)',
      f6: '6. Опыт в выбранной фракции',
      f7: '7. Почему вы хотите вступить именно в эту фракцию?',
      f8: '8. Почему администрация фракции должна принять именно вас?',
      f9: '9. Дополнительная информация (Discord, онлайн в день и т.д.)',
      submitBtn: 'Отправить анкету на рассмотрение',
      submittedToast: 'Анкета успешно отправлена! Отслеживайте статус в личном кабинете.'
    },
    licenseApp: {
      title: 'Получение официальной лицензии',
      subtitle: 'Подайте заявление на получение лицензии персонажа. После одобрения она автоматически появится в вашем кабинете.',
      loginRequired: 'Для подачи заявки на лицензию необходимо авторизоваться на портале.',
      noTypesAvailable: 'Типы лицензий ещё настраиваются администрацией в админ-панели.',
      f1: '1. Игровой никнейм',
      f2: '2. Имя и фамилия персонажа',
      f3: '3. Возраст персонажа',
      f4: '4. Какую именно лицензию хотите получить?',
      f5: '5. Причина получения лицензии',
      f6: '6. Дополнительная информация',
      submitBtn: 'Подать заявку на лицензию',
      submittedToast: 'Заявка на лицензию подана! Ожидайте решения администрации.'
    },
    extra: {
      factionsTitle: 'Фракции сервера CHERNIHIV RP',
      factionsSub: 'Государственные и криминальные организации, требования к кандидатам и подача анкеты',
      applyNow: 'Подать анкету',
      lawsTitle: 'Законодательство CHERNIHIV RP',
      lawsSub: 'Официальные кодексы, законы и нормативно-правовые акты сервера',
      forumTitle: 'Официальный форум сообщества',
      forumSub: 'Обсуждение игрового процесса, предложения по улучшению и обращения игроков',
      newTopicBtn: 'Создать тему',
      topicTitlePlaceholder: 'Заголовок темы обсуждения',
      topicBodyPlaceholder: 'Текст вашего сообщения или обращения...',
      replyPlaceholder: 'Написать ответ в тему...',
      sendReply: 'Отправить',
      helpTitle: 'Помощь игрокам (FAQ и Старт игры)',
      helpSub: 'Всё, что нужно знать новичку и опытному игроку на CHERNIHIV RP'
    },
    statuses: {
      pending: 'Ожидает рассмотрения',
      approved: 'Принята / Одобрена',
      rejected: 'Отклонена'
    },
    admin: {
      title: 'Административная панель CHERNIHIV RP',
      subtitle: 'Защищённый центр управления пользователями, валютой CR, магазином, заявками и контентом',
      accessDenied: 'Доступ запрещён! Этот раздел доступен только уполномоченным администраторам портала.',
      tabs: {
        users: 'Пользователи',
        cr: 'Валюта CR',
        shop: 'Магазин CR',
        factions: 'Анкеты фракций',
        licenses: 'Лицензии',
        content: 'Контент и Списки',
        logs: 'Журнал действий'
      }
    }
  }
};

// ============================================================================
// 3. DEFAULT STORE ITEMS (ALL 28 REQUIRED THEMES, 100 - 500 CR)
// ============================================================================
const DEFAULT_SHOP_THEMES = [
  // Новорічні теми (8)
  {
    id: 'ny_night',
    category: 'newyear',
    price: 350,
    nameUa: 'Новорічна ніч',
    nameRu: 'Новогодняя ночь',
    descUa: 'Глибоке зоряне небо зимової ночі з м’яким блакитно-сріблястим сяйвом.',
    descRu: 'Глубокое звёздное небо зимней ночи с мягким голубовато-серебристым сиянием.',
    gradient: 'linear-gradient(135deg, #040b1c 0%, #0d254c 50%, #1e3a8a 100%)',
    borderGlow: 'rgba(56, 189, 248, 0.6)',
    particleType: 'snow'
  },
  {
    id: 'ny_christmas',
    category: 'newyear',
    price: 320,
    nameUa: 'Різдвяна атмосфера',
    nameRu: 'Рождественская атмосфера',
    descUa: 'Теплі золотисто-смарагдові відтінки затишного різдвяного вечора.',
    descRu: 'Тёплые золотисто-изумрудные оттенки уютного рождественского вечера.',
    gradient: 'linear-gradient(135deg, #062118 0%, #14532d 55%, #78350f 100%)',
    borderGlow: 'rgba(251, 191, 36, 0.55)',
    particleType: 'sparkles'
  },
  {
    id: 'ny_snow_city',
    category: 'newyear',
    price: 300,
    nameUa: 'Сніжне місто',
    nameRu: 'Снежный город',
    descUa: 'Крижаний панорамний фон засніжених вулиць вечірнього мегаполіса.',
    descRu: 'Ледяной панорамный фон заснеженных улиц вечернего мегаполиса.',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #38bdf8 100%)',
    borderGlow: 'rgba(125, 211, 252, 0.55)',
    particleType: 'snow'
  },
  {
    id: 'ny_trees_snow',
    category: 'newyear',
    price: 340,
    nameUa: 'Ялинки та сніг',
    nameRu: 'Ёлки и снег',
    descUa: 'Хвойний темно-зелений градієнт із кристально-білим снігопадом.',
    descRu: 'Хвойный тёмно-зелёный градиент с кристально-белым снегопадом.',
    gradient: 'linear-gradient(135deg, #051b11 0%, #064e3b 55%, #0284c7 100%)',
    borderGlow: 'rgba(52, 211, 153, 0.55)',
    particleType: 'snow'
  },
  {
    id: 'ny_winter_neon',
    category: 'newyear',
    price: 400,
    nameUa: 'Зимовий неон',
    nameRu: 'Зимний неон',
    descUa: 'Кіберпанк-зима: поєднання арктичного блакитного та неонового фіолетового.',
    descRu: 'Киберпанк-зима: сочетание арктического голубого и неонового фиолетового.',
    gradient: 'linear-gradient(135deg, #090d16 0%, #1d4ed8 45%, #7c3aed 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.7)',
    particleType: 'snow'
  },
  {
    id: 'ny_lights',
    category: 'newyear',
    price: 360,
    nameUa: 'Святкові вогники',
    nameRu: 'Праздничные огоньки',
    descUa: 'Яскраві переливи гірлянд на темно-синьому оксамитовому тлі.',
    descRu: 'Яркие переливы гирлянд на тёмно-синем бархатном фоне.',
    gradient: 'linear-gradient(135deg, #111827 0%, #311042 50%, #b45309 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.65)',
    particleType: 'sparkles'
  },
  {
    id: 'ny_fairytale',
    category: 'newyear',
    price: 450,
    nameUa: 'Зимова казка',
    nameRu: 'Зимняя сказка',
    descUa: 'Ексклюзивне північне сяйво з магічними бірюзово-фіолетовими хвилями.',
    descRu: 'Эксклюзивное северное сияние с магическими бирюзово-фиолетовыми волнами.',
    gradient: 'linear-gradient(135deg, #04121f 0%, #0e7490 45%, #6d28d9 100%)',
    borderGlow: 'rgba(34, 211, 238, 0.75)',
    particleType: 'snow'
  },
  {
    id: 'ny_chernihiv',
    category: 'newyear',
    price: 500,
    nameUa: 'Новорічний Чернігів',
    nameRu: 'Новогодний Чернигов',
    descUa: 'Легендарна колекційна тема столиці Полісся у святковому неоново-золотому сяйві!',
    descRu: 'Легендарная коллекционная тема столицы Полесья в праздничном неоново-золотом сиянии!',
    gradient: 'linear-gradient(135deg, #070b19 0%, #1e3a8a 40%, #4f46e5 75%, #d97706 100%)',
    borderGlow: 'rgba(250, 204, 21, 0.85)',
    particleType: 'sparkles'
  },

  // Великодні теми (5)
  {
    id: 'ea_atmosphere',
    category: 'easter',
    price: 300,
    nameUa: 'Великодня атмосфера',
    nameRu: 'Пасхальная атмосфера',
    descUa: 'Світлий весняний градієнт із теплим сонячним та небесним відтінком.',
    descRu: 'Светлый весенний градиент с тёплым солнечным и небесным оттенком.',
    gradient: 'linear-gradient(135deg, #131c31 0%, #0369a1 50%, #ca8a04 100%)',
    borderGlow: 'rgba(250, 204, 21, 0.55)',
    particleType: 'sparkles'
  },
  {
    id: 'ea_spring_park',
    category: 'easter',
    price: 250,
    nameUa: 'Весняний парк',
    nameRu: 'Весенний парк',
    descUa: 'Свіжа зелень весняних алей та м’яке ранкове світло.',
    descRu: 'Свежая зелень весенних аллей и мягкий утренний свет.',
    gradient: 'linear-gradient(135deg, #071912 0%, #15803d 55%, #0d9488 100%)',
    borderGlow: 'rgba(74, 222, 128, 0.55)',
    particleType: 'none'
  },
  {
    id: 'ea_colors',
    category: 'easter',
    price: 280,
    nameUa: 'Великодні кольори',
    nameRu: 'Пасхальные цвета',
    descUa: 'Гармонійне поєднання пастельно-блакитного, лавандового та золотого.',
    descRu: 'Гармоничное сочетание пастельно-голубого, лавандового и золотого.',
    gradient: 'linear-gradient(135deg, #16182c 0%, #4338ca 45%, #0284c7 80%, #eab308 100%)',
    borderGlow: 'rgba(167, 139, 250, 0.6)',
    particleType: 'sparkles'
  },
  {
    id: 'ea_flowers',
    category: 'easter',
    price: 260,
    nameUa: 'Весняні квіти',
    nameRu: 'Весенние цветы',
    descUa: 'Ніжний рожево-фіолетовий весняний цвіт на глибокому темному фоні.',
    descRu: 'Нежный розово-фиолетовый весенний цвет на глубоком тёмном фоне.',
    gradient: 'linear-gradient(135deg, #190d24 0%, #86198f 55%, #db2777 100%)',
    borderGlow: 'rgba(244, 114, 182, 0.6)',
    particleType: 'sparkles'
  },
  {
    id: 'ea_festive',
    category: 'easter',
    price: 320,
    nameUa: 'Святковий фон',
    nameRu: 'Праздничный фон',
    descUa: 'Урочистий синьо-золотий градієнт із м’яким святковим підсвічуванням.',
    descRu: 'Торжественный сине-золотой градиент с мягкой праздничной подсветкой.',
    gradient: 'linear-gradient(135deg, #0b132b 0%, #1d4ed8 55%, #b45309 100%)',
    borderGlow: 'rgba(96, 165, 250, 0.65)',
    particleType: 'sparkles'
  },

  // Геловінські теми (5)
  {
    id: 'hw_night',
    category: 'halloween',
    price: 350,
    nameUa: 'Нічний Геловін',
    nameRu: 'Ночной Хэллоуин',
    descUa: 'Моторошна нічна імла з криваво-помаранчевим горизонтом.',
    descRu: 'Жуткая ночная мгла с кроваво-оранжевым горизонтом.',
    gradient: 'linear-gradient(135deg, #09060d 0%, #3b0764 50%, #c2410c 100%)',
    borderGlow: 'rgba(249, 115, 22, 0.65)',
    particleType: 'embers'
  },
  {
    id: 'hw_castle',
    category: 'halloween',
    price: 400,
    nameUa: 'Темний замок',
    nameRu: 'Тёмный замок',
    descUa: 'Готична архітектура ночі у багряно-фіолетових тінях.',
    descRu: 'Готическая архитектура ночи в багрово-фиолетовых тенях.',
    gradient: 'linear-gradient(135deg, #050508 0%, #1f1235 50%, #7f1d1d 100%)',
    borderGlow: 'rgba(220, 38, 38, 0.6)',
    particleType: 'embers'
  },
  {
    id: 'hw_neon',
    category: 'halloween',
    price: 380,
    nameUa: 'Помаранчево-фіолетовий неон',
    nameRu: 'Оранжево-фиолетовый неон',
    descUa: 'Контрастне неонове світіння для поціновувачів нічного драйву.',
    descRu: 'Контрастное неоновое свечение для ценителей ночного драйва.',
    gradient: 'linear-gradient(135deg, #0f0718 0%, #6b21a8 50%, #ea580c 100%)',
    borderGlow: 'rgba(192, 132, 252, 0.7)',
    particleType: 'embers'
  },
  {
    id: 'hw_pumpkins',
    category: 'halloween',
    price: 310,
    nameUa: 'Геловінські гарбузи',
    nameRu: 'Хэллоуинские тыквы',
    descUa: 'Тепле полум’я ліхтарів Джека на графітово-чорному тлі.',
    descRu: 'Тёплое пламя фонарей Джека на графитово-чёрном фоне.',
    gradient: 'linear-gradient(135deg, #110c08 0%, #7c2d12 55%, #d97706 100%)',
    borderGlow: 'rgba(251, 146, 60, 0.65)',
    particleType: 'embers'
  },
  {
    id: 'hw_mystic',
    category: 'halloween',
    price: 460,
    nameUa: 'Містична ніч',
    nameRu: 'Мистическая ночь',
    descUa: 'Ексклюзивний магічний туман зі смарагдово-фіолетовими іскрами.',
    descRu: 'Эксклюзивный магический туман с изумрудно-фиолетовыми искрами.',
    gradient: 'linear-gradient(135deg, #050811 0%, #4c1d95 50%, #065f46 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.8)',
    particleType: 'embers'
  },

  // Звичайні кольорові теми (10)
  {
    id: 'col_red',
    category: 'colors',
    price: 100,
    nameUa: 'Червона',
    nameRu: 'Красная',
    descUa: 'Класичний насичений темно-червоний градієнт профілю.',
    descRu: 'Классический насыщенный тёмно-красный градиент профиля.',
    gradient: 'linear-gradient(135deg, #14070a 0%, #7f1d1d 60%, #dc2626 100%)',
    borderGlow: 'rgba(239, 68, 68, 0.5)',
    particleType: 'none'
  },
  {
    id: 'col_blue',
    category: 'colors',
    price: 100,
    nameUa: 'Синя',
    nameRu: 'Синяя',
    descUa: 'Глибокий королівський синій фон у фірмовому стилі порталу.',
    descRu: 'Глубокий королевский синий фон в фирменном стиле портала.',
    gradient: 'linear-gradient(135deg, #070d1f 0%, #1e3a8a 60%, #2563eb 100%)',
    borderGlow: 'rgba(59, 130, 246, 0.55)',
    particleType: 'none'
  },
  {
    id: 'col_purple',
    category: 'colors',
    price: 120,
    nameUa: 'Фіолетова',
    nameRu: 'Фиолетовая',
    descUa: 'Елегантний ультрафіолетовий стиль із м’якою глибиною.',
    descRu: 'Элегантный ультрафиолетовый стиль с мягкой глубиной.',
    gradient: 'linear-gradient(135deg, #0f071c 0%, #4c1d95 60%, #7c3aed 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.55)',
    particleType: 'none'
  },
  {
    id: 'col_green',
    category: 'colors',
    price: 100,
    nameUa: 'Зелена',
    nameRu: 'Зелёная',
    descUa: 'Стриманий смарагдово-зелений фон для впевненого стилю.',
    descRu: 'Сдержанный изумрудно-зелёный фон для уверенного стиля.',
    gradient: 'linear-gradient(135deg, #06140e 0%, #14532d 60%, #16a34a 100%)',
    borderGlow: 'rgba(34, 197, 94, 0.5)',
    particleType: 'none'
  },
  {
    id: 'col_cyan',
    category: 'colors',
    price: 110,
    nameUa: 'Блакитна',
    nameRu: 'Голубая',
    descUa: 'Чистий крижаний блакитний градієнт із високою контрастністю.',
    descRu: 'Чистый ледяной голубой градиент с высокой контрастностью.',
    gradient: 'linear-gradient(135deg, #06151f 0%, #0e7490 60%, #06b6d4 100%)',
    borderGlow: 'rgba(6, 182, 212, 0.55)',
    particleType: 'none'
  },
  {
    id: 'col_pink',
    category: 'colors',
    price: 130,
    nameUa: 'Рожева',
    nameRu: 'Розовая',
    descUa: 'Яскравий неоново-рожевий акцент для виділення профілю.',
    descRu: 'Яркий неоново-розовый акцент для выделения профиля.',
    gradient: 'linear-gradient(135deg, #190714 0%, #831843 60%, #db2777 100%)',
    borderGlow: 'rgba(236, 72, 153, 0.55)',
    particleType: 'none'
  },
  {
    id: 'col_gold',
    category: 'colors',
    price: 150,
    nameUa: 'Золота',
    nameRu: 'Золотая',
    descUa: 'Преміальний темно-золотий відтінок статусу та успіху.',
    descRu: 'Премиальный тёмно-золотой оттенок статуса и успеха.',
    gradient: 'linear-gradient(135deg, #171105 0%, #78350f 60%, #d97706 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.6)',
    particleType: 'sparkles'
  },
  {
    id: 'col_bw',
    category: 'colors',
    price: 120,
    nameUa: 'Чорно-біла',
    nameRu: 'Чёрно-белая',
    descUa: 'Суворий монохромний мінімалізм у стилі нуар.',
    descRu: 'Строгий монохромный минимализм в стиле нуар.',
    gradient: 'linear-gradient(135deg, #050505 0%, #262626 60%, #525252 100%)',
    borderGlow: 'rgba(212, 212, 212, 0.45)',
    particleType: 'none'
  },
  {
    id: 'col_neon',
    category: 'colors',
    price: 150,
    nameUa: 'Неонова',
    nameRu: 'Неоновая',
    descUa: 'Фірмовий кібер-градієнт CHERNIHIV RP: синій, фіолетовий та ціан.',
    descRu: 'Фирменный кибер-градиент CHERNIHIV RP: синий, фиолетовый и циан.',
    gradient: 'linear-gradient(135deg, #070b19 0%, #2563eb 45%, #9333ea 100%)',
    borderGlow: 'rgba(56, 189, 248, 0.7)',
    particleType: 'sparkles'
  },
  {
    id: 'col_graphite',
    category: 'colors',
    price: 100,
    nameUa: 'Графітова',
    nameRu: 'Графитовая',
    descUa: 'Стильний матовий графітовий метал для стриманого профілю.',
    descRu: 'Стильный матовый графитовый металл для сдержанного профиля.',
    gradient: 'linear-gradient(135deg, #0b0d12 0%, #1e2430 60%, #334155 100%)',
    borderGlow: 'rgba(148, 163, 184, 0.45)',
    particleType: 'none'
  },

  // Інші теми (5): Космос, Нічне місто, Кіберпанк, Арктика, Мінімалізм
  {
    id: 'ext_space',
    category: 'extra',
    price: 470,
    nameUa: 'Космос',
    nameRu: 'Космос',
    descUa: 'Глибока галактична туманність із зоряним пилом та космічним сяйвом.',
    descRu: 'Глубокая галактическая туманность со звёздной пылью и космическим сиянием.',
    gradient: 'linear-gradient(135deg, #03040a 0%, #1e1b4b 45%, #4c1d95 80%, #0284c7 100%)',
    borderGlow: 'rgba(129, 140, 248, 0.8)',
    particleType: 'sparkles'
  },
  {
    id: 'ext_night_city',
    category: 'extra',
    price: 380,
    nameUa: 'Нічне місто',
    nameRu: 'Ночной город',
    descUa: 'Атмосфера нічних проспектів і ліхтарів у глибоких синьо-графітових тонах.',
    descRu: 'Атмосфера ночных проспектов и фонарей в глубоких сине-графитовых тонах.',
    gradient: 'linear-gradient(135deg, #070a12 0%, #111827 50%, #1e3a8a 100%)',
    borderGlow: 'rgba(59, 130, 246, 0.65)',
    particleType: 'sparkles'
  },
  {
    id: 'ext_cyberpunk',
    category: 'extra',
    price: 490,
    nameUa: 'Кіберпанк',
    nameRu: 'Киберпанк',
    descUa: 'Ексклюзивний неоновий кіберпанк із фіолетово-блакитним пульсом.',
    descRu: 'Эксклюзивный неоновый киберпанк с фиолетово-голубым пульсом.',
    gradient: 'linear-gradient(135deg, #090414 0%, #581c87 45%, #0891b2 100%)',
    borderGlow: 'rgba(34, 211, 238, 0.8)',
    particleType: 'sparkles'
  },
  {
    id: 'ext_arctic',
    category: 'extra',
    price: 360,
    nameUa: 'Арктика',
    nameRu: 'Арктика',
    descUa: 'Холодне полярне сяйво над крижаними просторами.',
    descRu: 'Холодное полярное сияние над ледяными просторами.',
    gradient: 'linear-gradient(135deg, #04101a 0%, #0369a1 55%, #22d3ee 100%)',
    borderGlow: 'rgba(103, 232, 249, 0.7)',
    particleType: 'snow'
  },
  {
    id: 'ext_minimalism',
    category: 'extra',
    price: 140,
    nameUa: 'Мінімалізм',
    nameRu: 'Минимализм',
    descUa: 'Чистий лаконічний темно-графітовий фон без зайвих деталей.',
    descRu: 'Чистый лаконичный тёмно-графитовый фон без лишних деталей.',
    gradient: 'linear-gradient(135deg, #090b10 0%, #161b26 60%, #1f2937 100%)',
    borderGlow: 'rgba(148, 163, 184, 0.4)',
    particleType: 'none'
  }
];

const INITIAL_NEWS = [
  {
    id: 'news_1',
    date: '2026-12-10',
    tagUa: 'ОФІЦІЙНИЙ ЗАПУСК',
    tagRu: 'ОФИЦИАЛЬНЫЙ ЗАПУСК',
    titleUa: 'Відкриття нового вебпорталу CHERNIHIV RP!',
    titleRu: 'Открытие нового веб-портала CHERNIHIV RP!',
    bodyUa: 'Вітаємо всіх гравців! Відтепер на офіційному порталі доступні особисті кабінети, внутрішня валюта CR, магазин оформлення профілю, електронні анкети на вступ до фракцій та оформлення ліцензій.',
    bodyRu: 'Приветствуем всех игроков! Отныне на официальном портале доступны личные кабинеты, внутренняя валюта CR, магазин оформления профиля, электронные анкеты на вступление во фракции и оформление лицензий.'
  },
  {
    id: 'news_2',
    date: '2026-12-11',
    tagUa: 'МАГАЗИН CR',
    tagRu: 'МАГАЗИН CR',
    titleUa: 'Зимова та святкова колекція тем уже в Магазині CR',
    titleRu: 'Зимняя и праздничная коллекция тем уже в Магазине CR',
    bodyUa: 'Прикрасьте свій особистий кабінет ексклюзивними фонами: «Новорічний Чернігів», «Зимовий неон», «Зимова казка» та іншими тематичними оформленнями від 100 до 500 CR.',
    bodyRu: 'Украсьте свой личный кабинет эксклюзивными фонами: «Новогодний Чернигов», «Зимний неон», «Зимняя сказка» и другими тематическими оформлениями от 100 до 500 CR.'
  }
];

const INITIAL_LAWS = [
  {
    id: 'law_1',
    codeUa: 'РОЗДІЛ I • КОНСТИТУЦІЯ',
    codeRu: 'РАЗДЕЛ I • КОНСТИТУЦИЯ',
    titleUa: 'Конституція та базові права громадян CHERNIHIV RP',
    titleRu: 'Конституция и базовые права граждан CHERNIHIV RP',
    contentUa: 'Стаття 1. CHERNIHIV RP є правовою RolePlay-спільнотою. Усі гравці рівні перед законом незалежно від посади у фракції.\nСтаття 2. Кожен громадянин має право на захист, чесний розгляд звернень та отримання ліцензій у встановленому порядку.\n(Адміністрація може доповнювати та редагувати кодекси через адмін-панель).',
    contentRu: 'Статья 1. CHERNIHIV RP является правовым RolePlay-сообществом. Все игроки равны перед законом независимо от должности во фракции.\nСтатья 2. Каждый гражданин имеет право на защиту, честное рассмотрение обращений и получение лицензий в установленном порядке.\n(Администрация может дополнять и редактировать кодексы через админ-панель).'
  },
  {
    id: 'law_2',
    codeUa: 'РОЗДІЛ II • КРИМІНАЛЬНИЙ ТА АДМІНІСТРАТИВНИЙ КОДЕКСИ',
    codeRu: 'РАЗДЕЛ II • УГОЛОВНЫЙ И АДМИНИСТРАТИВНЫЙ КОДЕКСЫ',
    titleUa: 'Порядок обігу зброї, транспорту та ведення бізнесу',
    titleRu: 'Порядок оборота оружия, транспорта и ведения бизнеса',
    contentUa: '1. Керування транспортними засобами та володіння спецзасобами дозволяється лише за наявності відповідної офіційної ліцензії в особистому кабінеті.\n2. Порушення громадського порядку тягне за собою адміністративну або кримінальну відповідальність згідно з RP-процесом.',
    contentRu: '1. Управление транспортными средствами и владение спецсредствами разрешается только при наличии соответствующей официальной лицензии в личном кабинете.\n2. Нарушение общественного порядка влечёт за собой административную или уголовную ответственность согласно RP-процессу.'
  }
];

const INITIAL_HELP = [
  {
    id: 'help_1',
    qUa: 'Як почати грати та користуватися порталом CHERNIHIV RP?',
    qRu: 'Как начать играть и пользоваться порталом CHERNIHIV RP?',
    aUa: '1. Зареєструйтеся на порталі, вказавши свій точний ігровий нікнейм та надійний пароль порталу.\n2. Ознайомтеся з офіційними правилами сервера.\n3. Подайте анкету на вступ до бажаної фракції або заявку на необхідну ліцензію у відповідних розділах.',
    aRu: '1. Зарегистрируйтесь на портале, указав свой точный игровой никнейм и надёжный пароль портала.\n2. Ознакомьтесь с официальными правилами сервера.\n3. Подайте анкету на вступление в желаемую фракцию или заявку на необходимую лицензию в соответствующих разделах.'
  },
  {
    id: 'help_2',
    qUa: 'Що таке валюта CR і як її отримати?',
    qRu: 'Что такое валюта CR и как её получить?',
    aUa: 'CR — це внутрішня бонусна валюта порталу CHERNIHIV RP. За CR ви можете купувати унікальні фони та теми оформлення для свого особистого кабінету в Магазині CR. Нарахування CR здійснюється адміністрацією за активність, участь у заходах та розвиток проєкту.',
    aRu: 'CR — это внутренняя бонусная валюта портала CHERNIHIV RP. За CR вы можете покупать уникальные фоны и темы оформления для своего личного кабинета в Магазине CR. Начисление CR осуществляется администрацией за активность, участие в мероприятиях и развитие проекта.'
  }
];

// ============================================================================
// 4. THEME VISUAL OVERLAY COMPONENT (SNOW / SPARKLES / EMBERS)
// ============================================================================
const ThemeAtmosphere = ({ theme }) => {
  if (!theme || !theme.particleType || theme.particleType === 'none') return null;
  const count = 18;
  const items = Array.from({ length: count });

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {items.map((_, idx) => {
        const left = `${(idx * 17 + 7) % 96}%`;
        const delay = `${(idx % 6) * 0.7}s`;
        const duration = `${4 + (idx % 5)}s`;
        const size = theme.particleType === 'snow' ? 6 + (idx % 5) : 5 + (idx % 4);
        let colorClass = 'bg-white/70';
        if (theme.particleType === 'sparkles') colorClass = 'bg-amber-300/80 shadow-[0_0_8px_#fbbf24]';
        if (theme.particleType === 'embers') colorClass = 'bg-orange-500/80 shadow-[0_0_8px_#f97316]';

        return (
          <span
            key={idx}
            style={{
              left,
              width: `${size}px`,
              height: `${size}px`,
              animationDelay: delay,
              animationDuration: duration
            }}
            className={`absolute -top-3 rounded-full animate-fall ${colorClass}`}
          />
        );
      })}
    </div>
  );
};

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Language & Navigation
  const [lang, setLang] = useState('ua');
  const t = TRANSLATIONS[lang];
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Firebase Auth & Current User Profile State
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authLoading, setAuthLoading] = useState(true);

  // Auth Form Fields
  const [nickInput, setNickInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [banNotice, setBanNotice] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [shopItems, setShopItems] = useState(DEFAULT_SHOP_THEMES);
  const [factions, setFactions] = useState([]);
  const [licenseTypes, setLicenseTypes] = useState([]);
  const [factionApps, setFactionApps] = useState([]);
  const [licenseApps, setLicenseApps] = useState([]);
  const [crTransactions, setCrTransactions] = useState([]);
  const [newsList, setNewsList] = useState(INITIAL_NEWS);
  const [lawsList, setLawsList] = useState(INITIAL_LAWS);
  const [helpList, setHelpList] = useState(INITIAL_HELP);
  const [forumTopics, setForumTopics] = useState([]);
  const [adminLogs, setAdminLogs] = useState([]);
  const [rulesSections, setRulesSections] = useState([]);

  // Local session UID when Firebase Email/Password provider returns auth/operation-not-allowed
  const [localSessionUid, setLocalSessionUid] = useState(() => {
    try {
      return localStorage.getItem('chernihiv_rp_session_uid') || '';
    } catch {
      return '';
    }
  });

  // Toast Notification Queue
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  // Cabinet Tabs & Settings
  const [cabinetTab, setCabinetTab] = useState('overview');
  const [avatarUrlInput, setAvatarUrlInput] = useState('');

  // Shop States
  const [shopCategory, setShopCategory] = useState('all');
  const [shopSearch, setShopSearch] = useState('');
  const [previewTheme, setPreviewTheme] = useState(null);
  const [confirmBuyTheme, setConfirmBuyTheme] = useState(null);

  // Rules States
  const [rulesSearch, setRulesSearch] = useState('');
  const [rulesCatFilter, setRulesCatFilter] = useState('all');
  const [importRulesOpen, setImportRulesOpen] = useState(false);
  const [rawRulesText, setRawRulesText] = useState('');

  // Faction Application Form
  const [fAppForm, setFAppForm] = useState({
    factionId: '',
    charName: '',
    charAge: '',
    charLevel: '',
    rpExp: '',
    factionExp: '',
    whyJoin: '',
    whyAccept: '',
    extraInfo: ''
  });

  // License Application Form
  const [lAppForm, setLAppForm] = useState({
    licenseTypeId: '',
    charName: '',
    charAge: '',
    reason: '',
    extraInfo: ''
  });

  // Forum States
  const [newTopicOpen, setNewTopicOpen] = useState(false);
  const [topicTitle, setTopicTitle] = useState('');
  const [topicBody, setTopicBody] = useState('');
  const [topicCategory, setTopicCategory] = useState('Загальне / Общее');
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Admin Panel States
  const [adminTab, setAdminTab] = useState('users');
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [editingUserModal, setEditingUserModal] = useState(null);
  const [crTargetUserId, setCrTargetUserId] = useState('');
  const [crAmount, setCrAmount] = useState(100);
  const [crOperation, setCrOperation] = useState('add');
  const [crReason, setCrReason] = useState('');

  // Admin Shop Item Form
  const [shopForm, setShopForm] = useState({
    id: '',
    category: 'newyear',
    price: 250,
    nameUa: '',
    nameRu: '',
    descUa: '',
    descRu: '',
    gradient: 'linear-gradient(135deg, #070b19 0%, #1d4ed8 50%, #7c3aed 100%)',
    borderGlow: 'rgba(59, 130, 246, 0.7)',
    particleType: 'sparkles'
  });
  const [editingShopId, setEditingShopId] = useState(null);

  // Admin Content Forms (Factions, License Types, News, Laws, Help)
  const [newFactionForm, setNewFactionForm] = useState({
    nameUa: '',
    nameRu: '',
    tag: '',
    descUa: '',
    descRu: '',
    reqUa: '',
    reqRu: '',
    leader: ''
  });
  const [editingFactionId, setEditingFactionId] = useState(null);

  const [newLicTypeForm, setNewLicTypeForm] = useState({
    nameUa: '',
    nameRu: '',
    descUa: '',
    descRu: ''
  });

  const [newNewsForm, setNewNewsForm] = useState({
    tagUa: 'ОНОВЛЕННЯ',
    tagRu: 'ОБНОВЛЕНИЕ',
    titleUa: '',
    titleRu: '',
    bodyUa: '',
    bodyRu: ''
  });

  const [newLawForm, setNewLawForm] = useState({
    codeUa: '',
    codeRu: '',
    titleUa: '',
    titleRu: '',
    contentUa: '',
    contentRu: ''
  });

  const [newHelpForm, setNewHelpForm] = useState({
    qUa: '',
    qRu: '',
    aUa: '',
    aRu: ''
  });

  // Admin Decision Modal for Applications
  const [decisionModal, setDecisionModal] = useState(null); // { type: 'faction'|'license', app, status }
  const [decisionComment, setDecisionComment] = useState('');
  const [decisionRank, setDecisionRank] = useState('');

  // Admin Ban Form State
  const [banTargetNick, setBanTargetNick] = useState('');
  const [banReason, setBanReason] = useState('');
  const [banDurationDays, setBanDurationDays] = useState('7');
  const [banPermanent, setBanPermanent] = useState(false);

  // Helper: check if a user's ban is currently active
  const getActiveBan = (userObj) => {
    if (!userObj || !userObj.ban) return null;
    if (userObj.ban.permanent) return userObj.ban;
    if (userObj.ban.expiresAt && new Date(userObj.ban.expiresAt).getTime() > Date.now()) {
      return userObj.ban;
    }
    return null;
  };

  // Initialize Firebase session on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Initial auth error:', err);
      }
    };

    initAuth();

    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Subscribe to all Firestore collections once authenticated (even anonymously for public read)
  useEffect(() => {
    if (!firebaseUser) return;

    const unsubs = [];

    // 1. Users Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('users'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setAllUsers(list);

          const activeUid =
            firebaseUser && !firebaseUser.isAnonymous ? firebaseUser.uid : localSessionUid;

          if (activeUid) {
            const me = list.find((u) => u.uid === activeUid || u.id === activeUid);
            if (me) {
              const activeBan = getActiveBan(me);
              if (activeBan) {
                setBanNotice(activeBan);
                setCurrentUserProfile(null);
                setLocalSessionUid('');
                try {
                  localStorage.removeItem('chernihiv_rp_session_uid');
                } catch {}
              } else {
                setCurrentUserProfile(me);
                setAvatarUrlInput(me.avatarUrl || '');
              }
            } else {
              setCurrentUserProfile(null);
            }
          } else {
            setCurrentUserProfile(null);
          }
        },
        (err) => console.error('Users listener error:', err)
      )
    );

    // 2. Shop Items Collection (Seed defaults if empty)
    unsubs.push(
      onSnapshot(
        getPublicCol('shop_items'),
        async (snap) => {
          if (snap.empty) {
            // Seed initial 28 themes
            for (const item of DEFAULT_SHOP_THEMES) {
              await setDoc(getPublicDoc('shop_items', item.id), item);
            }
          } else {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setShopItems(list);
          }
        },
        (err) => console.error('Shop listener error:', err)
      )
    );

    // 3. Factions Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('factions'),
        (snap) => {
          setFactions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => console.error('Factions listener error:', err)
      )
    );

    // 4. License Types Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('license_types'),
        (snap) => {
          setLicenseTypes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => console.error('License types listener error:', err)
      )
    );

    // 5. Faction Applications
    unsubs.push(
      onSnapshot(
        getPublicCol('faction_applications'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setFactionApps(list);
        },
        (err) => console.error('Faction apps listener error:', err)
      )
    );

    // 6. License Applications
    unsubs.push(
      onSnapshot(
        getPublicCol('license_applications'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setLicenseApps(list);
        },
        (err) => console.error('License apps listener error:', err)
      )
    );

    // 7. CR Transactions
    unsubs.push(
      onSnapshot(
        getPublicCol('cr_transactions'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setCrTransactions(list);
        },
        (err) => console.error('CR tx listener error:', err)
      )
    );

    // 8. News Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('news'),
        async (snap) => {
          if (snap.empty) {
            for (const n of INITIAL_NEWS) {
              await setDoc(getPublicDoc('news', n.id), n);
            }
          } else {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            setNewsList(list);
          }
        },
        (err) => console.error('News listener error:', err)
      )
    );

    // 9. Laws Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('laws'),
        async (snap) => {
          if (snap.empty) {
            for (const l of INITIAL_LAWS) {
              await setDoc(getPublicDoc('laws', l.id), l);
            }
          } else {
            setLawsList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        },
        (err) => console.error('Laws listener error:', err)
      )
    );

    // 10. Help FAQ Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('help'),
        async (snap) => {
          if (snap.empty) {
            for (const h of INITIAL_HELP) {
              await setDoc(getPublicDoc('help', h.id), h);
            }
          } else {
            setHelpList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        },
        (err) => console.error('Help listener error:', err)
      )
    );

    // 11. Forum Topics Collection
    unsubs.push(
      onSnapshot(
        getPublicCol('forum_topics'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setForumTopics(list);
        },
        (err) => console.error('Forum listener error:', err)
      )
    );

    // 12. Admin Logs
    unsubs.push(
      onSnapshot(
        getPublicCol('admin_logs'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setAdminLogs(list);
        },
        (err) => console.error('Admin logs listener error:', err)
      )
    );

    // 13. Imported Server Rules Document
    unsubs.push(
      onSnapshot(
        getPublicDoc('portal_meta', 'server_rules'),
        (docSnap) => {
          if (docSnap.exists()) {
            setRulesSections(docSnap.data().sections || []);
          }
        },
        (err) => console.error('Rules listener error:', err)
      )
    );

    return () => unsubs.forEach((u) => u());
  }, [firebaseUser, localSessionUid]);

  // ==========================================================================
  // 7. AUTHENTICATION HANDLERS (NICKNAME + PASSWORD VIA FIREBASE AUTH)
  // ==========================================================================
  const nicknameToTechEmail = (nick) => {
    const clean = nick.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    return `${clean}@chernihivrp.portal`;
  };

  const hashPasswordSha256 = async (plain) => {
    const encoder = new TextEncoder();
    const hashBuf = await crypto.subtle.digest('SHA-256', encoder.encode(plain));
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const persistLocalSession = (uid) => {
    setLocalSessionUid(uid);
    try {
      if (uid) {
        localStorage.setItem('chernihiv_rp_session_uid', uid);
      } else {
        localStorage.removeItem('chernihiv_rp_session_uid');
      }
    } catch {}
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setBanNotice(null);

    if (Date.now() < lockoutUntil) {
      const secLeft = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setAuthError(
        lang === 'ua'
          ? `Забагато невдалих спроб входу. Зачекайте ${secLeft} сек.`
          : `Слишком много неудачных попыток входа. Подождите ${secLeft} сек.`
      );
      return;
    }

    const trimmedNick = nickInput.trim();

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(trimmedNick)) {
      setAuthError(t.auth.errShortNick);
      return;
    }
    if (passInput.length < 6) {
      setAuthError(t.auth.errShortPass);
      return;
    }

    setAuthBusy(true);
    const techEmail = nicknameToTechEmail(trimmedNick);

    try {
      if (authMode === 'register') {
        if (passInput !== confirmPassInput) {
          setAuthError(t.auth.errPassMismatch);
          setAuthBusy(false);
          return;
        }

        // Case-insensitive nickname uniqueness check
        const duplicate = allUsers.some(
          (u) => (u.nickname || '').toLowerCase() === trimmedNick.toLowerCase()
        );
        if (duplicate) {
          setAuthError(t.auth.errNickTaken);
          setAuthBusy(false);
          return;
        }

        // Compute SHA-256 hash (never store plain-text password)
        const passHash = await hashPasswordSha256(passInput);

        const passwordTaken = allUsers.some((u) => u.passwordHash === passHash);
        if (passwordTaken) {
          setAuthError(
            lang === 'ua'
              ? 'Цей пароль уже використовується іншим акаунтом. Придумайте інший пароль!'
              : 'Этот пароль уже используется другим аккаунтом. Придумайте другой пароль!'
          );
          setAuthBusy(false);
          return;
        }

        let accountUid = '';
        try {
          const cred = await createUserWithEmailAndPassword(auth, techEmail, passInput);
          accountUid = cred.user.uid;
        } catch (fbErr) {
          if (fbErr?.code === 'auth/operation-not-allowed') {
            accountUid = `player_${trimmedNick.toLowerCase()}_${Date.now().toString(36)}`;
            persistLocalSession(accountUid);
          } else {
            throw fbErr;
          }
        }

        const isFirstUser = allUsers.length === 0;

        const newProfile = {
          uid: accountUid,
          nickname: trimmedNick,
          passwordHash: passHash,
          createdAt: new Date().toISOString(),
          balanceCR: 0,
          role: isFirstUser ? 'admin' : 'player',
          faction: '',
          rank: '',
          ownedThemes: [],
          activeThemeId: '',
          licenses: [],
          avatarUrl: '',
          ban: null
        };

        await setDoc(getPublicDoc('users', accountUid), newProfile);
        setCurrentUserProfile(newProfile);
        setAuthModalOpen(false);
        setNickInput('');
        setPassInput('');
        setConfirmPassInput('');
        setFailedAttempts(0);
        addToast(t.auth.accountCreated, 'success');
        setActivePage('home');
      } else {
        let profileData = null;
        try {
          const cred = await signInWithEmailAndPassword(auth, techEmail, passInput);
          const userDoc = await getDoc(getPublicDoc('users', cred.user.uid));
          profileData = userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : null;
        } catch (fbErr) {
          if (fbErr?.code === 'auth/operation-not-allowed') {
            const matchedUser = allUsers.find(
              (u) => (u.nickname || '').toLowerCase() === trimmedNick.toLowerCase()
            );
            const passHash = await hashPasswordSha256(passInput);
            if (!matchedUser || matchedUser.passwordHash !== passHash) {
              throw new Error('INVALID_CREDENTIALS');
            }
            profileData = matchedUser;
            persistLocalSession(matchedUser.uid);
          } else {
            throw fbErr;
          }
        }

        if (!profileData) {
          throw new Error('INVALID_CREDENTIALS');
        }

        const activeBan = getActiveBan(profileData);
        if (activeBan) {
          setBanNotice(activeBan);
          persistLocalSession('');
          if (auth.currentUser && !auth.currentUser.isAnonymous) {
            await signOut(auth);
            await signInAnonymously(auth);
          }
          setCurrentUserProfile(null);
          setAuthBusy(false);
          return;
        }

        setCurrentUserProfile(profileData);
        setAuthModalOpen(false);
        setNickInput('');
        setPassInput('');
        setFailedAttempts(0);
        addToast(t.auth.welcomeBack, 'success');
        setActivePage('home');
      }
    } catch (err) {
      console.error('Auth error:', err);
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setLockoutUntil(Date.now() + 30000);
        setFailedAttempts(0);
      }
      if (err.code === 'auth/email-already-in-use') {
        setAuthError(t.auth.errNickTaken);
      } else {
        setAuthError(t.auth.errInvalidCreds);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      persistLocalSession('');
      if (auth.currentUser && !auth.currentUser.isAnonymous) {
        await signOut(auth);
        await signInAnonymously(auth);
      }
      setCurrentUserProfile(null);
      setActivePage('home');
      addToast(lang === 'ua' ? 'Ви вийшли з акаунта.' : 'Вы вышли из аккаунта.', 'info');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Helper to record audit logs
  const logAdminAction = async (actionUa, actionRu, target = '') => {
    if (!currentUserProfile) return;
    await addDoc(getPublicCol('admin_logs'), {
      adminNick: currentUserProfile.nickname,
      adminUid: currentUserProfile.uid,
      actionUa,
      actionRu,
      target,
      createdAt: new Date().toISOString()
    });
  };

  // ==========================================================================
  // 8. SHOP PURCHASE & THEME ACTIVATION LOGIC
  // ==========================================================================
  const handleConfirmPurchase = async () => {
    if (!currentUserProfile || !confirmBuyTheme) return;

    const alreadyOwned = (currentUserProfile.ownedThemes || []).includes(confirmBuyTheme.id);
    if (alreadyOwned) {
      setConfirmBuyTheme(null);
      return;
    }

    if ((currentUserProfile.balanceCR || 0) < confirmBuyTheme.price) {
      addToast(t.shop.insufficientFunds, 'error');
      return;
    }

    const newBalance = Math.max(0, (currentUserProfile.balanceCR || 0) - confirmBuyTheme.price);
    const updatedOwned = [...(currentUserProfile.ownedThemes || []), confirmBuyTheme.id];

    try {
      await updateDoc(getPublicDoc('users', currentUserProfile.uid), {
        balanceCR: newBalance,
        ownedThemes: updatedOwned
      });

      await addDoc(getPublicCol('cr_transactions'), {
        userId: currentUserProfile.uid,
        nickname: currentUserProfile.nickname,
        type: 'purchase',
        amount: -confirmBuyTheme.price,
        balanceAfter: newBalance,
        reasonUa: `Покупка теми оформлення: «${confirmBuyTheme.nameUa}»`,
        reasonRu: `Покупка темы оформления: «${confirmBuyTheme.nameRu}»`,
        createdAt: new Date().toISOString()
      });

      setConfirmBuyTheme(null);
      addToast(t.shop.purchaseSuccess, 'success');
    } catch (err) {
      console.error('Purchase error:', err);
      addToast('Помилка під час покупки', 'error');
    }
  };

  const handleActivateTheme = async (themeId) => {
    if (!currentUserProfile) return;
    if (themeId && !(currentUserProfile.ownedThemes || []).includes(themeId)) {
      return; // Security check: only owned themes
    }
    await updateDoc(getPublicDoc('users', currentUserProfile.uid), {
      activeThemeId: themeId || ''
    });
    addToast(
      lang === 'ua' ? 'Оформлення профілю оновлено!' : 'Оформление профиля обновлено!',
      'success'
    );
  };

  // ==========================================================================
  // 9. APPLICATIONS SUBMISSION HANDLERS (FACTION & LICENSE)
  // ==========================================================================
  const handleSubmitFactionApp = async (e) => {
    e.preventDefault();
    if (!currentUserProfile) return;
    const selectedFaction = factions.find((f) => f.id === fAppForm.factionId);
    if (!selectedFaction) {
      addToast(lang === 'ua' ? 'Оберіть фракцію зі списку!' : 'Выберите фракцию из списка!', 'error');
      return;
    }

    await addDoc(getPublicCol('faction_applications'), {
      userId: currentUserProfile.uid,
      nickname: currentUserProfile.nickname,
      factionId: selectedFaction.id,
      factionNameUa: selectedFaction.nameUa,
      factionNameRu: selectedFaction.nameRu,
      charName: fAppForm.charName.trim(),
      charAge: fAppForm.charAge.trim(),
      charLevel: fAppForm.charLevel.trim(),
      rpExp: fAppForm.rpExp.trim(),
      factionExp: fAppForm.factionExp.trim(),
      whyJoin: fAppForm.whyJoin.trim(),
      whyAccept: fAppForm.whyAccept.trim(),
      extraInfo: fAppForm.extraInfo.trim(),
      status: 'pending',
      adminComment: '',
      createdAt: new Date().toISOString()
    });

    setFAppForm({
      factionId: '',
      charName: '',
      charAge: '',
      charLevel: '',
      rpExp: '',
      factionExp: '',
      whyJoin: '',
      whyAccept: '',
      extraInfo: ''
    });
    addToast(t.factionApp.submittedToast, 'success');
    setActivePage('cabinet');
    setCabinetTab('apps');
  };

  const handleSubmitLicenseApp = async (e) => {
    e.preventDefault();
    if (!currentUserProfile) return;
    const selectedLic = licenseTypes.find((l) => l.id === lAppForm.licenseTypeId);
    if (!selectedLic) {
      addToast(lang === 'ua' ? 'Оберіть тип ліцензії!' : 'Выберите тип лицензии!', 'error');
      return;
    }

    await addDoc(getPublicCol('license_applications'), {
      userId: currentUserProfile.uid,
      nickname: currentUserProfile.nickname,
      licenseTypeId: selectedLic.id,
      licenseNameUa: selectedLic.nameUa,
      licenseNameRu: selectedLic.nameRu,
      charName: lAppForm.charName.trim(),
      charAge: lAppForm.charAge.trim(),
      reason: lAppForm.reason.trim(),
      extraInfo: lAppForm.extraInfo.trim(),
      status: 'pending',
      adminComment: '',
      createdAt: new Date().toISOString()
    });

    setLAppForm({
      licenseTypeId: '',
      charName: '',
      charAge: '',
      reason: '',
      extraInfo: ''
    });
    addToast(t.licenseApp.submittedToast, 'success');
    setActivePage('cabinet');
    setCabinetTab('apps');
  };

  // ==========================================================================
  // 10. RULES PARSER & IMPORTER (PRESERVING EXACT NUMBERING & STRUCTURE)
  // ==========================================================================
  const handleImportRulesText = async () => {
    if (!rawRulesText.trim()) return;
    const lines = rawRulesText.split('\n').map((l) => l.trim()).filter(Boolean);
    const parsed = [];
    let currentSection = {
      id: 'sec_0',
      title: lang === 'ua' ? 'Загальні положення' : 'Общие положения',
      items: []
    };

    lines.forEach((line, idx) => {
      // Detect section headers (e.g., "1. Загальні правила" without sub-decimal, or ALL CAPS headers)
      const isMainSection =
        (/^(\d+\.)\s+[А-ЯІЇЄҐA-Z]/.test(line) && !/^\d+\.\d+/.test(line)) ||
        (line.length > 4 && line === line.toUpperCase() && !/^\d/.test(line));

      if (isMainSection) {
        if (currentSection.items.length > 0) {
          parsed.push(currentSection);
        }
        currentSection = {
          id: `sec_${idx}`,
          title: line,
          items: []
        };
      } else {
        const numMatch = line.match(/^(\d+(?:\.\d+)*\.?)\s+(.*)$/);
        if (numMatch) {
          currentSection.items.push({
            number: numMatch[1],
            text: numMatch[2]
          });
        } else {
          currentSection.items.push({
            number: '•',
            text: line
          });
        }
      }
    });

    if (currentSection.items.length > 0) {
      parsed.push(currentSection);
    }

    await setDoc(getPublicDoc('portal_meta', 'server_rules'), {
      sections: parsed,
      updatedAt: new Date().toISOString(),
      sourceUrl: 'https://chernihivrp.onrender.com/'
    });

    if (currentUserProfile?.role === 'admin') {
      await logAdminAction(
        'Імпортував текст правил сервера з офіційного джерела',
        'Импортировал текст правил сервера из официального источника',
        'https://chernihivrp.onrender.com/'
      );
    }

    setImportRulesOpen(false);
    setRawRulesText('');
    addToast(
      lang === 'ua'
        ? 'Правила успішно збережено зі збереженням нумерації!'
        : 'Правила успешно сохранены с сохранением нумерации!',
      'success'
    );
  };

  // ==========================================================================
  // 11. ADMIN PANEL ACTIONS & DERIVED DATA
  // ==========================================================================
  const isAdmin = currentUserProfile?.role === 'admin';

  const activeUserTheme = useMemo(() => {
    if (!currentUserProfile?.activeThemeId) return null;
    return shopItems.find((item) => item.id === currentUserProfile.activeThemeId) || null;
  }, [currentUserProfile, shopItems]);

  const myFactionApps = useMemo(() => {
    if (!currentUserProfile) return [];
    return factionApps.filter((a) => a.userId === currentUserProfile.uid);
  }, [factionApps, currentUserProfile]);

  const myLicenseApps = useMemo(() => {
    if (!currentUserProfile) return [];
    return licenseApps.filter((a) => a.userId === currentUserProfile.uid);
  }, [licenseApps, currentUserProfile]);

  const myCrHistory = useMemo(() => {
    if (!currentUserProfile) return [];
    return crTransactions.filter((tx) => tx.userId === currentUserProfile.uid);
  }, [crTransactions, currentUserProfile]);

  const filteredShopItems = useMemo(() => {
    return shopItems.filter((item) => {
      const matchesCat = shopCategory === 'all' || item.category === shopCategory;
      const q = shopSearch.trim().toLowerCase();
      const titleText = (lang === 'ua' ? item.nameUa : item.nameRu || '').toLowerCase();
      const matchesSearch = !q || titleText.includes(q);
      return matchesCat && matchesSearch;
    });
  }, [shopItems, shopCategory, shopSearch, lang]);

  const filteredRules = useMemo(() => {
    const q = rulesSearch.trim().toLowerCase();
    return rulesSections
      .filter((sec) => rulesCatFilter === 'all' || sec.id === rulesCatFilter)
      .map((sec) => {
        if (!q) return sec;
        const matchedItems = (sec.items || []).filter(
          (it) =>
            (it.number || '').toLowerCase().includes(q) || (it.text || '').toLowerCase().includes(q)
        );
        return { ...sec, items: matchedItems };
      })
      .filter((sec) => !q || sec.items.length > 0 || (sec.title || '').toLowerCase().includes(q));
  }, [rulesSections, rulesSearch, rulesCatFilter]);

  const renderStatusBadge = (status) => {
    if (status === 'approved') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {t.statuses.approved}
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 inline-flex items-center gap-1">
          <X className="w-3.5 h-3.5" />
          {t.statuses.rejected}
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1">
        <Clock className="w-3.5 h-3.5" />
        {t.statuses.pending}
      </span>
    );
  };

  const handleAdminCrSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin || !crTargetUserId) return;
    const targetUser = allUsers.find((u) => u.uid === crTargetUserId);
    if (!targetUser) return;

    const delta = Math.max(1, Number(crAmount) || 0);
    const currentBal = targetUser.balanceCR || 0;
    const nextBal = crOperation === 'add' ? currentBal + delta : Math.max(0, currentBal - delta);
    const appliedAmount = crOperation === 'add' ? delta : -(currentBal - nextBal);

    await updateDoc(getPublicDoc('users', targetUser.uid), {
      balanceCR: nextBal
    });

    const reasonText =
      crReason.trim() ||
      (crOperation === 'add' ? 'Нарахування адміністрацією' : 'Списання адміністрацією');

    await addDoc(getPublicCol('cr_transactions'), {
      userId: targetUser.uid,
      nickname: targetUser.nickname,
      type: crOperation,
      amount: appliedAmount,
      balanceAfter: nextBal,
      reasonUa: reasonText,
      reasonRu: reasonText,
      createdAt: new Date().toISOString()
    });

    await logAdminAction(
      `${crOperation === 'add' ? 'Нарахував' : 'Списав'} ${delta} CR гравцю ${targetUser.nickname}`,
      `${crOperation === 'add' ? 'Начислил' : 'Списал'} ${delta} CR игроку ${targetUser.nickname}`,
      targetUser.nickname
    );

    setCrReason('');
    addToast(
      lang === 'ua' ? 'Баланс CR оновлено!' : 'Баланс CR обновлён!',
      'success'
    );
  };

  const handleApplicationDecision = async () => {
    if (!isAdmin || !decisionModal) return;
    const { type, app, status } = decisionModal;

    try {
      if (type === 'faction') {
        await updateDoc(getPublicDoc('faction_applications', app.id), {
          status,
          adminComment: decisionComment.trim(),
          reviewedAt: new Date().toISOString()
        });

        if (status === 'approved') {
          await updateDoc(getPublicDoc('users', app.userId), {
            faction: app.factionNameUa,
            factionNameUa: app.factionNameUa,
            factionNameRu: app.factionNameRu,
            rank: decisionRank.trim() || 'Учасник фракції'
          });
        }

        await logAdminAction(
          `${status === 'approved' ? 'Прийняв' : 'Відхилив'} анкету у фракцію (${app.nickname})`,
          `${status === 'approved' ? 'Принял' : 'Отклонил'} анкету во фракцию (${app.nickname})`,
          app.nickname
        );
      } else if (type === 'license') {
        await updateDoc(getPublicDoc('license_applications', app.id), {
          status,
          adminComment: decisionComment.trim(),
          reviewedAt: new Date().toISOString()
        });

        if (status === 'approved') {
          const targetUser = allUsers.find((u) => u.uid === app.userId);
          const existingLicenses = targetUser?.licenses || [];
          const newLic = {
            id: `lic_${Date.now()}`,
            nameUa: app.licenseNameUa,
            nameRu: app.licenseNameRu,
            issuedAt: new Date().toISOString().split('T')[0],
            status: 'active'
          };
          await updateDoc(getPublicDoc('users', app.userId), {
            licenses: [...existingLicenses, newLic]
          });
        }

        await logAdminAction(
          `${status === 'approved' ? 'Схвалив' : 'Відхилив'} заявку на ліцензію (${app.nickname})`,
          `${status === 'approved' ? 'Одобрил' : 'Отклонил'} заявку на лицензию (${app.nickname})`,
          app.nickname
        );
      }

      setDecisionModal(null);
      setDecisionComment('');
      setDecisionRank('');
      addToast(
        lang === 'ua' ? 'Рішення по заявці збережено!' : 'Решение по заявке сохранено!',
        'success'
      );
    } catch (err) {
      console.error('Decision error:', err);
      addToast('Помилка збереження рішення', 'error');
    }
  };

  // Mandatory Auth Gate: if user is not authenticated into a non-anonymous account, show only Auth Gate screen
  if (!authLoading && !currentUserProfile) {
    return (
      <div className="min-h-screen bg-[#07090e] text-slate-100 cyber-grid flex flex-col justify-between p-4 sm:p-8">
        {/* Top bar on Auth Gate with Logo & UA | RU switcher */}
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-[0_0_25px_rgba(59,130,246,0.5)]">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl font-black tracking-wider bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent">
                CHERNIHIV RP
              </div>
              <div className="text-[10px] tracking-[0.2em] text-blue-400/80 font-semibold">
                {t.brandSub}
              </div>
            </div>
          </div>

          <div className="flex items-center bg-[#121724] p-1 rounded-xl border border-slate-700/70">
            <button
              onClick={() => setLang('ua')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lang === 'ua'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🇺🇦 UA
            </button>
            <button
              onClick={() => setLang('ru')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lang === 'ru'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.5)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🇷🇺 RU
            </button>
          </div>
        </div>

        {/* Center Auth Card */}
        <div className="max-w-md w-full mx-auto my-8 rounded-3xl bg-[#0f1422]/95 border border-blue-500/40 p-6 sm:p-8 shadow-[0_0_60px_rgba(37,99,235,0.25)] space-y-5">
          <div className="flex gap-2 p-1 rounded-2xl bg-[#080b14] border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                authMode === 'login'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.auth.login}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                authMode === 'register'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.auth.register}
            </button>
          </div>

          {banNotice && (
            <div className="p-4 rounded-2xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs space-y-1">
              <div className="font-black text-rose-300">
                {lang === 'ua' ? 'Акаунт заблоковано!' : 'Аккаунт заблокирован!'}
              </div>
              <div>
                {lang === 'ua' ? 'Причина:' : 'Причина:'} <strong>{banNotice.reason}</strong>
              </div>
              <div>
                {lang === 'ua' ? 'Термін:' : 'Срок:'}{' '}
                <strong>
                  {banNotice.permanent
                    ? lang === 'ua'
                      ? 'Назавжди'
                      : 'Навсегда'
                    : new Date(banNotice.expiresAt).toLocaleString()}
                </strong>
              </div>
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-semibold">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {t.auth.nickname}
              </label>
              <input
                required
                type="text"
                value={nickInput}
                onChange={(e) => setNickInput(e.target.value)}
                placeholder={t.auth.nicknamePlaceholder}
                className="w-full px-4 py-3 rounded-xl bg-[#080b14] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {t.auth.password}
              </label>
              <div className="relative">
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-[#080b14] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t.auth.confirmPassword}
                </label>
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  value={confirmPassInput}
                  onChange={(e) => setConfirmPassInput(e.target.value)}
                  placeholder={t.auth.confirmPlaceholder}
                  className="w-full px-4 py-3 rounded-xl bg-[#080b14] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg transition-all"
            >
              {authBusy
                ? '...'
                : authMode === 'login'
                ? t.auth.submitLogin
                : t.auth.submitRegister}
            </button>
          </form>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            {t.auth.portalSecurityNote}
          </p>
        </div>

        <div className="text-center text-xs text-slate-500">CHERNIHIV RP PORTAL</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans selection:bg-blue-500/30 selection:text-cyan-200 flex flex-col">
      {/* Custom Keyframe Animations */}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10px) translateX(0px); opacity: 0; }
          15% { opacity: 0.9; }
          85% { opacity: 0.9; }
          100% { transform: translateY(260px) translateX(18px); opacity: 0; }
        }
        .animate-fall {
          animation-name: fall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .cyber-grid {
          background-image: 
            linear-gradient(to right, rgba(59, 130, 246, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(139, 92, 246, 0.08) 1px, transparent 1px);
          background-size: 36px 36px;
        }
      `}</style>

      {/* ==================================================================== */}
      {/* TOP NAVIGATION HEADER                                                */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 bg-[#090c14]/90 backdrop-blur-xl border-b border-blue-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Brand Logo */}
            <button
              onClick={() => setActivePage('home')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="relative w-10 h-10 md:w-11 md:h-11 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)] group-hover:shadow-[0_0_28px_rgba(139,92,246,0.8)] transition-all">
                <Shield className="w-6 h-6 text-white" />
                <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 border-2 border-[#090c14] animate-pulse" />
              </div>
              <div>
                <div className="text-lg md:text-xl font-black tracking-wider bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent">
                  CHERNIHIV RP
                </div>
                <div className="text-[10px] tracking-[0.2em] text-blue-400/80 font-semibold hidden sm:block">
                  {t.brandSub}
                </div>
              </div>
            </button>

            {/* Desktop Primary Navigation */}
            <nav className="hidden xl:flex items-center gap-1">
              {[
                { id: 'home', label: t.nav.home },
                { id: 'shop', label: t.nav.shop, icon: ShoppingBag },
                { id: 'rules', label: t.nav.rules, icon: BookOpen },
                { id: 'factionApp', label: t.nav.factionApp },
                { id: 'licenseApp', label: t.nav.licenseApp },
                { id: 'factions', label: t.nav.factions },
                { id: 'laws', label: t.nav.laws },
                { id: 'forum', label: t.nav.forum },
                { id: 'help', label: t.nav.help }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activePage === item.id
                      ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/40 shadow-[0_0_15px_rgba(59,130,246,0.25)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {isAdmin && (
                <button
                  onClick={() => setActivePage('admin')}
                  className={`ml-1 px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all ${
                    activePage === 'admin'
                      ? 'bg-purple-600/30 text-purple-200 border border-purple-400/50 shadow-[0_0_18px_rgba(168,85,247,0.4)]'
                      : 'bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20'
                  }`}
                >
                  <Crown className="w-4 h-4 text-amber-400" />
                  {t.nav.admin}
                </button>
              )}
            </nav>

            {/* Right Controls: Language Switcher + Account / Auth */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* UA | RU Switcher */}
              <div className="flex items-center bg-[#121724] p-1 rounded-xl border border-slate-700/70">
                <button
                  onClick={() => setLang('ua')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    lang === 'ua'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🇺🇦 UA
                </button>
                <button
                  onClick={() => setLang('ru')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    lang === 'ru'
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.5)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🇷🇺 RU
                </button>
              </div>

              {currentUserProfile ? (
                <div className="flex items-center gap-2">
                  {/* CR Balance Pill */}
                  <button
                    onClick={() => setActivePage('shop')}
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/20 transition-all"
                  >
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                    <span>{currentUserProfile.balanceCR || 0} CR</span>
                  </button>

                  {/* Cabinet Button */}
                  <button
                    onClick={() => setActivePage('cabinet')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                      activePage === 'cabinet'
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)]'
                        : 'bg-[#141926] border-slate-700 hover:border-blue-500/50 text-white'
                    }`}
                  >
                    <User className="w-4 h-4 text-cyan-400" />
                    <span className="max-w-[100px] truncate">{currentUserProfile.nickname}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(59,130,246,0.45)] transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.auth.login}</span>
                </button>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden p-2 rounded-xl bg-[#141926] border border-slate-700 text-slate-200 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#0c101b] border-t border-slate-800 px-4 py-4 space-y-2">
            {currentUserProfile && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#141926] border border-blue-500/20 mb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-sm">{currentUserProfile.nickname}</span>
                </div>
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" /> {currentUserProfile.balanceCR || 0} CR
                </span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'home', label: t.nav.home },
                { id: 'cabinet', label: t.nav.cabinet },
                { id: 'shop', label: t.nav.shop },
                { id: 'rules', label: t.nav.rules },
                { id: 'factionApp', label: t.nav.factionApp },
                { id: 'licenseApp', label: t.nav.licenseApp },
                { id: 'factions', label: t.nav.factions },
                { id: 'laws', label: t.nav.laws },
                { id: 'forum', label: t.nav.forum },
                { id: 'news', label: t.nav.news },
                { id: 'help', label: t.nav.help },
                ...(isAdmin ? [{ id: 'admin', label: t.nav.admin }] : [])
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-xl text-left text-sm font-semibold ${
                    activePage === item.id
                      ? 'bg-blue-600/25 text-cyan-300 border border-blue-500/40'
                      : 'bg-[#131824] text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* MAIN CONTENT VIEWPORT                                                */}
      {/* ==================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* ------------------------------------------------------------------ */}
        {/* 1. HOME PAGE                                                       */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'home' && (
          <div className="space-y-10 animate-fadeIn">
            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#0c1326] via-[#0f1c38] to-[#170f2e] p-6 sm:p-12 shadow-[0_0_50px_rgba(37,99,235,0.2)]">
              <div className="absolute inset-0 cyber-grid opacity-60 pointer-events-none" />
              <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 max-w-3xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  {t.serverStatus}
                </div>

                <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
                  <span className="bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent">
                    {t.home.heroTitle}
                  </span>
                </h1>

                <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                  {t.home.heroDesc}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  {currentUserProfile ? (
                    <button
                      onClick={() => setActivePage('cabinet')}
                      className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-sm sm:text-base shadow-[0_0_25px_rgba(6,182,212,0.45)] flex items-center gap-2 transition-all"
                    >
                      <User className="w-5 h-5" />
                      {t.home.btnCabinet}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setAuthMode('register');
                        setAuthModalOpen(true);
                      }}
                      className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm sm:text-base shadow-[0_0_25px_rgba(99,102,241,0.5)] flex items-center gap-2 transition-all"
                    >
                      <UserPlus className="w-5 h-5" />
                      {t.auth.register} / {t.auth.login}
                    </button>
                  )}

                  <button
                    onClick={() => setActivePage('shop')}
                    className="px-6 py-3.5 rounded-2xl bg-[#141b2d]/90 hover:bg-[#1c2640] border border-amber-400/40 text-amber-300 font-bold text-sm sm:text-base shadow-[0_0_20px_rgba(245,158,11,0.2)] flex items-center gap-2 transition-all"
                  >
                    <ShoppingBag className="w-5 h-5 text-amber-400" />
                    {t.home.btnShop}
                  </button>

                  <button
                    onClick={() => setActivePage('rules')}
                    className="px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-slate-600/60 text-slate-200 font-bold text-sm sm:text-base flex items-center gap-2 transition-all"
                  >
                    <BookOpen className="w-5 h-5 text-cyan-400" />
                    {t.home.btnRules}
                  </button>
                </div>
              </div>
            </section>

            {/* Main Portal Sections Grid */}
            <section className="space-y-5">
              <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
                <Sparkles className="w-6 h-6 text-cyan-400" />
                {t.home.quickSections}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    id: 'shop',
                    title: t.nav.shop,
                    desc: t.home.secShopDesc,
                    icon: ShoppingBag,
                    accent: 'from-amber-500/20 to-purple-600/20 border-amber-500/30 text-amber-300'
                  },
                  {
                    id: 'factionApp',
                    title: t.nav.factionApp,
                    desc: t.home.secFactionDesc,
                    icon: Shield,
                    accent: 'from-blue-600/20 to-cyan-500/20 border-blue-500/30 text-cyan-300'
                  },
                  {
                    id: 'licenseApp',
                    title: t.nav.licenseApp,
                    desc: t.home.secLicenseDesc,
                    icon: Award,
                    accent: 'from-purple-600/20 to-pink-500/20 border-purple-500/30 text-purple-300'
                  },
                  {
                    id: 'rules',
                    title: t.nav.rules,
                    desc: t.home.secRulesDesc,
                    icon: BookOpen,
                    accent: 'from-emerald-600/20 to-teal-500/20 border-emerald-500/30 text-emerald-300'
                  },
                  {
                    id: 'laws',
                    title: t.nav.laws,
                    desc: t.home.secLawsDesc,
                    icon: Scale,
                    accent: 'from-indigo-600/20 to-blue-500/20 border-indigo-500/30 text-indigo-300'
                  },
                  {
                    id: 'forum',
                    title: t.nav.forum,
                    desc: t.home.secForumDesc,
                    icon: MessageSquare,
                    accent: 'from-cyan-600/20 to-blue-600/20 border-cyan-500/30 text-cyan-300'
                  }
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      onClick={() => setActivePage(card.id)}
                      className={`group text-left p-6 rounded-2xl bg-gradient-to-br ${card.accent} border backdrop-blur-md hover:scale-[1.02] transition-all shadow-lg`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 rounded-xl bg-[#0b0f19]/80 border border-white/10">
                          <Icon className="w-6 h-6" />
                        </div>
                        <ChevronRight className="w-5 h-5 opacity-60 group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1.5">{card.title}</h3>
                      <p className="text-sm text-slate-300/90 leading-relaxed">{card.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* News & Announcements */}
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
                  <Newspaper className="w-6 h-6 text-blue-400" />
                  {t.home.latestNews}
                </h2>
                <button
                  onClick={() => setActivePage('news')}
                  className="text-sm font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {t.home.allNews} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {newsList.slice(0, 4).map((item) => (
                  <article
                    key={item.id}
                    className="p-6 rounded-2xl bg-[#101522] border border-slate-800 hover:border-blue-500/40 transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-300 font-bold border border-blue-500/30">
                        {lang === 'ua' ? item.tagUa : item.tagRu}
                      </span>
                      <span className="text-slate-400">{item.date}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {lang === 'ua' ? item.titleUa : item.titleRu}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {lang === 'ua' ? item.bodyUa : item.bodyRu}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 2. PERSONAL CABINET (ОСОБИСТИЙ КАБІНЕТ)                            */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'cabinet' && (
          <div className="space-y-6">
            {!currentUserProfile ? (
              <div className="p-10 rounded-3xl bg-[#101522] border border-blue-500/30 text-center space-y-4 max-w-xl mx-auto">
                <Lock className="w-12 h-12 text-cyan-400 mx-auto" />
                <h2 className="text-2xl font-bold text-white">
                  {lang === 'ua'
                    ? 'Увійдіть в акаунт CHERNIHIV RP'
                    : 'Войдите в аккаунт CHERNIHIV RP'}
                </h2>
                <p className="text-slate-400 text-sm">
                  {lang === 'ua'
                    ? 'Особистий кабінет, баланс CR, куплені теми оформлення, ліцензії та анкети доступні після авторизації.'
                    : 'Личный кабинет, баланс CR, купленные темы оформления, лицензии и анкеты доступны после авторизации.'}
                </p>
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold"
                >
                  {t.auth.login} / {t.auth.register}
                </button>
              </div>
            ) : (
              <>
                {/* Dynamic Profile Header Card with Active Theme Background */}
                <div
                  style={{
                    background: activeUserTheme
                      ? activeUserTheme.gradient
                      : 'linear-gradient(135deg, #0d1323 0%, #15223f 55%, #1e1b4b 100%)',
                    boxShadow: activeUserTheme
                      ? `0 0 35px ${activeUserTheme.borderGlow}`
                      : '0 0 30px rgba(59, 130, 246, 0.2)'
                  }}
                  className="relative overflow-hidden rounded-3xl border border-white/20 p-6 sm:p-8 transition-all duration-500"
                >
                  <ThemeAtmosphere theme={activeUserTheme} />

                  <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                      {/* Avatar */}
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#090d16]/80 border-2 border-cyan-400/60 overflow-hidden flex items-center justify-center shadow-xl shrink-0">
                        {currentUserProfile.avatarUrl ? (
                          <img
                            src={currentUserProfile.avatarUrl}
                            alt={currentUserProfile.nickname}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <User className="w-10 h-10 text-cyan-300" />
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="text-2xl sm:text-3xl font-black text-white drop-shadow">
                            {currentUserProfile.nickname}
                          </h1>
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-bold border ${
                              currentUserProfile.role === 'admin'
                                ? 'bg-purple-500/30 border-purple-300/50 text-purple-100'
                                : 'bg-blue-500/30 border-blue-300/40 text-cyan-100'
                            }`}
                          >
                            {currentUserProfile.role === 'admin'
                              ? t.cabinet.roleAdmin
                              : t.cabinet.rolePlayer}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-200/90">
                          <span>
                            {t.cabinet.regDate}:{' '}
                            <strong>
                              {currentUserProfile.createdAt
                                ? new Date(currentUserProfile.createdAt).toLocaleDateString()
                                : '—'}
                            </strong>
                          </span>
                          <span>
                            {t.cabinet.faction}:{' '}
                            <strong className="text-cyan-300">
                              {(lang === 'ua'
                                ? currentUserProfile.factionNameUa
                                : currentUserProfile.factionNameRu) ||
                                currentUserProfile.faction ||
                                t.cabinet.noFaction}
                            </strong>
                          </span>
                          {(currentUserProfile.faction || currentUserProfile.factionNameUa) && (
                            <span>
                              {t.cabinet.rank}:{' '}
                              <strong className="text-amber-300">
                                {currentUserProfile.rank || t.cabinet.noRank}
                              </strong>
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-300/80 pt-1">
                          {t.cabinet.activeTheme}:{' '}
                          <span className="font-semibold text-white">
                            {activeUserTheme
                              ? lang === 'ua'
                                ? activeUserTheme.nameUa
                                : activeUserTheme.nameRu
                              : t.cabinet.defaultTheme}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Balance & Logout */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
                      <div className="px-5 py-3 rounded-2xl bg-[#070a12]/80 backdrop-blur-md border border-amber-400/40">
                        <div className="text-[11px] uppercase tracking-wider text-amber-300/80 font-bold">
                          {t.cabinet.balance}
                        </div>
                        <div className="text-2xl font-black text-amber-400 flex items-center gap-1.5">
                          <Coins className="w-6 h-6" />
                          {currentUserProfile.balanceCR || 0} CR
                        </div>
                      </div>

                      <button
                        onClick={handleLogout}
                        className="px-4 py-3.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 font-bold text-sm flex items-center gap-2 transition-all"
                      >
                        <LogOut className="w-4 h-4" />
                        {t.auth.logout}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cabinet Sub-Navigation Tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'overview', label: t.cabinet.tabOverview, icon: User },
                    { id: 'themes', label: t.cabinet.tabThemes, icon: Palette },
                    { id: 'apps', label: t.cabinet.tabApps, icon: FileText },
                    { id: 'history', label: t.cabinet.tabHistory, icon: History },
                    { id: 'settings', label: t.cabinet.tabSettings, icon: Settings }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setCabinetTab(tab.id)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                          cabinetTab === tab.id
                            ? 'bg-blue-600 text-white shadow-[0_0_18px_rgba(37,99,235,0.5)]'
                            : 'bg-[#101522] text-slate-300 border border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* CABINET TAB 1: OVERVIEW (FACTION + LICENSES) */}
                {cabinetTab === 'overview' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Faction Status Card */}
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Shield className="w-5 h-5 text-cyan-400" />
                          {t.cabinet.faction}
                        </h3>
                        <button
                          onClick={() => setActivePage('factionApp')}
                          className="text-xs font-bold text-cyan-400 hover:underline"
                        >
                          + {t.nav.factionApp}
                        </button>
                      </div>

                      <div className="p-4 rounded-xl bg-[#0a0e17] border border-slate-800/80 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">{t.cabinet.faction}:</span>
                          <span className="font-bold text-white">
                            {(lang === 'ua'
                              ? currentUserProfile.factionNameUa
                              : currentUserProfile.factionNameRu) ||
                              currentUserProfile.faction ||
                              t.cabinet.noFaction}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">{t.cabinet.rank}:</span>
                          <span className="font-semibold text-cyan-300">
                            {currentUserProfile.rank || t.cabinet.noRank}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Licenses List Card */}
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Award className="w-5 h-5 text-purple-400" />
                          {t.cabinet.myLicenses}
                        </h3>
                        <button
                          onClick={() => setActivePage('licenseApp')}
                          className="text-xs font-bold text-purple-400 hover:underline"
                        >
                          + {t.nav.licenseApp}
                        </button>
                      </div>

                      {(currentUserProfile.licenses || []).length === 0 ? (
                        <p className="text-sm text-slate-400 py-4">{t.cabinet.noLicenses}</p>
                      ) : (
                        <div className="space-y-2.5">
                          {(currentUserProfile.licenses || []).map((lic) => (
                            <div
                              key={lic.id}
                              className="p-3.5 rounded-xl bg-[#0a0e17] border border-slate-800 flex items-center justify-between"
                            >
                              <div>
                                <div className="font-bold text-sm text-white">
                                  {lang === 'ua' ? lic.nameUa : lic.nameRu}
                                </div>
                                <div className="text-xs text-slate-400">
                                  {t.cabinet.issuedDate}: {lic.issuedAt || '—'}
                                </div>
                              </div>
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                  lic.status === 'active'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                }`}
                              >
                                {lic.status === 'active'
                                  ? t.cabinet.statusActive
                                  : t.cabinet.statusRevoked}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CABINET TAB 2: OWNED THEMES */}
                {cabinetTab === 'themes' && (
                  <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-bold text-white">{t.cabinet.tabThemes}</h3>
                      {currentUserProfile.activeThemeId && (
                        <button
                          onClick={() => handleActivateTheme('')}
                          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
                        >
                          {t.cabinet.resetTheme}
                        </button>
                      )}
                    </div>

                    {(currentUserProfile.ownedThemes || []).length === 0 ? (
                      <div className="text-center py-10 space-y-4">
                        <p className="text-slate-400 text-sm">{t.cabinet.noThemesOwned}</p>
                        <button
                          onClick={() => setActivePage('shop')}
                          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
                        >
                          {t.cabinet.goToShop}
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {(currentUserProfile.ownedThemes || []).map((themeId) => {
                          const th = shopItems.find((s) => s.id === themeId);
                          if (!th) return null;
                          const isCurrent = currentUserProfile.activeThemeId === th.id;
                          return (
                            <div
                              key={th.id}
                              className="rounded-2xl overflow-hidden border border-slate-700 bg-[#0a0e17] flex flex-col"
                            >
                              <div
                                style={{ background: th.gradient }}
                                className="h-28 relative p-4 flex items-end"
                              >
                                <ThemeAtmosphere theme={th} />
                                <span className="relative z-10 font-bold text-white drop-shadow">
                                  {lang === 'ua' ? th.nameUa : th.nameRu}
                                </span>
                              </div>
                              <div className="p-4 flex items-center justify-between">
                                <span className="text-xs text-slate-400">{th.price} CR</span>
                                <button
                                  disabled={isCurrent}
                                  onClick={() => handleActivateTheme(th.id)}
                                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                                    isCurrent
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                                  }`}
                                >
                                  {isCurrent ? t.cabinet.currentlyActive : t.cabinet.activateTheme}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* CABINET TAB 3: MY APPLICATIONS */}
                {cabinetTab === 'apps' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white">{t.cabinet.myFactionApps}</h3>
                      {myFactionApps.length === 0 ? (
                        <p className="text-sm text-slate-400">{t.cabinet.noAppsYet}</p>
                      ) : (
                        <div className="space-y-3">
                          {myFactionApps.map((app) => (
                            <div
                              key={app.id}
                              className="p-4 rounded-xl bg-[#0a0e17] border border-slate-800 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-white text-sm">
                                  {lang === 'ua' ? app.factionNameUa : app.factionNameRu}
                                </span>
                                {renderStatusBadge(app.status)}
                              </div>
                              <div className="text-xs text-slate-400">
                                {app.charName} • {new Date(app.createdAt).toLocaleDateString()}
                              </div>
                              {app.adminComment && (
                                <div className="text-xs p-2.5 rounded-lg bg-slate-900 text-cyan-200 border border-slate-800">
                                  <strong>{t.cabinet.adminComment}:</strong> {app.adminComment}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white">{t.cabinet.myLicenseApps}</h3>
                      {myLicenseApps.length === 0 ? (
                        <p className="text-sm text-slate-400">{t.cabinet.noAppsYet}</p>
                      ) : (
                        <div className="space-y-3">
                          {myLicenseApps.map((app) => (
                            <div
                              key={app.id}
                              className="p-4 rounded-xl bg-[#0a0e17] border border-slate-800 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-white text-sm">
                                  {lang === 'ua' ? app.licenseNameUa : app.licenseNameRu}
                                </span>
                                {renderStatusBadge(app.status)}
                              </div>
                              <div className="text-xs text-slate-400">
                                {app.charName} • {new Date(app.createdAt).toLocaleDateString()}
                              </div>
                              {app.adminComment && (
                                <div className="text-xs p-2.5 rounded-lg bg-slate-900 text-purple-200 border border-slate-800">
                                  <strong>{t.cabinet.adminComment}:</strong> {app.adminComment}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CABINET TAB 4: CR TRANSACTIONS HISTORY */}
                {cabinetTab === 'history' && (
                  <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                    <h3 className="text-lg font-bold text-white">{t.cabinet.tabHistory}</h3>
                    {myCrHistory.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        {lang === 'ua' ? 'Операцій з валютою CR ще не було.' : 'Операций с валютой CR ещё не было.'}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {myCrHistory.map((tx) => (
                          <div
                            key={tx.id}
                            className="p-4 rounded-xl bg-[#0a0e17] border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div>
                              <div className="font-semibold text-sm text-white">
                                {lang === 'ua' ? tx.reasonUa : tx.reasonRu}
                              </div>
                              <div className="text-xs text-slate-400">
                                {new Date(tx.createdAt).toLocaleString()}
                              </div>
                            </div>
                            <div className="text-right">
                              <div
                                className={`font-black text-sm ${
                                  tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} CR
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {lang === 'ua' ? 'Залишок' : 'Остаток'}: {tx.balanceAfter} CR
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* CABINET TAB 5: PROFILE SETTINGS */}
                {cabinetTab === 'settings' && (
                  <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-6 max-w-2xl">
                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-slate-200">
                        {t.cabinet.avatarUrlLabel}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={avatarUrlInput}
                          onChange={(e) => setAvatarUrlInput(e.target.value)}
                          placeholder="https://..."
                          className="flex-1 px-4 py-2.5 rounded-xl bg-[#0a0e17] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                        <button
                          onClick={async () => {
                            await updateDoc(getPublicDoc('users', currentUserProfile.uid), {
                              avatarUrl: avatarUrlInput.trim()
                            });
                            addToast(t.cabinet.avatarSaved, 'success');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold"
                        >
                          {t.cabinet.saveAvatar}
                        </button>
                      </div>
                    </div>

                    {/* Admin Setup Helper if user wants to access/test admin panel */}
                    {currentUserProfile.role !== 'admin' && (
                      <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-3">
                        <div className="text-xs text-purple-200 leading-relaxed">
                          {t.cabinet.grantAdminHint}
                        </div>
                        <button
                          onClick={async () => {
                            await updateDoc(getPublicDoc('users', currentUserProfile.uid), {
                              role: 'admin'
                            });
                            addToast(
                              lang === 'ua'
                                ? 'Права адміністратора активовано!'
                                : 'Права администратора активированы!',
                              'success'
                            );
                          }}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2"
                        >
                          <Crown className="w-4 h-4 text-amber-300" />
                          {t.cabinet.grantAdminSelf}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 3. CR SHOP (МАГАЗИН CR)                                            */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'shop' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-gradient-to-r from-[#101626] to-[#1a1333] p-6 sm:p-8 rounded-3xl border border-blue-500/30">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-4xl font-black text-white flex items-center gap-3">
                  <ShoppingBag className="w-8 h-8 text-amber-400" />
                  {t.shop.title}
                </h1>
                <p className="text-slate-300 text-sm sm:text-base max-w-2xl">{t.shop.subtitle}</p>
              </div>

              {currentUserProfile && (
                <div className="px-5 py-3 rounded-2xl bg-[#080b14] border border-amber-400/40 shrink-0">
                  <div className="text-xs text-slate-400">{t.cabinet.balance}</div>
                  <div className="text-xl font-black text-amber-400 flex items-center gap-1.5">
                    <Coins className="w-5 h-5" />
                    {currentUserProfile.balanceCR || 0} CR
                  </div>
                </div>
              )}
            </div>

            {/* Category Filters & Search */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: t.shop.cats.all },
                  { id: 'newyear', label: t.shop.cats.newyear },
                  { id: 'easter', label: t.shop.cats.easter },
                  { id: 'halloween', label: t.shop.cats.halloween },
                  { id: 'colors', label: t.shop.cats.colors },
                  {
                    id: 'extra',
                    label: lang === 'ua' ? 'Інші теми' : 'Другие темы'
                  }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setShopCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      shopCategory === cat.id
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.45)]'
                        : 'bg-[#101522] text-slate-300 border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={shopSearch}
                  onChange={(e) => setShopSearch(e.target.value)}
                  placeholder={t.shop.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101522] border border-slate-800 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Shop Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredShopItems.map((item) => {
                const isOwned = (currentUserProfile?.ownedThemes || []).includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="group rounded-2xl bg-[#0f1422] border border-slate-800 hover:border-blue-500/50 overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-1 shadow-lg"
                  >
                    <div>
                      {/* Visual Theme Preview */}
                      <div
                        style={{ background: item.gradient }}
                        className="h-36 relative p-4 flex flex-col justify-between overflow-hidden"
                      >
                        <ThemeAtmosphere theme={item} />
                        <div className="relative z-10 flex justify-between items-start">
                          <span className="px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md text-[11px] font-bold text-white border border-white/15">
                            {t.shop.cats[item.category] || item.category}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/90 text-slate-950 text-xs font-black flex items-center gap-1 shadow">
                            <Coins className="w-3.5 h-3.5" />
                            {item.price} CR
                          </span>
                        </div>
                        <h3 className="relative z-10 text-lg font-black text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                          {lang === 'ua' ? item.nameUa : item.nameRu}
                        </h3>
                      </div>

                      <div className="p-4">
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                          {lang === 'ua' ? item.descUa : item.descRu}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex items-center gap-2">
                      <button
                        onClick={() => setPreviewTheme(item)}
                        className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        {t.shop.previewBtn}
                      </button>

                      {isOwned ? (
                        <button
                          onClick={() => {
                            setActivePage('cabinet');
                            setCabinetTab('themes');
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {t.shop.ownedBtn}
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            if (!currentUserProfile) {
                              setAuthMode('login');
                              setAuthModalOpen(true);
                              return;
                            }
                            setConfirmBuyTheme(item);
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(59,130,246,0.35)] transition-all"
                        >
                          {t.shop.buyBtn}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 4. SERVER RULES (ПРАВИЛА СЕРВЕРА)                                  */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'rules' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-blue-500/30 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                    <BookOpen className="w-7 h-7 text-cyan-400" />
                    {t.rules.title}
                  </h1>
                  <p className="text-sm text-slate-300 mt-1">
                    {t.rules.officialSourceLabel}{' '}
                    <a
                      href="https://chernihivrp.onrender.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 font-bold underline hover:text-cyan-300"
                    >
                      https://chernihivrp.onrender.com/
                    </a>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href="https://chernihivrp.onrender.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-bold flex items-center gap-2 shadow-lg"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t.rules.openOfficialBtn}
                  </a>

                  <button
                    onClick={() => setImportRulesOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#182034] hover:bg-[#1f2942] border border-purple-500/40 text-purple-200 text-sm font-bold flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    {t.rules.importBtn}
                  </button>
                </div>
              </div>

              {/* Honest Technical Notice regarding external site */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm text-amber-100/90">
                  <div className="font-bold text-amber-300">{t.rules.noticeTitle}</div>
                  <p className="leading-relaxed">{t.rules.noticeText}</p>
                </div>
              </div>

              {/* Search & Category Filter for Rules */}
              {rulesSections.length > 0 && (
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={rulesSearch}
                      onChange={(e) => setRulesSearch(e.target.value)}
                      placeholder={t.rules.searchPlaceholder}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <select
                    value={rulesCatFilter}
                    onChange={(e) => setRulesCatFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="all">{t.rules.allCategories}</option>
                    {rulesSections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Rendered Rules Sections */}
            {rulesSections.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[#101522] border border-slate-800 text-center space-y-4">
                <p className="text-slate-400 text-sm max-w-xl mx-auto">{t.rules.emptyRules}</p>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredRules.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4"
                  >
                    <h2 className="text-xl font-extrabold text-cyan-300 border-b border-slate-800 pb-3">
                      {sec.title}
                    </h2>
                    <div className="space-y-2.5">
                      {sec.items.map((item, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-[#0a0e17] border border-slate-800/70 flex items-start gap-3 text-sm"
                        >
                          <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono font-bold text-xs shrink-0">
                            {item.number}
                          </span>
                          <span className="text-slate-200 leading-relaxed">{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 5. FACTION APPLICATION (ВСТУП ДО ФРАКЦІЇ)                          */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'factionApp' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-blue-500/30 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Shield className="w-7 h-7 text-cyan-400" />
                {t.factionApp.title}
              </h1>
              <p className="text-sm text-slate-300">{t.factionApp.subtitle}</p>
            </div>

            {!currentUserProfile ? (
              <div className="p-8 rounded-3xl bg-[#101522] border border-slate-800 text-center space-y-4">
                <p className="text-slate-300 text-sm">{t.factionApp.loginRequired}</p>
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm"
                >
                  {t.auth.login}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitFactionApp}
                className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-slate-800 space-y-5"
              >
                <div>
                  <label className="block text-sm font-bold text-cyan-300 mb-2">
                    {t.factionApp.selectFaction} *
                  </label>
                  {factions.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                      {t.factionApp.noFactionsAvailable}
                    </div>
                  ) : (
                    <select
                      required
                      value={fAppForm.factionId}
                      onChange={(e) => setFAppForm({ ...fAppForm, factionId: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="">-- {t.factionApp.selectFaction} --</option>
                      {factions.map((f) => (
                        <option key={f.id} value={f.id}>
                          {lang === 'ua' ? f.nameUa : f.nameRu} {f.tag ? `[${f.tag}]` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* 1. Ігровий нікнейм */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.factionApp.f1}
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={currentUserProfile.nickname}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16]/60 border border-slate-800 text-sm text-cyan-300 font-bold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* 2. Ім'я та прізвище персонажа */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.factionApp.f2} *
                    </label>
                    <input
                      required
                      type="text"
                      value={fAppForm.charName}
                      onChange={(e) => setFAppForm({ ...fAppForm, charName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  {/* 3. Вік персонажа */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.factionApp.f3} *
                    </label>
                    <input
                      required
                      type="number"
                      min="14"
                      max="99"
                      value={fAppForm.charAge}
                      onChange={(e) => setFAppForm({ ...fAppForm, charAge: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  {/* 4. Рівень персонажа */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.factionApp.f4}
                    </label>
                    <input
                      type="text"
                      value={fAppForm.charLevel}
                      onChange={(e) => setFAppForm({ ...fAppForm, charLevel: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 5. Досвід у RP */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.factionApp.f5} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fAppForm.rpExp}
                    onChange={(e) => setFAppForm({ ...fAppForm, rpExp: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {/* 6. Досвід у вибраній фракції */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.factionApp.f6} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fAppForm.factionExp}
                    onChange={(e) => setFAppForm({ ...fAppForm, factionExp: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {/* 7. Чому хоче вступити до фракції? */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.factionApp.f7} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fAppForm.whyJoin}
                    onChange={(e) => setFAppForm({ ...fAppForm, whyJoin: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {/* 8. Чому адміністрація фракції повинна прийняти його? */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.factionApp.f8} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fAppForm.whyAccept}
                    onChange={(e) => setFAppForm({ ...fAppForm, whyAccept: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {/* 9. Додаткова інформація */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.factionApp.f9}
                  </label>
                  <textarea
                    rows={2}
                    value={fAppForm.extraInfo}
                    onChange={(e) => setFAppForm({ ...fAppForm, extraInfo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={factions.length === 0}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-40 text-white font-bold text-sm shadow-lg transition-all"
                >
                  {t.factionApp.submitBtn}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 6. LICENSE APPLICATION (ОТРИМАННЯ ЛІЦЕНЗІЇ)                        */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'licenseApp' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-purple-500/30 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Award className="w-7 h-7 text-purple-400" />
                {t.licenseApp.title}
              </h1>
              <p className="text-sm text-slate-300">{t.licenseApp.subtitle}</p>
            </div>

            {!currentUserProfile ? (
              <div className="p-8 rounded-3xl bg-[#101522] border border-slate-800 text-center space-y-4">
                <p className="text-slate-300 text-sm">{t.licenseApp.loginRequired}</p>
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-sm"
                >
                  {t.auth.login}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitLicenseApp}
                className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-slate-800 space-y-5"
              >
                {/* 1. Ігровий нікнейм */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.licenseApp.f1}
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={currentUserProfile.nickname}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16]/60 border border-slate-800 text-sm text-purple-300 font-bold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* 2. Ім'я та прізвище персонажа */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.licenseApp.f2} *
                    </label>
                    <input
                      required
                      type="text"
                      value={lAppForm.charName}
                      onChange={(e) => setLAppForm({ ...lAppForm, charName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                  {/* 3. Вік персонажа */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.licenseApp.f3} *
                    </label>
                    <input
                      required
                      type="number"
                      min="16"
                      max="99"
                      value={lAppForm.charAge}
                      onChange={(e) => setLAppForm({ ...lAppForm, charAge: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 4. Яку саме ліцензію хоче отримати? */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.licenseApp.f4} *
                  </label>
                  {licenseTypes.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                      {t.licenseApp.noTypesAvailable}
                    </div>
                  ) : (
                    <select
                      required
                      value={lAppForm.licenseTypeId}
                      onChange={(e) => setLAppForm({ ...lAppForm, licenseTypeId: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-purple-400 focus:outline-none"
                    >
                      <option value="">-- {t.licenseApp.f4} --</option>
                      {licenseTypes.map((lt) => (
                        <option key={lt.id} value={lt.id}>
                          {lang === 'ua' ? lt.nameUa : lt.nameRu}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* 5. Причина отримання ліцензії */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.licenseApp.f5} *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={lAppForm.reason}
                    onChange={(e) => setLAppForm({ ...lAppForm, reason: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-purple-400 focus:outline-none"
                  />
                </div>

                {/* 6. Додаткова інформація */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.licenseApp.f6}
                  </label>
                  <textarea
                    rows={2}
                    value={lAppForm.extraInfo}
                    onChange={(e) => setLAppForm({ ...lAppForm, extraInfo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white focus:border-purple-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={licenseTypes.length === 0}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg transition-all"
                >
                  {t.licenseApp.submitBtn}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 7. FACTIONS DIRECTORY (ФРАКЦІЇ СЕРВЕРА)                            */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'factions' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-blue-500/30">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{t.extra.factionsTitle}</h1>
              <p className="text-sm text-slate-300 mt-1">{t.extra.factionsSub}</p>
            </div>

            {factions.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[#101522] border border-slate-800 text-center text-slate-400 text-sm">
                {t.factionApp.noFactionsAvailable}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {factions.map((fac) => (
                  <div
                    key={fac.id}
                    className="p-6 rounded-2xl bg-[#101522] border border-slate-800 hover:border-cyan-500/40 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-white">
                          {lang === 'ua' ? fac.nameUa : fac.nameRu}
                        </h3>
                        {fac.tag && (
                          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 text-xs font-mono font-bold border border-cyan-500/30">
                            {fac.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {lang === 'ua' ? fac.descUa : fac.descRu}
                      </p>
                      {(fac.reqUa || fac.reqRu) && (
                        <div className="p-3 rounded-xl bg-[#090d16] border border-slate-800 text-xs text-slate-300">
                          <strong className="text-cyan-400">
                            {lang === 'ua' ? 'Вимоги:' : 'Требования:'}
                          </strong>{' '}
                          {lang === 'ua' ? fac.reqUa : fac.reqRu}
                        </div>
                      )}
                      {fac.leader && (
                        <div className="text-xs text-slate-400">
                          {lang === 'ua' ? 'Лідер фракції:' : 'Лидер фракции:'}{' '}
                          <strong className="text-white">{fac.leader}</strong>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setFAppForm({ ...fAppForm, factionId: fac.id });
                        setActivePage('factionApp');
                      }}
                      className="w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-200 hover:text-white text-sm font-bold transition-all"
                    >
                      {t.extra.applyNow}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 8. LEGISLATION (ЗАКОНОДАВСТВО)                                     */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'laws' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-indigo-500/30">
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Scale className="w-7 h-7 text-indigo-400" />
                {t.extra.lawsTitle}
              </h1>
              <p className="text-sm text-slate-300 mt-1">{t.extra.lawsSub}</p>
            </div>

            <div className="space-y-4">
              {lawsList.map((law) => (
                <div
                  key={law.id}
                  className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3"
                >
                  <span className="inline-block px-3 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 text-xs font-bold border border-indigo-500/30">
                    {lang === 'ua' ? law.codeUa : law.codeRu}
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    {lang === 'ua' ? law.titleUa : law.titleRu}
                  </h3>
                  <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                    {lang === 'ua' ? law.contentUa : law.contentRu}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 9. FORUM (ФОРУМ СПІЛЬНОТИ)                                         */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'forum' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-cyan-500/30 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                  <MessageSquare className="w-7 h-7 text-cyan-400" />
                  {t.extra.forumTitle}
                </h1>
                <p className="text-sm text-slate-300 mt-1">{t.extra.forumSub}</p>
              </div>
              <button
                onClick={() => {
                  if (!currentUserProfile) {
                    setAuthModalOpen(true);
                    return;
                  }
                  setNewTopicOpen(!newTopicOpen);
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-bold flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {t.extra.newTopicBtn}
              </button>
            </div>

            {newTopicOpen && currentUserProfile && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!topicTitle.trim() || !topicBody.trim()) return;
                  await addDoc(getPublicCol('forum_topics'), {
                    authorNick: currentUserProfile.nickname,
                    authorRole: currentUserProfile.role,
                    category: topicCategory,
                    title: topicTitle.trim(),
                    body: topicBody.trim(),
                    replies: [],
                    createdAt: new Date().toISOString()
                  });
                  setTopicTitle('');
                  setTopicBody('');
                  setNewTopicOpen(false);
                  addToast(lang === 'ua' ? 'Тему створено!' : 'Тема создана!', 'success');
                }}
                className="p-6 rounded-2xl bg-[#101522] border border-cyan-500/40 space-y-4"
              >
                <input
                  required
                  type="text"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder={t.extra.topicTitlePlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                />
                <textarea
                  required
                  rows={3}
                  value={topicBody}
                  onChange={(e) => setTopicBody(e.target.value)}
                  placeholder={t.extra.topicBodyPlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
                >
                  {t.extra.newTopicBtn}
                </button>
              </form>
            )}

            <div className="space-y-4">
              {forumTopics.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#101522] border border-slate-800 text-center text-slate-400 text-sm">
                  {lang === 'ua'
                    ? 'На форумі ще немає тем. Станьте першим, хто створить обговорення!'
                    : 'На форуме ещё нет тем. Станьте первым, кто создаст обсуждение!'}
                </div>
              ) : (
                forumTopics.map((topic) => {
                  const isExpanded = selectedTopicId === topic.id;
                  return (
                    <div
                      key={topic.id}
                      className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                            <span className="font-bold text-cyan-300">{topic.authorNick}</span>
                            <span>•</span>
                            <span>{new Date(topic.createdAt).toLocaleString()}</span>
                          </div>
                          <h3 className="text-lg font-bold text-white">{topic.title}</h3>
                        </div>
                        {isAdmin && (
                          <button
                            onClick={async () => {
                              await deleteDoc(getPublicDoc('forum_topics', topic.id));
                              addToast(lang === 'ua' ? 'Тему видалено' : 'Тема удалена', 'info');
                            }}
                            className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <p className="text-sm text-slate-300 whitespace-pre-line">{topic.body}</p>

                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                        <button
                          onClick={() => setSelectedTopicId(isExpanded ? null : topic.id)}
                          className="text-xs font-bold text-cyan-400 hover:underline"
                        >
                          {lang === 'ua' ? 'Відповіді' : 'Ответы'} ({(topic.replies || []).length})
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 pt-2">
                          {(topic.replies || []).map((rep, idx) => (
                            <div
                              key={idx}
                              className="p-3 rounded-xl bg-[#090d16] border border-slate-800 text-xs space-y-1"
                            >
                              <div className="flex justify-between text-slate-400">
                                <strong className="text-blue-300">{rep.authorNick}</strong>
                                <span>{new Date(rep.createdAt).toLocaleString()}</span>
                              </div>
                              <p className="text-slate-200">{rep.text}</p>
                            </div>
                          ))}

                          {currentUserProfile && (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={t.extra.replyPlaceholder}
                                className="flex-1 px-3.5 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                              />
                              <button
                                onClick={async () => {
                                  if (!replyText.trim()) return;
                                  const nextReplies = [
                                    ...(topic.replies || []),
                                    {
                                      authorNick: currentUserProfile.nickname,
                                      text: replyText.trim(),
                                      createdAt: new Date().toISOString()
                                    }
                                  ];
                                  await updateDoc(getPublicDoc('forum_topics', topic.id), {
                                    replies: nextReplies
                                  });
                                  setReplyText('');
                                }}
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
                              >
                                <Send className="w-3.5 h-3.5" />
                                {t.extra.sendReply}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 9B. NEWS PAGE (НОВИНИ ТА ОГОЛОШЕННЯ)                               */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'news' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-blue-500/30">
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Newspaper className="w-7 h-7 text-blue-400" />
                {t.home.latestNews}
              </h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {newsList.map((item) => (
                <article
                  key={item.id}
                  className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-300 font-bold border border-blue-500/30">
                      {lang === 'ua' ? item.tagUa : item.tagRu}
                    </span>
                    <span className="text-slate-400">{item.date}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    {lang === 'ua' ? item.titleUa : item.titleRu}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {lang === 'ua' ? item.bodyUa : item.bodyRu}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 9C. HELP PAGE (ДОПОМОГА ГРАВЦЯМ)                                   */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'help' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#101522] border border-cyan-500/30">
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <HelpCircle className="w-7 h-7 text-cyan-400" />
                {t.extra.helpTitle}
              </h1>
              <p className="text-sm text-slate-300 mt-1">{t.extra.helpSub}</p>
            </div>
            <div className="space-y-4">
              {helpList.map((h) => (
                <div
                  key={h.id}
                  className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-2"
                >
                  <h3 className="text-lg font-bold text-cyan-300">
                    {lang === 'ua' ? h.qUa : h.qRu}
                  </h3>
                  <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                    {lang === 'ua' ? h.aUa : h.aRu}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 10. ADMIN PANEL (АДМІНІСТРАТИВНА ПАНЕЛЬ)                            */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'admin' && (
          <div className="space-y-6">
            {!isAdmin ? (
              <div className="p-10 rounded-3xl bg-[#101522] border border-rose-500/30 text-center space-y-3">
                <Lock className="w-10 h-10 text-rose-400 mx-auto" />
                <p className="text-rose-200 font-bold">{t.admin.accessDenied}</p>
              </div>
            ) : (
              <>
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#141029] to-[#0f1a33] border border-purple-500/40 space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
                    <Crown className="w-8 h-8 text-amber-400" />
                    {t.admin.title}
                  </h1>
                  <p className="text-sm text-slate-300">{t.admin.subtitle}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'users', label: t.admin.tabs.users, icon: Users },
                    { id: 'cr', label: t.admin.tabs.cr, icon: Coins },
                    { id: 'shop', label: t.admin.tabs.shop, icon: ShoppingBag },
                    { id: 'factions', label: t.admin.tabs.factions, icon: Shield },
                    { id: 'licenses', label: t.admin.tabs.licenses, icon: Award },
                    { id: 'content', label: t.admin.tabs.content, icon: FileText },
                    { id: 'logs', label: t.admin.tabs.logs, icon: History }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setAdminTab(tab.id)}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                          adminTab === tab.id
                            ? 'bg-purple-600 text-white shadow-[0_0_18px_rgba(147,51,234,0.5)]'
                            : 'bg-[#101522] text-slate-300 border border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* ADMIN TAB 1: USERS & BANS */}
                {adminTab === 'users' && (
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Lock className="w-5 h-5 text-rose-400" />
                        {lang === 'ua'
                          ? 'Блокування та розблокування акаунтів'
                          : 'Блокировка и разблокировка аккаунтов'}
                      </h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const target = allUsers.find(
                            (u) =>
                              (u.nickname || '').toLowerCase() ===
                              banTargetNick.trim().toLowerCase()
                          );
                          if (!target) {
                            addToast(
                              lang === 'ua' ? 'Гравця не знайдено' : 'Игрок не найден',
                              'error'
                            );
                            return;
                          }
                          const days = Math.max(1, Number(banDurationDays) || 1);
                          const banObj = {
                            reason: banReason.trim() || 'Порушення правил сервера',
                            permanent: banPermanent,
                            expiresAt: banPermanent
                              ? null
                              : new Date(Date.now() + days * 86400000).toISOString(),
                            bannedBy: currentUserProfile.nickname,
                            bannedAt: new Date().toISOString()
                          };
                          await updateDoc(getPublicDoc('users', target.uid), { ban: banObj });
                          await logAdminAction(
                            `Заблокував акаунт ${target.nickname} (${
                              banPermanent ? 'назавжди' : `${days} дн.`
                            })`,
                            `Заблокировал аккаунт ${target.nickname} (${
                              banPermanent ? 'навсегда' : `${days} дн.`
                            })`,
                            target.nickname
                          );
                          setBanTargetNick('');
                          setBanReason('');
                          addToast(
                            lang === 'ua' ? 'Блокування застосовано' : 'Блокировка применена',
                            'success'
                          );
                        }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                      >
                        <input
                          required
                          placeholder={lang === 'ua' ? 'Нікнейм гравця' : 'Никнейм игрока'}
                          value={banTargetNick}
                          onChange={(e) => setBanTargetNick(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <input
                          required
                          placeholder={lang === 'ua' ? 'Причина блокування' : 'Причина блокировки'}
                          value={banReason}
                          onChange={(e) => setBanReason(e.target.value)}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <input
                          type="number"
                          min="1"
                          disabled={banPermanent}
                          value={banDurationDays}
                          onChange={(e) => setBanDurationDays(e.target.value)}
                          placeholder={lang === 'ua' ? 'Термін (днів)' : 'Срок (дней)'}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white disabled:opacity-40"
                        />
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 text-xs text-slate-300">
                            <input
                              type="checkbox"
                              checked={banPermanent}
                              onChange={(e) => setBanPermanent(e.target.checked)}
                            />
                            {lang === 'ua' ? 'Назавжди' : 'Навсегда'}
                          </label>
                          <button
                            type="submit"
                            className="ml-auto px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                          >
                            {lang === 'ua' ? 'Заблокувати' : 'Заблокировать'}
                          </button>
                        </div>
                      </form>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h3 className="text-lg font-bold text-white">
                          {t.admin.tabs.users} ({allUsers.length})
                        </h3>
                        <input
                          type="text"
                          value={adminUserSearch}
                          onChange={(e) => setAdminUserSearch(e.target.value)}
                          placeholder={
                            lang === 'ua' ? 'Пошук за нікнеймом...' : 'Поиск по никнейму...'
                          }
                          className="px-4 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                            <tr>
                              <th className="py-3 px-3">Нікнейм</th>
                              <th className="py-3 px-3">CR</th>
                              <th className="py-3 px-3">Фракція / Ранг</th>
                              <th className="py-3 px-3">Ліцензії</th>
                              <th className="py-3 px-3">Статус / Роль</th>
                              <th className="py-3 px-3 text-right">Дії</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {allUsers
                              .filter((u) =>
                                (u.nickname || '')
                                  .toLowerCase()
                                  .includes(adminUserSearch.toLowerCase())
                              )
                              .map((u) => {
                                const activeBan = getActiveBan(u);
                                return (
                                  <tr key={u.uid} className="hover:bg-white/[0.02]">
                                    <td className="py-3 px-3 font-bold text-white">{u.nickname}</td>
                                    <td className="py-3 px-3 text-amber-400 font-bold">
                                      {u.balanceCR || 0} CR
                                    </td>
                                    <td className="py-3 px-3 text-xs text-slate-300">
                                      {u.factionNameUa || u.faction || t.cabinet.noFaction}
                                      {u.rank ? ` (${u.rank})` : ''}
                                    </td>
                                    <td className="py-3 px-3 text-xs text-slate-300">
                                      {(u.licenses || []).length}
                                    </td>
                                    <td className="py-3 px-3 text-xs space-x-1">
                                      <span
                                        className={`px-2 py-0.5 rounded font-bold ${
                                          u.role === 'admin'
                                            ? 'bg-purple-500/20 text-purple-300'
                                            : 'bg-slate-800 text-slate-300'
                                        }`}
                                      >
                                        {u.role}
                                      </span>
                                      {activeBan && (
                                        <span className="px-2 py-0.5 rounded font-bold bg-rose-500/25 text-rose-300">
                                          BANNED
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-right space-x-2">
                                      {activeBan && (
                                        <button
                                          onClick={async () => {
                                            await updateDoc(getPublicDoc('users', u.uid), {
                                              ban: null
                                            });
                                            await logAdminAction(
                                              `Розблокував акаунт ${u.nickname}`,
                                              `Разблокировал аккаунт ${u.nickname}`,
                                              u.nickname
                                            );
                                            addToast(
                                              lang === 'ua'
                                                ? 'Акаунт розблоковано'
                                                : 'Аккаунт разблокирован',
                                              'success'
                                            );
                                          }}
                                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-200 hover:text-white text-xs font-bold"
                                        >
                                          {lang === 'ua' ? 'Розблокувати' : 'Разблокировать'}
                                        </button>
                                      )}
                                      <button
                                        onClick={() => setEditingUserModal({ ...u })}
                                        className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-200 hover:text-white text-xs font-bold"
                                      >
                                        Керувати
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ADMIN TAB 2: CR CURRENCY MANAGEMENT */}
                {adminTab === 'cr' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <form
                      onSubmit={handleAdminCrSubmit}
                      className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4"
                    >
                      <h3 className="text-lg font-bold text-white">
                        {lang === 'ua' ? 'Нарахування / Списання CR' : 'Начисление / Списание CR'}
                      </h3>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Гравець</label>
                        <select
                          required
                          value={crTargetUserId}
                          onChange={(e) => setCrTargetUserId(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        >
                          <option value="">-- Оберіть користувача --</option>
                          {allUsers.map((u) => (
                            <option key={u.uid} value={u.uid}>
                              {u.nickname} ({u.balanceCR || 0} CR)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Операція</label>
                          <select
                            value={crOperation}
                            onChange={(e) => setCrOperation(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                          >
                            <option value="add">+ Нарахувати CR</option>
                            <option value="deduct">- Списати CR</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Сума CR</label>
                          <input
                            type="number"
                            min="1"
                            required
                            value={crAmount}
                            onChange={(e) => setCrAmount(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Причина операції</label>
                        <input
                          type="text"
                          value={crReason}
                          onChange={(e) => setCrReason(e.target.value)}
                          placeholder="Наприклад: Бонус за активність у грі"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm"
                      >
                        Виконати операцію CR
                      </button>
                    </form>

                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3 max-h-[460px] overflow-y-auto">
                      <h3 className="text-lg font-bold text-white">Історія всіх операцій CR</h3>
                      {crTransactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="p-3 rounded-xl bg-[#090d16] border border-slate-800 flex justify-between items-center text-xs"
                        >
                          <div>
                            <span className="font-bold text-cyan-300">{tx.nickname}</span> —{' '}
                            <span className="text-slate-300">
                              {lang === 'ua' ? tx.reasonUa : tx.reasonRu}
                            </span>
                            <div className="text-[11px] text-slate-500">
                              {new Date(tx.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <span
                            className={`font-black ${
                              tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} CR
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ADMIN TAB 3: SHOP ITEMS MANAGEMENT */}
                {adminTab === 'shop' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const priceClamped = Math.min(500, Math.max(100, Number(shopForm.price) || 100));
                        const itemId = editingShopId || `custom_${Date.now()}`;
                        const payload = {
                          ...shopForm,
                          id: itemId,
                          price: priceClamped
                        };
                        await setDoc(getPublicDoc('shop_items', itemId), payload);
                        await logAdminAction(
                          `${editingShopId ? 'Оновив' : 'Додав'} товар магазину: ${shopForm.nameUa}`,
                          `${editingShopId ? 'Обновил' : 'Добавил'} товар магазина: ${shopForm.nameRu}`,
                          itemId
                        );
                        setEditingShopId(null);
                        setShopForm({
                          id: '',
                          category: 'newyear',
                          price: 250,
                          nameUa: '',
                          nameRu: '',
                          descUa: '',
                          descRu: '',
                          gradient: 'linear-gradient(135deg, #070b19 0%, #1d4ed8 50%, #7c3aed 100%)',
                          borderGlow: 'rgba(59, 130, 246, 0.7)',
                          particleType: 'sparkles'
                        });
                        addToast('Товар магазину збережено!', 'success');
                      }}
                      className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4"
                    >
                      <h3 className="text-lg font-bold text-white">
                        {editingShopId ? 'Редагувати товар' : 'Додати новий товар (100–500 CR)'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          required
                          placeholder="Назва (UA)"
                          value={shopForm.nameUa}
                          onChange={(e) => setShopForm({ ...shopForm, nameUa: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                        <input
                          required
                          placeholder="Название (RU)"
                          value={shopForm.nameRu}
                          onChange={(e) => setShopForm({ ...shopForm, nameRu: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                        <input
                          required
                          type="number"
                          min="100"
                          max="500"
                          placeholder="Ціна (100-500 CR)"
                          value={shopForm.price}
                          onChange={(e) => setShopForm({ ...shopForm, price: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          required
                          placeholder="Опис (UA)"
                          value={shopForm.descUa}
                          onChange={(e) => setShopForm({ ...shopForm, descUa: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                        <input
                          required
                          placeholder="Описание (RU)"
                          value={shopForm.descRu}
                          onChange={(e) => setShopForm({ ...shopForm, descRu: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={shopForm.category}
                          onChange={(e) => setShopForm({ ...shopForm, category: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        >
                          <option value="newyear">Новорічні</option>
                          <option value="easter">Великодні</option>
                          <option value="halloween">Геловінські</option>
                          <option value="colors">Кольорові</option>
                        </select>
                        <select
                          value={shopForm.particleType}
                          onChange={(e) => setShopForm({ ...shopForm, particleType: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                        >
                          <option value="none">Без анімації</option>
                          <option value="snow">Сніг</option>
                          <option value="sparkles">Святкові іскри</option>
                          <option value="embers">Вогники Геловіну</option>
                        </select>
                        <input
                          placeholder="CSS Gradient (linear-gradient...)"
                          value={shopForm.gradient}
                          onChange={(e) => setShopForm({ ...shopForm, gradient: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
                      >
                        {editingShopId ? 'Оновити товар' : 'Додати товар у магазин'}
                      </button>
                    </form>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {shopItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl bg-[#101522] border border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-bold text-sm text-white">{item.nameUa}</div>
                            <div className="text-xs text-amber-400">{item.price} CR</div>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setEditingShopId(item.id);
                                setShopForm(item);
                              }}
                              className="p-2 rounded-lg bg-blue-500/20 text-blue-300"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={async () => {
                                await deleteDoc(getPublicDoc('shop_items', item.id));
                                await logAdminAction(
                                  `Видалив товар магазину: ${item.nameUa}`,
                                  `Удалил товар магазина: ${item.nameRu}`,
                                  item.id
                                );
                              }}
                              className="p-2 rounded-lg bg-rose-500/20 text-rose-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ADMIN TAB 4: FACTION APPLICATIONS REVIEW */}
                {adminTab === 'factions' && (
                  <div className="space-y-4">
                    {factionApps.length === 0 ? (
                      <div className="p-8 rounded-2xl bg-[#101522] border border-slate-800 text-slate-400 text-sm">
                        Анкет на вступ до фракцій ще немає.
                      </div>
                    ) : (
                      factionApps.map((app) => (
                        <div
                          key={app.id}
                          className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-black text-white text-base">{app.nickname}</span>{' '}
                              → <span className="text-cyan-300 font-bold">{app.factionNameUa}</span>
                            </div>
                            {renderStatusBadge(app.status)}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 bg-[#090d16] p-4 rounded-xl">
                            <div>
                              <strong>Персонаж:</strong> {app.charName} ({app.charAge} р., Lvl{' '}
                              {app.charLevel || '—'})
                            </div>
                            <div>
                              <strong>Досвід RP:</strong> {app.rpExp}
                            </div>
                            <div>
                              <strong>Досвід у фракції:</strong> {app.factionExp}
                            </div>
                            <div>
                              <strong>Чому хоче вступити:</strong> {app.whyJoin}
                            </div>
                            <div className="sm:col-span-2">
                              <strong>Чому прийняти:</strong> {app.whyAccept}
                            </div>
                            {app.extraInfo && (
                              <div className="sm:col-span-2">
                                <strong>Додатково:</strong> {app.extraInfo}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setDecisionModal({ type: 'faction', app, status: 'approved' });
                                setDecisionComment('');
                                setDecisionRank('');
                              }}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              Прийняти та призначити фракцію
                            </button>
                            <button
                              onClick={() => {
                                setDecisionModal({ type: 'faction', app, status: 'rejected' });
                                setDecisionComment('');
                              }}
                              className="px-4 py-2 rounded-xl bg-rose-600/30 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-bold"
                            >
                              Відхилити
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ADMIN TAB 5: LICENSE APPLICATIONS REVIEW */}
                {adminTab === 'licenses' && (
                  <div className="space-y-4">
                    {licenseApps.length === 0 ? (
                      <div className="p-8 rounded-2xl bg-[#101522] border border-slate-800 text-slate-400 text-sm">
                        Заявок на отримання ліцензій ще немає.
                      </div>
                    ) : (
                      licenseApps.map((app) => (
                        <div
                          key={app.id}
                          className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-black text-white">{app.nickname}</span> →{' '}
                              <span className="text-purple-300 font-bold">{app.licenseNameUa}</span>
                            </div>
                            {renderStatusBadge(app.status)}
                          </div>
                          <div className="text-xs text-slate-300 bg-[#090d16] p-4 rounded-xl space-y-1">
                            <div>
                              <strong>Персонаж:</strong> {app.charName} ({app.charAge} р.)
                            </div>
                            <div>
                              <strong>Причина:</strong> {app.reason}
                            </div>
                            {app.extraInfo && (
                              <div>
                                <strong>Додатково:</strong> {app.extraInfo}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setDecisionModal({ type: 'license', app, status: 'approved' });
                                setDecisionComment('');
                              }}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              Схвалити та видати ліцензію
                            </button>
                            <button
                              onClick={() => {
                                setDecisionModal({ type: 'license', app, status: 'rejected' });
                                setDecisionComment('');
                              }}
                              className="px-4 py-2 rounded-xl bg-rose-600/30 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-bold"
                            >
                              Відхилити
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ADMIN TAB 6: CONTENT MANAGEMENT (FACTIONS, LICENSES, NEWS, LAWS, HELP) */}
                {adminTab === 'content' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Manage Factions */}
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white">Керування списком фракцій</h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const fId = editingFactionId || `fac_${Date.now()}`;
                          await setDoc(getPublicDoc('factions', fId), {
                            ...newFactionForm,
                            id: fId
                          });
                          await logAdminAction(
                            `Зберіг фракцію: ${newFactionForm.nameUa}`,
                            `Сохранил фракцию: ${newFactionForm.nameRu}`,
                            fId
                          );
                          setEditingFactionId(null);
                          setNewFactionForm({
                            nameUa: '',
                            nameRu: '',
                            tag: '',
                            descUa: '',
                            descRu: '',
                            reqUa: '',
                            reqRu: '',
                            leader: ''
                          });
                        }}
                        className="space-y-2.5"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            required
                            placeholder="Назва фракції (UA)"
                            value={newFactionForm.nameUa}
                            onChange={(e) =>
                              setNewFactionForm({ ...newFactionForm, nameUa: e.target.value })
                            }
                            className="px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                          />
                          <input
                            required
                            placeholder="Название фракции (RU)"
                            value={newFactionForm.nameRu}
                            onChange={(e) =>
                              setNewFactionForm({ ...newFactionForm, nameRu: e.target.value })
                            }
                            className="px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            placeholder="Тег (напр. НПУ / СБУ)"
                            value={newFactionForm.tag}
                            onChange={(e) =>
                              setNewFactionForm({ ...newFactionForm, tag: e.target.value })
                            }
                            className="px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                          />
                          <input
                            placeholder="Лідер фракції"
                            value={newFactionForm.leader}
                            onChange={(e) =>
                              setNewFactionForm({ ...newFactionForm, leader: e.target.value })
                            }
                            className="px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <input
                          placeholder="Опис фракції (UA)"
                          value={newFactionForm.descUa}
                          onChange={(e) =>
                            setNewFactionForm({ ...newFactionForm, descUa: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <input
                          placeholder="Описание фракции (RU)"
                          value={newFactionForm.descRu}
                          onChange={(e) =>
                            setNewFactionForm({ ...newFactionForm, descRu: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold"
                        >
                          Зберегти фракцію
                        </button>
                      </form>

                      <div className="space-y-2 pt-2">
                        {factions.map((f) => (
                          <div
                            key={f.id}
                            className="p-2.5 rounded-xl bg-[#090d16] flex justify-between items-center text-xs"
                          >
                            <span className="font-bold text-white">{f.nameUa}</span>
                            <div className="flex gap-1">
                              <button
                                onClick={() => {
                                  setEditingFactionId(f.id);
                                  setNewFactionForm(f);
                                }}
                                className="p-1.5 text-blue-400"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  await deleteDoc(getPublicDoc('factions', f.id));
                                }}
                                className="p-1.5 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Manage License Types */}
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white">Керування типами ліцензій</h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const lId = `lictype_${Date.now()}`;
                          await setDoc(getPublicDoc('license_types', lId), {
                            ...newLicTypeForm,
                            id: lId
                          });
                          await logAdminAction(
                            `Додав тип ліцензії: ${newLicTypeForm.nameUa}`,
                            `Добавил тип лицензии: ${newLicTypeForm.nameRu}`,
                            lId
                          );
                          setNewLicTypeForm({ nameUa: '', nameRu: '', descUa: '', descRu: '' });
                        }}
                        className="space-y-2.5"
                      >
                        <input
                          required
                          placeholder="Назва ліцензії (UA)"
                          value={newLicTypeForm.nameUa}
                          onChange={(e) =>
                            setNewLicTypeForm({ ...newLicTypeForm, nameUa: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <input
                          required
                          placeholder="Название лицензии (RU)"
                          value={newLicTypeForm.nameRu}
                          onChange={(e) =>
                            setNewLicTypeForm({ ...newLicTypeForm, nameRu: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                        >
                          Додати тип ліцензії
                        </button>
                      </form>

                      <div className="space-y-2 pt-2">
                        {licenseTypes.map((lt) => (
                          <div
                            key={lt.id}
                            className="p-2.5 rounded-xl bg-[#090d16] flex justify-between items-center text-xs"
                          >
                            <span className="font-bold text-white">{lt.nameUa}</span>
                            <button
                              onClick={async () => {
                                await deleteDoc(getPublicDoc('license_types', lt.id));
                              }}
                              className="p-1.5 text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Publish News */}
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white">Публікація новин</h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const nId = `news_${Date.now()}`;
                          await setDoc(getPublicDoc('news', nId), {
                            ...newNewsForm,
                            id: nId,
                            date: new Date().toISOString().split('T')[0]
                          });
                          await logAdminAction(
                            `Опублікував новину: ${newNewsForm.titleUa}`,
                            `Опубликовал новость: ${newNewsForm.titleRu}`,
                            nId
                          );
                          setNewNewsForm({
                            tagUa: 'ОНОВЛЕННЯ',
                            tagRu: 'ОБНОВЛЕНИЕ',
                            titleUa: '',
                            titleRu: '',
                            bodyUa: '',
                            bodyRu: ''
                          });
                        }}
                        className="space-y-2.5"
                      >
                        <input
                          required
                          placeholder="Заголовок новини (UA)"
                          value={newNewsForm.titleUa}
                          onChange={(e) =>
                            setNewNewsForm({ ...newNewsForm, titleUa: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <input
                          required
                          placeholder="Заголовок новости (RU)"
                          value={newNewsForm.titleRu}
                          onChange={(e) =>
                            setNewNewsForm({ ...newNewsForm, titleRu: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <textarea
                          required
                          rows={2}
                          placeholder="Текст новини (UA)"
                          value={newNewsForm.bodyUa}
                          onChange={(e) =>
                            setNewNewsForm({ ...newNewsForm, bodyUa: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <textarea
                          required
                          rows={2}
                          placeholder="Текст новости (RU)"
                          value={newNewsForm.bodyRu}
                          onChange={(e) =>
                            setNewNewsForm({ ...newNewsForm, bodyRu: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                        >
                          Опублікувати новину
                        </button>
                      </form>
                    </div>

                    {/* Add Law / Help Entry */}
                    <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-4">
                      <h3 className="text-lg font-bold text-white">Додати статтю Законодавства</h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const lawId = `law_${Date.now()}`;
                          await setDoc(getPublicDoc('laws', lawId), {
                            ...newLawForm,
                            id: lawId
                          });
                          setNewLawForm({
                            codeUa: '',
                            codeRu: '',
                            titleUa: '',
                            titleRu: '',
                            contentUa: '',
                            contentRu: ''
                          });
                          addToast('Закон додано!', 'success');
                        }}
                        className="space-y-2.5"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            required
                            placeholder="Розділ (UA)"
                            value={newLawForm.codeUa}
                            onChange={(e) => setNewLawForm({ ...newLawForm, codeUa: e.target.value })}
                            className="px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                          />
                          <input
                            required
                            placeholder="Раздел (RU)"
                            value={newLawForm.codeRu}
                            onChange={(e) => setNewLawForm({ ...newLawForm, codeRu: e.target.value })}
                            className="px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <input
                          required
                          placeholder="Назва закону (UA)"
                          value={newLawForm.titleUa}
                          onChange={(e) =>
                            setNewLawForm({ ...newLawForm, titleUa: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <input
                          required
                          placeholder="Название закона (RU)"
                          value={newLawForm.titleRu}
                          onChange={(e) =>
                            setNewLawForm({ ...newLawForm, titleRu: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <textarea
                          required
                          rows={2}
                          placeholder="Текст закону (UA)"
                          value={newLawForm.contentUa}
                          onChange={(e) =>
                            setNewLawForm({ ...newLawForm, contentUa: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <textarea
                          required
                          rows={2}
                          placeholder="Текст закона (RU)"
                          value={newLawForm.contentRu}
                          onChange={(e) =>
                            setNewLawForm({ ...newLawForm, contentRu: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                        >
                          Зберегти закон
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* ADMIN TAB 7: AUDIT LOGS */}
                {adminTab === 'logs' && (
                  <div className="p-6 rounded-2xl bg-[#101522] border border-slate-800 space-y-3">
                    <h3 className="text-lg font-bold text-white">{t.admin.tabs.logs}</h3>
                    {adminLogs.length === 0 ? (
                      <p className="text-sm text-slate-400">Журнал дій поки порожній.</p>
                    ) : (
                      adminLogs.map((log) => (
                        <div
                          key={log.id}
                          className="p-3.5 rounded-xl bg-[#090d16] border border-slate-800 flex flex-wrap justify-between items-center gap-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-purple-300">{log.adminNick}</span>:{' '}
                            <span className="text-slate-200">
                              {lang === 'ua' ? log.actionUa : log.actionRu}
                            </span>
                          </div>
                          <span className="text-slate-500">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* FOOTER (GITHUB PAGES & ARCHITECTURE INFO)                            */}
      {/* ==================================================================== */}
      <footer className="border-t border-slate-800/80 bg-[#080b12] py-8 px-4 sm:px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            <span className="font-black text-white">CHERNIHIV RP</span> •{' '}
            {lang === 'ua'
              ? 'Офіційний ігровий вебпортал. Усі права захищено.'
              : 'Официальный игровой веб-портал. Все права защищены.'}
          </div>
          <div className="text-center md:text-right">
            {lang === 'ua'
              ? 'Хмарна синхронізація акаунтів, балансу CR та анкет працює у реальному часі.'
              : 'Облачная синхронизация аккаунтов, баланса CR и анкет работает в реальном времени.'}
          </div>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* MODAL 1: REGISTRATION & LOGIN                                        */}
      {/* ==================================================================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#0f1422] border border-blue-500/40 p-6 sm:p-8 shadow-[0_0_50px_rgba(37,99,235,0.3)] space-y-5 relative">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-2xl font-black text-white">
                {authMode === 'login' ? t.auth.login : t.auth.register}
              </h2>
              <p className="text-xs text-slate-400 mt-1">{t.auth.portalSecurityNote}</p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-semibold">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t.auth.nickname}
                </label>
                <input
                  required
                  type="text"
                  value={nickInput}
                  onChange={(e) => setNickInput(e.target.value)}
                  placeholder={t.auth.nicknamePlaceholder}
                  className="w-full px-4 py-3 rounded-xl bg-[#080b14] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t.auth.password}
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPass ? 'text' : 'password'}
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full px-4 py-3 pr-11 rounded-xl bg-[#080b14] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {t.auth.confirmPassword}
                  </label>
                  <input
                    required
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassInput}
                    onChange={(e) => setConfirmPassInput(e.target.value)}
                    placeholder={t.auth.confirmPlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-[#080b14] border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg transition-all"
              >
                {authBusy
                  ? '...'
                  : authMode === 'login'
                  ? t.auth.submitLogin
                  : t.auth.submitRegister}
              </button>
            </form>

            <div className="text-center pt-1">
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                }}
                className="text-xs font-bold text-cyan-400 hover:underline"
              >
                {authMode === 'login' ? t.auth.switchToReg : t.auth.switchToLogin}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: LIVE THEME PREVIEW                                          */}
      {/* ==================================================================== */}
      {previewTheme && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-[#0f1422] border border-cyan-500/40 p-6 space-y-5 relative">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{t.shop.livePreviewTitle}</h3>
              <button
                onClick={() => setPreviewTheme(null)}
                className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              style={{
                background: previewTheme.gradient,
                boxShadow: `0 0 35px ${previewTheme.borderGlow}`
              }}
              className="relative overflow-hidden rounded-3xl border border-white/25 p-8"
            >
              <ThemeAtmosphere theme={previewTheme} />
              <div className="relative z-10 flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-black/50 border-2 border-white/40 flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-black text-white">
                    {currentUserProfile?.nickname || 'Taras_Shevchenko'}
                  </div>
                  <div className="text-xs text-white/80">
                    {lang === 'ua' ? previewTheme.nameUa : previewTheme.nameRu} •{' '}
                    {previewTheme.price} CR
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPreviewTheme(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-sm font-bold"
              >
                {t.shop.cancelBtn}
              </button>
              {!(currentUserProfile?.ownedThemes || []).includes(previewTheme.id) && (
                <button
                  onClick={() => {
                    const item = previewTheme;
                    setPreviewTheme(null);
                    if (!currentUserProfile) {
                      setAuthModalOpen(true);
                      return;
                    }
                    setConfirmBuyTheme(item);
                  }}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-bold"
                >
                  {t.shop.buyBtn} ({previewTheme.price} CR)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: PURCHASE CONFIRMATION                                       */}
      {/* ==================================================================== */}
      {confirmBuyTheme && currentUserProfile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#0f1422] border border-amber-500/40 p-6 space-y-5">
            <h3 className="text-xl font-black text-white">{t.shop.confirmTitle}</h3>
            <p className="text-sm text-slate-300">
              {t.shop.confirmDesc}{' '}
              <strong className="text-cyan-300">
                «{lang === 'ua' ? confirmBuyTheme.nameUa : confirmBuyTheme.nameRu}»
              </strong>
              ?
            </p>

            <div className="p-4 rounded-2xl bg-[#090d16] border border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">{t.shop.priceLabel}:</span>
                <span className="font-bold text-amber-400">{confirmBuyTheme.price} CR</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.shop.yourBalance}:</span>
                <span className="font-bold text-white">
                  {currentUserProfile.balanceCR || 0} CR
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-400">{t.shop.afterBalance}:</span>
                <span className="font-bold text-cyan-300">
                  {(currentUserProfile.balanceCR || 0) - confirmBuyTheme.price} CR
                </span>
              </div>
            </div>

            {(currentUserProfile.balanceCR || 0) < confirmBuyTheme.price && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
                {t.shop.insufficientFunds}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmBuyTheme(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm font-bold"
              >
                {t.shop.cancelBtn}
              </button>
              <button
                disabled={(currentUserProfile.balanceCR || 0) < confirmBuyTheme.price}
                onClick={handleConfirmPurchase}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 disabled:opacity-40 text-slate-950 text-sm font-black"
              >
                {t.shop.confirmBuyBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: IMPORT RULES TEXT                                           */}
      {/* ==================================================================== */}
      {importRulesOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-[#0f1422] border border-purple-500/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{t.rules.importModalTitle}</h3>
              <button
                onClick={() => setImportRulesOpen(false)}
                className="p-2 rounded-xl bg-white/5 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{t.rules.importInstructions}</p>
            <textarea
              rows={10}
              value={rawRulesText}
              onChange={(e) => setRawRulesText(e.target.value)}
              placeholder={t.rules.importPlaceholder}
              className="w-full p-4 rounded-2xl bg-[#080b14] border border-slate-700 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setImportRulesOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold"
              >
                {t.shop.cancelBtn}
              </button>
              <button
                onClick={handleImportRulesText}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold"
              >
                {t.rules.importSaveBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 5: ADMIN APPLICATION DECISION                                  */}
      {/* ==================================================================== */}
      {decisionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#0f1422] border border-purple-500/40 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">
              {decisionModal.status === 'approved' ? 'Схвалення заявки' : 'Відхилення заявки'} (
              {decisionModal.app.nickname})
            </h3>
            {decisionModal.type === 'faction' && decisionModal.status === 'approved' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Посада або ранг у фракції
                </label>
                <input
                  type="text"
                  value={decisionRank}
                  onChange={(e) => setDecisionRank(e.target.value)}
                  placeholder="Наприклад: Рядовий / Стажер"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
                />
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Коментар до рішення (побачить гравець)
              </label>
              <textarea
                rows={3}
                value={decisionComment}
                onChange={(e) => setDecisionComment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDecisionModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold"
              >
                Скасувати
              </button>
              <button
                onClick={handleApplicationDecision}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Підтвердити рішення
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 6: ADMIN EDIT USER (FACTION, RANK, LICENSES, ROLE)             */}
      {/* ==================================================================== */}
      {editingUserModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#0f1422] border border-blue-500/40 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">
                Керування профілем: {editingUserModal.nickname}
              </h3>
              <button
                onClick={() => setEditingUserModal(null)}
                className="p-1.5 rounded-lg bg-white/5 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Призначити фракцію</label>
                <select
                  value={editingUserModal.factionNameUa || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    const found = factions.find((f) => f.nameUa === val);
                    setEditingUserModal({
                      ...editingUserModal,
                      faction: val,
                      factionNameUa: found ? found.nameUa : val,
                      factionNameRu: found ? found.nameRu : val
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-white"
                >
                  <option value="">Без фракції</option>
                  {factions.map((f) => (
                    <option key={f.id} value={f.nameUa}>
                      {f.nameUa}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Посада / Ранг</label>
                <input
                  type="text"
                  value={editingUserModal.rank || ''}
                  onChange={(e) =>
                    setEditingUserModal({ ...editingUserModal, rank: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Роль на порталі</label>
                <select
                  value={editingUserModal.role || 'player'}
                  onChange={(e) =>
                    setEditingUserModal({ ...editingUserModal, role: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-white"
                >
                  <option value="player">Гравець (player)</option>
                  <option value="admin">Адміністратор (admin)</option>
                </select>
              </div>

              {/* Manage User Licenses (Revoke/Activate) */}
              {(editingUserModal.licenses || []).length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold text-slate-300">Ліцензії гравця:</div>
                  {editingUserModal.licenses.map((lic, idx) => (
                    <div
                      key={lic.id}
                      className="p-2.5 rounded-xl bg-[#090d16] flex items-center justify-between text-xs"
                    >
                      <span>{lic.nameUa}</span>
                      <button
                        onClick={() => {
                          const updated = [...editingUserModal.licenses];
                          updated[idx] = {
                            ...lic,
                            status: lic.status === 'active' ? 'revoked' : 'active'
                          };
                          setEditingUserModal({ ...editingUserModal, licenses: updated });
                        }}
                        className={`px-2.5 py-1 rounded font-bold ${
                          lic.status === 'active'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {lic.status === 'active' ? 'Відкликати' : 'Відновити'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingUserModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold"
              >
                Скасувати
              </button>
              <button
                onClick={async () => {
                  await updateDoc(getPublicDoc('users', editingUserModal.uid), {
                    faction: editingUserModal.faction || '',
                    factionNameUa: editingUserModal.factionNameUa || '',
                    factionNameRu: editingUserModal.factionNameRu || '',
                    rank: editingUserModal.rank || '',
                    role: editingUserModal.role || 'player',
                    licenses: editingUserModal.licenses || []
                  });
                  await logAdminAction(
                    `Оновив профіль гравця ${editingUserModal.nickname}`,
                    `Обновил профиль игрока ${editingUserModal.nickname}`,
                    editingUserModal.nickname
                  );
                  setEditingUserModal(null);
                  addToast('Профіль гравця оновлено!', 'success');
                }}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Зберегти зміни
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TOAST NOTIFICATIONS                                                  */}
      {/* ==================================================================== */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-2xl border backdrop-blur-xl shadow-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                : toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
                : 'bg-blue-950/90 border-blue-500/50 text-cyan-200'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}