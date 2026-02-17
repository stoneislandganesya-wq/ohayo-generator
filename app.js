// おはようVTuberジェネレーター メインロジック

(() => {
  "use strict";

  // ======== 定数 ========
  const W = 1200;
  const H = 1600;

  // ======== 状態 ========
  const state = {
    bg: "asayake",       // 背景プリセット名 or "custom"
    bgImage: null,       // カスタム背景Image
    charaImage: null,    // キャラImage
    charaX: 50,          // 0-100 (左端〜右端)
    charaY: 70,          // 0-100 (上端〜下端)
    charaSize: 80,       // パーセント
    charaRotation: 0,    // 回転角度
    textImages: [],      // [{id, dataUrl, img}]
    activeTextImg: null, // 選択中の文字画像ID
    textImgX: 50,        // 0-100 (左端〜右端)
    textImgY: 10,        // 0-100 (上端〜下端)
    textImgSize: 60,
    textImgRotation: 0,
    frame: "none",       // フレームプリセット名 or "custom"
    frameImage: null,    // カスタムフレームImage
    tweetCategory: "ohayo", // ツイート文カテゴリ
  };

  // ======== Canvas初期化 ========
  const canvas = document.getElementById("previewCanvas");
  const ctx = canvas.getContext("2d");

  // ======== 背景描画 ========
  const bgPresets = {
    asayake: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#ff9a56");
      g.addColorStop(0.4, "#ff6f91");
      g.addColorStop(0.7, "#ff9a76");
      g.addColorStop(1, "#ffc3a0");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // 太陽の光
      const sg = ctx.createRadialGradient(W / 2, H * 0.15, 0, W / 2, H * 0.15, 400);
      sg.addColorStop(0, "rgba(255, 255, 200, 0.5)");
      sg.addColorStop(1, "rgba(255, 255, 200, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
    },
    aozora: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#87CEEB");
      g.addColorStop(0.5, "#b8e4f8");
      g.addColorStop(1, "#ffffff");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // 雲っぽい装飾
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      drawCloud(ctx, 150, 300, 120);
      drawCloud(ctx, 700, 200, 100);
      drawCloud(ctx, 400, 500, 80);
      drawCloud(ctx, 850, 450, 90);
    },
    pastel_pink: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#ffd1dc");
      g.addColorStop(0.3, "#ffe4f0");
      g.addColorStop(0.6, "#fff0f5");
      g.addColorStop(1, "#fce4ec");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    pastel_blue: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#b8d4e3");
      g.addColorStop(0.3, "#d0e8f2");
      g.addColorStop(0.6, "#e3f1fa");
      g.addColorStop(1, "#c5ddef");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    pastel_yellow: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#fff3b0");
      g.addColorStop(0.3, "#fff8d1");
      g.addColorStop(0.6, "#fffbe6");
      g.addColorStop(1, "#fff5c0");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    pastel_green: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#b8e6c8");
      g.addColorStop(0.3, "#d4f0de");
      g.addColorStop(0.6, "#e6f7ec");
      g.addColorStop(1, "#c5ebd3");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    pastel_red: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#f4a7a7");
      g.addColorStop(0.3, "#f8c4c4");
      g.addColorStop(0.6, "#fce0e0");
      g.addColorStop(1, "#f6b5b5");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    yoake: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#2d1b69");
      g.addColorStop(0.3, "#6b3fa0");
      g.addColorStop(0.6, "#e95295");
      g.addColorStop(0.85, "#ff8c42");
      g.addColorStop(1, "#ffd166");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    hoshizora: (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0a0e27");
      g.addColorStop(0.5, "#1a1a4e");
      g.addColorStop(1, "#2d2b55");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // 星
      const rng = mulberry32(42);
      for (let i = 0; i < 120; i++) {
        const x = rng() * W;
        const y = rng() * H;
        const r = rng() * 2.5 + 0.5;
        const alpha = rng() * 0.6 + 0.4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();
      }
      // キラキラ大きい星
      for (let i = 0; i < 8; i++) {
        const x = rng() * W;
        const y = rng() * H * 0.6;
        drawSparkle(ctx, x, y, 8 + rng() * 6, `rgba(255, 255, 220, ${0.7 + rng() * 0.3})`);
      }
    },
  };

  // 雲描画ヘルパー
  function drawCloud(ctx, x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.arc(x + size * 0.8, y - size * 0.3, size * 0.7, 0, Math.PI * 2);
    ctx.arc(x + size * 1.4, y, size * 0.8, 0, Math.PI * 2);
    ctx.arc(x + size * 0.5, y + size * 0.2, size * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // キラキラ描画ヘルパー
  function drawSparkle(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.15, -size * 0.15);
      ctx.lineTo(0, 0);
      ctx.lineTo(-size * 0.15, -size * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(Math.PI / 2);
    }
    ctx.restore();
  }

  // シード付き乱数 (星空用)
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ======== フレーム描画 ========
  function drawDoubleFrame(ctx, color, alphaStrong, alphaWeak) {
    const m1 = 35, m2 = 70;
    ctx.strokeStyle = `rgba(${color}, ${alphaStrong})`;
    ctx.lineWidth = 15;
    roundRect(ctx, m1, m1, W - m1 * 2, H - m1 * 2, 18);
    ctx.stroke();
    ctx.strokeStyle = `rgba(${color}, ${alphaWeak})`;
    ctx.lineWidth = 9;
    roundRect(ctx, m2, m2, W - m2 * 2, H - m2 * 2, 12);
    ctx.stroke();
    const dotPositions = [
      [m1 + 5, m1 + 5], [W - m1 - 5, m1 + 5],
      [m1 + 5, H - m1 - 5], [W - m1 - 5, H - m1 - 5],
    ];
    dotPositions.forEach(([x, y]) => {
      ctx.fillStyle = `rgba(${color}, ${alphaStrong})`;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const framePresets = {
    none: () => {},
    star: (ctx) => {
      const margin = 55;
      const size = 30;
      const colors = ["#ffd166", "#ffec99", "#ffe066", "#fff3b0"];
      // 背景帯
      ctx.fillStyle = "rgba(255, 245, 200, 0.35)";
      ctx.fillRect(0, 0, W, margin + size);
      ctx.fillRect(0, H - margin - size, W, margin + size);
      ctx.fillRect(0, margin + size, margin + size, H - (margin + size) * 2);
      ctx.fillRect(W - margin - size, margin + size, margin + size, H - (margin + size) * 2);
      // 上下辺（2列）
      for (let x = margin; x < W - margin; x += size * 2.2) {
        drawStar(ctx, x, margin, size, colors[Math.floor(Math.random() * colors.length)]);
        drawStar(ctx, x + size, margin + size * 1.1, size * 0.6, colors[Math.floor(Math.random() * colors.length)]);
        drawStar(ctx, x, H - margin, size, colors[Math.floor(Math.random() * colors.length)]);
        drawStar(ctx, x + size, H - margin - size * 1.1, size * 0.6, colors[Math.floor(Math.random() * colors.length)]);
      }
      // 左右辺（2列）
      for (let y = margin + size * 2.2; y < H - margin; y += size * 2.2) {
        drawStar(ctx, margin, y, size, colors[Math.floor(Math.random() * colors.length)]);
        drawStar(ctx, margin + size * 1.1, y + size, size * 0.6, colors[Math.floor(Math.random() * colors.length)]);
        drawStar(ctx, W - margin, y, size, colors[Math.floor(Math.random() * colors.length)]);
        drawStar(ctx, W - margin - size * 1.1, y + size, size * 0.6, colors[Math.floor(Math.random() * colors.length)]);
      }
      // 角にキラキラ（大きく）
      const corners = [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]];
      corners.forEach(([cx, cy]) => {
        drawSparkle(ctx, cx, cy, 40, "rgba(255, 215, 0, 0.9)");
      });
    },
    double_pink: (ctx) => drawDoubleFrame(ctx, "255, 126, 179", 0.7, 0.45),
    double_blue: (ctx) => drawDoubleFrame(ctx, "100, 180, 255", 0.7, 0.45),
    double_yellow: (ctx) => drawDoubleFrame(ctx, "240, 200, 50", 0.7, 0.45),
    double_green: (ctx) => drawDoubleFrame(ctx, "100, 200, 130", 0.7, 0.45),
    double_red: (ctx) => drawDoubleFrame(ctx, "230, 80, 80", 0.7, 0.45),

    // スマホ
    smartphone: (ctx) => {
      const borderW = 28;
      const radius = 50;
      const statusH = 60;
      const homeBarH = 50;
      // 黒い枠
      ctx.save();
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = borderW;
      roundRect(ctx, borderW / 2, borderW / 2, W - borderW, H - borderW, radius);
      ctx.stroke();
      // ステータスバー背景
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo(radius, 0);
      ctx.lineTo(W - radius, 0);
      ctx.arcTo(W, 0, W, radius, radius);
      ctx.lineTo(W, statusH + borderW);
      ctx.lineTo(0, statusH + borderW);
      ctx.lineTo(0, radius);
      ctx.arcTo(0, 0, radius, 0, radius);
      ctx.closePath();
      ctx.fill();
      // 時刻
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("08:40", borderW + 20, borderW + statusH / 2);
      // バッテリーアイコン（右上）
      const batX = W - borderW - 90, batY = borderW + statusH / 2 - 10;
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, batX, batY, 40, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#4cd964";
      roundRect(ctx, batX + 3, batY + 3, 28, 14, 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, batX + 40, batY + 5, 4, 10, 2);
      ctx.fill();
      // 電波アイコン（バッテリー左）
      const sigX = batX - 50;
      const sigY = borderW + statusH / 2 + 8;
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = "#ffffff";
        const bw = 7, gap = 10;
        const bh = 8 + i * 7;
        ctx.fillRect(sigX + i * gap, sigY - bh, bw, bh);
      }
      // ホームバー（下部）
      const hbY = H - borderW - homeBarH / 2 - 8;
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      roundRect(ctx, W / 2 - 80, hbY, 160, 8, 4);
      ctx.fill();
      ctx.restore();
      ctx.textAlign = "start";
      ctx.textBaseline = "alphabetic";
    },

    // チェキ
    cheki: (ctx) => {
      const padTop = 50, padSide = 50, padBottom = 200;
      ctx.fillStyle = "#ffffff";
      // 上
      ctx.fillRect(0, 0, W, padTop);
      // 左
      ctx.fillRect(0, padTop, padSide, H - padTop);
      // 右
      ctx.fillRect(W - padSide, padTop, padSide, H - padTop);
      // 下（広め）
      ctx.fillRect(padSide, H - padBottom, W - padSide * 2, padBottom);
      // 内側の枠線（写真エリアの境界）
      ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
      ctx.lineWidth = 2;
      ctx.strokeRect(padSide, padTop, W - padSide * 2, H - padTop - padBottom);
      // 外枠にドロップシャドウ風（内側に薄い影）
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.1)";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    },
  };

  function drawStar(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const method = i === 0 ? "moveTo" : "lineTo";
      ctx[method](Math.cos(angle) * size, Math.sin(angle) * size);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  // ======== メイン描画 ========
  function render() {
    ctx.clearRect(0, 0, W, H);

    // 1. 背景
    if (state.bg === "custom" && state.bgImage) {
      drawCover(ctx, state.bgImage, W, H);
    } else if (bgPresets[state.bg]) {
      bgPresets[state.bg](ctx);
    }

    // 2. キャラ画像
    if (state.charaImage) {
      drawChara(ctx, state.charaImage);
    }

    // 3. 文字画像
    const activeText = state.textImages.find(t => t.id === state.activeTextImg);
    if (activeText && activeText.img) {
      drawTextImage(ctx, activeText.img);
    }

    // 4. フレーム
    if (state.frame === "custom" && state.frameImage) {
      drawCover(ctx, state.frameImage, W, H);
    } else if (framePresets[state.frame]) {
      framePresets[state.frame](ctx);
    }
  }

  // 画像をカバーモードで描画
  function drawCover(ctx, img, w, h) {
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let sx, sy, sw, sh;
    if (imgRatio > canvasRatio) {
      sh = img.height;
      sw = sh * canvasRatio;
      sx = (img.width - sw) / 2;
      sy = 0;
    } else {
      sw = img.width;
      sh = sw / canvasRatio;
      sx = 0;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }

  // キャラ描画
  function drawChara(ctx, img) {
    const scale = state.charaSize / 100;
    const drawH = H * scale;
    const drawW = (img.width / img.height) * drawH;

    const centerX = (state.charaX / 100) * W;
    const centerY = (state.charaY / 100) * H;
    const rotation = (state.charaRotation * Math.PI) / 180;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotation);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  // 文字画像描画
  function drawTextImage(ctx, img) {
    const scale = state.textImgSize / 100;
    const drawW = W * 0.8 * scale;
    const drawH = (img.height / img.width) * drawW;

    // スライダー値(0-100)をCanvas座標に変換
    // 画像の中心がスライダー値の位置に来るように
    const centerX = (state.textImgX / 100) * W;
    const centerY = (state.textImgY / 100) * H;

    const rotation = (state.textImgRotation * Math.PI) / 180;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotation);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  // ======== ユーティリティ ========
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function fileToDataUrl(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsDataURL(file);
    });
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // ======== 文字テンプレート（base64埋め込み） ========
  const textPresetImages = {
    ohayo: "data:image/png;base64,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",
    fight: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA8AAAAJACAYAAABCEQ/3AAAAtGVYSWZJSSoACAAAAAYAEgEDAAEAAAABAAAAGgEFAAEAAABWAAAAGwEFAAEAAABeAAAAKAEDAAEAAAACAAAAEwIDAAEAAAABAAAAaYcEAAEAAABmAAAAAAAAAGAAAAABAAAAYAAAAAEAAAAGAACQBwAEAAAAMDIxMAGRBwAEAAAAAQIDAACgBwAEAAAAMDEwMAGgAwABAAAA//8AAAKgBAABAAAAwAMAAAOgBAABAAAAQAIAAAAAAACj1hcCAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAFT2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLyc+CjxyZGY6UkRGIHhtbG5zOnJkZj0naHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyc+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpBdHRyaWI9J2h0dHA6Ly9ucy5hdHRyaWJ1dGlvbi5jb20vYWRzLzEuMC8nPgogIDxBdHRyaWI6QWRzPgogICA8cmRmOlNlcT4KICAgIDxyZGY6bGkgcmRmOnBhcnNlVHlwZT0nUmVzb3VyY2UnPgogICAgIDxBdHRyaWI6Q3JlYXRlZD4yMDI2LTAyLTE1PC9BdHRyaWI6Q3JlYXRlZD4KICAgICA8QXR0cmliOkRhdGE+eyZxdW90O2RvYyZxdW90OzomcXVvdDtEQUhCWnJUVU5uMCZxdW90OywmcXVvdDt1c2VyJnF1b3Q7OiZxdW90O1VBR0NmaDVKeDNJJnF1b3Q7LCZxdW90O2JyYW5kJnF1b3Q7OiZxdW90O0JBR0NmakFYdnN3JnF1b3Q7fTwvQXR0cmliOkRhdGE+CiAgICAgPEF0dHJpYjpFeHRJZD5jOTQxODQ2Mi03MmQzLTQ5YzgtYTA0ZS0yNzM4ZTBiZTQ0MzM8L0F0dHJpYjpFeHRJZD4KICAgICA8QXR0cmliOkZiSWQ+NTI1MjY1OTE0MTc5NTgwPC9BdHRyaWI6RmJJZD4KICAgICA8QXR0cmliOlRvdWNoVHlwZT4yPC9BdHRyaWI6VG91Y2hUeXBlPgogICAgPC9yZGY6bGk+CiAgIDwvcmRmOlNlcT4KICA8L0F0dHJpYjpBZHM+CiA8L3JkZjpEZXNjcmlwdGlvbj4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOmRjPSdodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyc+CiAgPGRjOnRpdGxlPgogICA8cmRmOkFsdD4KICAgIDxyZGY6bGkgeG1sOmxhbmc9J3gtZGVmYXVsdCc+44OV44Kh44Kk44OI44Ot44K0LnBwdHggLSAxPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwZGY9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGRmLzEuMy8nPgogIDxwZGY6QXV0aG9yPmdhbmVfc3lhIHNhbWFuc2E8L3BkZjpBdXRob3I+CiA8L3JkZjpEZXNjcmlwdGlvbj4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOnhtcD0naHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wLyc+CiAgPHhtcDpDcmVhdG9yVG9vbD5DYW52YSBkb2M9REFIQlpyVFVObjAgdXNlcj1VQUdDZmg1SngzSSBicmFuZD1CQUdDZmpBWHZzdzwveG1wOkNyZWF0b3JUb29sPgogPC9yZGY6RGVzY3JpcHRpb24+CjwvcmRmOlJERj4KPC94OnhtcG1ldGE+Cjw/eHBhY2tldCBlbmQ9J3InPz4KJpdEAAAgAElEQVR4nOzdB5Ac1fX4e79671W9V//3K/+xLbQSWRgQGQQiC5BkjLAEQiZJBAMCg8EiCIucMZggWyKDiJYJJtoox1XOcVfSKqxWcSVtzjnNfX1bWlhJs317dqb79PR8P1WnzO9nPDtzzp3uPtO37/3ZzwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAvins1On/Kzj00MsKunT5U0Fa2qt5aWnf5HfpstD6z6z8tLTdeV261Fj/tyIIgiAIgiAIgkhk2L2G7jl079GlywLrn7+24hWrN7k7v3Pnvlb8L+l+CSFgNbwXWIPsBXuQBWDgEwRBEARBEARBRAurSZ5XkJb2jNW/9JTuo5BEin71qx7WoHnNGkA7pAcxQRAEQRAEQRBEzJGWtsX6z5eKu3Q5Ubq/QkDp6c3WQFkkPlgJgiAIgiAIgiASFWlp6fmdO58n3W8hIAq7dLk4r0uX+eIDkyAIgiAIgiAIwruYXtSly1nS/ReE6OkAeWlpkwIwEAmCIAiCIAiCILyPtLSIFV9ZfdDR0v0YfFJ6yCE/t4r+ifjgIwiCIAiCIAiCkIvR0r0ZPKZv+ed16bIzAIONIAiCIAiCIAhCNtLS1hR26nScdJ8GD1gFHh7vACk47jhVfv/9qubdd1Xd11+rhtmzVeOqVap5+3YVqaxUAAAAAJBoutfQPUfjypWqfsYMVfvVV3ZPUj5smCro1i3eJrg6v3PnG6X7NSSQVdgPOtz0HnusKr/vPnugAQAAAIBfatascfXv1U+Zosr//GeVH18z/JR034Y4qZ/97P/JT0sb15EBUDpkiKqfMEGpujqPhzUAAAAAHCznnnti+x/U1qq6775TJQMHdrQJ/kC6h0MHWc3v/5uXljY31qKX3323asrK8mYEAwAAAIBLK7p1U42FhR363+pHNctuuaUjTfAX0r0cYmQ1v/+nVbhpsRS65He/U03r1iV4yAIAAABA7JorK+0GeM/bb8f1Oo1Ll6riSy6J7THQtLS3pXs6xMAq2ueuC3zMMar2888TNEwBAAAAIH76zq9ugNdcdFFCXq/aaqRjaYLz0tKek+7r4IJ+eNttUYv79lXNmzcnZEC51tzs798DAAAAkHQadu60G2Ad5bNmJeQ1mzIzVVHPnu4b4c6dB0r3d3BQcOih5+enpbW4WuTqxhtlFrj69lv//yYAAACApFKXnf1jA7z5zjsT9rqR8nJVcsUV7hrgtLTKvLS0o6X7PERR+T//80urQPluClkxfLhSLS0JG0SujR+v1Nix/v9dAAAAAElFb4HU2gDHsxhWVLW1qnTwYLd3gjPUz372f0v3ezhAXlra965WeR42LHEDJ1bXXafUN9/I/X0AAAAASaFq2bL9GuDdo0cn9g80NqrS6693OxX6r9L9Htqwmt/erqY9Dxki9wzu998r9ZvfKDVxoszfBwAAAJA0KubN268BzjjnnIT/jUhNjSru3dvNVOjG/EMP7Sbd92EfqyBb3Cx4FamtTfigcaWhQalBg/Y2wOnpMu8BAAAAQNIomzZtvwZYR9nUqQn/Oy0FBarwjDPMq0J36TJVuu/Dz+y7v4+ailXQvbtqyc1N+GBx7euv9za/OpYskXsfAAAAAJJCybhxBzXA2bfe6snfaly50tVU6MIuXfpJ938pLb9z5/+V16VLialQDfPnezJQXNErTQ8c+FMDnJkp914AAAAAJIWib745qAHW0bB7tyd/r+ajj9zcBV4p3QOmtIK0tKeNKz4/8IAnA8S1zz//qfnV4fe+wwAAAACSTsHYsVEb4F2vvurNH4xEVPHll7tZEOtK6T4wJem7v1YByhynPp98sr3PlZjq6v3v/urYtUvu/QAAAABICvljxkRtgFf36OHZ32zKyjLfBU5LWybdC6YkK/G3m4pT8/77ng0OVz79dP/mV0dpaXyvGYnsXcnaFB3d59jNa3d0JW39nty8tv6MsSIv0ZGX6MhLdOQlOvISHXmJjrxER16iIy/RhTEvHbDnjTeiNsA/NsKnn64yzztPre3TR62/8kq1cfBgtXnoULVl2DC17ZFH1M7nn1e7Ro5Uee+8owo+/dSeUl06caK9urST8vvvNzbBxV27dpfuB1NOXpcu8xzv/p5wgr3Bsxh993fAgIMb4Pr6+F53zRql/vxnc3S0+Xfz2jo6wvriuXrt5ctjf+2MDHev/cEHHXvvXublk0/cvfaKFbG/9urV7l77ww879t69zMvHH7t77ZUrY39t/b9x89r6PXSEl3nRtXLz2rr2sdJjzM1r6zHbEV7mZcwYd6/dkXUY9DHJzWvrY1xHeJkXfS5w89r63BKrpUvdvfbYsbG/dmOju9d+8MHYX1t79113r79uXeyvvXixu9f+179if219DeHmtYcPj/21Nbd5ycqK/bUXLXL32vrRsVjp9VbcvPZf/hL7a2tvveXu9TdsiP21Fy5099pffhn7a+vrYDev/fDDsb+2ZjVnnuVFN2he5aWmxt1rWw1kh0TLy3ffxfwyxd9/r9ZZvYNTAxxrrLnoIpX33nuqqajI8W835+QYG+DtffrMlO4HU4reg8pUlOp//KNjgzZR9EXqgc2vjnjRAEdHAxwdDXB0NMDR0QBHRwMcHQ1wdDTA0dEAR0cDHF3YGuD8fFf/0/pt29TOv/5VrT7zzIQ2vjn33GO863ugsttvd+y1dp9wgnU5tXKQdF+YMvLS0h52bIC7dlWRkpKODNnEqKhQ6oorDm5+9fPA8aIBjo4GODoa4OhogKOjAY6OBjg6va2fm9emAY4eQWyA33nH3esnawP80EOxv7bmtgFevz7213bbAH/xReyv7bYBHjEi9tfWkrUB1rM03bx2Rxvg11/f/3Uee8z4Pyn54Qe18frrE3u39+KLVZ51rGsqLu7Qx2hITzfeBV778cf1VhN8nnRvmBL0JsxOxSi96aYOFTph9Ik12t3fIUNk3xcAAAAAcZ7e7Z07N/432NJiLyjs1HNlP/igWr58ed6yZcvSpPvD0LMa4BqnYtT98EP8Re8ofec5WvOrY+hQufcFAAAAQJR9t/eGGxJ7t7dXL3uhq47e7W1P5XPPOTbAO/r2VStWrNBN8Azp/jDUCrt06WW6HR+Jd6XleLz5ZvsN8H33yb0vAAAAAL6r27JF7Xj2WXvV5kQ2vnrV54o5czx73w2zZxunQa9csMBugleuXPmgdJ8YWvmdOz/guCT3ZZe5r6q+W/uf/yg1aZJSVoHt55n0c1CbN+/dr1c30vq5ErcKCtpvfnV0dJEBAAAAAMmnuVmVp6erkvHjVdFXX6mCTz5Re956S+169VW145ln1LYRI+xpy9m33WY/B5zVv79a27u3yjjnHLXqlFMcG+DyWbO8fe9WH5R/+OGODXDml1/aDbAVVZmZmYdL94qhZDXA7zsVodIaSDHZuVOpv/3NuXHVcdVVSt1wg1LW4FT33rt3JcGnntr7vx09eu9CI7rBdXqN557zZnACAAAACB39rHB7DXClXlzOYyVWQ+7Ue61/7bXWBljHD9K9YiiZ9v+t7chqcJrbRjieePXVxI5IAAAAAKG26aabojbA1atWef63K4YPd2yAN99/f9sGWMfV0v1i6OSnpe1xKkJjR7aKacvLRlhvS1BZmZjRCAAAACD0SidNitoA13Zki6kY1bz7rmMDvPWaaw5sgPX+lP+HdM8YKlYDXOG4AFai9v/1qhEeMGDvHppVVYl5nwAAAABCbXWPHgc1wHp6tNfqp051Xgna6m8OaIC5C5xoeV261Dk2wHrT70TyqhEeOFCpzz7bu0k5AAAAALRjl37W9oAGuHHPHs//blNmpmMDnNuzZ7QGmLvAiWRaitszuhF+6aXEN8KDBin19ddK1dd7994BAAAAJK2G3bsPaoCby8o8/7steXmOvdfuE06I1gDr6C7dN4aGWAPcyqtG+Lrr9m7JBAAAAAAHyL799v0a4JZYtmuNg6n/itYAL1++/DnpvjE0xBvgVl41woMHKzVxon+fAwAAAEDglU2fvl8D7JeONMBWbFZMg06MwDTArXQjrPcHTnQjPGSIUpMn+/95AAAAAARSxjnn2M3vyhNP9O1vdrABZhp0ogSuAdZuvz3xDXBr3HabUrNmyXwuAAAAAIGx54037AZ49Zln+vY3O9oAr1y58kHp3jEUAtkAm+4ADx2q1N13K/WHPyh17bVK9e8feyN8551KzZ8v8/kAAAAAiGssLLQb4Mzzz/ftb8ZxB/gH6d4xFALZAOstjdprXK+8sv09f6urlSoq2juNetMmpTIylFq0SKn0dKUmTFDqm2+U+te/lHrnHaVGjlTqr39V6tNPrZHf6OvHAwAAABAMOXfdpdb26ePb34ujAd4u3TuGQiAbYKc7t7qBBQAAAIAEqJgzR2VdcYVvf6+jDfDy5cubZ8+e/X9J949JL3ANsF5+vL3mV98Z9ml5cgAAAACpIeeee6L/Fy0tSj31lFJ//vPeqK2N+2/FcQdYbdy48X+k+8ekF7gGuKSk/Qb43//2//0AAAAACLXarKzo/0VFxU/NbwAa4FWrVnWS7h+TXuAa4F27oje/gwYp1dDg//sBAAAAkJoC1gBnZmYeLt0/Jr3ANcDZ2dEb4G+/9f+9AAAAAEhdAWuArThSun9MeoFrgDMzD25+r7uOu78AAAAA/BWwBnj16tVHS/ePSS9wDfDixQc3wD/84P/7AAAAAJDaAtYAW3GsdP+Y9ALXAOs9ew+8+wsAAAAAfqMBDp/ANcATJ+7fAE+a5P97AAAAAAAa4PAJXAP8zTc/Nb9Dhvj/9wEAAABAowEOH88b4OZmpSZPVqq42N2/P3bsTw3wtGnx/30AAAAA6Aga4PDxvAHWqzfrwfKXvyi1cqX533/vvb3N7803x/+3AQAAACBAaICF+dYAt4bJqFF7G2C9GBYAAAAAhAgNsLDANcAvvqjU7bfH/3cBAAAAIGBogIUFrgF+8kml5s2L/+8CAAAAQMDQAAsLXAP85pvx/00AAAAACCAaYGGBa4BLSuL/mwAAAAAQQDTAwgLXAAMAAABASNEAC6MBBgAAAAB/0AALowEGAAAAAH/QAAvzvAFublZq4sS9MWlS/K8HAAAAAEmKBliY5w0wAAAAAMBGAyyMBhgAAAAA/EEDLIwGGAAAAAD8QQMsjAYYAAAAAKKorlZq9Oifoq4u7pekARZGAwwAAAAAUVRU7L+jTW1t3C9JAyyMBhgAAAAAoqABDh8aYAAAAACIggY4fGiAAQAAACAKGuDwoQEGAAAAgChogMOHBhgAAAAAoqABDh8aYAAAAACIggY4fGiAAQAAYte4fLmq/eor8WgpLJROBRBeNMDh43kDHIkolZ39UwAAgFCJ1NSoiocfVg1z5ki/FV9VjBhhvJD1IxqXLJFOBdrRvHWraKi6OukUJD8a4PDxvAFuaNh/0AAAgNBoWrdOFV100d7rhiOPVHX//a/0W/JNxfDh4s2v3QBbF8UIpvyuXWXHxurV0ikIh7Y381pa4n45GmBhNMAAAKAjaj7+WOUfddRB1w41H30k/dZ8UfHAA+LNr46mjAzpVKAd+d26yY6NDRukU4AoaICF0QADAIBYREpKVNmttzpeP1S9/LL02/Rc+bBh4s2v3eSsXSudCrSj4OSTRcdG8/bt0ilAFDTAwmiAAQCAWw0LF6rCM890dfFd8dBDSjU3S79lz5Rb1zXSza/dAHOXL7AKzz5bdGy0FBRIpwBR0AALowEGAABGTU2q6pVXYn6msey220K7EE/5n/4k3vzqaN68WToVaMePz8cLRUQv4ITAoQEWRgMMAACcNO/cqUoGDOjwRXjJ1VerSHm59MdIuPK77hJvfnXsfP11teOLL6JGPXcARRVfdpno2FCNjdIpQBQ0wMJogAEAQHvqfvhBFRx/fNwX4gXnnKNa8vKkP05Cld1xh3jzq2PKIYeoH/73/44axYsWSacppZVceaXc2DjsMFW9ZUu70VhWJp2elEUDLIwGGAAAHMje2/fBBxN6QZ530kmqOSdH+qMlTNnQoeLNr47J7TS/OkqXLZNOU0orvf56sXGxu3PndseFjs1vvCGdnpRFAyyMBjgF6AVI9BSY+np78259UROpqrKfC4mUldmrebYUF6uWwkLVkp+vWvbsUS27dtlT3vTqgfZm6tYFi37GqGnTJnuxjaasLHvVyabMTHv7hcZVq1Tj8uWqcelS1bhkiWpctEg1LFigGubNUw1z5qiG2bNVQ3q6qp8xQ9VPm6bqp0xR9ZMnq/oJE1TduHH2vpF133+v6r77TtV9842q/eorVfvll6r2889V7WefqdqxY1XNp5/aW27UfPCBqhkzRtW8956qfucdVf3WW6raOohXv/66qh41SlX//e+q6rXX7GfV9CqkVS++qCpfeEFVPvecqnzmGVX59NOq8sknVeXjj6uKRx9VFQ8/rCpGjLAXa9EXe+X332+v7Fl+77328116ilvZnXfaFzplt99ur3xadsstqvSmm1TpkCGqdPBg+wRXes01qmTQIHuqX8lVV9nTBUt+9ztV3K+fKr78cnsaVHHfvqq4d29VfMklqqhXL1V04YWq+NJLrSvNiPQoAYAf6WO7Pj55cVGed+yxodmb1LQStl8xyaHJKbPOz5AjOUZyDQ3wFutaCjJogIV53gA3NSk1evTesBoU7E83ocV9+thNUNHFF//YFBWdf74qOvdcVdSzp72CYGGPHqrwjDNU4amn2kvqF5x0kiro3t2ellbw61+rAr3P3DHH7N2P8Ygj7Gkv0idkwn3oHxwAQFwkomrefVflH3mkp8e8POs8pX8YTXb6x1Dp84eOiT//ebtNTvmaNdJpSmnld98tNi52GBrgHZ99Jp2elGWqHQ2wx0wFgLf0oiDSJ05CPsJwIQgguentUkpvuMG3415e166q9rvvpD92XEpvvFH8/KFjgkOTU5GVJZ2mlJboxwhiia2HHurYAO9K8u9fMjPVjgbYY6YCwFuRykrxEychH3paNwBI0Y+n6NlFvh//0tLsR1mSlX4MRvr8oWO8Q5NTtWmTdJpSWsVjj4mNixzDHeC8SZOk05OyTLWjAfaYqQDwln4eV/rESchHxSOPSA9FAKmork5VPvGE/DHwmWekM9EhkgsctY3xDlOg9Wq/kFP5/PNi4yLbcAe4cNYs6fSkLFPtaIA9ZioAPGZdfEifOAn50ItnAYCfmtavt9efkD7+tUbp3XfvXbQxiZRee6143nT84NAA1+zYIZ2mlKYX5ZQaFxsNDTBbZMUgO/unaGmJ++VMtaMB9pipAPBYY6P4iZOQD724GQD4peajj1T+0UeLH/sOjCKrodS7FSSL0t//XjxnOpyanFoWWRRV/eabYuNivaEBLs/IkE5Pcqio2H9HmwQco0y1owH2mKkA8FhLi/iJkwhGzD3/fDXrggtU+nnnqZnnnKNmnHWWSrf+f2yRBCBRWoqK7C3cpI93TlHQt6+9RV8y0NveSecrLy3Nscmpz8+XTlNKq/nwQ7Gxsa5TJ8exwfPhLtEAh4+pAPCe9MmTCEbMPOSQ6L/e79wpPUQBhEDDrFn2bBPpY52r6NlTteTlSafMSO/5Lp2rPYYGuKGkRDpNKa32s8/ExsYaQwPM9YVLNMDhYyoAvMeevYSOhb/4RdQTVMHMmdJDFEAyq69XlU8/LX6MizXyTjpJNW/eLJ09RyX9+4vnabdhpd8mffEOMXXffSc2NjJ+9SvnH0eKiqTTkxxogMPHVAB4L/+II8RPoIR8rGrnRLXlvfekhyiAJNW0caMq7t1b/PjW0cg79ljVuGqVdBrbVXLFFeI52mW4A9xcXS2dppRWP2lS4K4rfvxxpKpKOj3JgQY4fEwFgPeCuBAJ4X9saGeqUsbw4dJDFEASqvn441CcX/KOOEI1zJ4tnc6oii+/XDw/uYYGuKW+XjpNKU0/eiA1NlYYGuBErGacEmiAw8dUAHivoFs38RMoIR/b25nGNr9/f+khCiCJJMNCV7GEnuK7ccAAFQngFknFl10mnp9cwxToIOYtlTQuXiw2Npb+8pftjovxhx4qnZrkQQMcPqYCwHsFxx0nfgIl5EOv5Dkuyl6OU6zxAQBuNKSnJ89CVy5C72M6Zd+xcMmQIao5YFskFffpI56jHYYGGLIaV68WGxuLHRrgSUcdJZ2a5EEDHD6mAsB7Bd27i59AiWDEtHZWgm4sL5cepgCCrK5OVT75pPgxLFGh7/pGu3if16+fagzQFknFl14qniunBniclUPI0s/hS42N9hbX1DHVuvaESzTA4WMqQNwaGvYfNDhIwckni59AiWDEvHZOViVLl0oPUwAB1ZSVpYovuUT8+JWoyG5z1zda6P3R6/bskU67rahXL/F8tff4jD3N1frvIKt5+3axsTHfoQGefsYZ0qlJHnohudGjf4q6urhf0lQ7GmCPmQoQNxpgo8JTThE/gRLBiOXtLFix4/PPpYcpgKCJRFTNmDEq/6ijxI9diQi9n+0yfdc3yqMgB8a0U09VVdnZ0hVQRRddJJ63bQ4N8ITDDpNOUcprKSgQGxtzHRrgWRdcIJ2alGaqHQ2wx0wFiBsNsFHh6aeLn0CJYMS6dlaCXvfMM9LDFECAtOTnq9IbbhA/ZiUqth56qJreziMg7cXkbt1UqXUxKKno/PMDkTue8wyuSGWl2NiY7fCdmtOnj3RqUpqpdjTAHjMVIG40wEaFPXqIn0CJYEROO7/kLxk8WHqYAgiI+smTw/PoTFqavVfpeBd3faPe4ezaVRXMnClWi6JzzxXP4RaHO8D6RwIIa2oSGxvpDg3wggEDpDOT0ky1owH2mKkAcaMBNio8+2zxEygRjGjvWa4ZPXpID1MAwiI1Nari4YfFj1OJCr140yyHKZpuYuIRR6idX34pVpMgnL9zHO4ATzn+eLHc4Cf5hx8uMjZmOHx3Fl93nXRaUpqpdjTAHjMVIG40wEZB+AWZCEZsaGcK9A/WRWKL/i4BSElNGRmq6MILxY9RiQr9uMeEOBpfHQsHDVK1ubmidSk86yzxXDo1wFNPOkk0P9hLarePqQ7fn6W33CKdlpRmqh0NsMdMBYgbDbBR0QUXiJ9AiWDE6vYaYCsq16+XHqoA/NbSoqrfeEPlH3GE+PEpEaG3N1rgsDepq2nPhx2mtn3yiXRlbIVnnime02yHBnj6aadJpwiWovPOExkbEx0eLVh5993SaUlpptrRAHvMVIC40QAbBWEVSSIY4bRp/e5x46SHKgAfteTmqpKrrxY/LiUq7O2NYlzo6sDQ+wDXbNsmXZofFVoNZhDy2l6+ZlgNOuSV/O53vo+LvLQ0xxXVVz/wgHRaUpqpfjTAHjMVIG40wEZFF18sfgIlghGzHC4ON40cKT1Ukcyam1Wkulq1FBWp5p07VXN2tmrKzLSn1iJ46r7/XhUcf7z4MSkRoS/EV+gt3jq40JWOcZ06qWy9/2ZLi3Rp9hOEbQw3OTTAM3v2lE4RLKU33eT7uMh1WBxNx9rHH5dOS0oz1Y8G2GOmAsSNBtiouHdv8RMoEYyY4nCyWvHHP0oPVSRaJKJUba2KlJSoll27VHNOjmpau1Y1Ll+uGubNU/XTpqm6ceNU7Vdfqdp//lPVvPeeqh41SlX97W+q8umn7QWRyocNU2V33KFKb7xRlQwapEquuEIVX3qpPeVOb7FmN1FHHuk47hpmz5bOBPaJVFSocutcKX0sSlToha5mxnnXd9aFF6qKdeukSxNVwUkniee43bUjrEg//3zpFMGij9N+jwun7bF0rH/hBem0pDRT/WiAPWYqALxX/JvfiJ9ACfnYbZiuNPuSS6SHaupoaFCR8nJ7r9XmbdtU0/r1qnHVKtWwcKFqSE9X9RMnqrpvv1W1n32maj74wH5Gs+qVV1Tls8+qikcfVeX336/K77pLld1yiyq99lpVMmCAKrR+ZJ4AACAASURBVO7b117ESG97VnDiiSr/mGPEx1xrFPXsaa8wDFmNS5YEYlXhREUiFrpa++STqqW+Xro07ZJa3KhtODXAs3v1kk4RLJXPPOP7uHCaGq9j42uvSaclpZnqRwPsMVMB4L3iyy8XP4ES8mH6tTblt0LSU3irqg6awqubBn0HU++NWvef/6jaL75QNR99pKrffltVjRypqv76V1X5xBOqYvhwVX7PParstttU6eDBqmTgQFX829+qIusCUTcdeipjwbHHqvzDDhMfCxKhm3cIaWy07+rnd+0qPg4SEfZCV3FubzTt5JNV0fz50pUxKjjuOPF8r3c4d8y59FLpFMFSPXp0oMaFjhzrHAk5pvrRAHvMVAB4T09ZlD6BEvKR5fArvo5A7tkXiahItCm8y5YdNIW35tNPD57CO2LE3im8Q4f+OIW3uF+/vVN4zz3X9RReIgFhNf48D+y/5s2b7R9ixOufoNBb8jg9yuEmVtx5p2qqqJAujSv2j2bCOXc6d8z9zW+kUwSLfoTF73GxxnBNsd16T5Bjqh8NsMdMBYD3Svr3Fz+BEvKxUi8S4zQV0OMFK6rfemu/Kbxlf/zjwVN4L7ggkFN4icSErrFqavJ0nOEn9kVxt27idU9IpKXZx7BxcSx0NfGII9TOr76SLktMgnAcXOfQ6My/4grpFMFSN3687+NileGaYo/1niDHVD8aYI+ZCgDvlVx1lfgJlJCPhYa9Mbd+9JGn41A3ttI5IOSj+s03PR1nUPY0/rKbbxavdaJiZ+fOjivYuwl7e6MdO6RLE7P8o44Sz/9ah0ZnwYAB0imCpWH+fN/HxVLDNUXxggXSaUkeekZK2wV9a2vjfklT/WiAPWYqALwXpn0eRSMtzd5uY48O64JMLyqVq8P6Z32BtmNfbLNCP2/bGuLve1/MMFxAFs6Z4+k4LDrnHPEcEAEI64K+fOZMVbZ6tSpbtcrTMZeK6qdPD8TWOYkKvQDTxHi2N7Iu0je++qqKNDdLl6ZD8g8/XLwGax3uAC+0ri8gr2ndOt/HhelH9coNG6TTkjxogMPHVAB4r/Saazp2gOtAw7fF+mf9jNZmK7L3hd5DcKN1AtWxwfpn/TyRDj2tSv+yrE+umVZkWP+sY7UVemqNnu62wjrA6v0dl1uxzPpnHUutf15s/aeORb/4hVqow/rn+dZ/ztsXc62YY8Vsq+nTdw5mWf+cbv3nzH2hm8Fp+2KqdaCesi8m6WlyOqwLLr266Hgd+uKrgxdg063Xl7540aHrON7wGWpzcz0dh0UXXSSeByIY0Xb10IL0dE/HXarQq2zrbauka5uo0OedJYYLbOPx9/TTVeny5dKliUsQFi5zetZz0bXXSqcIlpbdu30fF3MMC9HVFxZKpyV50ACHj6kA8F7zli32wkFNGzbYC6I0b92qmnfssBcVmn/++Qc1fOPiaPiI/UM35tIXLzq2GVZrnKC/i3rPWA/phaek80AEJxbuu3iaftppqrm62tOxF3aN1gVLkXUsl65pokL/qDo9zinPel/zpspK6dLETboWOjIcpkAvGTxYOkXQrIbJ73Fh2n87WWddiKABDh9TASBL7/0q3SSGOTI6dRK/eNHhtIiJjlkXXuj5WCu+7DLxPBDBiV1pafaMCz3+1j7xhOfjL5SamlTVa6+FamstPSNofBzHXL3QVe7XX0tXJjFaWsTrocOpAV56003SWcI+fi9457Qa+6SjjpJOR3KhAQ4fUwEga06fPuJNYpgjOyANsGmximV/+IPnY43tuIgD48ftVX7xC54HjpG9vVG/fuI1TFTovX3nx7m3r96Sp2b7dunSJE5jo3hddKx2aICX3XqrdJawT+FZZ/k6LiY4fBdnnHmmdDqSCw1w+JgKAFn6gkG6SQxt/Pzn9kWd9MWLDtMKqutfeMHzscZq5ES0mLuv6Zl10UUqwhZJrug9r4OwPU6iIu69fa3jW9bzz4dv/NTXi9dGh9N2N8vvuEM6S9in2Lqe82tM6HVFnL6T7A8dIxrg8DEVALLmXX65fKMY0tAXdNIXLq1hWkV155dfej7WOrwYGxHqaLsgVvaoUZ6Pw2TWkp+vSocMEa9ZwsK6iF4V596+U7t3V0Xz5kmXxhsCz3VGC73wpV50MlqdVt59t3SWsE/pddf5OiacvpeLb7hBOh3JhQY4fEwFgKz5v/udeKMYltDbbYy3TgoTunZVE488Ui2yQvrCRccOw4lKR6l1wPNa6eDB4rkgghdtZyfo70/1li2ej8VkVPfDD6rgxBPF65Wo0BfQplVkTbFkyBDVUFIiXRrPRKqrxevUNra3TlNv0wivuvde6TRhn/K77vJtLJgW1mRcxIgGOHxMBYibXmVu4sS9MWlS/K+XYvQm9olq+CYdc4yactxxaqp1kTbtlFPsLShmnHWWSj/3XDXrggvU7F691JzevdXcyy5T8/r1s//2woED1aJrrlGLr79eLbnxRrX0llvU8ttvVyvuvFOt/NOf1CrrQLD6gQdU5l/+otY88oha+/jjat3TT9vT3da/+KLa+MoratPIkSp79Gi1+c03Vc6776otY8aobR9/rLb/859qx+efq53//rfK/fZbtes//1F7xo9XedY4yZ82zd5+Re99qzdrL1m82N4uQz+HWL5mjarIylJVmzap6pwc+5kyvUVQXV6evax/Y2mparIOVs01Naqlvr7dlQ4rX3hB/IJFxwbDAlj6+cvmBBxsTcpuvlk8F0SwItr+ovq4gJ9ErAbPzwtbP0Lf9Z8cR+M7Xm+59/770qXxXKSyUrxW0UJvdzh73w9Xq++/XzpN2Kfi0Ud9/Q47fUfXPfWUdDqSCw1w+JgKELeGhv0HDWKiG7z9Gr4tW/Zr+BqKivZv+Kx8s7S9OyWDBolfqNgHOYfnt3Skn3eeL/kou/128VwQwYm2q0AfGNv/9S9fxmTQ1U+bpgpPO028VokK/dygfTyKY8rzzJ49VcXatdKl8UWkrEy8Zk6hm6AsHxZQhDtVr77qW+2zDD+s65sSkGWqIQ2wx0wFiBsNMIKopUUVHHus+AWKjrmGaYZ6v0w/lFl/RzoXRHBiscPK5HoLjfr8fF/GZRDpO38VDz4oXqNExs7OndWsOKc862mVqbRntL77L103N1E2dKi9Kjlk1XzwgW81zzT8sM6PmPJMNaQB9pipAHGjAUYANa1fL35R0hqmqYab33rLl5yUW99P6VwQwQi96q/pLmCqbq/SMH++Kjz7bPEaJTrSDSvRO4Xe23fXd99Jl8Z3LUVF4nVzHYcdpioeeki17N4tnbaUVWd9R/yq90rD1op5PJIozlRDGmCPmQoQNxpgBFDt55/LX5B0cbcAln4O2g8VDzwgng9CPvQ02BkuG59UuoiK1NaqyieeEK+PVzGjgw2wXjeieutW6fKIaCkoEK9bzHH00aryuedUpLRUOn0ppyE93bc6LzXcAS5etEg6HSnPVEMaYI+ZChA3GmAEUMWIEfIXIl2iLzJ0YPi1impQckLIRobhwqltpMqCWI2LF6ui884Tr42XMbMDDbBeSCfS2ChdHjEte/aI162jUXD88ar69ddVpKZGOo0po3HVKt/qu8BwB1ivKQNZphrSAHvMVIC40QAjgIr79BG/ANHh9JylDr1at18qHntMPB+EbOjnQCfE0ACFdn/Xfey7vlaTJ10XPyKWBniyXj9h+nTp8ohr2bVLvG7xhl7EreaTT6zuLHV/yPBL87ZtvtXVtIVZQ3GxdDpSnqmGNMAeMxUgbjTACJhIRYXK79pV/MJDxzTDRafeR9Mvlc88I54PQjbmxbAI0oq77vJtbEpIhbu+bcPtM8D6rn/dnj3S5QmE5p07xeuWqNBjve77760TZEQ6raFlX3v4VE/HRxqs/04vBApZphrSAHvMVIC40QAjYPx8Dscp9DYzpoWGNrz8sm95Ccq+yIRMbDTsG9k27FWgCwp8G5t+0lNCK598UrwefodxBWjrv9f7unPh/JPm7dvF65boKO7b1z5Hwhv5hx/uSx2nOB2/jzlGOg1QNMDiTAWIGw0wAqbKaiqlLzJ0bHTx/K+fiwwFJS+E/7EnLU1NjWHq87aPP/ZtXPqpcdEiVXTuueL1kAinBnjqiSeq4gULpMsTOM1btojXzasoufpq1bh8uXSKQ6fwlFN8qZ/Toywzzz5bOg1QNMDiTAWIW3OzUhMn7o0UWjEUwaVP7NIXFzqWGZ7/1VHn45YVVSNHiueEkIkVMSx8NadPn9DdBYxUV4d6hWc34dQAlyxZIl2iQNJ760rXzesou+021bRxo3SqQ6OoVy/Pa6Z/0HQ6hs+7/HLpNEDRAIszFQAIlYYGexsI6YsKHaZn7qafdpqvqdErgkrnhPA/tnfurMYbpuK3nQZbnpHh67j0WsPs2aHc1zfWmOVwPCq1LrhwsKZNm8Tr5kt07arK779fteTmSqc86ZUMHOh5vXYatldccuON0mmAogEWZyoAECaNy5bJX0x02fsLranp8HuRoep33hHPS9KFVcfd1sVGrhW6kdxiRfahh9rT27Os0Ntc6W2FVlmx3Iolv/ylWmg1kfOt0Kt06rtueuEp/TpSn2F2DKv/rnn0UV/HpJf0Pqjl990nP4YCEk7joJSpsFE1bdggXjdf46ij7MUSIz5tzRdG+o6613XaaljPYdWwYdJpgKIBFmcqABAm1W+9JX8RYcVmFwsObdNbU/io5oMPxPPiZegfHfTCYzusJlVfIORYoZvVDVaTus6KNVastprUFVaTutQKvUXVQit0g6qbA33HfroVenGRiVaMj+GZWadYb/1dqZxkuXgOvTWmdu+umioqfB2TXqkbP14Vnnqq+JgMUjg1wCVLl0qXLJCasrLE6yYRBb/+tar++9/tRwcQm4qHHvK8PtmG64t1zzwjnQYoGmBxpgIAYVJ6ww3iFw/2gc3F87+V69f7mhu9F6R0XuywmtQ9be6qbrVC/2CgVyluvauaue+uqn52VTeri/bdVZ2r76paF/J6C4hprc3qz3+uxrmd4utz6DvAUnnWd64nxfBed/3nP76ORy+05Oersttvlx/jAQynfUNLFi+WLl0gNa1ZI143ydALOtV8+OHexU7hStVf/+p5XUw/bG5+4w3pNCQf/WPP6NE/RV1d3C9pqiMNsMdMBQBCQz//262b+EWDDtPzv3qbGb/3Y6z97LOYP0dem7uq26xoe1c1q/WuqhW64V/W5q5q6xTg9H3Nql6BeFLrXdWANqsJD+tz5lg5kxqDi138CNMaCwcN8nUseqH2yy9VwQkniH/3gxpODXDxwoXS5QukpsxM8boFIYp69lR1334busXxvFD99tue1yPDsKjhjs8/l05D8tGzn9ruaFNbG/dLmupIA+wxUwGAsGhcvFj8QkHHbqthNN2RXHz99f7nZ+VKey/g6n/8Q9W8/77dENd9/72qnzpVZd911093Va3Qd1VdL5xERG8qrQZUagzqxtvtDw3jrX+3essW38djojTn5KgSq4GX/t4HPRwbYLZAiqpx1SrxugUpinv3VvXTpkmXJdBqv/jC8zqYZpjlTZ4snYbkQwMcPqYCAGERlG1+1rt47jJ71CjpdO1nw8svizeMYQp9p3un1N3ftDT7xwy373XjK69ID7+OaWhQ1db3SC/cI/2dT4ZwaoCL5s+XrmYgNVoXotJ1C2KUXHWVamTrrKjqrebT6/wvMTTAPNPfATTA4WMqABAWQdn/d5GLqafFixZJp2s/m0aOFG8awxQrBO/+mqbHtY0ZPXqolvp66eEXs0brAq/o4ovFv+vJFHOdGuC5c6VLGkh6nEnXLchRdvPNqsnntSyCTv8w4HXeFzh8l3VU5+RIpyH50ACHj6kAQChYB6v8I48UvyDQMcVw921cp06qJQELLCSSXjRDumlMutBTxQ8/XE05/ng148wz1exevdS8fv3Usv791R7r/y8x9vTCYhNi+AyFs2ZJD72YRKyLlIpHHhH/jidjzHO4aC6cPVu6tIHkRzOT9KH3EB42TDXv2CFdrkBozs72POemre0ay8qk05B8aIDDx1QAIAwa0tPlLwSs2GbYoF7HvN/+VjpdB8l59135htLD0D86TDr6aDXtlFNU+rnnqjl9+qgFV16plgwerJbfcYdaff/9au3jj6sNL72ksl9/XW398EO188sv1Z7x41WBNbZKrAvhirVrVc22baq+sFA119S0m0t9MSg1/kx3BtrG8qFDfRxh8aufMEEVnn66+Hc8WcOxAU6yH0L80rBwoXjdkiaOPFJVPvmkaikqki6bKP35vc71DKdju/U993uBzVCgAQ4fUwGAMKh86in5C4Au7qaf6iYraLZ+8IF4k9oaE7p2VVOOO05NP+MMNeuii9S8yy9Xi37/e7X0llvUynvuUZkjRqisZ59VG199VeW8847a/s9/qtxvv7UX/iiaN0+V6cW+Nm5Utbm59i/hkaYm3/LYuHq12Ngz7Q3ZNiYecYSqz8/3LS/xaN6+XZXeeKP4dzvZw6kBLpg5U7rMgdQwf7543ZItCo49VlVZx+ZIZaV0+WRY5xuvc+w0y2zyr38tnYHkRAMcPqYCAGFQdOGF4id+HU4LzbRGEPfc3Pbpp7HfVbWafb2d09STTlIze/ZUcy69VC0YMEAtvuEG++7i6vvus++qrn/xRZU9erTdZOu7qrt/+EEVzJhhPwddvmaNvQKxbsaaqqqS/pdrvTiMxLjbk5ampsVQuy1jxkinykwvcmWNm/yjjxb/XochnBrg/OnTpasdSA1z5ojXLVmj4OSTVY0+ziThGgPxKjj+eE9zO97h2D7znHOkP35yogEOH1MB4qYvWLOzfwrAZ807d4qf7HXoJsTpxGTfeTvySF/vSLpVuny5Wvf00/aKwDlvv203xLnffKPyJk2yF8gptQ7IlRs2qFor1w0lJd4vnGSdfPQzZRG9OX2SqBs3TmzsmbbFaBuzL7kk8Pt5Nsybp4ouukj8Ox2mmO/UAE+dKl3yQGqYPVu8bskehWefrWr//W/rRN0sXU7fFJ17rmf51NssOh3f519xhfTHT040wOFjKkDcGhr2HzSAz2rHjhU/yevY5GIK6tKbb5ZOV1LQe03+mNujjlKFPXqo4ssuU6U33KDK773XnvKu7w7q2tdPnGjvAd20aZNqKS6WudCqr1dFPXuKjLsdnTu737P5kEPsKeJB1VJQYNdX+rscxnBqgPOmTJEufSDVz5wpXrewhF61vT5F9qct7tfPszzuMKwzsvSmm6Q/fvJqezMvAT8Sm2pJA+wxUwHiRgMMYWW33SZ+ctex2MVdOH1nFWY1H3wQVy0KTjpJFfXqpUoGDlRlQ4eqihEjVNXLL9tT8uq++86+s9OUmaladu1SkQT80lv95pti487NtPvWyPzLXxJQHQ80N6uajz/2fOqgZOSlpdlrBEj9facF0vRMDxysfvp08XETtijp3181BmwbwETzcs2CLYYGWC/oiGAw1ZIG2GOmAsSNBhiSGhtVwa9/LX5S1zHFRQOipxDDrPLxx/2tX7duqiUvr0PvVa/6KTUGszp1ct386oXFmvQ0r4DRW80U9+0r/v31MrYeeqiaccgh9jFC6j0scPiBbs/EidLDIJDqp0wRHzthjdIhQ1TT2rXSJfaElzsBmGaaZT3/vPTHxz6mWtIAe8xUgLjRAENQUBYpyXEx/Xnm2WdLpytp6IsjX2t4+OEdnjqt7y5LjLndnTuryS6bXx36me4gsac7C24Z5Uvou76dOv04RX2qYAO80KkBHj9eejgEkp6yKz6GQh7l99yjmrdtky51QlU+/bRn+TL96KnX8EAwmGpJA+wxUwHiRgMMQZVPPCF+Atex3MX2R2sefVQ6XUmj6Pzzfa2fXrSkI5rWr1f5hx0mMuaWuhhzraH3PA6MpiZV8/77quC448S/t16GflZv1gHblUyz/m+p9+PUAO8eN056VASSXl9AehylRBxxhKqwzo/6R7EwqB41yrNcmbZa1DstIBhMtaQB9pipAHGjAYYgvcKk+MnbimkO+/K1Rv60adLpSg7NzfYFkZ/1K7322g691dLrrxcZb1v1c2AuF74a16mTqgrICv0NCxbYi+FIf1+9jrVWzidEqcV0yQbY4Rng3f/9r/TQCCTJld1TMrp1s9dqiATwUY1Y1Hz6qWc5WmFogLnOCA5jLWmAvWUqQNxogCGkad06+RO2FdsNi1LoGH/ooaq5pkY6ZUmheft232tYMXx4zO9zv5Wq/Yy0NDXTxQ8urbHhpZc8qFJs9FZlZXfeKf5d9Tpyrdo4rbY8M6AN8K7vv5ceIoFU99//io8pHXpMbbTOIdLvw68oOPFEVfPuu1YB6qSHQIfU/fCDZ7kxLbaptyxEMJhqSQPsMVMB4kYDDCFeTjOKJVa5mIq6cOBA6XQlDYm9N/WWSjFpbBTbpzYzhqnP008/XbUIXkRGamrsOzr5Rx8t/j31OtZbDcokQz0kG+BFDg1w7rffio2RINMrxkuPKx2tM4z0iu/bOncWfz9+hd7+rvbzz5NuD2G9j7lXOXH6gU1H9dat0h8f+5hqSQPsMVMB4kYDDCHFl18ufoLWke7ibtyWMWOk05U0vJw+1l5suflmlfPOO2rnV1+pgpkzVdnq1faK3e3dtY93m6aORq518TvR7Z6/VhTMmOFz9faJRFTdN9+owjPOEP9+eh270tIctxhqG+mSDbDDnaOgLZAWFHXffis+vnRMbVOrcdb3f4lVSz3upN+XX6F/bKxPopXK9erWXuXiwHUFDowgrvSfqky1pAH2mKkAcWtqUkrfPdHx+uvxvx7gQsuePeInZR25Lp/FrM3NlU5Z0qh89lnf6+j0I8YE67+vs8Zbq0hpqT1FT2K8OS1kdGAs+8MfROrXaJ28S664Qvy76Uds6NTJeNe3bcwSbICdpk7qH35wsForL9JjTEe0Lfb0D2F6NkheCjXCxf36qYb586WHhZHeX96rHMxwOFeNs8YDgsNUSxpgj5kKACSjmg8/FD8Z68h0sQ/rnEsvlU5XUim79Vbf6+i0ndA4q3GItJmCV/nUUyJjLdvFVls/Xhwffriq273b99rVT5ok/p30I/Tdt1h+jGiN2UFtgFk5NqpaKy/SY03HFIemR0+PTqXng3U0ZWRIDw1Hkdpazz6707lqyvHHS390tGGqJQ2wx0wFAJJRydVXi5+Edcx2Mf1508iR0ulKKsWXXOJrDfdYzYzTXXz9HG2r5s2bfV+hWoe+y+NmpfHWyNELyAjQq7cWWBdh0t9LL0Pf9Y1l/+X9fgz7xS/E3jcNcOxqP/tMfLzpcDPeUuX5YD0dOhl4te7BeIdzVfr550t/bLRhqiUNsMdMBQCSjd4rML9rV/ETsdvpz5Xr10unLHm0tKj8o47ytY6mVbzb7qFbdsstImNtZQwLX82yLhAjgovGVP3tb+LfTS+io3d928ZcwQZ4icN736EXGsJBav/1L/Fxp2Oiy/GVCs8HV73xhvSwcKXwzDMT/tn3mM5VAwZIf2y0YaonDbDHTAUAko3EIknRwrQhvY4ZPXpIpyupSGyBtMkwtXjVvsX9GubOFRlnO6yLnvExNFmly5aJ1rClqEjlH3OM+PczkbE+xmd9o8Xkbt3UHoHn21vDqQHebjV6OFhQzjVOC9/pLawW/f73+/3/wvp8sJ6tM/XII9XmN98UXd3ejeK+fRP++XcYGmCpdR9CIzv7p2hpifvlTPWkAfaYqQBAsim95hrxE7GOWS5Wfl339NPS6UoqDenpvtfRtK3Qxtdes0+GxX36iIyzOS5XGNaR8eCD0iW0VT7xhPj3MxGhZ3nMiyH/7cXSm25S9QUFnu4PaoqlTg3wP/8pPWQCqebjj8XHoI4JDmOrcuNG+73mT52qZp599n7/XdieD17b5lg99aST1PaxY0VnuzgpvfbahH/+HEMDnNGB/eyxj149u+2ONrW1cb+kqZ40wB4zFQBIJpGSEpV/2GHiJ+KdLqc/lyxZIp2ypCKxvZBTY6BDr5Ar9Szg+hgWvpp87LGqsaxMuoQ2exVUgWelExlrO3WKacupaDHp6KNV7tdf/5gXyX1lncb5tk8/lRssASa13dmB4TQDpDon58f3G2lqUlvee09NOuqo/f6dsDwfPDPKOgi66d89bpzgKImu7I9/TPjn32g4H6x/8UXpj528aIDDx1QAIJnU/vOf4idhHRkuVn+2V2RMwDSaVFLxyCO+13Ku4Q5fcXq6KjzlFN/fl37eK9r2J+026gFbyKj8/vvFv6cdCT3NMJa77u3FksGDVV1e3n45qbOaYanPtcypAf74Y6FREmw1Y8aIj0cd4xx+iKnZvv2g991QUqIyR4ywV7Bv/feS/fngrYbmb07v3qpo7lyBURKdF+eydYbrDqnFD0OBBjh8TAUAkknJwIHiJ2Id0X6JPjBWP/CAdLqSjsT0dtPqymWPPy4yxpwalgNjfv/+0qU7SHN2tvj3NJbQz0uuti4wY3neOlrou2/t/RhR+/nnYp/P6Q7w1g8/9Hl0JIcaq6GQHpc6nGYb1e7c2e77r9ywITTPBzutYr7f8XrVKh9HSPuqXn454Tkw/fDOft5xoAEOH1MBgGTh5ebyscQOl9OfC2fNkk5Z0ik84wx/62ldBDptKzHFuuDwe1VqHfpuh9Ndn7YxzrqY1Re6QVQ2dKj499VNbLG+0zNi2GaqvVh07bWO+y/Xjh0r9hmdflDZMmaMj6MieVS//bb42NTHKKcxV7dnj/FzJPvzwbut76fTc9CtoT9jUHgxe2CFYb2KghkzpD928qIBDh9TAYBkUf3WW+InYh2rXKz+rJ/HDOriHEEVqa72vZamVTU3ebSXo2NYF7zpMTRjWc8/L126djVlZIh/X51CTzO374zG+6zvUUepHV98YcxHzUcfiX3W5Q7HrS3vv+/DaEg+1W+8IT5G8wwNcH1hgfpmaQAAIABJREFUoavPkszPB5sWKmyNnHfe8XhEuNe8bZv9zH+0WH/FFWqBddyJNYyzlQJy9zsp0QCHj6kAQLKQWoX3wJjh4kSc8dBD0ulKOk2Zmb7X0mkLJN2ESoyvNS6eL2+N6aedpppraqRL56j0+uvFv7PRYqOV5ykJuOu79OabVX1+vqtcSD5T6tgAW40RDlb9+uvi43S3oQFuLC2N6TMl4/PBbmZnjLea+KAsAmiy5rHH4j7uRIuaHTukP1ryogEOH1MBgGTQtGmT+ElYxzbDHcPWKF6wQDplSafu++99r2e7dxasC8IcgemBudYFaCwrD+dNmSJdNqMG67sg/b1tGzsTtLXRlOOOi3n12ep33hH73E7TJ4N05yxIqkeNEh+vuw3nnCZ94d4ByfJ8cI7LlfBX/ulPCa6+dza++qonDXBTVZX0R0teNMDhYyoAkAy8WFCiI+F0F6U1pnbvzurPHVD12mu+17O9hYFmCd39XRhDY6b3lk0WJf37i393Wxe5cvMsofFi+557OnS3SXJKrVMDvPmttzyoevKrGjlSfNzuMtwBjncGSNCfD17ocvGrkqVLE1R17+lF5xLd/I636oU40ACHj6kAcWto2H/QAIlmNZOFPXqIn4j1s5lupkzq6U2IXfndd/teU6ctkGZZ/13+hRf69l6y9Z0Ol3d/J3Ttqmpzc6VL5lq9dZEt+d3VuZ2egOnO0045RRXMnNnhPFT/4x9iOVjh0EhsfvPNBFY7PKpefVV03OrINdwBbtHXYHEK6vPBuwyLFP54rLaO08lk1/ffJ7wBnnriidIfK7lVVys1evRPUVcX90saj8k0wN4yFSBuNMDwWMPs2eIXITqyXU7FKl22TDplSan40kt9r6lpUZHKjRtV/eTJqqhXL0/fh747aXovSd2wRCIi9dXNw8IELHL1g9UIrH388binGFa98orY8cupAc5+/fUEFTpcgjDzaKehAU7kbKP2ng9e+qtfiTwfbNr2pzWSbR/rQuuaJtEN8KyLLpL+WDiA8ZhMA+wtUwHiRgMMj0ncGYwWbqZiTTv1VPtiHzFqalL5Rx7pb01NdxeshrSlvn7v+2tutvdwLTzzTE/ei5uVxVsj/fzz7Ts2yUavfupnbTOsnMbyPHV7Mfvii1XZ6tUJyUHVSy+JHb9WOjXAo0Yl5POFjWS9WsO0Ur0XgvJ8sJsfBSccdphqqqz0JA9eKc/MTHgDvODKK6U/Fg5gGt80wB4zFSBuNMDwUKSsTGQf1gNDb5cy3sVJaN0zz0inLCk1b97se023Gy4s7R8zDlRXZ+8NWtC9e0IvcN2MrdYoWbzY/wIlQnOzKjr3XM/ruvnQQxOyp6+eZp5j1TqR25lVPv+82DFspcOPLJv+/veEfcYwqXzhBbF6tT0+tFc3vQe4lySfD3Y74yrjwQc9zYEX9EySnV99ldBg4c3gMY1xGmCPmQoQNxpgeKjm00/FL0B0rHV5h648I0M6ZUmpfuJE32u6wTC9buHAge2+35IZM+y7trsTcDcklhWJVw0b5mNVEq927FjP6qmnii5IwOrOOhZff72q3bkz4Z+/8umnxY5hTrMMNo0cmfDPGgaVzz0nfu5x+qFuvHX88ZrU88HzXX6Xy9es8TwHQEeYxjgNsMdMBYgbDTA8VHz55eIXIDpmubijNOOss6TTlbQkFgcyTTvOGD48+puNRNScPn3sf2eyFXrf3o5OCzQ14W1j0jHH2M/oJbX6elV42mkJreMeK/f67mYsd9HbiyknnKB2//e/nn38yscfFzuGOY13vS0LDlb5zDPi556tDndCJx5+uG+58PP5YP3s/jgXjy/M7dvXt88PxMo0zmmAPWYqQNxogOGRprVrxS8+dNhT0FycjLmL0nESz3mbnunW01+jKZwz56B/d5oVWVYzG8vf3+1yVfHW2PHZZz5XxRuJ3At3vdUcTElA46sv6u1Frjx+lrDi4YfFjmOODfArr3j6uZNV5VNPiZ9/nBpgfVfW95z48Hyw2zURdnzxhe+fH3DLNM5pgD1mKkDcaIDhEcmLxbbh9Oxc2/BiymSqkFgheKah+cybPLn997tggZr7m98c9L/Rz55mu3w+bpnL/S11zOvXLzSLq0WqquJ+hlo3BW5mZbjNbcXatb589orhw8WOY6sdjmMb/vY3Xz5/spG8Y98aWxymQE8+9lix3Hj2fLD+YdDF91Y3/80J2KtVQqSmRjWtW6ca0tNV3fjxqm7cOFU/c6ZqysxUEb0fLULBNNZpgD1mKkDcaIDhAfsi2Tq5S1986Jjm4mS8YMAA6ZQlL4kVoK2YYKip3gLJZM+ECWpmz54H/W/183FbHJ6P0w2cmyl+rXcnK7KyfCiEfzq6HZB+znehfjYwAas76+bBvoPk4w8L5ffdJ3YcW+0w3X7DSy/5loNkUvHoo+LnnxyHO8B6yr6kSGOjynn33YQ+H7zR5eJXax57TPSzx8Q6xjQuWWL/oFJ08cXGHBSdd579Y5luilUSrviPvUx1pgH2mKkAcaMBhgeCsviV25Uod375pXTKkpbECtCmvTX32wLJQK8SvH3sWDX1xBP3fw2rSdOLMu2IciE4K4bFmtY9/bTHFfBfpKRE5Xfr5rpeehX2FQl6zlfXNuOhh1RjWZnvn7v8nnvEjmVOe6qu/+tffc9FMgjCLKTNDuegaSefLJ0iWyKfD3a7KKCbHyjFWeeGum+/VUUXXdTh+heefrqqGTNGqSS9253KTLWlAfaYqQBAEBX37i1+4aHDzd6/ersUva0BOkZiBehNhh82pp9xRsyfo6WuTmW//vpBd0P0heBiaxzl7muE18aw8JW+wG2urvYg6/JcrYhsXTzrRcYmJaLxtWLeb3+bsD19O6Lsj38UO5ZlOEyBznr+ebGcBFnFX/4ifg5y+hF2+mmnSadoP/E+H7zT5Xob8/v3l/6oRnoNk0Qu4ll0zjmqYc4c6Y+FGJhqSgPsMVMBgKDRU4WkLzp06F+ux7s4Ga+8+27plCW16lGjfK+tUzOgY8ngwR3+PI3l5Srr2WftLUravqa+e7nc+rsTY2jY9kycmMBMB0vL7t2OU983Wo3v9AQ956vvzud+/bX0R1Zlt98udjzLdGqArfGKg1U8+KD4ecipAZ7Ro4d0iqLq6PPBK1yut7Hru++kP6Kj2s8+8+yxnqqXX7YOni3SHxEumGpJA+wxUwGAoCm/917xiw4dpiapNQr5VTYuZXfe6XttFxvu7K975pm4P1fdnj1q9f33qx86uDft4htuSEB2gy3aolD6gj89QY3veOu11r/wQmDuopfdcksgj2eJGO9hVG59f6XPQ06zVWaec450itoV6/PB+g7xZBffaf3sfot+9C6gKp9/3vMxUX7XXTwbnARMdaQB9pipAECQtFhNQ/4RR4hfdOiY5uIi3H4Gi19j41J04YW+19b0DG4it9eoys5WS63GJ5bGbYL1Hmt27EjYewiq5i1bVH7XrnZNivv2VVvvuy8hja+OpTfdpGq2b5f+iPspHTJE7HjmdAd43VNPSacmkMqHDRM/DzntFT7rggukU2Tk9vngDS7X2wjybAU/943WPxxz7RFsphrSAHvMVAAgSKpeekn8gkOH08IjbUPfXULHRWprf2yA/AzTNOTS5csT/llLrZOaXi3czbjKHjUq4X8/qPQdkzo9pTESsffhPfCOUawx68ILAzsro/S668SOaZkOjdTaJ56QTk0gBWE2klMDPLtXL+kUuWZ6PniOy5kyNdu2SX+UqGo++MD3sVHJ9Ufi6O2n2i7om4BFx0z1owH2mKkAQFDoZqjgxBPFLzh0uFn8Soe+u4eOa1y1yvfa5ppWgLaiycO9GAtmzLAvXNv72+nnnmtPH0xV6198sUON79Tu3dWOzz4L9F2RkkGDxI5pa5wa4Mcfl05NIJX/6U/i56L1Dj/GzundWzpFMWvv+WA3i1/pBjqIGpctU/mHHSYyPuqtfCIBaIDDx1QAIChqx44Vv9jQ4Xbxq3n9+kmnLOnVfv657/U17TOpF0zyXCSicr/5Rk0//fSD/n7xggXe//0AaygutqeAu2189SrsG195RTXX1Ei/daOSq64SO645rT6eVHuq+khy1e7WyHKo29zLLpNOUYe093ywKQK5KKDVKBWde67Y+Nhz9NGqdsMG6SwkPxrg8DEVAAgEqyEo6tVL/GJDh9vFr3b++9/SWUt6lU8+6Xt9Vxnqu3DgQN8+v74Q3DJmjJr861/bf3vlPff49reDTDdkxu/gIYeoVcOGqbq8POm361rJFVeIHdccG+BHHpFOTSCV3XGH+PlonUPd5lvjKZlFez7Y6YdJved60FT//e/iYyTTii3vvx/o2S+BRwMcPqYCAEFQP3Om+EmkNdwsfqV/udb7viI+JVdf7Xt9TdPbJZoBvY/0ppEjVUNRke9/O4hqd+1S4xwu/Bdff72qWLdO+m3GrPi3vxU7rjk1wLoJwcEkt636sW4OP9jpNQXCINrzwQfGBr39T8BEyspUQbdu4mOkdQXtxdddZ2/Dhw6gAQ4fUwGAIJBohKKF056L+zVJjz4qnbJQKOje3fcam/aW3fbxx9JpgWWVdRFyYG30YwclixdLv7UOK+7dW+zY5tRIZTz0kHRqAqns1lvFz0lOP1wstM6bYRLt+WA7fvEL+0exoKl+803x8dEaK/d9v/UaEvX5+dKpST40wOFjKgAgrXH5cvGTR2vMc7kSZeX69dJpS3ot1gWN3/XVv5SPMzzfnerP4AZFdU6OPc1Z12TWRRfZF8fJTvIxD6dGKmP4cOnUBFLZzTeLn5OcFi9bdO210ilKuGjPBy+58UbptxWVxBZ+7cVOvbjjvnOb/hFBr6WAGNAAh4+pAIC0sj/8Qfzk0XoCMTVH9l2o3/5WOmWhUD99uu813ubiDj/TkIND70+b+/XX9hoBYVB0wQVixzenZ0lXP/CAdGoCqdRqvKTPS077Ny8ZPFg6RZ5p+3ywXjk/aJqyssTHxoExs83sJj1bpqWhQTpNyYMGOHxMBQAkNW3YIH7SaI3lbhe/+vJL6bSFQvUbb/heY6cmQMeU44+XTgtCrKhnT7Hjm9Nqwqvvu086NYFUajWY0uclp0UZl950k3SKPFe1aVMgfwCT2PfXFMsOWN+C/b1jQAMcPqYCxE2vyqeXptcxaVL8r4eUUm4daKRPGjr2pKWpiS6aXz0tqzkBB0YoVTZ0qPgFwkHP1A0aJJ0WhFhhjx5ixzinBlg/b42DlV5/vfi5abVD3Zbdeqt0ilJW+T33iI+NAyPantE80uMSDXD4mAoQNz3Fou2gAVxq3rlT5R9+uPhJQ4fTAjFtg+1CEiQSUQUnnuh7necYnvHWU24BrxSeeqrYMc6xAb73XunUBFLpNdeIn5uctm1bfscd0ilKWZIrurcXW6M0wLN79WJ7JCGmetEAe8xUgLjRAKODKkaMED9htMYMF1sf6ajIypJOWyg0rVsnUufJpunt7O0MDxWcdJLYMc6pAWb/6ehKBg0SPzc5NcAr775bOkUpq+Dkk8XHxoGxWy+EFWWc7P7vf6XTlZJM9aIB9pipAHGjAUYH2Hd/jzhC/IShI8fl1kd6UQkkhsTzUzvauTjY7weOtWulU4MQKzj+eLHjXLTpkTRSzkoGDhQ/P61weGyDO/dy8o88UnxsHBRpaT+uBN025l52mXS6UpLxu00D7C1TAeJGA4wOqBg+XP5ksS8WuNz6aNd//iOdttAou+023+vstA2MDr3aKKtmwkv53bqJHec2ODTAK+66Szo1gVRy5ZXi56cVDneAWbxMSCQiPi7ai/Ht7GSht5WDv4zfbRpgb5kKEDcaYMSoefv2wDz7m+ty66OpJ56oIk1N0qkLh5YWVdC9u++1XmRYACv9vPOkM4OQk7xrtMHhB6AVd94pnZpAKunfX/wc5bQ7Afs3ywnKNcyBEe0OsI7s0aOlU5ZyTLWiAfaYqQBxowFGjCoeeED8JPHjAcjl4lcbX3tNOm2h0bRmjUitpxme82ZBGXhN8ljn1AAvHzpUOjWBVNyvn/g5ymnl+syHH5ZOUcoqOOEE8bFxYOzWU6DbGSuLrrlGOmUpx1QvGmCPmQoQNxpgxKB561aVf9hh4icKHW63PhpnXTjWFxZKpy40asaM8b3Wue08G7XfL+SjRkmnBmEmPG3SqQFedttt0tkJpOLLLxc/Ty11aIDXPv64dIpSVnHv3uJj48DY7rDOhd7CEf4y1YsG2GOmAsSNBhgxKL/3XvGTRGtkGp4JbQ0WiEmssltv9b3WThf/rZE/bZp0ahBm1rlS8ni3kf1kY1b8m9+In6eWODTAbNsmp+z228XHxkHfccOCng0lJdJpSymmetEAe8xUgLjRAMOlprVrxU8QP0ZamnFKbGuUrVwpnbrwaGxUBccd53u9ne6itEbdnj3S2UGIRWpqAntxvPSWW6TTE0jFffqIn6sWOxy7sp57TjpFKav69dfFx8aB4bRiuI7yjAzptKUUY71ogL1lKkDcmpuVmjhxb0yaFP/rIbRKBw8WP0G0hps7gjrm9u0rnbZQaViwQKTeMw0/dkw/7TTp1CDkIhUVose8TU4N8E03SacnkIovuUT8XOXUAK9/8UXpFKWsxsWLxcfGgTHHsKNF0fz50mlLKaZ60QB7zFQAwA9SjU97Mcvl1ke5X38tnbpQqXz+ed9rrRcGMa30zTYw8FqkpET0mOfUAC+58Ubp9ARSUa9e4ueqhQ7nqo2vvCKdotTV3KwKTzlFfHz8eJ7r3LndLZBao2DGDOmspRRTzWiAPWYqAOCHIKym2Ro5DgtFtI0pxx3HvrAJJnFHxenCvzW2ffqpdGoQci0FBaLHvWynBnjIEOn0BFLRhReKn68WOtwB3jRypHSKUlrlU0+Jj4/WMO1zb98BnjdPOmUpxVQzGmCPmQoAeK1u3Djxk0PbmO/y7i+/ridWy65dIvV22kakNSo3bJBOD0KuZfdu0eOeUwO8+IYbpNMTSEXnny9+vlrgcL5ib1dZ9q4WXbuKjxEdM1xc07Ceib9MNaMB9pipAICnGhoCcRHRGjs6dzZOh9Ux3vr3GoqKpLMXKrVjxwbywmDSMcfYW9QAXmresUP02JftcIdo8XXXSacnkIrOOUf8nOX0g+3mt96STlHKKx82THyMuF3ThIUeHVRXK6V/UGqNurq4X9JUNxpgj5kKAHip5t13xU8ObcPNasA6Vj/wgHTqQqfsD3/wvd5u9v9l+if80Lxli+ixz+kO8KJrrpFOTyAVnn22+DlrnkMDvOW996RTlPJarKay4NhjxcZHnssdLcZb/x4/9DqoqNh/R5va2rhf0lQ7GmCPmQoAeKWlqEhky5v2Qi+GNMFF86ujatMm6fSFS0ODKujWzfeaZ7n4ZXzzG29IZwcpoMk6pkge/zY7NcC//710egKpsEcP8fPWXIcGeOsHH0inCJbaL74QGx9uHvHRMa9fP+k0BRsNcPiYCgB4pWLECPGLh7ax8le/cnWi4Hm4xGuYO1ek5k4rqLZG6bJl0ulBCmjKyhI9/jk1wAuvvlo6PYFUeMYZ4uctp61ttn3yiXSKsE/5fff5Pjbsvb1dPNKlI+vZZ6VTFGw0wOFjKgDghaZ16wKzOIQOffd3osu7v8ULFkinL3QqHntMpO6TXUwLizQ2SqcHKaApM1P0GJjj0AAvuOoq6fQEUuGpp4qfu5wa4O3/+pd0itCqoUGVXnedb+Niq/V9djujjR96XaABDh9TAQAvlF5zjfiFQ9vIcHn3d/Yll0inLnwiEZE7KdtcbHfFhT/80rhypegx0LEBHjBAOj2BVHDyyeLnrlkOz3fu/PJL6RShjYjVNJUOHuz5mNhqndvc/qCvY/ppp/H8rwkNcPiYCgAkWv2ECeIXDW1DLxIxxeWJIvfbb6XTFzqNy5aJ1N3Njx5sIwK/NC5dKnocdNr/nAY4uoKTThI/f81yuAOc+/XX0inCgRoaVMXDD3s2HvSKz7Hc+dWR88470lkJPhrg8DEVAEikSHV1IBYOaRtuNojXMe3kk1WkqUk6haFT+eyzInV3mjrYGuUZGdLpQYpoWLhQ9Di4xaEBnv+730mnJ5AKTjhB/PyV7nAHeNf330unCO2oGzdO5SdwEdDd1vd3qf5R1+Uzv60x5fjjVVNVlXQ6go8GOHxMBQASqfL558UvGPYLvUWAyxMFeyp6o6hnT9/rvseq+3hDvSd368a0MPhGaiG41nBqgFkhNrog7GIw06EB3m01WQiuSOn/3969R9lZFXYD7rfaP77+4WJJUEZFCCoUgcoqi4s3Srl4+YBaYKFoXWKxXCoVhbAaI5QsCBAsVWMEY8UCAgIqpSUxFyABYszFMEwyIeRGICEXMjPkfptMLjO7754hHwOcnHnPmXNmz5x5nrV+KyzNvHOy33fmnN/Z79l7U3jxuOM61yDpzXPZgqz49rSexYHic+I5KcC1p6cT0GvxBeRLL70ZBq29S5eG5sMOS/6CoXvybIMTM/Hww8Pe+AuQikq18M+SHOe9/hvfSD08DCK7n3km6e/CFUU+Azzjs59NPTz9Uoqt296eqUUKcNOkSamHiB5sW7w4TMx+9mYNGdL5vBRncns657Ewx327/5h9TSmf9X17bG9WAgW49vR0Anpt9+63XjQMWhvPPz/5i4V3vHjI+USxeNSo1MNXk7bffnuS8z47x+3Pq371q9TDwyDS9uSTSX8XFivAv//MZ1IPT7/UfOSRyZ/DnipSgJufeCL1EJHDqgcffPO8HXRQeDI7p3F/5zlZwZ37RuJ/z8j+t3i+x5d4m3OhPHHssaGtuTn1P31g6T6Z197e68P19LOtAFdZTyeg1xRgMrt++9vkLxTenqVFXvB1T9wKZ/f69amHsCat//Sn+/7cZ+dzUo7z3rp2berhYRBpmzw56e/DlcUK8FlnpR6efqn58MOTP489WaQAt0yblnqIyGnJbbf1utTmzcQPfjBsXbgw9T950OvpZ1sBrrKeTkCvKcBkdj/7bNjyrW+Flo9+NPkLhv0ptnhI97wwfHjq4atJnbfEJzjvxbZ72Z9pJ5+cengYZHZNmJD092GxGeDpZ5yRenj6pf7wkZ5ia1i8Pn166iGiBItvvbXq5XfSEUeETVmBIr2efrYV4Crr6QT0mgJMd/v2da52um3kyLD+E59I9qJhWc7Z3/GHHBJa16xJPWo1KdXtz/U5tj964bvfTT08DDK7HnssaZEqti+2/c8LS3m+9ueJIr/HNsycmXqIKNGrv/xlmJDz9UmpmXbSSWHbkiWp/4m8oaefbQW4yno6Ab2mAFPE3mXLwo6xY8PGc88Nze9/f5+9aMg7+zvvqqtSD1HNWn/KKUleMBa7ZXB/mqZMST08DDKpPybyarEC/Nd/nXp4+qXt3/9+5xt5hTL/Ax8IDUOGVD0Ti3wedOOcOamHiDJsWbCg82eukuV3/re/HfZu25b6n0Y3CnBiCjD9xaJhw8Ksgw/uWgmxF9sC9JS8s7+PZ0Vpu5XLq2LP3LlJXuSvKvIif38mZH9n386dqYeIQab1oYf6bwE+7bTUwzPgxM9ZVmMWr5Rsqq9PPQyUqWPfvs7Z4KdOOKFX18Dsiy5yHfRTCnBiCjD9QdwKYPyQIW+WkIMO6lwFcWFWhtfk2BaglOSd/X3ukktSD0vN2jp8eJIX+Y05tj+ac/HFqYeHQaj1gQeSFuBibw4986lPpR6eAed3739/8gK8ef781MNAL8Ui3DJ1ami48srwxDHH5HrjPr5hFT9P7A38/k0BTkwBpj/4wznnHPgXelaGp2W/1OcdckjnQi29eZGXe/Y3y5bGxtTDUpv27Aktxx6b5EX+Mzne/IjvukNf23nvvf22AD/9iU+kHp4BJ+4ekLoAW+m39rSuXh1ann46vPrAA+HlcePC8rFjw4q77w5rHn20c6Z3b9yvlgFBAU5MASa11Q8/XNKT+pQscV+8uBF8U4m3Sued/bVBfPW0TZmS5AV+vJPg8Rz7J9obkRR2Zi9i+20B/vjHUw/PgDM+x90m1U68swronxTgxKpegPfuDWHMmK78+Me9Px41J76b+fwVV4RJQ4eW/AQfFwCZlZXhRfFzwz3cKl3K7O+G2bNTD0vN2nz55Ule4DfmWP15+plnph4eBqmd48b12wI87ZRTUg/PgNP9Iz2p4hZY6L8U4MSqXoAhp/hZl/V/+ENY+L3vhal/9VclP9mPz8rw9IMP7iw6qwqU4byzvzO/8IXUQ1GzOrZtC81DhyZ5gf9Mdm30dO6X/eAHqYeIQSquhp+yAK8uVoBPOin18Aw4qctvzI5XXkk9DMABKMCJKcD0V3G/umU//GH4/dlndy7sUOqT/9Qszw8ZEl7JXtiZ/e0fdj36aLoX9zluf966aFHqIWKQ2vGjH/XbAjz1xBNTD8+AExchWnzLLUmzZ/Pm1MMAHIACnJgCzEDQ1tLSuejDH7/85bIWFxmfo/yY/e0b+1atCm0TJ4bto0eHTdn5bDnuuKq/uM+z+vNTH/tY6qFhENt+xx1Fr+G43kHcHi5+1GNN9mcsrPFOl7h9UVwcML7R93L25/IscX2EpTHZdb84+zN+RGThG1lwyCGdd8nMzxIXFoxvEtZnf84pcstuvCMHgMpRgBNTgBlo9rW2hqZJk8K8f/7nMOWooyp6y5jZ3zTa16wJbdk53X777WFV9mK70ltfTctxB8ELI0akHgYGsY6NG8O+lStD+9q1ob2lJXRs2hQ6duwIoa0trLznnmS30Xa+OXTCCamHByCt+Jn6/Wlv7/XhFODEFGAGtOyX0Ma5c8Oim27qXKilNy/yzP6m17FnT5h05JGd5yOu9j3j4IM7Z6iW9GI/6FU5b39eP2NG6n8+FBS3OUlagN0dAQxmcXup7jvatLb2+pAKcGIKMLVkx4oV4eW77gp/OPfc8HiORY/M/vYvcWa/2DmanOX3w95wAAASHUlEQVT3JZbieTlWf578kY90LsIG/VHc7zNlAX7yL/8y9RAApKMA1x4FmFq1Z9OmsPqRR8Jzl1wSJh52mNnfAeC5r3+95Bfn/78UZ0U3luLVbyvFeW5/XnDddan/6XBAy3/yk7QF+LjjUg8BQDoKcO1RgBkM2nfvDi1Tp4bGYcPCE8cea/a3H9qbPcFMKLISbSmZlCVuiTU3516cG2bOTP3PhwOKq+GnLMBPfPSjqYcAIB0FuPYowAxGWxobw5LRo8Ozp50WZv3d36V+OGTibH2SF/fHHFORBS2gWpb+278lLcBT/uIvUg8BQDoKcO1RgBnsOvbuTf0QeMPOV18Nr40fHxbdfHOYdcEFYfKHPlT1F/dWf6a/i2/WFb2ODz64c3u4iR/8YOfPTCys8XO7cf/ep089tfONvulnnBFmfO5zYeZ553X+bM350pfC3K9+NdRfeml4/oorOlfVb7zmmvDC8OFh4fXXdy4suOS228LSO+7oXIQLYNBSgGuPAgz0Z62rV4d1EyaExaNGhdkXXhgmf/jDFS3AcRVx6M92b9jQucBfa9wurLm5c32Dvdu3h/a2thA6OlI/PIDapgDXHgUYGGhiEVg3cWJYfOutYfZFF3Wu4lxO+X3y+OMVCADgwBTg2qMAA7Wgde3azm2U4m2bc774xTDl6KN7LMAv/uu/pn7YAEBfe/nl/H9XAa49VS/Au3e/9aIB6CO71q0LTZMnhyW33x7mXHxx52cjuxfgzfPmpX6IAEBfu+++EFatyvd3d+wIYcyYN7NrV6+/vQKcmAIMDCa7mppC05QpYfnYsakfCgCQwm9+E8LIkcm+vQKcmAIMAAAMGhMmhHD22aXdCl1BCnBiCjAAADBoTJvWVYBvuCHJt1eAE1OAAQCAQWPWrK4CHLNkSZ9/ewU4MQUYAAAYNOIimPsL8IgRff7tFeDEFGAAAGDQWLr0zQKcYBZYAU6spgrwzJnVPT4AADCwxS2Quhfga6/t02+vACdWMwW4vj6EiROrd3wAAGDge/31txbgmMbGPvv2CnBiNVGAW1tDGD48hLlzq3N8AACgNuzY8c4C3Icf1VSAE6t6Ae4LDz3UddG+8krqRwIAAPR3by/AMVnB7AsKcGIDvgCvWPHm7PK2bakfDQAA0N+dc06yWWAFOLEBX4BvvrnrYv3Od1I/EgAAYCC46KLCs8B//GPVv7UCnNiALsCTJ785+3vbbakfDQAAMBB87WuFC/AVV1T9WyvAiQ3YArxhw1sX1/r5z1M/IgAAYCC48srCBThm1qzCXxM/btnU1LXu0MKFXbPFTz8dwu9+F8JvfhPCL38Zwl13hXDHHSGMHRvC2rUFD6MAJzZgC/CYMW8twI89lvoRAQAAA8E11xy4AMfbo7/5zRC+/vWu/y70eeED5fzzQ/jtb0Noazvgt1aAExuQBTi+29K9/MbMmJH6UQEAAAPB976Xv9TmLb5xZ5q4PWsPFODEmuvqdhQ7AR3bt1fnolu/PoR77w3hpz8N4de/DuGpp0JoaAhh5criqznHfbuuu+6dBXjx4uo8TgAAoHY8+2wIF19cmeL7t38bwoMPdnWUHDqynlOsezV96EMKcLVlBbi52Eloj/e5V9Mzz4Rw7bXvLLRxVedRo7ruo3/kka6CHPfmuueed/7dmFioAQAAComf7Y2LXFWq+MbJvBInC9vXri1agF87/ngFuNqyAry82EnYu2xZla7AbjZvDmHcuMLFNm8AAADeLn588qqrKlN8zz03hLvvLn7HahF7Fy0qWoDXnHKKAlxtTXV19cVOQlucee0rjY0h3HBD6eV35Mi+e4wAAED/F+8evfrqyhTfuBBWnLDbsqVXD6lt8uSiBXjVWWcpwNXWXFf3SLGTsLOvtxfavTuERx8tvQTHr4lfCwAADF5xi6JiqzyXmjvv7NqCtQJ2/OQnRQvwiq99TQGutpa6uhuLnYStw4dX5GSXbM2aEEaPLq0Ex9njeMEDAACDS1wU91/+pXLF97LLKr7O0NbvfKdoAV52/fUKcLU11dV9qdhJ2HD66RU96SWLm0sXWiSrWOKsdS9vTwAAAAaAuGbRiBGV3dYopgoTga+feGLRAvziz36mAFfb6+95z1E97UXV3txc8ZNfkrhI1ne/W1oJjqU5rjANAADUnuXLQ7jxxuIlNu7P+/d/H8Lll3fdFh33/73llhB+9KMQ/uM/QvjWtw78tfHzwxW0b+XKHvcAnvfUUwpwX2iuq1tX7ES0PvxwRU9+WeK2SOWsDh1vo463UwMAALWhpSWE//qvECZPDmH69BDmzw9h6dIQVq/u+rzurl35jrNixYEL8D/+Y0Uf8s677y6+AvTJJ/dUfhXgSskG/MFiJ2PThRdW9OSXLO6vVajc3n57CA89FMKYMSFcf33xIvzYYxbJAgAA3uqmmwoX4DhzXEEbPvvZogX4lcsuU4D7SlNd3aU93gbd1FTRC6Ak8Z2ZQqU2vvPT3Z49Ibz2Wtd2SnH7pliOf/zjN7dWirPIt91W3mO47rp8M86traUfOz7OPMeOm3eXKi4GkOfYd91V+rGjYcPyHT/vu3DdPfhgvmPPnl36sRctynfsn/609GNHeT+3Xs6bMg88kO/Yc+aUfuy4iFyeY8dtAMoRbz3Kc/z4s1yq++/Pd+y5c0s/9gsv5Dv2z35W+rGjPMeOKcd99+U7dn196ceOv2vzHDvul1iOao7LPffkO3bcQqNUcRYiz7F/8YvyHnt/GJeGhtKPHb8mz7HjYyhHNcclnqs8x47nvlTxGstz7HvvLe+xV3Nc4poreY69YEHpx46/k/IcO/6OK0c1xyXeVpvn2PG5pVTxOSzPseNzYqnic2+eY8fn8nLE1w55jv/ii6UfO+7z2/0YL71U2tevWlW4AF9wQemP5QD2vfxyj7c/L7rzTgW4r2QF+D09nZDtcbY1leeee+cPx4QJpR1j48aur4sFOM4ol6qaBTjeYp7n2OUU4CVL8h273AKcd1zKKcC/+lW+Y1ezAJdb9PIW4HKKngJcWH8owPFFTznyHDumHApwYQpwYQpwYQpwYQpwYQpwYX1ZgONEWKluvbVwCa6QrSNGFO1aTUceGRpmzuyxAM+fP39o6u5YM7KBf7zYSWn5yEdCRznFsRImTXrrRT1yZOnHmDq162vHji3vMSjAheUdl7a20o+dtwCXU/QU4MKqXYD7w7iUU4DzjstALsDlFL28BXggFz0FuHAU4MJRgAtHAS4cBbhwKlGAy/n9um5d1Qpwx8aNofnww3u7/+/+HJ66N9aMlve+9/yeZoF3xE2gU3j7zE6ptzVE+/Z1pb29vMew/+t7SjniY8pz7I6O0o8dvybPsY2LcYmMS2HGpTDjUphxKcy4FGZcCjMuhRmXwgqNSzm+//13FuCtW8s7VjfbRo3q8fbnhVnfyVOAFyxYcFjq3lhTmuvqWorOAh99dGiPq6r1tR/8oHfvaAEAABRTaBa4l+sgta9ZE5qHDi1afteedFLe2d8wb96896TujDWl+dBDR/T07sSWCu+Hlcv+PYDj7bY7dvT99wcAAGrfv//7WwtwXIy3FzZ95Ss9zv4uHj06dwFeunTpu1J3xpqy6d3vPqi5rm57TydpTzmLDpWr++cRyvlMIwAAQB5xl5nuBTiuG1OmXf/93z2W39eOPz53+a2vr4/3dv9p6s5Yc7IC/P2eTtTrJ5wQOjZvrtyFVsyaNV3lN74bAwAAUE1jxrxZgMvZJSHTvnZt5yLCPfWqpTfemLsAZ3k1dVesSW/MAjf3dLI2X3JJha+0A9i/mubb9/wFAACotO6zwDNmlP717e1h4znn9Fh+1554YmiYM6eUAvx46q5Ys5oPPfS8nk5Y597AcU/daov7eE2eXP3vAwAAEMXdb2IBfvLJ0r6uoyNs+ad/6rFHxSx46KFSym9oaGi4JnVPrGlNdXWP9osSXM5G1gAAAOXauLGrAP/P/+T/mhLK78tXXllS+X0jx6TuiDVt27veNSTPrdAx266/vrw9u/Iodx8zAACAco0bF8LDD+f7u21tYfM//EOu8rvm5JNDw+zZJZXf+vr6Zan74aDQ8t73fiorwe15TuTmb3yja8VmAACAgW7r1hDuv7/Hv9axfXvYeN55ucrvuqFDQ+OECSXP/mYF+KbU3XDQyLM38P5s+Nznwr7Vq/vgagQAAKiyLVuK/t97X3wxrP/4x3N1pZjFY8eWc+uz25/7WlNd3f15T2rLUUeFXePH99EVCQAA0Pd2jhuXu/jGvDRsWLnl9/nUfXDQCX/yJ3+aleAppZzgjRdcEPYtX576ugQAAKiYPXPnhg2nn15S+X350kvLLb8x56fug4NSVoL/b3byZpZyomO2jhgROuIqagAAAAPUvpUrO9c9KrUPrfjKV8ouv/X19fOyb/1/UnfBQSsrwX/eXFc3sdSTHm+LjrcIdMQPkgMAAAwQ7a+91jmpV2oH6pz5veyy3sz8xgJ8UeoOSCY7mXeXcwHEbL7kkrDr8cdDx6ZNqa9lAACAd4ilt/XBB8PG888vq/PELM1Kc2/Kb5bfpe59dNNUVze83IthfzaceWbYNnJkaH3kkbAnO8lxCXEAAIC+0t7SEnbPnBl23ntv2DpsWEmrOhdK09ChvVnteX+2NzY2fiB15+NtshJ8StP73reqt0VYRERERERkoGfNJz8Z5k+a1NvyG3N16q7HAWx697sPyk72w6kvNhERERERkVRZftVVlSi+8XO/01J3PHJoPvTQM5ve977VqS88ERERERGRvsrqT386LHj00UqV36bnnnuuLnW3I6e4VVJTXd3N2YWwOfWFKCIiIiIiUq2s/djHwtJRoypSfN8ov7uynJK601GGzu2SDj308qwML0p9YYqIiIiIiFQqqz7zmbDozjvD8/X1lSy/e7N8IXWPowKyInzq6r/5mydeO/bY5BeriIiIiIhIqVlz8snhpeuuC40TJlSs9HZPQ0PDV1P3NiosO6nnvfCf/7ln+dVXh9WnnZb8IhYRERERETlQVn3+82HZ8OFhwa9/XZXS+0basnwxdVejSrKTe0Z9ff3GeLLnTZ8eXvz5z8OSm24Ky7/5zbDywgvDqrPO6nx3Jc4WrzviiOQXvYiIiIiI1F7WDR0aXjv++LD21FPDqrPPDiu+/OXw0re/HZaMHh0W3ndfaJg1q5qld/9tz1vnzZt3euqORpVlJ/vw7GTPrfYFJSIiIiIi0k8TfTh1N6MPZSf8h/3gwhMREREREemz1NfX35m6i5FIdgGcmKUh9UUoIiIiIiJS5SyaP3/+J1N3MPqB7GK4qr6+fkU/uChFREREREQqlqznrMlyberORT/U0NDw+eziGJ/6IhUREREREellJmbd5v+l7lgMAI2NjR/ILpYbzAqLiIiIiMhASZztzf68JfaZ1J2KASq7eI5uaGi4NLuQfpFdUC+mvqhFRERERERi3ugn92V95fKstxyXujtRg5599tk/W7Ro0cHz5s07YsGCBUeKiIiIiIj0VebPnz907ty5Q2IvSd2NAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYWP4XLGkCJdM14AIAAAAASUVORK5CYII=",
    oshitene: "data:image/png;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALHlfwHK18V5b93uwAAAAABJRU5ErkJggg==",
  };

  // ======== localStorage ========
  function saveCharaToStorage(dataUrl) {
    try { localStorage.setItem("ohayo_chara", dataUrl); } catch (e) { /* quota */ }
  }
  function loadCharaFromStorage() {
    return localStorage.getItem("ohayo_chara");
  }

  function saveTextImagesToStorage() {
    // プリセットはdataUrlを保存しない（base64が巨大なため）
    const data = state.textImages.map(t => ({
      id: t.id,
      dataUrl: t.isPreset ? "" : t.dataUrl,
      isPreset: !!t.isPreset,
    }));
    try { localStorage.setItem("ohayo_textimgs", JSON.stringify(data)); } catch (e) { /* quota */ }
  }
  function loadTextImagesFromStorage() {
    const raw = localStorage.getItem("ohayo_textimgs");
    return raw ? JSON.parse(raw) : [];
  }

  // ======== UI初期化 ========
  function init() {
    // 古い文字画像データをクリア（プリセット画像変更対応）
    const ver = localStorage.getItem("ohayo_version");
    if (ver !== "2") {
      localStorage.removeItem("ohayo_textimgs");
      localStorage.setItem("ohayo_version", "2");
    }

    // 初回ツイート文生成
    document.getElementById("tweetText").value = generateTweetText(state.tweetCategory);

    // 保存済みキャラ読み込み
    const savedChara = loadCharaFromStorage();
    if (savedChara) {
      loadImage(savedChara).then(img => {
        state.charaImage = img;
        render();
      });
    }

    // 保存済み文字画像読み込み
    const savedTextImgs = loadTextImagesFromStorage();
    if (savedTextImgs.length > 0) {
      Promise.all(savedTextImgs.map(async (t) => {
        try {
          // プリセットはbase64から再読み込み
          let dataUrl = t.dataUrl;
          if (t.isPreset && t.id.startsWith("preset_")) {
            const key = t.id.replace("preset_", "");
            if (textPresetImages[key]) {
              dataUrl = textPresetImages[key];
            } else {
              return null; // 古いプリセット（削除済み）はスキップ
            }
          }
          const img = await loadImage(dataUrl);
          return { id: t.id, dataUrl, img, isPreset: !!t.isPreset };
        } catch (e) {
          return null; // 読み込み失敗はスキップ
        }
      })).then(items => {
        state.textImages = items.filter(Boolean);
        if (state.textImages.length > 0) {
          state.activeTextImg = state.textImages[0].id;
        }
        saveTextImagesToStorage(); // 古いデータをクリーンアップ
        renderTextImgList();
        render();
      });
    }

    setupEvents();
    render();
  }

  // ======== イベント設定 ========
  function setupEvents() {
    // --- 背景 ---
    document.querySelectorAll("[data-bg]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-bg]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.bg = btn.dataset.bg;
        render();
      });
    });

    document.getElementById("bgRandomBtn").addEventListener("click", () => {
      const keys = Object.keys(bgPresets);
      const key = keys[Math.floor(Math.random() * keys.length)];
      document.querySelectorAll("[data-bg]").forEach(b => b.classList.remove("active"));
      const target = document.querySelector(`[data-bg="${key}"]`);
      if (target) target.classList.add("active");
      state.bg = key;
      render();
    });

    document.getElementById("bgUpload").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      const img = await loadImage(dataUrl);
      state.bg = "custom";
      state.bgImage = img;
      document.querySelectorAll("[data-bg]").forEach(b => b.classList.remove("active"));
      render();
      e.target.value = "";
    });

    // --- キャラ ---
    document.getElementById("charaUpload").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      const img = await loadImage(dataUrl);
      state.charaImage = img;
      saveCharaToStorage(dataUrl);
      render();
      e.target.value = "";
    });

    document.getElementById("charaClearBtn").addEventListener("click", () => {
      state.charaImage = null;
      localStorage.removeItem("ohayo_chara");
      render();
    });

    document.getElementById("charaX").addEventListener("input", (e) => {
      state.charaX = parseInt(e.target.value);
      document.getElementById("charaXVal").textContent = state.charaX;
      render();
    });

    document.getElementById("charaY").addEventListener("input", (e) => {
      state.charaY = parseInt(e.target.value);
      document.getElementById("charaYVal").textContent = state.charaY;
      render();
    });

    document.getElementById("charaSize").addEventListener("input", (e) => {
      state.charaSize = parseInt(e.target.value);
      document.getElementById("charaSizeVal").textContent = state.charaSize + "%";
      render();
    });

    document.getElementById("charaRotation").addEventListener("input", (e) => {
      state.charaRotation = parseInt(e.target.value);
      document.getElementById("charaRotVal").textContent = state.charaRotation + "°";
      render();
    });

    // --- 文字画像 ---
    document.getElementById("textImgUpload").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      const img = await loadImage(dataUrl);
      const id = generateId();
      state.textImages.push({ id, dataUrl, img });
      state.activeTextImg = id;
      saveTextImagesToStorage();
      renderTextImgList();
      render();
      e.target.value = "";
    });

    document.getElementById("textImgRandomBtn").addEventListener("click", () => {
      if (state.textImages.length === 0) return;
      const idx = Math.floor(Math.random() * state.textImages.length);
      state.activeTextImg = state.textImages[idx].id;
      renderTextImgList();
      render();
    });

    // --- 文字テンプレートプリセット ---
    document.querySelectorAll("[data-textpreset]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.textpreset;
        const dataUrl = textPresetImages[key];
        if (!dataUrl) return;
        const img = await loadImage(dataUrl);
        const id = "preset_" + key;
        // 同じプリセットがあれば置き換え
        const existing = state.textImages.findIndex(t => t.id === id);
        if (existing >= 0) {
          state.textImages[existing] = { id, dataUrl, img, isPreset: true };
        } else {
          state.textImages.push({ id, dataUrl, img, isPreset: true });
        }
        state.activeTextImg = id;
        saveTextImagesToStorage();
        renderTextImgList();
        render();
      });
    });

    document.getElementById("textImgX").addEventListener("input", (e) => {
      state.textImgX = parseInt(e.target.value);
      document.getElementById("textImgXVal").textContent = state.textImgX;
      render();
    });

    document.getElementById("textImgY").addEventListener("input", (e) => {
      state.textImgY = parseInt(e.target.value);
      document.getElementById("textImgYVal").textContent = state.textImgY;
      render();
    });

    document.getElementById("textImgSize").addEventListener("input", (e) => {
      state.textImgSize = parseInt(e.target.value);
      document.getElementById("textImgSizeVal").textContent = state.textImgSize + "%";
      render();
    });

    document.getElementById("textImgRotation").addEventListener("input", (e) => {
      state.textImgRotation = parseInt(e.target.value);
      document.getElementById("textImgRotVal").textContent = state.textImgRotation + "°";
      render();
    });

    // --- フレーム ---
    document.querySelectorAll("[data-frame]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-frame]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.frame = btn.dataset.frame;
        render();
      });
    });

    document.getElementById("frameRandomBtn").addEventListener("click", () => {
      const keys = Object.keys(framePresets).filter(k => k !== "none");
      const key = keys[Math.floor(Math.random() * keys.length)];
      document.querySelectorAll("[data-frame]").forEach(b => b.classList.remove("active"));
      const target = document.querySelector(`[data-frame="${key}"]`);
      if (target) target.classList.add("active");
      state.frame = key;
      render();
    });

    document.getElementById("frameUpload").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      const img = await loadImage(dataUrl);
      state.frame = "custom";
      state.frameImage = img;
      document.querySelectorAll("[data-frame]").forEach(b => b.classList.remove("active"));
      render();
      e.target.value = "";
    });

    // --- ツイート文カテゴリ ---
    document.querySelectorAll("[data-tweetcat]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-tweetcat]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.tweetCategory = btn.dataset.tweetcat;
        document.getElementById("tweetText").value = generateTweetText(state.tweetCategory);
      });
    });

    document.getElementById("tweetRegenBtn").addEventListener("click", () => {
      document.getElementById("tweetText").value = generateTweetText(state.tweetCategory);
    });

    // --- 出力 ---
    document.getElementById("downloadBtn").addEventListener("click", downloadImage);
    document.getElementById("copyImgBtn").addEventListener("click", copyImageToClipboard);
    document.getElementById("copyBtn").addEventListener("click", copyTweetText);
  }

  // ======== 文字画像リスト表示 ========
  function renderTextImgList() {
    const container = document.getElementById("textImgList");
    container.innerHTML = "";

    state.textImages.forEach(item => {
      const div = document.createElement("div");
      div.className = "material-item" + (item.id === state.activeTextImg ? " active" : "");

      const img = document.createElement("img");
      img.src = item.dataUrl;
      img.alt = "文字素材";
      div.appendChild(img);

      if (!item.isPreset) {
        const delBtn = document.createElement("button");
        delBtn.className = "delete-btn";
        delBtn.textContent = "×";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.textImages = state.textImages.filter(t => t.id !== item.id);
          if (state.activeTextImg === item.id) {
            state.activeTextImg = state.textImages.length > 0 ? state.textImages[0].id : null;
          }
          saveTextImagesToStorage();
          renderTextImgList();
          render();
        });
        div.appendChild(delBtn);
      }

      div.addEventListener("click", () => {
        state.activeTextImg = item.id;
        renderTextImgList();
        render();
      });

      container.appendChild(div);
    });
  }

  // ======== 画像ダウンロード ========
  function downloadImage() {
    canvas.toBlob((blob) => {
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const file = new File([blob], `ohayo_${dateStr}.png`, { type: "image/png" });

      // スマホ: Web Share APIで「写真に保存」を可能にする
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          files: [file],
          title: "おはよう画像",
        }).catch(() => {
          // シェアがキャンセルされた場合は通常ダウンロード
          fallbackDownload(blob, `ohayo_${dateStr}.png`);
        });
      } else {
        // PC: 通常のダウンロード
        fallbackDownload(blob, `ohayo_${dateStr}.png`);
      }
    }, "image/png");
  }

  function fallbackDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = filename;
    a.href = url;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ======== 画像コピー ========
  function copyImageToClipboard() {
    // iOS Safari等ではClipboardItem生成にblobを直接渡せないため、
    // Promiseで渡す方法を使う
    try {
      const item = new ClipboardItem({
        "image/png": canvas.toBlob
          ? new Promise((resolve) => canvas.toBlob(resolve, "image/png"))
          : Promise.reject("toBlob not supported"),
      });
      navigator.clipboard.write([item]).then(() => {
        showToast("画像をコピーしました！");
      }).catch(() => {
        fallbackImageCopy();
      });
    } catch (e) {
      fallbackImageCopy();
    }
  }

  function fallbackImageCopy() {
    // コピーできない環境ではシェアにフォールバック
    canvas.toBlob((blob) => {
      const file = new File([blob], "ohayo.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "おはよう画像" }).catch(() => {
          showToast("コピーに失敗しました。長押しで保存してください");
        });
      } else {
        showToast("コピーに失敗しました。長押しで保存してください");
      }
    }, "image/png");
  }

  // ======== テキストコピー ========
  function copyTweetText() {
    const text = document.getElementById("tweetText").value;
    navigator.clipboard.writeText(text).then(() => {
      showToast("コピーしました！");
    }).catch(() => {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("コピーしました！");
    });
  }

  function showToast(msg) {
    const toast = document.getElementById("copyToast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
  }

  // ======== 起動 ========
  init();
})();
