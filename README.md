# 🕯 Ламповая Библиотека

Интерактивная 3D-библиотека на **Three.js** (один файл `index.html`).

## 🎮 Демо

- GitHub Pages: **https://al11akbar.github.io/biblioteka/**
- Кастомный домен: **https://biblioteka.disbalance.uz**

## Как включить GitHub Pages

1. Открой репозиторий: https://github.com/Al11akbar/biblioteka
2. Перейди в **Settings → Pages**
3. В разделе **Source** выбери:
   - Branch: `main`
   - Folder: `/ (root)`
4. Нажми **Save**
5. В **Custom domain** уже должен стоять `biblioteka.disbalance.uz` (файл CNAME добавлен)

## DNS (обязательно!)

В панели управления доменом **disbalance.uz** добавь запись:

| Тип   | Host / Name          | Value / Target          |
|-------|----------------------|-------------------------|
| CNAME | `biblioteka`         | `al11akbar.github.io`   |

После добавления DNS подожди 5–30 минут (иногда до 24 часов).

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
