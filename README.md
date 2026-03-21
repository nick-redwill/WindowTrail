<p align="center">
  <img alt="GNOME Shell" src="https://img.shields.io/badge/GNOME_Shell-49%2B-4A86CF?logo=gnome&logoColor=white"/>
  <img alt="License" src="https://img.shields.io/github/license/nick-redwill/WindowTrail"/>
</p>

<p align="center">
  <img src="icon.png" alt="window-trail icon" width="128"/>
</p>


# Window Trail

A GNOME Shell extension that leaves fading ghost trails behind dragged windows —
for those who miss the good ol' days of a laggy Windows XP (or older) experience.

> ⚠️ This extension can be resource intensive due to the number of actors and effects rendered. If you notice performance issues, try increasing the render interval, lowering the copy limit, or switching to **Static** mode. If problems persist, make sure your GPU drivers are up to date.

## Features

- 🌠 Two trail modes:
    - **Static** — creates a static copy of the window (like a snapshot)
    - **Dynamic** — mirrors the live window via `Clutter.Clone`, more fluid but may show artifacts
- 🌈 **Rainbow mode** — tints each ghost with a randomized color, with per-channel range control
- ⚙️ Fully configurable — render interval, fade duration, fade delay, and per-window clone limit
- 🖱️ Only triggers on user-initiated drags, ignoring programmatic window movement and resizing

## Installation

### Manual

1. Clone the repository:
    ```bash
    git clone https://github.com/nick-redwill/WindowTrail.git
    ```

2. Copy to your extensions folder:
    ```bash
    cp -r WindowTrail ~/.local/share/gnome-shell/extensions/window-trail@nick-redwill
    ```

3. Log out and back in, then enable the extension:

   ```bash
   gnome-extensions enable window-trail@nick-redwill
   ```

## Support

If you enjoy this extension, consider buying me a tea 🍵 (I’m not really a coffee person :D)

<p align="center">
  <a href="https://www.buymeacoffee.com/nick_redwill">
    <img src="https://github.com/user-attachments/assets/3b58a7fc-e605-4742-94e9-0bf3144c5021" width="200"/>
  </a>
</p>

## License

[GPL-3.0](LICENSE)
