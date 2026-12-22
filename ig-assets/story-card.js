/* 9:16 (1080x1920) IG 限動結果圖卡原生 Canvas 生成器 */
window.generateIgStoryCard = function (payload, brand) {
  const W = 1080, H = 1920;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  // 1. 深海軍藍至企業藍漸層底圖
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#071529');
  grad.addColorStop(0.48, '#003b7a');
  grad.addColorStop(1, '#0066cc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 柔光裝飾圓球
  const glow1 = ctx.createRadialGradient(200, 320, 40, 200, 320, 520);
  glow1.addColorStop(0, 'rgba(77,163,255,0.28)');
  glow1.addColorStop(1, 'rgba(77,163,255,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(880, 1520, 40, 880, 1520, 560);
  glow2.addColorStop(0, 'rgba(0,180,120,0.22)');
  glow2.addColorStop(1, 'rgba(0,180,120,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // 輔助圓角矩形
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // 自動換行文字
  function drawWrapped(text, x, y, maxW, lineH, maxLines) {
    const chars = String(text || '').split('');
    let line = '', lines = [];
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = chars[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) lines = lines.slice(0, maxLines);
    lines.forEach((l, idx) => ctx.fillText(l, x, y + idx * lineH));
    return lines.length;
  }

  const fontBase = '-apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

  // 2. 頂部品牌徽章
  ctx.textAlign = 'center';
  roundRect(300, 155, 480, 68, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 30px ${fontBase}`;
  ctx.fillText(brand.name || '全方位理財試算總站', W / 2, 200);

  // 3. 工具標題
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = `600 34px ${fontBase}`;
  ctx.fillText('免費財務試算結果', W / 2, 315);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 58px ${fontBase}`;
  drawWrapped(payload.storyTitle || payload.title, W / 2, 400, 900, 74, 2);

  // 4. 中央純白精品結果卡片
  const cardX = 84, cardY = 515, cardW = W - 168, cardH = 920;
  ctx.save();
  ctx.shadowColor = 'rgba(7,21,41,0.35)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  roundRect(cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // 卡片頂部色條
  roundRect(cardX, cardY, cardW, 18, 9);
  ctx.fillStyle = payload.heroTone === 'good' ? '#00704a' : (payload.heroTone === 'bad' ? '#c8102e' : '#0066cc');
  ctx.fill();

  // 核心大指標標籤
  ctx.textAlign = 'center';
  ctx.fillStyle = '#647892';
  ctx.font = `700 34px ${fontBase}`;
  ctx.fillText(payload.heroLabel || '試算核心結果', W / 2, cardY + 135);

  // 核心大數字
  const metricTxt = String(payload.storyMetric || payload.heroVal || '—');
  ctx.fillStyle = payload.heroTone === 'good' ? '#00704a' : (payload.heroTone === 'bad' ? '#c8102e' : '#003b7a');
  const metricSize = metricTxt.length > 10 ? 74 : (metricTxt.length > 7 ? 92 : 112);
  ctx.font = `800 ${metricSize}px ${fontBase}`;
  ctx.fillText(metricTxt, W / 2, cardY + 275);

  // 副標說明
  ctx.fillStyle = '#334a66';
  ctx.font = `600 32px ${fontBase}`;
  drawWrapped(payload.storySub || '', W / 2, cardY + 355, cardW - 120, 48, 2);

  // 分隔線
  ctx.strokeStyle = '#dfe6f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 64, cardY + 465);
  ctx.lineTo(cardX + cardW - 64, cardY + 465);
  ctx.stroke();

  // 3 項重點摘要膠囊
  const bullets = (payload.storyBullets || []).slice(0, 3);
  ctx.textAlign = 'left';
  bullets.forEach((b, i) => {
    const by = cardY + 520 + i * 118;
    roundRect(cardX + 56, by, cardW - 112, 92, 22);
    ctx.fillStyle = '#f4f7fb';
    ctx.fill();
    ctx.fillStyle = '#0066cc';
    ctx.beginPath();
    ctx.arc(cardX + 102, by + 46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b1f3a';
    ctx.font = `700 32px ${fontBase}`;
    ctx.fillText(b, cardX + 132, by + 58, cardW - 210);
  });

  // 5. 底部顧問引語與 IG 帳號浮水印
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `700 36px ${fontBase}`;
  ctx.fillText(brand.quote || '不吼、不爭、不拼命 · 生活可以靜靜過，也靜靜贏', W / 2, 1565);

  roundRect(220, 1635, 640, 96, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 36px ${fontBase}`;
  ctx.fillText(`IG 搜尋 ${brand.igHandle || '@your_ig_account'} 免費試算`, W / 2, 1696);

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `500 24px ${fontBase}`;
  ctx.fillText('本試算結果僅供財務規劃參考 · 實際稅費與報酬依個案條件為準', W / 2, 1805);

  return cv.toDataURL('image/jpeg', 0.93);
};
