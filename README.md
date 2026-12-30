# Chatr Omid Charity Website Demo

[English](#english) | [فارسی](#فارسی)

## English

A Persian-language static website demo for Chatr Omid Charity, an organization supporting orphaned and vulnerable children. The site is built with HTML, CSS, and vanilla JavaScript and is published with GitHub Pages.

**Live demo:** [mahyardanesfahani.github.io/ChatrOmid_demo](https://mahyardanesfahani.github.io/ChatrOmid_demo/)

### Pages and features

- Home page introducing the charity and its programs
- About the organization, registration documents, news, announcements, reports, and events
- Child referral, support tracking, volunteer membership, and donation flows
- Responsive layout, Persian typography, and right-to-left page direction

### Demo limitations

This repository contains a front-end demonstration only. Forms are validated and simulated in the browser; submissions are not stored or sent to the charity. Donation and payment flows are demonstrations and do not move money. A production service requires a secure backend and a real payment provider.

### Run locally

No build step or package installation is required. From the repository root, start a local static server that serves the parent folder, so the GitHub Pages project path works locally:

```sh
python3 -m http.server 8000 --directory ..
```

Then open <http://localhost:8000/ChatrOmid_demo/>.

### Project files

- `index.html` and the page folders contain the site pages.
- `style.css` contains layout, responsive styling, and font definitions.
- `demo.js` provides browser-only form validation and demo interactions.
- `assets/` contains images and font files.

## فارسی

این مخزن شامل نسخهٔ نمایشی ایستای وب‌سایت فارسی مؤسسهٔ خیریهٔ چتر امید است؛ مؤسسه‌ای که از کودکان بی‌سرپرست و بدسرپرست حمایت می‌کند. سایت با HTML، CSS و JavaScript ساده ساخته شده و از طریق GitHub Pages منتشر می‌شود.

**نسخهٔ آنلاین:** [mahyardanesfahani.github.io/ChatrOmid_demo](https://mahyardanesfahani.github.io/ChatrOmid_demo/)

### صفحه‌ها و امکانات

- صفحهٔ اصلی و معرفی مؤسسه و برنامه‌های آن
- دربارهٔ مؤسسه، مدارک و مجوزها، اخبار، اطلاعیه‌ها، گزارش‌ها و رویدادها
- روندهای نمایشی معرفی کودک، پیگیری حمایت، عضویت افتخاری و کمک مالی
- طراحی واکنش‌گرا، قلم فارسی و چیدمان راست‌به‌چپ

### محدودیت‌های نسخهٔ نمایشی

این مخزن فقط نسخهٔ نمایشی بخش رابط کاربری سایت است. فرم‌ها در مرورگر اعتبارسنجی و شبیه‌سازی می‌شوند؛ اطلاعات نه ذخیره می‌شوند و نه برای مؤسسه ارسال می‌شوند. روند کمک مالی و پرداخت نیز صرفاً نمایشی است و هیچ پولی جابه‌جا نمی‌شود. برای استفادهٔ واقعی، به بک‌اند امن و درگاه پرداخت واقعی نیاز است.

### اجرای محلی

برای اجرای پروژه به نصب وابستگی یا مرحلهٔ ساخت نیاز نیست. از ریشهٔ مخزن سرور فایل ایستا را طوری اجرا کنید که پوشهٔ والد را سرو کند تا مسیر پروژه مانند GitHub Pages باشد:

```sh
python3 -m http.server 8000 --directory ..
```

سپس نشانی <http://localhost:8000/ChatrOmid_demo/> را باز کنید.

### فایل‌های پروژه

- `index.html` و پوشه‌های صفحه‌ها، محتوای سایت را نگه می‌دارند.
- `style.css` شامل چیدمان، استایل واکنش‌گرا و تعریف قلم‌هاست.
- `demo.js` اعتبارسنجی فرم‌ها و تعامل‌های نمایشی مرورگر را فراهم می‌کند.
- `assets/` شامل تصویرها و فایل‌های قلم است.
