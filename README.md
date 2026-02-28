# AvtKP

## RU

### Что делает проект
Этот проект автоматизирует создание коммерческого предложения в Google Slides на основе данных из Google Sheets.

Скрипт:
- читает значения и чекбоксы с листа `Калькулятор`;
- выбирает один из шаблонов презентации;
- создаёт 2 копии презентации (`source` и `client`);
- подставляет финансовые значения и список выбранных услуг;
- сохраняет результат в папку Google Drive;
- показывает кнопку для быстрого перехода в папку с результатом.

### Структура
- `config.gs` — конфигурация (ID папки и шаблонов).
- `apps_script.gs` — основная логика генерации презентаций.
- `main.gs` — диалог для открытия папки в Google Drive.

### Настройка перед запуском
1. Откройте `config.gs`.
2. Подставьте реальные значения:
   - `outputFolderId`
   - `templates.h2`
   - `templates.i2`
3. Убедитесь, что в Google Таблице есть лист `Калькулятор` с ожидаемыми диапазонами.
4. Запустите функцию `createPresentationFromCheckboxes`.

### Подготовка к публичному GitHub
- В репозитории нет реальных Google ID: используются плейсхолдеры.
- Перед публикацией не добавляйте в Git реальные приватные ID и ссылки.
- Подробный чеклист: `PUBLICATION.md`.

---

## EN

### What this project does
This project automates sales-presentation generation in Google Slides using data from Google Sheets.

The script:
- reads values and checkboxes from the `Калькулятор` sheet;
- picks one presentation template;
- creates 2 presentation copies (`source` and `client`);
- replaces placeholders with financial values and selected services;
- saves output to a Google Drive folder;
- shows a quick button to open the output folder.

### Structure
- `config.gs` — configuration (folder and template IDs).
- `apps_script.gs` — main presentation generation flow.
- `main.gs` — modal dialog for opening the Drive folder.

### Setup before running
1. Open `config.gs`.
2. Set real values for:
   - `outputFolderId`
   - `templates.h2`
   - `templates.i2`
3. Ensure the spreadsheet contains the `Калькулятор` sheet with expected ranges.
4. Run `createPresentationFromCheckboxes`.

### Public GitHub readiness
- The repository contains placeholders instead of real Google IDs.
- Do not commit private Google IDs or internal links.
- See `PUBLICATION.md` for a publish checklist.
