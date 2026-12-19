const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, 'store-assets');
const ICON_PNG = path.join(__dirname, 'assets', 'icon.png');

app.disableHardwareAcceleration();
app.on('window-all-closed', (e) => e.preventDefault());

async function renderHtmlToPng(html, width, height, outPath) {
  const tmpHtml = path.join(OUT_DIR, '_tmp_render.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');
  const win = new BrowserWindow({
    width,
    height,
    show: false,
    frame: false,
    transparent: false,
    webPreferences: { offscreen: true },
  });
  await win.loadFile(tmpHtml);
  await new Promise((r) => setTimeout(r, 350));
  const img = await win.webContents.capturePage({ x: 0, y: 0, width, height });
  fs.writeFileSync(outPath, img.resize({ width, height, quality: 'best' }).toPNG());
  win.destroy();
  try { fs.unlinkSync(tmpHtml); } catch (e) {}
}

function getIconDataUrl() {
  if (!fs.existsSync(ICON_PNG)) return '';
  return `data:image/png;base64,${fs.readFileSync(ICON_PNG).toString('base64')}`;
}

function makePosterHtml(iconUrl) {
  return `<!DOCTYPE html><html><body style="margin:0;width:720px;height:1080px;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 20% 15%, #1d2842 0%, #0b0d14 55%, #190913 100%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:72px 54px;box-sizing:border-box;">
    <div style="display:flex;flex-direction:column;align-items:center;text-align:center;">
      <img src="${iconUrl}" style="width:210px;height:210px;filter:drop-shadow(0 18px 40px rgba(254,44,85,0.35));margin-bottom:34px;" />
      <div style="font-size:50px;font-weight:900;line-height:1.1;letter-spacing:-0.8px;">Live Chat Overlay</div>
      <div style="font-size:28px;font-weight:700;color:#25F4EE;margin-top:10px;">for TikTok LIVE</div>
      <div style="font-size:21px;color:rgba(255,255,255,0.78);margin-top:22px;line-height:1.45;">
        Always-on-top transparent chat popup over games + Native Georgian &amp; HD Neural TTS Narrator
      </div>
    </div>

    <div style="width:100%;background:rgba(12,14,22,0.82);border:1px solid rgba(37,244,238,0.35);border-radius:20px;padding:22px;box-shadow:0 16px 40px rgba(0,0,0,0.6);">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;font-size:16px;font-weight:700;">
        <span style="width:10px;height:10px;border-radius:50%;background:#22c55e;box-shadow:0 0 10px #22c55e;"></span>
        <span>Live · @streamer</span>
        <span style="margin-left:auto;padding:3px 10px;border-radius:999px;background:rgba(254,44,85,0.28);font-size:13px;">👁 1,248</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;font-size:18px;">
        <div style="background:rgba(0,0,0,0.45);padding:10px 14px;border-radius:10px;"><b style="color:#25F4EE;">AlexGaming</b> Insane clutch!! 🔥</div>
        <div style="background:rgba(0,0,0,0.45);padding:10px 14px;border-radius:10px;"><b style="color:#FFD166;">Giorgi</b> გამარჯობა! მაგარი სტრიმია ❤️</div>
        <div style="background:linear-gradient(90deg,rgba(254,44,85,0.4),rgba(0,0,0,0.45));border-left:4px solid #FE2C55;padding:10px 14px;border-radius:10px;"><b style="color:#FF6B8B;">Mina</b> sent Rose <span style="background:#FE2C55;padding:2px 8px;border-radius:999px;font-size:14px;font-weight:800;">×5</span></div>
      </div>
    </div>

    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;font-size:16px;font-weight:700;">
      <span style="padding:8px 16px;border-radius:999px;background:rgba(37,244,238,0.16);border:1px solid rgba(37,244,238,0.4);color:#25F4EE;">Click-Through Lock</span>
      <span style="padding:8px 16px;border-radius:999px;background:rgba(254,44,85,0.18);border:1px solid rgba(254,44,85,0.45);color:#ffd7df;">Neural TTS Narrator</span>
      <span style="padding:8px 16px;border-radius:999px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);">No Login Needed</span>
    </div>
  </body></html>`;
}

function makeHeroHtml(iconUrl) {
  return `<!DOCTYPE html><html><body style="margin:0;width:1920px;height:1080px;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 18% 25%, #1d2c4a 0%, #0a0c12 52%, #1d0914 100%);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:90px 120px;box-sizing:border-box;">
    <div style="max-width:900px;">
      <div style="display:flex;align-items:center;gap:24px;margin-bottom:32px;">
        <img src="${iconUrl}" style="width:128px;height:128px;filter:drop-shadow(0 12px 28px rgba(37,244,238,0.35));" />
        <div>
          <div style="font-size:66px;font-weight:900;line-height:1.05;letter-spacing:-1px;">Live Chat Overlay</div>
          <div style="font-size:34px;font-weight:800;color:#25F4EE;margin-top:4px;">for TikTok LIVE</div>
        </div>
      </div>
      <div style="font-size:30px;color:rgba(255,255,255,0.82);line-height:1.45;margin-bottom:42px;">
        Read TikTok LIVE comments right on top of your fullscreen games with Click-Through Lock Mode, customizable themes, and a built-in Georgian &amp; multilingual Neural TTS Narrator.
      </div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:22px;font-weight:700;">
        <span style="padding:12px 24px;border-radius:999px;background:rgba(37,244,238,0.18);border:1px solid rgba(37,244,238,0.5);color:#25F4EE;">Always-On-Top Popup</span>
        <span style="padding:12px 24px;border-radius:999px;background:rgba(254,44,85,0.22);border:1px solid rgba(254,44,85,0.55);color:#ffd7df;">Click-Through Gaming Lock</span>
        <span style="padding:12px 24px;border-radius:999px;background:rgba(167,139,250,0.2);border:1px solid rgba(167,139,250,0.5);color:#e9d5ff;">Georgian &amp; HD Neural TTS</span>
      </div>
    </div>

    <div style="width:620px;background:rgba(12,14,22,0.84);border:1.5px solid rgba(255,255,255,0.18);border-radius:24px;padding:28px;box-shadow:0 28px 70px rgba(0,0,0,0.75);">
      <div style="display:flex;align-items:center;gap:12px;padding-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:18px;font-size:20px;font-weight:700;">
        <span style="width:12px;height:12px;border-radius:50%;background:#22c55e;box-shadow:0 0 12px #22c55e;"></span>
        <span>Live · @yourchannel</span>
        <span style="margin-left:auto;padding:4px 12px;border-radius:999px;background:rgba(254,44,85,0.28);font-size:16px;">👁 2,410</span>
        <span style="padding:4px 12px;border-radius:999px;background:rgba(37,244,238,0.18);font-size:16px;color:#c9fdfb;">♥ 18.4K</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;font-size:22px;">
        <div style="background:rgba(0,0,0,0.5);padding:14px 18px;border-radius:12px;"><span style="background:#22c55e;color:#052e16;padding:2px 7px;border-radius:5px;font-size:14px;font-weight:900;margin-right:8px;">MOD</span><b style="color:#25F4EE;">AlexGaming</b> That headshot was unreal!! 🔥</div>
        <div style="background:rgba(0,0,0,0.5);padding:14px 18px;border-radius:12px;"><b style="color:#FFD166;">Giorgi</b> გამარჯობა! ძალიან მაგარი თამაშია ❤️</div>
        <div style="background:linear-gradient(90deg,rgba(254,44,85,0.42),rgba(0,0,0,0.5));border-left:5px solid #FE2C55;padding:14px 18px;border-radius:12px;"><b style="color:#FF6B8B;">ShadowPulse</b> sent Galaxy <span style="background:#FE2C55;padding:2px 10px;border-radius:999px;font-size:17px;font-weight:800;">×1</span></div>
        <div style="background:linear-gradient(90deg,rgba(37,244,238,0.28),rgba(0,0,0,0.45));border-left:5px solid #25F4EE;padding:14px 18px;border-radius:12px;"><b style="color:#7BF1A8;">LunaVibes</b> followed the host!</div>
      </div>
    </div>
  </body></html>`;
}

function makeScreenshotHtml(variant) {
  // Stylized esports/gaming background + realistic floating overlay window
  const bg = `background: radial-gradient(circle at 35% 45%, #1e3a5f 0%, #0d1626 48%, #070a12 100%);`;
  const hud = `
    <div style="position:absolute;top:28px;left:36px;display:flex;gap:18px;align-items:center;opacity:0.78;">
      <div style="padding:10px 18px;border-radius:10px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.15);font-size:20px;font-weight:800;color:#4ADE80;">FPS 240</div>
      <div style="padding:10px 18px;border-radius:10px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.15);font-size:20px;font-weight:800;color:#38BDF8;">ROUND 11 — 6 : 5</div>
    </div>
    <div style="position:absolute;bottom:34px;left:36px;display:flex;gap:14px;opacity:0.75;">
      <div style="width:280px;height:20px;border-radius:999px;background:rgba(0,0,0,0.6);border:1px solid rgba(255,255,255,0.2);overflow:hidden;"><div style="width:82%;height:100%;background:linear-gradient(90deg,#22c55e,#4ade80);"></div></div>
      <div style="width:160px;height:20px;border-radius:999px;background:rgba(0,0,0,0.6);border:1px solid rgba(255,255,255,0.2);overflow:hidden;"><div style="width:65%;height:100%;background:linear-gradient(90deg,#38bdf8,#25f4ee);"></div></div>
    </div>
    <div style="position:absolute;top:50%;left:42%;transform:translate(-50%,-50%);width:44px;height:44px;border:2px solid rgba(37,244,238,0.55);border-radius:50%;box-shadow:0 0 24px rgba(37,244,238,0.25);"></div>
  `;

  if (variant === 1) {
    return `<!DOCTYPE html><html><body style="margin:0;width:1920px;height:1080px;position:relative;overflow:hidden;font-family:'Segoe UI',sans-serif;color:#fff;${bg}">
      ${hud}
      <div style="position:absolute;left:90px;top:170px;max-width:760px;">
        <div style="font-size:56px;font-weight:900;line-height:1.1;margin-bottom:18px;">Stay Focused.<br/><span style="color:#25F4EE;">Never Miss a Comment.</span></div>
        <div style="font-size:26px;color:rgba(255,255,255,0.8);line-height:1.45;">Transparent always-on-top TikTok LIVE chat popup floats smoothly over borderless fullscreen games with zero alt-tabbing.</div>
      </div>
      <div style="position:absolute;right:80px;top:110px;width:540px;height:820px;border-radius:20px;background:rgba(12,13,18,0.62);border:1.5px solid rgba(255,255,255,0.18);backdrop-filter:blur(12px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.7);">
        <div style="padding:14px 18px;background:rgba(8,9,14,0.85);display:flex;align-items:center;justify-content:space-between;font-size:18px;font-weight:700;">
          <div style="display:flex;align-items:center;gap:10px;"><span style="width:11px;height:11px;border-radius:50%;background:#22c55e;"></span>Live · @grouvya <span style="padding:2px 10px;border-radius:999px;background:rgba(254,44,85,0.28);font-size:14px;">👁 412</span></div>
          <div style="display:flex;gap:8px;font-size:14px;"><span style="padding:4px 10px;background:rgba(255,255,255,0.1);border-radius:7px;">🔒</span><span style="padding:4px 10px;background:rgba(255,255,255,0.1);border-radius:7px;">⚙</span></div>
        </div>
        <div style="padding:12px 16px;background:linear-gradient(90deg,rgba(254,44,85,0.38),rgba(37,244,238,0.18));display:flex;gap:10px;align-items:center;font-size:17px;">
          <span style="background:#FE2C55;padding:2px 8px;border-radius:5px;font-size:12px;font-weight:900;">PINNED</span>
          <span><b style="color:#25F4EE;">Host</b> Drop your song requests in chat!</span>
        </div>
        <div style="padding:18px;display:flex;flex-direction:column;gap:12px;font-size:20px;flex:1;">
          <div style="background:rgba(0,0,0,0.45);padding:12px 14px;border-radius:10px;"><b style="color:#25F4EE;">AlexGaming</b> Let’s gooo! That clutch was insane 🔥</div>
          <div style="background:rgba(0,0,0,0.45);padding:12px 14px;border-radius:10px;"><b style="color:#FFD166;">Davit</b> გამარჯობა! მაგარი სტრიმია ❤️</div>
          <div style="background:linear-gradient(90deg,rgba(254,44,85,0.4),rgba(0,0,0,0.45));border-left:4px solid #FE2C55;padding:12px 14px;border-radius:10px;"><b style="color:#FF6B8B;">ShadowPulse</b> sent Rose <span style="background:#FE2C55;padding:2px 8px;border-radius:999px;font-size:15px;font-weight:800;">×10</span></div>
          <div style="background:rgba(0,0,0,0.45);padding:12px 14px;border-radius:10px;"><b style="color:#7BF1A8;">Mina_TT</b> What sensitivity are you playing on?</div>
          <div style="background:linear-gradient(90deg,rgba(37,244,238,0.28),rgba(0,0,0,0.45));border-left:4px solid #25F4EE;padding:12px 14px;border-radius:10px;"><b style="color:#A78BFA;">LunaVibes</b> followed the host!</div>
          <div style="background:rgba(0,0,0,0.45);padding:12px 14px;border-radius:10px;"><b style="color:#FB923C;">Kairo</b> Watch out left side!!</div>
        </div>
      </div>
    </body></html>`;
  }

  if (variant === 2) {
    return `<!DOCTYPE html><html><body style="margin:0;width:1920px;height:1080px;position:relative;overflow:hidden;font-family:'Segoe UI',sans-serif;color:#fff;${bg}">
      ${hud}
      <div style="position:absolute;left:90px;top:170px;max-width:740px;">
        <div style="font-size:56px;font-weight:900;line-height:1.1;margin-bottom:18px;">Built-In Narrator.<br/><span style="color:#FE2C55;">Georgian &amp; HD Voices.</span></div>
        <div style="font-size:26px;color:rgba(255,255,255,0.8);line-height:1.45;">Hear comments and gifts read aloud hands-free with automatic Georgian Neural TTS detection, speed &amp; volume sliders, cooldowns, and custom templates.</div>
      </div>
      <div style="position:absolute;right:80px;top:120px;width:580px;border-radius:20px;background:rgba(10,12,18,0.92);border:1.5px solid rgba(37,244,238,0.45);padding:26px;box-shadow:0 24px 60px rgba(0,0,0,0.75);">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:22px;font-size:18px;font-weight:700;text-align:center;">
          <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.7);">Style</div>
          <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.7);">Chat &amp; System</div>
          <div style="padding:10px;border-radius:10px;background:rgba(37,244,238,0.2);border:1px solid #25F4EE;color:#25F4EE;">Narrator (TTS)</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:18px;font-size:20px;">
          <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:rgba(255,255,255,0.75);">Mode</span><span style="padding:8px 16px;border-radius:8px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.2);">All Comments &amp; Gifts</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:rgba(255,255,255,0.75);">Voice</span><span style="padding:8px 16px;border-radius:8px;background:rgba(0,0,0,0.55);border:1px solid #25F4EE;color:#25F4EE;">🇬🇪 Georgian Neural (Eka - Female)</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:rgba(255,255,255,0.75);">Speed</span><span style="font-weight:800;color:#25F4EE;">1.05x</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:rgba(255,255,255,0.75);">Volume</span><span style="font-weight:800;color:#25F4EE;">85%</span></div>
          <div style="padding:14px;border-radius:10px;background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.14);font-size:17px;color:rgba(255,255,255,0.85);">
            Template: <b style="color:#fff;">{user} says {message}</b>
          </div>
          <div style="padding:14px 20px;border-radius:10px;background:linear-gradient(135deg,#FE2C55,#d91b42);text-align:center;font-weight:800;font-size:20px;">▶ Test Narrator (Georgian &amp; English)</div>
        </div>
      </div>
    </body></html>`;
  }

  return `<!DOCTYPE html><html><body style="margin:0;width:1920px;height:1080px;position:relative;overflow:hidden;font-family:'Segoe UI',sans-serif;color:#fff;${bg}">
    ${hud}
    <div style="position:absolute;left:90px;top:170px;max-width:740px;">
      <div style="font-size:56px;font-weight:900;line-height:1.1;margin-bottom:18px;">Click-Through<br/><span style="color:#7BF1A8;">Gaming Lock Mode.</span></div>
      <div style="font-size:26px;color:rgba(255,255,255,0.8);line-height:1.45;">Press <b>Ctrl+Shift+L</b> to hide all borders and let mouse clicks pass straight through to your game — with an always-visible unlock hint.</div>
    </div>
    <div style="position:absolute;right:90px;top:140px;width:540px;display:flex;flex-direction:column;gap:14px;align-items:stretch;">
      <div style="align-self:center;padding:6px 18px;border-radius:999px;background:rgba(0,0,0,0.72);border:1px solid rgba(37,244,238,0.55);font-size:16px;">Click-through ON · Press <b style="color:#25F4EE;">Ctrl+Shift+L</b> to unlock</div>
      <div style="font-size:22px;display:flex;flex-direction:column;gap:12px;text-shadow:0 2px 6px #000, 0 0 10px #000;">
        <div><b style="color:#25F4EE;">AlexGaming</b> Cleanest minimal overlay!</div>
        <div><b style="color:#FFD166;">Nika</b> გამარჯობა ყველას! 🔥</div>
        <div><b style="color:#FF6B8B;">ShadowPulse</b> sent Rose <span style="background:#FE2C55;padding:2px 9px;border-radius:999px;font-size:16px;font-weight:800;">×5</span></div>
        <div><b style="color:#7BF1A8;">LunaVibes</b> Zero distraction while aiming ❤️</div>
      </div>
    </div>
  </body></html>`;
}

function makeBoxArt1080Html(iconUrl) {
  return `<!DOCTYPE html><html><body style="margin:0;width:1080px;height:1080px;overflow:hidden;font-family:'Segoe UI',sans-serif;background:radial-gradient(circle at 25% 20%, #1f2e4d 0%, #0b0d14 55%, #1d0914 100%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px;box-sizing:border-box;text-align:center;">
    <img src="${iconUrl}" style="width:430px;height:430px;filter:drop-shadow(0 24px 54px rgba(37,244,238,0.35)) drop-shadow(0 12px 30px rgba(254,44,85,0.35));margin-bottom:48px;" />
    <div style="font-size:74px;font-weight:900;line-height:1.08;letter-spacing:-1.2px;">Live Chat Overlay</div>
    <div style="font-size:40px;font-weight:800;color:#25F4EE;margin-top:14px;">for TikTok LIVE</div>
  </body></html>`;
}

function makeScreenshot4Html() {
  return `<!DOCTYPE html><html><body style="margin:0;width:1920px;height:1080px;position:relative;overflow:hidden;font-family:'Segoe UI',sans-serif;color:#fff;background:radial-gradient(circle at 35% 45%, #1e3a5f 0%, #0d1626 48%, #070a12 100%);display:flex;flex-direction:column;justify-content:center;padding:80px 110px;box-sizing:border-box;">
    <div style="font-size:56px;font-weight:900;margin-bottom:14px;">4 Clean Overlay Themes &amp; <span style="color:#25F4EE;">Full Customization</span></div>
    <div style="font-size:26px;color:rgba(255,255,255,0.8);margin-bottom:46px;">Adjust opacity from 0% to 95%, change font size &amp; accent color, snap to any corner, and filter spam or mute users locally.</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px;">
      <div style="padding:24px;border-radius:16px;background:rgba(12,13,18,0.72);border:1px solid rgba(255,255,255,0.18);">
        <div style="font-size:22px;font-weight:800;margin-bottom:14px;color:#fff;">Dark Glass</div>
        <div style="background:rgba(0,0,0,0.45);padding:10px;border-radius:8px;font-size:16px;margin-bottom:8px;"><b style="color:#25F4EE;">Alex</b> W stream! 🔥</div>
        <div style="background:rgba(0,0,0,0.45);padding:10px;border-radius:8px;font-size:16px;"><b style="color:#FFD166;">Giorgi</b> გამარჯობა!</div>
      </div>
      <div style="padding:24px;border-radius:16px;background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.2);">
        <div style="font-size:22px;font-weight:800;margin-bottom:14px;color:#7BF1A8;">Minimal Text</div>
        <div style="padding:8px 0;font-size:17px;text-shadow:0 2px 6px #000;"><b style="color:#25F4EE;">Alex</b> Pure floating text</div>
        <div style="padding:8px 0;font-size:17px;text-shadow:0 2px 6px #000;"><b style="color:#FF6B8B;">Mina</b> Zero background!</div>
      </div>
      <div style="padding:24px;border-radius:6px;background:rgba(8,12,22,0.84);border:2px solid #25F4EE;box-shadow:inset 0 0 22px rgba(37,244,238,0.16);">
        <div style="font-size:22px;font-weight:800;margin-bottom:14px;color:#25F4EE;">Neon Cyber HUD</div>
        <div style="border-left:3px solid #25F4EE;background:rgba(0,0,0,0.5);padding:10px;font-size:16px;margin-bottom:8px;"><b style="color:#25F4EE;">Kairo</b> Insane aim!</div>
        <div style="border-left:3px solid #FE2C55;background:rgba(254,44,85,0.25);padding:10px;font-size:16px;"><b style="color:#FF6B8B;">Luna</b> sent Rose ×5</div>
      </div>
      <div style="padding:24px;border-radius:14px;background:rgba(12,13,18,0.75);border:1px solid rgba(255,255,255,0.14);">
        <div style="font-size:22px;font-weight:800;margin-bottom:14px;color:#FACC15;">Compact Ticker</div>
        <div style="background:rgba(0,0,0,0.45);padding:6px 10px;border-radius:6px;font-size:14px;margin-bottom:6px;"><b style="color:#25F4EE;">Alex</b> GG!</div>
        <div style="background:rgba(0,0,0,0.45);padding:6px 10px;border-radius:6px;font-size:14px;margin-bottom:6px;"><b style="color:#7BF1A8;">Davit</b> Let’s gooo</div>
        <div style="background:rgba(0,0,0,0.45);padding:6px 10px;border-radius:6px;font-size:14px;"><b style="color:#FB923C;">Nika</b> Clutch time</div>
      </div>
    </div>
  </body></html>`;
}

app.whenReady().then(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Resize icon into required Microsoft Store logo sizes
  const baseIcon = nativeImage.createFromPath(ICON_PNG);
  for (const sz of [300, 150, 44]) {
    fs.writeFileSync(
      path.join(OUT_DIR, `logo-${sz}x${sz}.png`),
      baseIcon.resize({ width: sz, height: sz, quality: 'best' }).toPNG()
    );
  }

  const iconUrl = getIconDataUrl();
  await renderHtmlToPng(makeBoxArt1080Html(iconUrl), 1080, 1080, path.join(OUT_DIR, 'boxart-1080x1080.png'));
  await renderHtmlToPng(makePosterHtml(iconUrl), 720, 1080, path.join(OUT_DIR, 'poster-720x1080.png'));
  await renderHtmlToPng(makeHeroHtml(iconUrl), 1920, 1080, path.join(OUT_DIR, 'hero-1920x1080.png'));
  await renderHtmlToPng(makeScreenshotHtml(1), 1920, 1080, path.join(OUT_DIR, 'screenshot-1-overlay.png'));
  await renderHtmlToPng(makeScreenshotHtml(2), 1920, 1080, path.join(OUT_DIR, 'screenshot-2-narrator.png'));
  await renderHtmlToPng(makeScreenshotHtml(3), 1920, 1080, path.join(OUT_DIR, 'screenshot-3-clickthrough.png'));
  await renderHtmlToPng(makeScreenshot4Html(), 1920, 1080, path.join(OUT_DIR, 'screenshot-4-themes.png'));

  console.log('Generated all Microsoft Store visual assets in store-assets/');
  app.quit();
});
