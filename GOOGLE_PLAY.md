# 📱 Broiderie → Google Play Store (TWA)

## Що таке TWA?
Trusted Web Activity (TWA) — офіційний спосіб Google упакувати PWA як нативний Android APK/AAB.
Ваш сайт відкривається в Chrome без браузерної панелі — виглядає як повноцінний додаток.

---

## Передумови
- ✅ Сайт на HTTPS (після деплою на Vercel/Netlify)
- ✅ PWA-маніфест (`/site.webmanifest`)
- ✅ Іконки 192px та 512px (maskable)
- ✅ Service Worker (`/sw.js`)
- ✅ `assetlinks.json` (вже є у `/public/.well-known/`)
- Node.js 14+
- Java JDK 8+ (для підпису APK)

---

## Крок 1: Встановити Bubblewrap CLI

```bash
npm install -g @bubblewrap/cli
bubblewrap --version  # перевірити встановлення
```

---

## Крок 2: Ініціалізувати проект

```bash
mkdir broiderie-android && cd broiderie-android
bubblewrap init --manifest=https://broiderie.ua/site.webmanifest
```

Bubblewrap завантажить маніфест і автоматично заповнить конфіг.
Або використайте готовий `twa-manifest.json`:

```bash
bubblewrap init --manifest=https://broiderie.ua/site.webmanifest \
  --directory=./android-app
```

При питаннях:
- Package name: `ua.broiderie.twa`
- App name: `Broiderie — Вишивка`
- Theme color: `#c9a96e`
- Background color: `#1a1612`

---

## Крок 3: Створити Android keystore (підпис APK)

```bash
# Один раз — зберігайте keystore в безпечному місці!
keytool -genkey -v \
  -keystore android.keystore \
  -alias broiderie \
  -keyalg RSA -keysize 2048 \
  -validity 10000

# Введіть пароль, ім'я, організацію
```

Збережіть:
- `android.keystore` — файл сертифікату (НЕ публікуйте в git!)
- Пароль keystore
- Пароль alias

---

## Крок 4: Отримати SHA-256 fingerprint

```bash
keytool -list -v \
  -keystore android.keystore \
  -alias broiderie

# Скопіюйте рядок "SHA256: XX:XX:XX:..."
```

Вставте fingerprint у `/public/.well-known/assetlinks.json`:
```json
{
  "sha256_cert_fingerprints": [
    "AA:BB:CC:DD:EE:FF:..."  ← ваш fingerprint
  ]
}
```

Опублікуйте сайт і перевірте:
`https://broiderie.ua/.well-known/assetlinks.json`

---

## Крок 5: Зібрати APK/AAB

```bash
# Зібрати debug APK для тестування
bubblewrap build

# Або одразу signed release AAB для Google Play
bubblewrap build --skipPwaValidation
```

Результат: `app-release-signed.aab` — завантажуємо в Google Play.

---

## Крок 6: Google Play Console

1. Зайдіть на `play.google.com/console`
2. Створіть новий додаток
3. Назва: **Broiderie — Вишивка ручної роботи**
4. Категорія: Shopping / Покупки
5. Production → Releases → Create release
6. Завантажте `app-release-signed.aab`
7. Заповніть:
   - Опис (українська + англійська)
   - Скріншоти (потрібно мінімум 2)
   - Іконка Feature Graphic (1024×500px)
8. Пройдіть Content Rating (без зброї, 18+)
9. Підпишіться на Google Play Billing якщо є платежі
10. Submit → Review (1-3 дні)

---

## Крок 7: Верифікація Digital Asset Links

Google перевірить що:
```
https://broiderie.ua/.well-known/assetlinks.json
```
містить fingerprint вашого keystore.

Перевірте вручну:
```
https://developers.google.com/digital-asset-links/tools/generator
Site domain: broiderie.ua
APK package name: ua.broiderie.twa
```

---

## Безкоштовні альтернативи Bubblewrap

### PWABuilder (простіше)
1. Зайдіть на `pwabuilder.com`
2. Вставте URL: `https://broiderie.ua`
3. Натисніть "Package for Stores" → Android
4. Завантажте готовий AAB або APK
5. PWABuilder сам генерує keystore і assetlinks.json

### Capacitor (якщо потрібен нативний код)
```bash
npm install @capacitor/core @capacitor/android
npx cap init Broiderie ua.broiderie.twa
npx cap add android
npx cap build android
```

---

## Можливі проблеми

| Помилка | Рішення |
|---------|---------|
| "Digital Asset Links validation failed" | Перевірте assetlinks.json на сайті, SHA-256 fingerprint |
| "App not installable" | Перевірте HTTPS, маніфест, SW |
| "URL not in scope" | start_url та scope мають бути на вашому домені |
| Chrome показує адресний рядок | assetlinks.json не знайдено або невірний fingerprint |

---

## Перевірка перед публікацією

```bash
# Lighthouse PWA audit
npx lighthouse https://broiderie.ua --output=html --view

# Перевірка маніфесту
curl https://broiderie.ua/site.webmanifest | python3 -m json.tool

# Перевірка assetlinks
curl https://broiderie.ua/.well-known/assetlinks.json
```

Мінімальний Lighthouse PWA Score для Google Play: **80+**

---

## Вартість публікації

- Google Play реєстрація: **$25 одноразово**
- Щорічна комісія Google Play: **15-30%** від платежів всередині додатку
- PWA через TWA: **без комісії** (платежі через ваш сайт)

---

## Підтримка платформ

| Платформа | Спосіб | Статус |
|-----------|--------|--------|
| Android Chrome | `beforeinstallprompt` банер | ✅ Автоматично |
| Android Google Play | TWA через Bubblewrap | ✅ Цей файл |
| iPhone Safari | "На екран Додому" | ✅ IOSInstallGuide |
| macOS Safari | "Додати до Dock" | ✅ Автоматично |
| Windows Chrome/Edge | Кнопка в адресному рядку | ✅ Автоматично |
| Windows Microsoft Store | PWA Builder | ✅ pwabuilder.com |
