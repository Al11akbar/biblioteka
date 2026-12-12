# 🕯 Ламповая Библиотека

Интерактивная 3D-библиотека на **Three.js** (один файл `index.html`).

## 🎮 Демо

После включения GitHub Pages сайт будет доступен по адресу:

**https://al11akbar.github.io/biblioteka/**

## Как включить GitHub Pages

1. Открой репозиторий: https://github.com/Al11akbar/biblioteka
2. Перейди в **Settings → Pages**
3. В разделе **Source** выбери:
   - Branch: `main`
   - Folder: `/ (root)`
4. Нажми **Save**
5. Через 1–2 минуты сайт появится по ссылке выше.

## Кастомный домен

Если у тебя есть свой домен:

1. В **Settings → Pages → Custom domain** введи свой домен (например `library.твойдомен.uz`)
2. В настройках DNS своего регистратора добавь CNAME-запись:
   - Host: `library` (или `@` / `www`)
   - Value: `al11akbar.github.io`
3. Подожди распространения DNS (обычно 5–30 минут).

## Управление

| Клавиша | Действие |
|---------|----------|
| **WASD** | Движение |
| **Shift** | Бег |
| **Пробел** | Прыжок |
| **Мышь** | Обзор |
| **E** | Открыть книгу |
| **J** | Журнал чтения |
| **Esc / F1** | Настройки |
| **Клик** | Включить Pointer Lock |

## Технологии

- Three.js r160 + postprocessing (Bloom, Vignette, FXAA)
- PointerLockControls
- InstancedMesh для книг
- Web Audio API
- localStorage для прогресса
- Русский / English

---

Готово к сдаче лабораторной работы 🎓
