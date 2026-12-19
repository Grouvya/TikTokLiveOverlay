# Live Chat Overlay for TikTok

An unofficial Electron desktop overlay for following TikTok LIVE chat while streaming or playing. It displays chat and selected live events in a transparent, resizable, always-on-top window, with an optional multilingual narrator.

![Overlay screenshot](store-assets/screenshot-1-overlay.png)

## Features

- Connect to a live creator using a username or TikTok URL; save profiles and optionally reconnect.
- Display comments, gifts, follows, shares, likes, joins, emotes, and viewer counts. Choose which events to show and filter blocked words or muted users.
- Customize themes, colors, opacity, font, message fading, and monitor placement.
- Lock the overlay for click-through, hide it to the system tray, and control it with configurable global shortcuts.
- Read selected messages and events aloud using system voices or online Microsoft Edge neural voices, including Georgian.

This project is independent and is not affiliated with TikTok or ByteDance. TikTok and its upstream services can change or restrict access without notice.

## Getting started

You need Node.js 22.12 or newer, npm, an internet connection, and a graphical desktop. Windows is the primary target; Linux desktop support depends on your compositor, system tray, and global-shortcut implementation. In particular, transparency, always-on-top behavior, and click-through can vary on Wayland.

```sh
npm ci
npm start
```

1. Enter a creator's username (with or without `@`) or a TikTok URL and select **Connect**. The creator must be live.
2. Use **Settings** to choose appearance, chat filters, connection options, and narrator behavior. The **Test** button adds a sample message without connecting.
3. Position the window and select the lock button to enable click-through. Press the lock shortcut to unlock it again.

The connector uses an external signing service. If connection attempts are rate-limited, an optional Euler Stream API key can be entered in **Chat & System**. Availability and service requirements may change.

### Default shortcuts

| Action | Shortcut |
| --- | --- |
| Lock / unlock click-through | Ctrl+Shift+L |
| Hide / show overlay | Ctrl+Shift+H |
| Mute / unmute narrator | Ctrl+Shift+M |
| Skip speech | Ctrl+Shift+S |

Shortcuts can be changed in settings. If registration fails because another application uses a shortcut, change it or use the tray menu to re-register shortcuts. System restrictions may prevent global shortcuts from working.

## Privacy and data

Settings, saved usernames, and the optional signing API key are stored locally in Electron's user-data directory, in `overlay-settings.json`. **The API key is stored as plain text**; restrict access to your user account and do not share the settings file. On Windows the directory is normally `%APPDATA%\tiktok-live-overlay`; on Linux it is typically `~/.config/tiktok-live-overlay`, or the Snap's confined user-data directory.

Connecting sends requests to TikTok and the connector's signing service. Online neural narration sends the spoken text to Microsoft's Edge speech service; system voice availability depends on the operating system. Remote avatars and other images may also be fetched. See [the privacy policy](store-assets/privacy-policy.html) for additional information.

## Build and development

```sh
node --test tests/connection.test.js
npm run build:installer    # Windows NSIS installer
npm run build:portable     # Windows portable executable
npm run build:linux        # Linux AppImage, on a Linux build host
```

Build artifacts are written to `dist/`. The `TLO_SELFTEST=1` environment variable runs an Electron smoke test with simulated events and exits after reporting the result. It does not test the live TikTok connection or online narration.

### Snap

On an amd64 Linux host with Snapcraft and a supported isolated build provider installed, run:

```sh
snapcraft pack
```

The recipe in `snap/snapcraft.yaml` builds a strictly confined desktop snap from source. It disables Chromium's separate sandbox inside the Snap, relying on Snap confinement instead. Snap packaging and desktop behavior should be tested on a supported Linux desktop before release; a published Snap is not assumed to be available.

## Troubleshooting

- **Cannot connect:** Check that the username is correct and the creator is live. Retry later if the signing service reports rate limiting; an API key may help.
- **Overlay is hidden or click-through:** Use Ctrl+Shift+H to show it and Ctrl+Shift+L to unlock it, or use the tray menu. Check for shortcut conflicts.
- **No speech:** Enable the narrator, check mute and volume, and try a different voice. Online voices need internet access; available system voices vary.
- **Linux display issues:** Try an X11 session or another compositor. Fullscreen applications and desktop security policies may limit overlays, tray icons, or global shortcuts.

## Dependencies

Built with [Electron](https://www.electronjs.org/), [TikTok LIVE Connector](https://github.com/zerodytrash/TikTok-Live-Connector), and [msedge-tts](https://github.com/Migushthe2nd/MsEdgeTTS). Their respective licenses apply.
