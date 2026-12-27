# Accessibility: rules to build by

For every new page and app. The goal is WCAG 2.2, level AA. The list comes from a check of real web apps (2026-12-26). The most frequent fault is first. A test finds faults. It cannot certify that a site is "compliant".

## Rules

### 1. Make borders easy to see ([1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html))
- **A person meets:** a text field that they cannot find.
- **Do:** field, switch and icon edges need 3:1 against the background.
- **Check:** in DevTools, compare the border color with the background.

### 2. Make text dark or light enough ([1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html))
- **A person meets:** grey hints, or white words on a bright button, that they cannot read.
- **Do:** 4.5:1 for text, 3:1 for large text. Put dark text on bright fills. Put a solid panel behind text on a picture. Do not show "off" with low opacity.
- **Check:** light theme, dark theme, each state.

### 3. Use a real button or link for each action ([2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html))
- **A person meets:** a row, a switch or a seek bar that works only with a mouse.
- **Do:**
  ```html
  <button type="button" role="switch" aria-checked="false">Explicit</button>
  <input type="range" aria-label="Seek" aria-valuetext="1:20 of 4:05">
  ```
  A drag needs a second way: "move up" and "move down" buttons.
- **Check:** put the mouse away. Do the whole task with Tab, Enter, Space and the arrows.

### 4. Give each control a name ([4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html))
- **A person meets:** a screen reader that says only "button", "slider" or "edit text".
- **Do:**
  ```html
  <label for="title">Feed title</label> <input id="title">
  <button aria-label="Play Night Drive">▶</button>
  ```
  A placeholder is not a label. Each button in a list needs its own name. The spoken name holds the visible words.
- **Check:** read the names in the DevTools Accessibility tree.

### 5. Let pop-ups take and return focus ([2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html))
- **A person meets:** a pop-up opens, and Tab moves on the page behind it.
- **Do:** use `<dialog>` with `showModal()`, and give it a name. Make one pop-up part, and use it everywhere.
- **Check:** open it. Press Tab many times. Press Escape. Focus goes back to the button that opened it.

### 6. Say each change aloud ([4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html))
- **A person meets:** silence after a search, a save, an error or a new song.
- **Do:** keep one empty `<p role="status"></p>` on the page, and write the message into it. Use `role="alert"` for errors. When the view changes, move focus to the new heading and set the page title.
- **Check:** watch the region in DevTools, then listen with a screen reader.

### 7. Give the page a structure ([1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html))
- **Do:** `lang` on `<html>`, a title, one `h1`, headings in order, one `<main>`. Add a skip link before a long menu.
- **Check:** axe reports these.

### 8. Show the focus ([2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html))
- **A person meets:** they press Tab and do not know where they are.
- **Do:** no `outline: none` without a clear `:focus-visible` style. A button that shows on hover must also show on focus. Keep hidden panels out of the Tab order (`inert` or `visibility: hidden`).

### 9. Let people zoom and change text size ([1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html))
- **Do:** never `maximum-scale=1` or `user-scalable=no`. Set text in `rem`. If iOS zooms into a field, make the field text 16 px.
- **Check:** pinch, zoom to 200%, a width of 320 px, a larger browser text size.

### 10. Make targets big enough ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html))
- At least 24 by 24 CSS px. Aim higher on phones: see the `apple-hig` skill.

### 11. Do not take the keys ([2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html))
- **A person meets:** Space on a button plays music in place of a press.
- **Do:** a page shortcut must stop when the focus is on a control. Let people turn off one-letter shortcuts.
  ```js
  if (e.target.closest('button, a, input, select, textarea, [role="button"], [contenteditable]')) return;
  ```

### 12. Follow the person's settings, and never use color alone ([2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html))
- **A person meets:** motion that does not stop. In Windows contrast mode, a bar or a selected tab that is gone.
- **Do:**
  ```css
  @media (prefers-reduced-motion: reduce) { .pulse { animation: none; } }
  @media (forced-colors: active) { .segment, [aria-current] { border: 2px solid; } }
  ```
  Mark a state with a word, a shape or an underline, not with color or shade only.

Also: do not close a question by itself after a few seconds ([WCAG 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)).

## Checklist for a new page or app

- [ ] The whole task works with the keyboard, and the focus always shows.
- [ ] Each control is a real control with a name.
- [ ] Pop-ups take, keep and return focus. Escape closes them.
- [ ] Results, errors and progress are spoken.
- [ ] Text 4.5:1 and borders 3:1, in each theme.
- [ ] Zoom works. No sideways scroll at 320 px.
- [ ] Targets are 24 px or more.
- [ ] Reduced motion and forced colors work. Color is never the only sign.
- [ ] `lang`, title, `h1`, `<main>`.
- [ ] axe shows no fault.

## Tools that worked

- **axe-core** over the Chrome DevTools Protocol (CDP): load `axe.min.js` into the page, then run it for phone and desktop width, light and dark.
  ```js
  axe.run(document, {runOnly: {type: 'tag',
    values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},
    rules: {'target-size': {enabled: true}}})
  ```
- **Contrast over pictures:** axe can be wrong there. Set all text to `color: transparent`, take a screenshot, and measure the text color against the pixels behind it.
- **Color views:** `Emulation.setEmulatedVisionDeficiency` with `protanopia`, `deuteranopia`, `tritanopia`, `achromatopsia`, `blurredVision`. By hand: DevTools, Rendering panel.
- **Settings:** `Emulation.setEmulatedMedia` (`forced-colors`, `prefers-reduced-motion`), `Page.setFontSizes` (text size).
- **Names:** `Accessibility.getFullAXTree`.
- **Tab walk:** send Tab with `Input.dispatchKeyEvent`, read `document.activeElement` after each press, and compare screenshots to see the focus mark.
- **Open each finding once** in the page or the code. Tools give false faults.

## What only a person can judge

Use VoiceOver (iPhone, Mac) or TalkBack (Android).

- Do the names and picture texts say what the thing is?
- Does the reading order make sense?
- Do announcements come at the right time, and not too often?
- Can the person finish the task from start to end?
