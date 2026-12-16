# 🌤️ ObHavo.uz — Zamonaviy Ob-Havo Web Platformasi

Ushbu platforma O'zbekiston viloyatlari, tumanlari va jahon shaharlari bo'yicha real vaqtdagi eng aniq meteorologik ma'lumotlarni qulay va zamonaviy interfeysda ko'rsatish uchun yaratilgan.

---

## 🚀 Asosiy Imkoniyatlar

1. **📍 Aniq Geolokatsiya ("Joylashuvim" tugmasi):**
   - Brauzerning GPS va geolokatsiya xizmati orqali foydalanuvchining ayni vaqtda turgan joyini avtomatik aniqlaydi va o'sha yerdagi eng so'nggi ob-havoni chiqaradi.

2. **⏱️ 24 Soatlik Soatbay Prognoz (Hourly Forecast):**
   - Keyingi 24 soat ichida har bir soatda havo qanday o'zgarishi (harorat, yog'in ehtimoli %, kunduzgi/tungi holat) gorizontal silliq skroll bilan qulay ko'rsatiladi.

3. **🔍 Qulay Qidiruv va Avtomatik Takliflar (Autocomplete):**
   - Shahar yoki viloyat nomini yozishingiz bilan bir zumda eng mos variantlar taklif etiladi (Toshkent, Samarqand, Buxoro, London, Parij va butun dunyo).

4. **⚡ Tezkor Viloyat Tugmalari (Quick Chips):**
   - O'zbekistonning barcha asosiy viloyat va shaharlari (Toshkent, Samarqand, Buxoro, Andijon, Farg‘ona, Namangan, Xiva, Urganch, Qarshi, Termiz, Nukus, Navoiy, Jizzax, Guliston) bir marta bosish bilan yuklanadi.

5. **📊 Kengaytirilgan Ob-Havo Ko'rsatkichlari (6 ta karta):**
   - 💨 **Shamol**: Tezlik (km/soat), aylanuvchi kompas strelkasi va yo'nalishi (Shimoliy, Janubi-g'arbiy va h.k.).
   - 💧 **Namlik**: Foiz va qulaylik tavsifi.
   - ☀️ **UV Indeksi**: Quyosh nurlarining xavfsizlik darajasi (0 dan 11+ gacha) va maslahatlar.
   - 🌡️ **His qilinishi**: Shamol va namlik hisobga olingan haqiqiy tuyg'u.
   - ⏲️ **Atmosfera bosimi**: hPa va millimetr simob ustuni (mm sim. ust.) ko'rinishida.
   - 🌅 **Quyosh harakati**: Chiqish va botish vaqtlari hamda kun uzunligi hisoblagichi.

6. **📅 7 Kunlik Haftalik Prognoz:**
   - Har bir kun uchun harorat shkalasi (min/max), ob-havo holati va yog'in kutilishi.

7. **🎨 Dinamik Ob-Havo Foni & Glassmorphism:**
   - Ob-havo va kun/tun holatiga qarab fon avtomatik o'zgaradi:
     - ☀️ Quyoshli / Musaffo osmon
     - 🌙 Yulduzli tiniq tun
     - 🌧️ Animatsiyali yomg'ir tomchilari
     - ❄️ Yumshoq qor uchqunlari
     - ☁️ Bulutli va tumanli havo

8. **⭐ Sevimli Shaharlar (Favorites):**
   - Shaharni yurakcha tugmasi orqali saqlab qo'yish va xatcho'plar panelidan bir marta bosish bilan tez ochish (LocalStorage orqali xotirada saqlanadi).

9. **🌡️ Harorat Birliklari:**
   - Selsiy (°C) va Farengeyt (°F) o'rtasida bir zumda almashish.

---

## 🛠️ Qanday ishga tushiriladi?

Hech qanday murakkab sozlashlar va kutubxona o'rnatishlar shart emas:

1. `index.html` faylini istalgan brauzerda (Google Chrome, Microsoft Edge, Firefox, Safari) ikki marta bosib ochishingiz mumkin.
2. Yoki mahalliy server orqali ishga tushirish:
   ```bash
   npx serve .
   # yoki
   python -m http.server 3000
   ```
   So'ngra brauzeringizda `http://localhost:3000` manziliga kiring.

---

## 🌐 Ma'lumotlar Manbasi
- Ob-havo prognozlari: **Open-Meteo API & WMO (Jahon Meteorologiya Tashkiloti standartlari)**
- Shahar qidiruvi & geolokatsiya: **Open-Meteo Geocoding & OpenStreetMap**
