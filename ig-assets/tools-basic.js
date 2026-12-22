/* 第一階（基礎理財入門）＋ 第二階（中階現金流與家庭規劃）共 8 項試算工具 */
window.IG_TOOLS = window.IG_TOOLS || [];

(function () {
  const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('zh-TW');
  const fmtW = (n) => {
    const w = (Number(n) || 0) / 10000;
    if (Math.abs(w) >= 10000) return (w / 10000).toFixed(2) + ' 億';
    return (Math.round(w * 10) / 10).toLocaleString('zh-TW') + ' 萬';
  };
  const pmt = (P, annualRate, months) => {
    if (P <= 0 || months <= 0) return 0;
    const r = (annualRate / 100) / 12;
    if (r === 0) return P / months;
    return P * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
  };

  window.IG_TOOLS.push(
    /* 1. 財務體檢與收支分配 */
    {
      id: 'budget',
      stage: 1,
      icon: '📊',
      badge: '熱門',
      title: '財務體檢與收支分配',
      shortDesc: '套用 631 / 532 法則，30 秒檢視儲蓄率與緊急預備金夠不夠。',
      desc: '輸入每月實領薪資、固定開銷與現有活存，快速診斷你的財務安全係數與建議配置比例。',
      lineKeyword: '財務體檢',
      defaults: { income: 60000, expense: 36000, cash: 200000, rule: '631' },
      renderInputs(s) {
        return `
          <div class="fg">
            <label>分配模型</label>
            <div class="seg">
              <button type="button" class="${s.rule === '631' ? 'active' : ''}" onclick="igSet('rule','631')">631 法則（穩健）</button>
              <button type="button" class="${s.rule === '532' ? 'active' : ''}" onclick="igSet('rule','532')">532 法則（進取）</button>
              <button type="button" class="${s.rule === '523' ? 'active' : ''}" onclick="igSet('rule','523')">523 法則（強儲蓄）</button>
            </div>
          </div>
          <div class="fg">
            <label>每月實領收入</label>
            <div class="iw"><input type="number" value="${s.income}" step="1000" oninput="igSet('income',+this.value)"><span class="sx">元</span></div>
            <div class="chips">
              <button type="button" class="chip" onclick="igSet('income',45000)">4.5萬</button>
              <button type="button" class="chip" onclick="igSet('income',60000)">6萬</button>
              <button type="button" class="chip" onclick="igSet('income',80000)">8萬</button>
              <button type="button" class="chip" onclick="igSet('income',120000)">12萬</button>
            </div>
          </div>
          <div class="fg">
            <label>目前每月生活開銷</label>
            <div class="iw"><input type="number" value="${s.expense}" step="1000" oninput="igSet('expense',+this.value)"><span class="sx">元</span></div>
          </div>
          <div class="fg">
            <label>手邊緊急預備金（活存／定存）</label>
            <div class="iw"><input type="number" value="${s.cash}" step="10000" oninput="igSet('cash',+this.value)"><span class="sx">元</span></div>
          </div>`;
      },
      compute(s) {
        const inc = Math.max(1, s.income || 0);
        const exp = Math.max(0, s.expense || 0);
        const cash = Math.max(0, s.cash || 0);
        const save = inc - exp;
        const saveRate = (save / inc) * 100;
        const emgMonths = exp > 0 ? cash / exp : 0;
        const targetEmg = exp * 6;
        const map = { '631': [60, 30, 10], '532': [50, 30, 20], '523': [50, 20, 30] };
        const [pLife, pInv, pRisk] = map[s.rule] || [60, 30, 10];
        let grade = '財務健康 A', tone = 'good';
        if (saveRate < 15 || emgMonths < 3) { grade = '需優先補強 C'; tone = 'bad'; }
        else if (saveRate < 25 || emgMonths < 6) { grade = '穩健成長 B'; tone = 'warn'; }
        return {
          heroLabel: '財務體檢評級',
          heroVal: `${grade}（儲蓄率 ${saveRate.toFixed(1)}%）`,
          heroSub: `每月可存 ${fmt(save)} 元｜緊急預備金可撐 ${emgMonths.toFixed(1)} 個月（建議至少 6 個月＝${fmtW(targetEmg)}）`,
          heroTone: tone,
          kpis: [
            { l: `建議生活上限 (${pLife}%)`, v: fmt(inc * pLife / 100) + ' 元' },
            { l: `建議投資理財 (${pInv}%)`, v: fmt(inc * pInv / 100) + ' 元', c: 'g' },
            { l: `建議風險保障 (${pRisk}%)`, v: fmt(inc * pRisk / 100) + ' 元', c: 'b' },
            { l: '緊急預備金缺口', v: cash >= targetEmg ? '已達標 ✓' : fmtW(targetEmg - cash), c: cash >= targetEmg ? 'g' : 'r' }
          ],
          bars: [
            { label: `生活 ${pLife}%`, pct: pLife, color: '#0066cc' },
            { label: `投資 ${pInv}%`, pct: pInv, color: '#00704a' },
            { label: `保障 ${pRisk}%`, pct: pRisk, color: '#b86b00' }
          ],
          advice: `依 <strong>${s.rule} 法則</strong>，每月生活費建議控制在 <strong>${fmt(inc * pLife / 100)} 元</strong>以內。${emgMonths < 6 ? `目前緊急預備金尚差 <strong>${fmtW(targetEmg - cash)}</strong>，建議先補滿 6 個月生活費再加大投資部位。` : '你的緊急預備金已達安全線，可將每月結餘系統化投入長期複利資產！'}`,
          storyTitle: '我的財務體檢結果',
          storyMetric: `${grade}`,
          storySub: `儲蓄率 ${saveRate.toFixed(1)}% · 預備金可撐 ${emgMonths.toFixed(1)} 個月`,
          storyBullets: [
            `每月結餘可投資：${fmt(Math.max(0, save))} 元`,
            `建議投資額度 (${pInv}%)：${fmt(inc * pInv / 100)} 元/月`,
            `緊急預備金目標：${fmtW(targetEmg)}`
          ]
        };
      }
    },

    /* 2. 複利與定期定額試算 */
    {
      id: 'compound',
      stage: 1,
      icon: '📈',
      badge: '熱門',
      title: '複利與定期定額試算',
      shortDesc: '每月存 1 萬，20 年變多少？同步算通膨折現後的真實購買力。',
      desc: '設定期初本金、每月定期定額與年化報酬率，同時看見名目資產與扣除通膨後的實質價值。',
      lineKeyword: '複利規劃',
      defaults: { init: 100000, monthly: 10000, years: 20, rate: 7, inflation: 2 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>期初本金</label><div class="iw"><input type="number" value="${s.init}" step="10000" oninput="igSet('init',+this.value)"><span class="sx">元</span></div></div>
            <div class="fg"><label>每月定期定額</label><div class="iw"><input type="number" value="${s.monthly}" step="1000" oninput="igSet('monthly',+this.value)"><span class="sx">元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>投資年期</label><div class="iw"><input type="number" value="${s.years}" min="1" max="50" oninput="igSet('years',+this.value)"><span class="sx">年</span></div></div>
            <div class="fg"><label>預估年化報酬率</label><div class="iw"><input type="number" value="${s.rate}" step="0.5" oninput="igSet('rate',+this.value)"><span class="sx">%</span></div></div>
          </div>
          <div class="fg">
            <label>預估年通膨率</label>
            <div class="iw"><input type="number" value="${s.inflation}" step="0.2" oninput="igSet('inflation',+this.value)"><span class="sx">%</span></div>
            <div class="chips">
              <button type="button" class="chip" onclick="igSet('rate',5)">穩健 5%</button>
              <button type="button" class="chip" onclick="igSet('rate',7)">大盤 7%</button>
              <button type="button" class="chip" onclick="igSet('rate',10)">積極 10%</button>
            </div>
          </div>`;
      },
      compute(s) {
        const init = Math.max(0, s.init || 0);
        const mo = Math.max(0, s.monthly || 0);
        const yrs = Math.max(1, Math.min(60, s.years || 20));
        const r = (s.rate || 0) / 100 / 12;
        const n = yrs * 12;
        const fv = r === 0 ? init + mo * n : init * Math.pow(1 + r, n) + mo * ((Math.pow(1 + r, n) - 1) / r);
        const principal = init + mo * n;
        const gain = fv - principal;
        const realFv = fv / Math.pow(1 + (s.inflation || 0) / 100, yrs);
        const pPct = fv > 0 ? Math.round(principal / fv * 100) : 100;
        return {
          heroLabel: `${yrs} 年後預估總資產`,
          heroVal: fmtW(fv),
          heroSub: `總投入本金 ${fmtW(principal)} ＋ 複利獲利 ${fmtW(gain)}（資產放大 ${(principal > 0 ? fv / principal : 0).toFixed(2)} 倍）`,
          heroTone: 'good',
          kpis: [
            { l: '累計投入本金', v: fmtW(principal) },
            { l: '複利滾出獲利', v: '+' + fmtW(gain), c: 'g' },
            { l: `扣除 ${s.inflation}% 通膨實質價值`, v: fmtW(realFv), c: 'b' },
            { l: '期滿若轉 6% 配息月領', v: fmt(fv * 0.06 / 12) + ' 元/月', c: 'g' }
          ],
          bars: [
            { label: `投入本金 ${pPct}%`, pct: pPct, color: '#0066cc' },
            { label: `複利獲利 ${100 - pPct}%`, pct: 100 - pPct, color: '#00704a' }
          ],
          advice: `時間是複利最大的槓桿！在 <strong>${s.rate}%</strong> 報酬下，你賺到的利息佔最終總資產的 <strong>${100 - pPct}%</strong>。但考量 ${s.inflation}% 通膨後，實質購買力相當於今天的 <strong>${fmtW(realFv)}</strong>，建議同步搭配抗通膨資產配置。`,
          storyTitle: `${yrs} 年複利試算結果`,
          storyMetric: fmtW(fv),
          storySub: `月存 ${fmt(mo)} 元 · 年化 ${s.rate}% · 放大 ${(principal > 0 ? fv / principal : 0).toFixed(1)} 倍`,
          storyBullets: [
            `總投入本金：${fmtW(principal)}`,
            `純複利獲利：+${fmtW(gain)}`,
            `扣通膨實質購買力：${fmtW(realFv)}`
          ]
        };
      }
    },

    /* 3. 購屋能力與租買划算比較器 */
    {
      id: 'house',
      stage: 1,
      icon: '🏠',
      badge: '熱門',
      title: '購屋能力與租買比較器',
      shortDesc: '月薪 X 萬買得起多少錢的房？同步比較 20 年租房投資 vs 買房。',
      desc: '依家庭月收入、頭期款預算與房貸負擔比，算出安全購屋總價上限，並對比「租房＋差額投資」的資產差異。',
      lineKeyword: '購屋規劃',
      defaults: { income: 100000, down: 250, ratio: 35, rate: 2.2, years: 30, rent: 22000, invRate: 6 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>家庭月收入</label><div class="iw"><input type="number" value="${s.income}" step="5000" oninput="igSet('income',+this.value)"><span class="sx">元</span></div></div>
            <div class="fg"><label>手邊自備款</label><div class="iw"><input type="number" value="${s.down}" step="10" oninput="igSet('down',+this.value)"><span class="sx">萬元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>房貸負擔比（建議≤35%）</label><div class="iw"><input type="number" value="${s.ratio}" min="10" max="60" oninput="igSet('ratio',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>房貸年利率 / 年期</label><div class="iw"><input type="number" value="${s.rate}" step="0.05" oninput="igSet('rate',+this.value)"><span class="sx">%</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>貸款年期</label><div class="iw"><input type="number" value="${s.years}" min="10" max="40" oninput="igSet('years',+this.value)"><span class="sx">年</span></div></div>
            <div class="fg"><label>同等級房屋月租金</label><div class="iw"><input type="number" value="${s.rent}" step="1000" oninput="igSet('rent',+this.value)"><span class="sx">元</span></div></div>
          </div>`;
      },
      compute(s) {
        const maxPay = (s.income || 0) * ((s.ratio || 35) / 100);
        const r = (s.rate || 2.2) / 100 / 12;
        const n = (s.years || 30) * 12;
        const maxLoan = r === 0 ? maxPay * n : maxPay * (1 - Math.pow(1 + r, -n)) / r;
        const downYuan = (s.down || 0) * 10000;
        const byIncomeTotal = maxLoan + downYuan;
        const byDownTotal = downYuan / 0.2; // 8成貸款上限
        const safePrice = Math.min(byIncomeTotal, byDownTotal);
        const actualLoan = Math.max(0, safePrice - downYuan);
        const actualPay = pmt(actualLoan, s.rate || 2.2, n);
        // 20年租房+投資 vs 買房(假設房價年漲2%)
        const yrs = 20;
        const houseVal20 = safePrice * Math.pow(1.02, yrs);
        const ri = (s.invRate || 6) / 100 / 12;
        const diffMo = Math.max(0, actualPay - (s.rent || 0));
        const rentInv20 = downYuan * Math.pow(1 + ri, yrs * 12) + (ri > 0 ? diffMo * ((Math.pow(1 + ri, yrs * 12) - 1) / ri) : diffMo * yrs * 12);
        const bottleneck = byDownTotal < byIncomeTotal ? '自備款（2 成頭期）' : '每月還款能力';
        return {
          heroLabel: '建議安全購屋總價上限',
          heroVal: fmtW(safePrice),
          heroSub: `目前限制門檻為「${bottleneck}」｜貸款 ${fmtW(actualLoan)}・月繳約 ${fmt(actualPay)} 元`,
          heroTone: 'default',
          kpis: [
            { l: '每月可負擔房貸上限', v: fmt(maxPay) + ' 元', c: 'b' },
            { l: '實際預估月房貸', v: fmt(actualPay) + ' 元' },
            { l: '20 年後房屋預估市值 (2%)', v: fmtW(houseVal20), c: 'g' },
            { l: '若改租屋＋差額 6% 投資', v: fmtW(rentInv20), c: 'b' }
          ],
          advice: `以家庭月收 <strong>${fmt(s.income)} 元</strong>與自備款 <strong>${s.down} 萬</strong>試算，安全購屋總價約 <strong>${fmtW(safePrice)}</strong>（別忘了另外預留總價 5%–10% 作為仲介費、稅費與裝潢現金）。`,
          storyTitle: '我的安全購屋能力試算',
          storyMetric: fmtW(safePrice),
          storySub: `月繳房貸約 ${fmt(actualPay)} 元（佔收入 ${((actualPay / Math.max(1, s.income)) * 100).toFixed(0)}%）`,
          storyBullets: [
            `頭期款自備：${s.down} 萬元`,
            `20 年房屋市值預估：${fmtW(houseVal20)}`,
            `改租屋＋差額投資：${fmtW(rentInv20)}`
          ]
        };
      }
    },

    /* 4. 債務整合與提前還款省息 */
    {
      id: 'debt',
      stage: 1,
      icon: '💳',
      title: '債務整合與提前還款試算',
      shortDesc: '高利信貸／卡債整合降息，或每月多還一點能省多少利息？',
      desc: '比較現有高利率債務與整合後低利率方案的月付金差距，幫你找出最省息的減債路徑。',
      lineKeyword: '債務健檢',
      defaults: { debtAmt: 80, oldRate: 8.5, newRate: 3.2, years: 7, extraPay: 3000 },
      renderInputs(s) {
        return `
          <div class="fg"><label>目前負債總金額</label><div class="iw"><input type="number" value="${s.debtAmt}" step="5" oninput="igSet('debtAmt',+this.value)"><span class="sx">萬元</span></div></div>
          <div class="row2">
            <div class="fg"><label>目前平均年利率</label><div class="iw"><input type="number" value="${s.oldRate}" step="0.2" oninput="igSet('oldRate',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>整合後目標利率</label><div class="iw"><input type="number" value="${s.newRate}" step="0.2" oninput="igSet('newRate',+this.value)"><span class="sx">%</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>還款年期</label><div class="iw"><input type="number" value="${s.years}" min="1" max="20" oninput="igSet('years',+this.value)"><span class="sx">年</span></div></div>
            <div class="fg"><label>每月額外多還（測提前還清）</label><div class="iw"><input type="number" value="${s.extraPay}" step="1000" oninput="igSet('extraPay',+this.value)"><span class="sx">元</span></div></div>
          </div>`;
      },
      compute(s) {
        const P = (s.debtAmt || 0) * 10000;
        const n = Math.max(12, (s.years || 7) * 12);
        const oldPay = pmt(P, s.oldRate || 0, n);
        const newPay = pmt(P, s.newRate || 0, n);
        const oldInt = oldPay * n - P;
        const newInt = newPay * n - P;
        const savedInt = Math.max(0, oldInt - newInt);
        // 模擬提前還款（在原利率下每月多還 extraPay）
        let bal = P, m = 0, r = (s.oldRate || 0) / 100 / 12;
        const payExtra = oldPay + Math.max(0, s.extraPay || 0);
        while (bal > 1 && m < n * 2) {
          bal = bal * (1 + r) - payExtra;
          m++;
        }
        const monthsSaved = Math.max(0, n - m);
        return {
          heroLabel: '整合降息總共可省下利息',
          heroVal: fmt(savedInt) + ' 元',
          heroSub: `每月還款由 ${fmt(oldPay)} 元降至 ${fmt(newPay)} 元，月省 ${fmt(Math.max(0, oldPay - newPay))} 元現金流`,
          heroTone: savedInt > 0 ? 'good' : 'default',
          kpis: [
            { l: '整合前月付金', v: fmt(oldPay) + ' 元', c: 'r' },
            { l: '整合後月付金', v: fmt(newPay) + ' 元', c: 'g' },
            { l: '若每月多還 ' + fmt(s.extraPay) + ' 元', v: `提早 ${monthsSaved} 個月還清`, c: 'b' },
            { l: '原方案總利息支出', v: fmt(oldInt) + ' 元', c: 'r' }
          ],
          advice: `利率超過 <strong>5% 以上</strong>的信貸或卡債，建議優先透過「債務整合」或「房屋增貸低利轉貸」降低利息成本，省下的月付金再轉入緊急預備金或複利投資。`,
          storyTitle: '債務整合省息試算',
          storyMetric: '省 ' + fmt(savedInt) + ' 元',
          storySub: `月付金減輕 ${fmt(Math.max(0, oldPay - newPay))} 元/月`,
          storyBullets: [
            `負債本金：${s.debtAmt} 萬元`,
            `利率優化：${s.oldRate}% → ${s.newRate}%`,
            `每月多還 ${fmt(s.extraPay)} 元可提早 ${monthsSaved} 個月清償`
          ]
        };
      }
    },

    /* 5. 被動收入目標反推器 */
    {
      id: 'passive',
      stage: 2,
      icon: '💰',
      badge: '熱門',
      title: '被動收入目標反推器',
      shortDesc: '想每月領 3 萬、5 萬配息，需要多少本金？現在開始存要幾年？',
      desc: '設定你的理想月配息目標與殖利率，直接反推所需總本金，以及靠定期定額達標需要的年數。',
      lineKeyword: '被動收入',
      defaults: { targetMo: 30000, yieldRate: 6, currentAsset: 50, monthlySave: 15000, growRate: 7 },
      renderInputs(s) {
        return `
          <div class="fg">
            <label>理想每月被動收入</label>
            <div class="iw"><input type="number" value="${s.targetMo}" step="5000" oninput="igSet('targetMo',+this.value)"><span class="sx">元/月</span></div>
            <div class="chips">
              <button type="button" class="chip" onclick="igSet('targetMo',20000)">月領 2萬</button>
              <button type="button" class="chip" onclick="igSet('targetMo',30000)">月領 3萬</button>
              <button type="button" class="chip" onclick="igSet('targetMo',50000)">月領 5萬</button>
              <button type="button" class="chip" onclick="igSet('targetMo',100000)">月領 10萬</button>
            </div>
          </div>
          <div class="row2">
            <div class="fg"><label>預估年配息率</label><div class="iw"><input type="number" value="${s.yieldRate}" step="0.5" oninput="igSet('yieldRate',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>目前已累積資產</label><div class="iw"><input type="number" value="${s.currentAsset}" step="10" oninput="igSet('currentAsset',+this.value)"><span class="sx">萬元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>每月可投入金額</label><div class="iw"><input type="number" value="${s.monthlySave}" step="2000" oninput="igSet('monthlySave',+this.value)"><span class="sx">元</span></div></div>
            <div class="fg"><label>累積期年化報酬率</label><div class="iw"><input type="number" value="${s.growRate}" step="0.5" oninput="igSet('growRate',+this.value)"><span class="sx">%</span></div></div>
          </div>`;
      },
      compute(s) {
        const y = Math.max(0.5, s.yieldRate || 6) / 100;
        const needCapital = ((s.targetMo || 0) * 12) / y;
        const cur = (s.currentAsset || 0) * 10000;
        const gap = Math.max(0, needCapital - cur);
        const r = (s.growRate || 7) / 100 / 12;
        const mo = Math.max(0, s.monthlySave || 0);
        let bal = cur, m = 0;
        while (bal < needCapital && m < 600) {
          bal = bal * (1 + r) + mo;
          m++;
        }
        const yrsNeed = m >= 600 ? '超過 50 年' : (m / 12).toFixed(1) + ' 年';
        const progress = Math.min(100, needCapital > 0 ? (cur / needCapital) * 100 : 100);
        return {
          heroLabel: `月領 ${fmt(s.targetMo)} 元所需本金`,
          heroVal: fmtW(needCapital),
          heroSub: `目前已達成 ${progress.toFixed(1)}%｜按目前速度約需 ${yrsNeed} 達標`,
          heroTone: progress >= 100 ? 'good' : 'default',
          kpis: [
            { l: '目標年配息總額', v: fmtW((s.targetMo || 0) * 12), c: 'g' },
            { l: '尚需累積資產缺口', v: fmtW(gap), c: gap > 0 ? 'b' : 'g' },
            { l: '預估達標時間', v: yrsNeed, c: 'b' },
            { l: '若配息率提升至 8% 只需', v: fmtW(((s.targetMo || 0) * 12) / 0.08), c: 'g' }
          ],
          bars: [
            { label: `已累積 ${progress.toFixed(0)}%`, pct: progress, color: '#00704a' },
            { label: `待努力 ${(100 - progress).toFixed(0)}%`, pct: 100 - progress, color: '#dfe6f0' }
          ],
          advice: `想靠 <strong>${s.yieldRate}%</strong> 配息達成月領 <strong>${fmt(s.targetMo)} 元</strong>，核心門檻是累積 <strong>${fmtW(needCapital)}</strong> 本金。若想大幅縮短達標年限，可評估「提升配息工具效率」或「善用低利房貸活絡資產」。`,
          storyTitle: `月領 ${fmt(s.targetMo)} 元被動收入計畫`,
          storyMetric: fmtW(needCapital),
          storySub: `預估 ${yrsNeed} 達標（目前進度 ${progress.toFixed(0)}%）`,
          storyBullets: [
            `配息率假設：年息 ${s.yieldRate}%`,
            `每月定期投入：${fmt(mo)} 元`,
            `目前已有資產：${s.currentAsset} 萬元`
          ]
        };
      }
    },

    /* 6. 房貸方案比較器 */
    {
      id: 'mortgage',
      stage: 2,
      icon: '🏦',
      title: '房貸方案比較器（含新青安）',
      shortDesc: '比較一般房貸 vs 新青安 40 年寬限期，或評估轉貸降息能省多少。',
      desc: '精算本息均攤、寬限期前後月付金變化，以及不同年期／利率對總利息的長期影響。',
      lineKeyword: '房貸比較',
      defaults: { loan: 1000, rateA: 2.2, yearsA: 30, graceA: 3, rateB: 1.775, yearsB: 40, graceB: 5 },
      renderInputs(s) {
        return `
          <div class="fg"><label>房貸總金額</label><div class="iw"><input type="number" value="${s.loan}" step="50" oninput="igSet('loan',+this.value)"><span class="sx">萬元</span></div></div>
          <div class="row2">
            <div class="fg"><label>方案 A 利率（一般）</label><div class="iw"><input type="number" value="${s.rateA}" step="0.05" oninput="igSet('rateA',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>方案 A 年期 / 寬限</label><div class="iw"><input type="number" value="${s.yearsA}" oninput="igSet('yearsA',+this.value)"><span class="sx">年</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>方案 B 利率（如新青安）</label><div class="iw"><input type="number" value="${s.rateB}" step="0.025" oninput="igSet('rateB',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>方案 B 年期</label><div class="iw"><input type="number" value="${s.yearsB}" oninput="igSet('yearsB',+this.value)"><span class="sx">年</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>方案 A 寬限期</label><div class="iw"><input type="number" value="${s.graceA}" min="0" max="10" oninput="igSet('graceA',+this.value)"><span class="sx">年</span></div></div>
            <div class="fg"><label>方案 B 寬限期</label><div class="iw"><input type="number" value="${s.graceB}" min="0" max="10" oninput="igSet('graceB',+this.value)"><span class="sx">年</span></div></div>
          </div>`;
      },
      compute(s) {
        const P = (s.loan || 0) * 10000;
        const calcPlan = (rate, yrs, grace) => {
          const n = Math.max(12, yrs * 12);
          const g = Math.min(n - 12, Math.max(0, grace * 12));
          const grPay = P * (rate / 100 / 12);
          const repPay = pmt(P, rate, n - g);
          const totalInt = grPay * g + repPay * (n - g) - P;
          return { grPay, repPay, totalInt };
        };
        const A = calcPlan(s.rateA, s.yearsA, s.graceA);
        const B = calcPlan(s.rateB, s.yearsB, s.graceB);
        const diffMo = A.repPay - B.repPay;
        return {
          heroLabel: '方案 B 還款期月繳（對比方案 A）',
          heroVal: fmt(B.repPay) + ' 元/月',
          heroSub: `方案 B 寬限期月繳 ${fmt(B.grPay)} 元｜還款期比方案 A ${diffMo >= 0 ? '每月少繳 ' + fmt(diffMo) : '每月多繳 ' + fmt(-diffMo)} 元`,
          heroTone: diffMo >= 0 ? 'good' : 'default',
          kpis: [
            { l: `方案 A 寬限 / 還款月繳`, v: `${fmt(A.grPay)} / ${fmt(A.repPay)}` },
            { l: `方案 B 寬限 / 還款月繳`, v: `${fmt(B.grPay)} / ${fmt(B.repPay)}`, c: 'b' },
            { l: '方案 A 總利息', v: fmtW(A.totalInt), c: 'r' },
            { l: '方案 B 總利息', v: fmtW(B.totalInt), c: 'r' }
          ],
          advice: `拉長年期與寬限期能大幅壓低每月現金流壓力，但總利息也會隨年期增加。關鍵在於：<strong>寬限期省下來的現金差額，是否有效投入高於房貸利率的理財工具</strong>（可進一步點「房貸配息試算器」精算）。`,
          storyTitle: `${s.loan} 萬房貸方案比較`,
          storyMetric: fmt(B.repPay) + ' 元/月',
          storySub: `方案 B (${s.yearsB}年 ${s.rateB}%) vs 方案 A (${s.yearsA}年 ${s.rateA}%)`,
          storyBullets: [
            `方案 A 還款期月繳：${fmt(A.repPay)} 元`,
            `方案 B 還款期月繳：${fmt(B.repPay)} 元`,
            `每月現金流差異：${fmt(Math.abs(diffMo))} 元`
          ]
        };
      }
    },

    /* 7. 子女教育金試算 */
    {
      id: 'education',
      stage: 2,
      icon: '🎓',
      title: '子女教育金試算器',
      shortDesc: '估算孩子從現在到大學／出國留學，加計學費通膨每月要存多少。',
      desc: '依孩子目前年齡、目標教育階段與預估投資報酬，反推現在起每月該幫孩子準備的教育基金。',
      lineKeyword: '教育金規劃',
      defaults: { childAge: 3, targetAge: 18, costNow: 150, inflation: 3, invRate: 6 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>孩子目前年齡</label><div class="iw"><input type="number" value="${s.childAge}" min="0" max="17" oninput="igSet('childAge',+this.value)"><span class="sx">歲</span></div></div>
            <div class="fg"><label>預計動用年齡（如上大學）</label><div class="iw"><input type="number" value="${s.targetAge}" min="1" max="25" oninput="igSet('targetAge',+this.value)"><span class="sx">歲</span></div></div>
          </div>
          <div class="fg">
            <label>以今日幣值估算所需學費總額</label>
            <div class="iw"><input type="number" value="${s.costNow}" step="10" oninput="igSet('costNow',+this.value)"><span class="sx">萬元</span></div>
            <div class="chips">
              <button type="button" class="chip" onclick="igSet('costNow',80)">公立大學 80萬</button>
              <button type="button" class="chip" onclick="igSet('costNow',150)">私立大學 150萬</button>
              <button type="button" class="chip" onclick="igSet('costNow',400)">歐美留學 400萬</button>
            </div>
          </div>
          <div class="row2">
            <div class="fg"><label>預估學費年通膨</label><div class="iw"><input type="number" value="${s.inflation}" step="0.5" oninput="igSet('inflation',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>教育金投資年化報酬</label><div class="iw"><input type="number" value="${s.invRate}" step="0.5" oninput="igSet('invRate',+this.value)"><span class="sx">%</span></div></div>
          </div>`;
      },
      compute(s) {
        const yrs = Math.max(1, (s.targetAge || 18) - (s.childAge || 0));
        const futureCost = (s.costNow || 0) * 10000 * Math.pow(1 + (s.inflation || 3) / 100, yrs);
        const r = (s.invRate || 6) / 100 / 12;
        const n = yrs * 12;
        const monthlyNeed = r === 0 ? futureCost / n : futureCost * r / (Math.pow(1 + r, n) - 1);
        const pureSave = futureCost / n;
        return {
          heroLabel: `現在起每月需存教育金`,
          heroVal: fmt(monthlyNeed) + ' 元/月',
          heroSub: `${yrs} 年後考量 ${s.inflation}% 學費通膨，實際需準備 ${fmtW(futureCost)}（比純定存月省 ${fmt(Math.max(0, pureSave - monthlyNeed))} 元）`,
          heroTone: 'default',
          kpis: [
            { l: '距離準備時間', v: yrs + ' 年', c: 'b' },
            { l: '計入通膨後目標總額', v: fmtW(futureCost), c: 'r' },
            { l: '靠複利每月需存', v: fmt(monthlyNeed) + ' 元', c: 'g' },
            { l: '若只放定存(0%)每月需存', v: fmt(pureSave) + ' 元' }
          ],
          advice: `教育金是<strong>剛性時間目標</strong>（孩子 18 歲就要用，無法延期）。建議趁早用「專款專用」帳戶累積，並隨孩子接近入學前 3 年逐步轉往穩健部位鎖定獲利。`,
          storyTitle: `子女教育金準備試算`,
          storyMetric: fmt(monthlyNeed) + ' 元/月',
          storySub: `${yrs} 年後準備 ${fmtW(futureCost)}（含 ${s.inflation}% 通膨）`,
          storyBullets: [
            `今日學費估算：${s.costNow} 萬元`,
            `複利報酬假設：年化 ${s.invRate}%`,
            `比單純存現金每月少存：${fmt(Math.max(0, pureSave - monthlyNeed))} 元`
          ]
        };
      }
    },

    /* 8. 家庭保障缺口快篩 */
    {
      id: 'insurance',
      stage: 2,
      icon: '🛡️',
      title: '家庭保障缺口快篩',
      shortDesc: '依房貸、家庭開銷與扶養責任，快速算出壽險與醫療保障安全額度。',
      desc: '用「雙十原則」與家庭責任法，檢視萬一發生風險時，家人能否維持 5–10 年安穩生活。',
      lineKeyword: '保單健診',
      defaults: { annualIncome: 100, mortgage: 800, familyExp: 50, yearsCover: 5, existingLife: 200 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>個人年收入</label><div class="iw"><input type="number" value="${s.annualIncome}" step="10" oninput="igSet('annualIncome',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>剩餘房貸與負債</label><div class="iw"><input type="number" value="${s.mortgage}" step="50" oninput="igSet('mortgage',+this.value)"><span class="sx">萬元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>家庭每年基本生活費</label><div class="iw"><input type="number" value="${s.familyExp}" step="5" oninput="igSet('familyExp',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>希望照顧家人年數</label><div class="iw"><input type="number" value="${s.yearsCover}" min="1" max="20" oninput="igSet('yearsCover',+this.value)"><span class="sx">年</span></div></div>
          </div>
          <div class="fg"><label>目前已有壽險保額</label><div class="iw"><input type="number" value="${s.existingLife}" step="50" oninput="igSet('existingLife',+this.value)"><span class="sx">萬元</span></div></div>`;
      },
      compute(s) {
        const needLife = ((s.mortgage || 0) + (s.familyExp || 0) * (s.yearsCover || 5)) * 10000;
        const exist = (s.existingLife || 0) * 10000;
        const gap = Math.max(0, needLife - exist);
        const budget = (s.annualIncome || 0) * 10000 * 0.1;
        const critNeed = (s.annualIncome || 0) * 10000 * 2;
        return {
          heroLabel: '建議補強之壽險責任缺口',
          heroVal: gap === 0 ? '保障充足 ✓' : fmtW(gap),
          heroSub: `總家庭責任額 ${fmtW(needLife)}（房貸 ${s.mortgage} 萬＋${s.yearsCover} 年生活費 ${s.familyExp * s.yearsCover} 萬）`,
          heroTone: gap === 0 ? 'good' : (gap > 500 * 10000 ? 'bad' : 'warn'),
          kpis: [
            { l: '總家庭責任保額', v: fmtW(needLife), c: 'b' },
            { l: '現有壽險保額', v: fmtW(exist) },
            { l: '建議重大傷病／防癌額度', v: fmtW(critNeed), c: 'a' },
            { l: '雙十原則年保費預算 (10%)', v: fmtW(budget) + '/年', c: 'g' }
          ],
          advice: `有房貸與家庭責任階段，最怕「保費花很多、保額卻不夠」。建議先用低保費高槓桿工具把 <strong>${fmtW(gap)}</strong> 責任缺口補齊，年保費原則上控制在年收入 10%（約 <strong>${fmtW(budget)}</strong>）內。`,
          storyTitle: '家庭保障責任缺口快篩',
          storyMetric: gap === 0 ? '保障充足 ✓' : '缺口 ' + fmtW(gap),
          storySub: `總責任額 ${fmtW(needLife)} · 建議年保費 ≤ ${fmtW(budget)}`,
          storyBullets: [
            `房貸與負債責任：${s.mortgage} 萬元`,
            `家人 ${s.yearsCover} 年生活備援：${s.familyExp * s.yearsCover} 萬元`,
            `重大傷病建議額度：${fmtW(critNeed)}`
          ]
        };
      }
    }
  );
})();
