/* 第三階（高階槓桿與退休規劃）＋ 第四階（傳承、不動產與稅務規劃）共 9 項試算工具 */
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
  const calcTierFee = (wan) => {
    if (wan < 200) return 5.0;
    if (wan < 500) return 4.0;
    if (wan < 1000) return 3.0;
    return 2.0;
  };

  window.IG_TOOLS.push(
    /* 9. 房貸配息套利快算器（串接完整專業版 calculator.html） */
    {
      id: 'loan-div',
      stage: 3,
      icon: '⚡',
      badge: '熱門',
      title: '房貸配息套利快算器',
      shortDesc: '30 秒快算低利房貸＋配息資產的每月淨現金流，並可直達完整專業版。',
      desc: '先用精簡版快速檢視「房貸月付 vs 每月配息」是否形成正現金流；若要算 20 年動態試算表與理財型回復方案，可一鍵進入完整版。',
      lineKeyword: '房貸配息',
      extraLink: { href: 'calculator.html', label: '開啟完整專業版（含 20 年試算表＆互動問答）→' },
      defaults: { loan: 1000, loanRate: 2.2, years: 20, mode: 'financial', divYield: 9, reservePct: 15 },
      renderInputs(s) {
        return `
          <div class="fg">
            <label>房貸類型</label>
            <div class="seg">
              <button type="button" class="${s.mode === 'normal' ? 'active' : ''}" onclick="igSet('mode','normal')">一般型（本利攤還）</button>
              <button type="button" class="${s.mode === 'financial' ? 'active' : ''}" onclick="igSet('mode','financial')">理財型（只繳息）</button>
            </div>
          </div>
          <div class="row2">
            <div class="fg"><label>房貸配置總額</label><div class="iw"><input type="number" value="${s.loan}" step="50" oninput="igSet('loan',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>房貸年利率</label><div class="iw"><input type="number" value="${s.loanRate}" step="0.05" oninput="igSet('loanRate',+this.value)"><span class="sx">%</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>貸款年期</label><div class="iw"><input type="number" value="${s.years}" min="5" max="40" oninput="igSet('years',+this.value)"><span class="sx">年</span></div></div>
            <div class="fg"><label>預留現金部位比例</label><div class="iw"><input type="number" value="${s.reservePct}" min="0" max="50" oninput="igSet('reservePct',+this.value)"><span class="sx">%</span></div></div>
          </div>
          <div class="fg">
            <label>配息型預估年殖利率</label>
            <div class="iw"><input type="number" value="${s.divYield}" step="0.5" oninput="igSet('divYield',+this.value)"><span class="sx">%</span></div>
            <div class="hint">已自動依投資部位級距扣除進場手續費（&lt;200萬 5%｜200–500萬 4%｜500–1000萬 3%｜≥1000萬 2%）</div>
          </div>`;
      },
      compute(s) {
        const LA = (s.loan || 0) * 10000;
        const resv = LA * ((s.reservePct || 0) / 100);
        const grossInv = Math.max(0, LA - resv);
        const feeRate = calcTierFee(grossInv / 10000);
        const netInv = grossInv * (1 - feeRate / 100);
        const moDiv = netInv * ((s.divYield || 0) / 100) / 12;
        const moLoan = s.mode === 'financial'
          ? LA * ((s.loanRate || 0) / 100) / 12
          : pmt(LA, s.loanRate || 0, (s.years || 20) * 12);
        const netFlow = moDiv - moLoan;
        const beYield = netInv > 0 ? (moLoan * 12 / netInv) * 100 : 0;
        return {
          heroLabel: '每月淨現金流（配息 − 房貸）',
          heroVal: (netFlow >= 0 ? '+' : '') + fmt(netFlow) + ' 元/月',
          heroSub: `每月配息 ${fmt(moDiv)} 元 − 房貸月繳 ${fmt(moLoan)} 元｜年化淨現金流 ${netFlow >= 0 ? '+' : ''}${fmtW(netFlow * 12)}`,
          heroTone: netFlow >= 0 ? 'good' : 'bad',
          kpis: [
            { l: `實投本金（扣 ${feeRate}% 手續費）`, v: fmtW(netInv), c: 'b' },
            { l: '預留現金安全部位', v: fmtW(resv), c: 'a' },
            { l: '損益平衡殖利率', v: beYield.toFixed(2) + '%', c: 'b' },
            { l: '目前殖利率安全邊際', v: ((s.divYield || 0) - beYield >= 0 ? '+' : '') + ((s.divYield || 0) - beYield).toFixed(2) + '%', c: (s.divYield || 0) >= beYield ? 'g' : 'r' }
          ],
          advice: `這是精簡快算版。想進一步試算<strong>「大筆回流成長型（20 年後用成長部位一次還清房貸）」</strong>、壓力測試與完整 20 年動態報表，請點擊下方按鈕進入完整專業版試算器！`,
          storyTitle: '房貸配息現金流快算',
          storyMetric: (netFlow >= 0 ? '+' : '') + fmt(netFlow) + ' 元/月',
          storySub: `${s.loan} 萬${s.mode === 'financial' ? '理財型' : '一般型'} (${s.loanRate}%) × 年息 ${s.divYield}%`,
          storyBullets: [
            `每月配息現金流：${fmt(moDiv)} 元`,
            `每月房貸支出：${fmt(moLoan)} 元`,
            `損益平衡點殖利率：${beYield.toFixed(2)}%`
          ]
        };
      }
    },

    /* 10. 退休金缺口試算器 */
    {
      id: 'retire',
      stage: 3,
      icon: '🏖️',
      badge: '熱門',
      title: '退休金缺口試算器',
      shortDesc: '算「勞保＋勞退」vs「通膨後理想退休花費」，看退休前還差多少錢。',
      desc: '納入通膨與平均餘命，精算出退休當下應備總資產、政府退休金可覆蓋比例，以及現在起每月該存多少。',
      lineKeyword: '退休規劃',
      defaults: { age: 35, retireAge: 65, lifeAge: 88, moSpendNow: 45000, pensionMo: 24000, curSave: 100, inflation: 2, invRate: 6 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>目前年齡</label><div class="iw"><input type="number" value="${s.age}" min="20" max="75" oninput="igSet('age',+this.value)"><span class="sx">歲</span></div></div>
            <div class="fg"><label>預計退休年齡</label><div class="iw"><input type="number" value="${s.retireAge}" min="35" max="80" oninput="igSet('retireAge',+this.value)"><span class="sx">歲</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>理想退休月花費（今日幣值）</label><div class="iw"><input type="number" value="${s.moSpendNow}" step="5000" oninput="igSet('moSpendNow',+this.value)"><span class="sx">元</span></div></div>
            <div class="fg"><label>預估勞保＋勞退月領</label><div class="iw"><input type="number" value="${s.pensionMo}" step="2000" oninput="igSet('pensionMo',+this.value)"><span class="sx">元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>目前已備退休資產</label><div class="iw"><input type="number" value="${s.curSave}" step="20" oninput="igSet('curSave',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>退休前投資年化報酬</label><div class="iw"><input type="number" value="${s.invRate}" step="0.5" oninput="igSet('invRate',+this.value)"><span class="sx">%</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>預估活到幾歲</label><div class="iw"><input type="number" value="${s.lifeAge}" min="70" max="105" oninput="igSet('lifeAge',+this.value)"><span class="sx">歲</span></div></div>
            <div class="fg"><label>預估年通膨率</label><div class="iw"><input type="number" value="${s.inflation}" step="0.2" oninput="igSet('inflation',+this.value)"><span class="sx">%</span></div></div>
          </div>`;
      },
      compute(s) {
        const yrsToRet = Math.max(1, (s.retireAge || 65) - (s.age || 35));
        const retYrs = Math.max(5, (s.lifeAge || 88) - (s.retireAge || 65));
        const infFactor = Math.pow(1 + (s.inflation || 2) / 100, yrsToRet);
        const futureMoSpend = (s.moSpendNow || 0) * infFactor;
        const moGap = Math.max(0, futureMoSpend - (s.pensionMo || 0));
        // 退休後假設以 4% 實質提領（或折現支應 retYrs 年）
        const totalNeed = moGap * 12 * retYrs;
        const curFv = (s.curSave || 0) * 10000 * Math.pow(1 + (s.invRate || 6) / 100, yrsToRet);
        const finalGap = Math.max(0, totalNeed - curFv);
        const r = (s.invRate || 6) / 100 / 12;
        const n = yrsToRet * 12;
        const monthlyNeed = finalGap <= 0 ? 0 : (r === 0 ? finalGap / n : finalGap * r / (Math.pow(1 + r, n) - 1));
        return {
          heroLabel: `${s.retireAge} 歲退休時的自備資產缺口`,
          heroVal: finalGap === 0 ? '已達標 ✓' : fmtW(finalGap),
          heroSub: `計入 ${s.inflation}% 通膨後，${s.retireAge} 歲每月實際需 ${fmt(futureMoSpend)} 元（扣勞保勞退後每月差 ${fmt(moGap)} 元）`,
          heroTone: finalGap === 0 ? 'good' : (monthlyNeed > 30000 ? 'bad' : 'warn'),
          kpis: [
            { l: '現在起每月需存退休金', v: fmt(monthlyNeed) + ' 元/月', c: 'b' },
            { l: `退休 ${retYrs} 年自備總需求`, v: fmtW(totalNeed), c: 'r' },
            { l: '現有資產複利至退休', v: fmtW(curFv), c: 'g' },
            { l: '政府退休金覆蓋率', v: (futureMoSpend > 0 ? Math.min(100, (s.pensionMo / futureMoSpend) * 100) : 0).toFixed(0) + '%' }
          ],
          advice: `通膨是退休最大隱形殺手：今天 <strong>${fmt(s.moSpendNow)} 元</strong>的生活水準，${yrsToRet} 年後需要 <strong>${fmt(futureMoSpend)} 元</strong>。越早啟動每月 <strong>${fmt(monthlyNeed)} 元</strong>的長期複利或配息資產累積，退休現金流越穩健。`,
          storyTitle: `${s.retireAge} 歲退休金缺口體檢`,
          storyMetric: finalGap === 0 ? '退休已達標 ✓' : '缺口 ' + fmtW(finalGap),
          storySub: `現在起每月需存 ${fmt(monthlyNeed)} 元（距離退休 ${yrsToRet} 年）`,
          storyBullets: [
            `通膨後退休月花費：${fmt(futureMoSpend)} 元`,
            `勞保＋勞退預估：${fmt(s.pensionMo)} 元/月`,
            `現有資產滾存至退休：${fmtW(curFv)}`
          ]
        };
      }
    },

    /* 11. FIRE 財務自由進度計算機 */
    {
      id: 'fire',
      stage: 3,
      icon: '🔥',
      title: 'FIRE 財務自由進度計算機',
      shortDesc: '套用 4% 法則，測出你幾歲可以提早退休（Lean / Regular / Fat FIRE）。',
      desc: '輸入目前年齡、年支出與每年儲蓄額，算出達成 25 倍年支出的財務自由年齡。',
      lineKeyword: 'FIRE規劃',
      defaults: { age: 30, annualExp: 60, curAsset: 120, annualSave: 36, rate: 7, swr: 4 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>目前年齡</label><div class="iw"><input type="number" value="${s.age}" min="18" max="70" oninput="igSet('age',+this.value)"><span class="sx">歲</span></div></div>
            <div class="fg"><label>每年生活總支出</label><div class="iw"><input type="number" value="${s.annualExp}" step="5" oninput="igSet('annualExp',+this.value)"><span class="sx">萬元/年</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>目前已投資資產</label><div class="iw"><input type="number" value="${s.curAsset}" step="10" oninput="igSet('curAsset',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>每年可新增投入金額</label><div class="iw"><input type="number" value="${s.annualSave}" step="5" oninput="igSet('annualSave',+this.value)"><span class="sx">萬元/年</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>投資年化報酬率</label><div class="iw"><input type="number" value="${s.rate}" step="0.5" oninput="igSet('rate',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>安全提領率（預設 4%）</label><div class="iw"><input type="number" value="${s.swr}" step="0.2" oninput="igSet('swr',+this.value)"><span class="sx">%</span></div></div>
          </div>`;
      },
      compute(s) {
        const expY = (s.annualExp || 60) * 10000;
        const swr = Math.max(2, s.swr || 4) / 100;
        const fireNum = expY / swr;
        const leanNum = fireNum * 0.75;
        const fatNum = fireNum * 1.5;
        let bal = (s.curAsset || 0) * 10000, yrs = 0;
        const r = (s.rate || 7) / 100;
        const add = (s.annualSave || 0) * 10000;
        while (bal < fireNum && yrs < 60) {
          bal = bal * (1 + r) + add;
          yrs++;
        }
        const fireAge = yrs >= 60 ? '超過 90 歲' : `${(s.age || 30) + yrs} 歲（再 ${yrs} 年）`;
        const pct = Math.min(100, fireNum > 0 ? (((s.curAsset || 0) * 10000) / fireNum) * 100 : 100);
        return {
          heroLabel: '預計達成 FIRE 財務自由年齡',
          heroVal: fireAge,
          heroSub: `Regular FIRE 目標資產 ${fmtW(fireNum)}（已完成 ${pct.toFixed(1)}%）`,
          heroTone: yrs <= 15 ? 'good' : 'default',
          kpis: [
            { l: 'Lean FIRE（簡約 75%）', v: fmtW(leanNum), c: 'g' },
            { l: 'Regular FIRE（標準 100%）', v: fmtW(fireNum), c: 'b' },
            { l: 'Fat FIRE（寬裕 150%）', v: fmtW(fatNum), c: 'a' },
            { l: '達標後每年可安全提領', v: fmtW(expY) + '/年', c: 'g' }
          ],
          bars: [
            { label: `目前進度 ${pct.toFixed(0)}%`, pct: pct, color: '#0066cc' },
            { label: `剩餘距離 ${(100 - pct).toFixed(0)}%`, pct: 100 - pct, color: '#dfe6f0' }
          ],
          advice: `決定 FIRE 速度的兩大引擎是「<strong>年儲蓄率</strong>」與「<strong>資產複利效率</strong>」。每年只要多投入 10 萬元或將報酬率提升 1–2%，達標年齡就能提前 3–5 年！`,
          storyTitle: '我的 FIRE 財務自由計算',
          storyMetric: fireAge,
          storySub: `目標資產 ${fmtW(fireNum)}（已完成 ${pct.toFixed(0)}%）`,
          storyBullets: [
            `目前年生活費基準：${s.annualExp} 萬元`,
            `每年新增投入：${s.annualSave} 萬元`,
            `Fat FIRE 寬裕版目標：${fmtW(fatNum)}`
          ]
        };
      }
    },

    /* 12. 美元／外幣資產匯率敏感度試算 */
    {
      id: 'fx',
      stage: 3,
      icon: '💵',
      title: '美元資產匯率敏感度試算',
      shortDesc: '買美元保單／美債／美元配息，台幣升貶值對實質台幣報酬影響多大？',
      desc: '輸入投入台幣本金、進場匯率、預估美元年化報酬與未來匯率情境，立刻看出「匯差 vs 利差」的損益平衡匯率。',
      lineKeyword: '美元配置',
      defaults: { twdAmt: 300, fxIn: 32.0, usdRate: 5.0, years: 10, fxOut: 30.0 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>投入台幣金額</label><div class="iw"><input type="number" value="${s.twdAmt}" step="10" oninput="igSet('twdAmt',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>進場換匯匯率（USD/TWD）</label><div class="iw"><input type="number" value="${s.fxIn}" step="0.2" oninput="igSet('fxIn',+this.value)"><span class="sx">元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>美元資產年化報酬 / 宣告利率</label><div class="iw"><input type="number" value="${s.usdRate}" step="0.2" oninput="igSet('usdRate',+this.value)"><span class="sx">%</span></div></div>
            <div class="fg"><label>預計持有年期</label><div class="iw"><input type="number" value="${s.years}" min="1" max="30" oninput="igSet('years',+this.value)"><span class="sx">年</span></div></div>
          </div>
          <div class="fg">
            <label>情境模擬：期滿換回台幣匯率</label>
            <div class="iw"><input type="number" value="${s.fxOut}" step="0.2" oninput="igSet('fxOut',+this.value)"><span class="sx">元</span></div>
            <div class="chips">
              <button type="button" class="chip" onclick="igSet('fxOut',28)">強台幣 28</button>
              <button type="button" class="chip" onclick="igSet('fxOut',30)">中性 30</button>
              <button type="button" class="chip" onclick="igSet('fxOut',32)">持平 32</button>
              <button type="button" class="chip" onclick="igSet('fxOut',34)">強美元 34</button>
            </div>
          </div>`;
      },
      compute(s) {
        const twdIn = (s.twdAmt || 0) * 10000;
        const fxIn = Math.max(1, s.fxIn || 32);
        const fxOut = Math.max(1, s.fxOut || 30);
        const yrs = Math.max(1, s.years || 10);
        const usdIn = twdIn / fxIn;
        const usdEnd = usdIn * Math.pow(1 + (s.usdRate || 0) / 100, yrs);
        const twdEnd = usdEnd * fxOut;
        const netTwd = twdEnd - twdIn;
        const cagrTwd = twdIn > 0 ? (Math.pow(twdEnd / twdIn, 1 / yrs) - 1) * 100 : 0;
        const beFx = usdEnd > 0 ? twdIn / usdEnd : 0;
        return {
          heroLabel: `期滿匯率 ${fxOut} 時，換回台幣總值`,
          heroVal: fmtW(twdEnd),
          heroSub: `台幣淨損益 ${netTwd >= 0 ? '+' : ''}${fmtW(netTwd)}（折合台幣實質年化 ${cagrTwd.toFixed(2)}%）`,
          heroTone: netTwd >= 0 ? 'good' : 'bad',
          kpis: [
            { l: '期初換得美元本金', v: 'US$ ' + fmt(usdIn) },
            { l: `${yrs} 年後美元總值`, v: 'US$ ' + fmt(usdEnd), c: 'g' },
            { l: '不虧損之保本匯率底線', v: beFx.toFixed(2) + ' 元', c: 'b' },
            { l: '匯率承受跌幅空間', v: (((beFx - fxIn) / fxIn) * 100).toFixed(1) + '%', c: 'g' }
          ],
          advice: `只要持有時間夠長，複利會大幅墊高匯率防禦力！在美元年化 <strong>${s.usdRate}%</strong> 持有 <strong>${yrs} 年</strong>下，匯率就算跌到 <strong>${beFx.toFixed(2)} 元</strong>依然不虧台幣本金；且期滿也可保留美元原幣使用或等匯率佳時再換回。`,
          storyTitle: `美元資產 ${yrs} 年匯率壓力試算`,
          storyMetric: fmtW(twdEnd),
          storySub: `保本匯率底線 ${beFx.toFixed(2)}（台幣實質年化 ${cagrTwd.toFixed(1)}%）`,
          storyBullets: [
            `投入 ${s.twdAmt} 萬台幣（進場 ${fxIn} → 期滿 ${fxOut}）`,
            `美元期滿總值：US$ ${fmt(usdEnd)}`,
            `台幣實質淨獲利：${netTwd >= 0 ? '+' : ''}${fmtW(netTwd)}`
          ]
        };
      }
    },

    /* 13. 遺產稅試算器（最新免稅額 1,333 萬） */
    {
      id: 'estate',
      stage: 4,
      icon: '🏛️',
      badge: '熱門',
      title: '遺產稅試算與預留稅源',
      shortDesc: '套用最新免稅額 1,333 萬與累進稅率 10%/15%/20%，算出預估遺產稅。',
      desc: '依台灣最新遺產稅免稅額與扣除額標準，估算未來繼承時須準備的現金稅源，避免因沒現金繳稅而被迫賤賣不動產。',
      lineKeyword: '遺產稅傳承',
      defaults: { totalEstate: 6000, hasSpouse: 1, children: 2, parents: 0, debt: 500 },
      renderInputs(s) {
        return `
          <div class="fg">
            <label>預估遺產總額（不動產現值＋金融資產＋現金）</label>
            <div class="iw"><input type="number" value="${s.totalEstate}" step="200" oninput="igSet('totalEstate',+this.value)"><span class="sx">萬元</span></div>
            <div class="chips">
              <button type="button" class="chip" onclick="igSet('totalEstate',3000)">3,000萬</button>
              <button type="button" class="chip" onclick="igSet('totalEstate',6000)">6,000萬</button>
              <button type="button" class="chip" onclick="igSet('totalEstate',10000)">1 億</button>
              <button type="button" class="chip" onclick="igSet('totalEstate',20000)">2 億</button>
            </div>
          </div>
          <div class="fg">
            <label>是否有配偶（配偶扣除額 553 萬）</label>
            <div class="seg">
              <button type="button" class="${s.hasSpouse === 1 ? 'active' : ''}" onclick="igSet('hasSpouse',1)">有配偶（+553萬）</button>
              <button type="button" class="${s.hasSpouse === 0 ? 'active' : ''}" onclick="igSet('hasSpouse',0)">無配偶</button>
            </div>
          </div>
          <div class="row2">
            <div class="fg"><label>成年子女人數（56萬/人）</label><div class="iw"><input type="number" value="${s.children}" min="0" max="10" oninput="igSet('children',+this.value)"><span class="sx">人</span></div></div>
            <div class="fg"><label>健在父母人數（138萬/人）</label><div class="iw"><input type="number" value="${s.parents}" min="0" max="2" oninput="igSet('parents',+this.value)"><span class="sx">人</span></div></div>
          </div>
          <div class="fg"><label>未償債務（如剩餘房貸）</label><div class="iw"><input type="number" value="${s.debt}" step="100" oninput="igSet('debt',+this.value)"><span class="sx">萬元</span></div></div>`;
      },
      compute(s) {
        const gross = (s.totalEstate || 0) * 10000;
        const exempt = 1333 * 10000; // 免稅額 1,333 萬
        const spouseDed = (s.hasSpouse ? 553 : 0) * 10000;
        const childDed = Math.max(0, s.children || 0) * 56 * 10000;
        const parentDed = Math.max(0, s.parents || 0) * 138 * 10000;
        const funeralDed = 138 * 10000; // 喪葬費 138 萬
        const debtDed = Math.max(0, s.debt || 0) * 10000;
        const totalDed = exempt + spouseDed + childDed + parentDed + funeralDed + debtDed;
        const netTaxable = Math.max(0, gross - totalDed);
        // 2025/2026 遺產稅級距：5,621萬以下 10%、5,621萬~1億1,242萬 15%、超過 20%
        const b1 = 5621 * 10000, b2 = 11242 * 10000;
        let tax = 0, topRate = '0%';
        if (netTaxable > 0) {
          if (netTaxable <= b1) { tax = netTaxable * 0.10; topRate = '10%'; }
          else if (netTaxable <= b2) { tax = b1 * 0.10 + (netTaxable - b1) * 0.15; topRate = '15%'; }
          else { tax = b1 * 0.10 + (b2 - b1) * 0.15 + (netTaxable - b2) * 0.20; topRate = '20%'; }
        }
        return {
          heroLabel: '預估應納遺產稅額（建議預留現金稅源）',
          heroVal: tax === 0 ? '免稅（0 元）✓' : fmtW(tax),
          heroSub: `課稅遺產淨額 ${fmtW(netTaxable)}｜適用最高邊際稅率 ${topRate}`,
          heroTone: tax === 0 ? 'good' : (tax >= 500 * 10000 ? 'bad' : 'warn'),
          kpis: [
            { l: '免稅額＋各項扣除額合計', v: fmtW(totalDed), c: 'g' },
            { l: '課稅遺產淨額', v: fmtW(netTaxable), c: 'b' },
            { l: '適用最高邊際稅率', v: topRate, c: tax > 0 ? 'r' : 'g' },
            { l: '建議透過保單預留稅源', v: fmtW(tax), c: 'a' }
          ],
          advice: `遺產稅必須在 <strong>6 個月內以現金繳清</strong>才能辦理過戶。若資產多數集中於不動產，建議提早透過「指定受益人壽險預留稅源」或「分年免稅贈與」降低繼承人負擔（並留意保險實質課稅原則）。`,
          storyTitle: '遺產稅預留稅源試算',
          storyMetric: tax === 0 ? '免稅 0 元 ✓' : fmtW(tax),
          storySub: `遺產總額 ${s.totalEstate} 萬 · 邊際稅率 ${topRate}`,
          storyBullets: [
            `免稅額＋扣除額合計：${fmtW(totalDed)}`,
            `課稅遺產淨額：${fmtW(netTaxable)}`,
            `繼承過戶須備現金稅源：${fmtW(tax)}`
          ]
        };
      }
    },

    /* 14. 贈與稅與分年移轉省稅規劃 */
    {
      id: 'gift',
      stage: 4,
      icon: '🎁',
      title: '贈與稅與分年移轉省稅規劃',
      shortDesc: '善用每人每年 244 萬（夫妻 488 萬）免稅額，算分年移轉能省多少稅。',
      desc: '比較「單年一次贈與」與「善用夫妻免稅額分年贈與」的稅負差距，幫你合法節稅完成資產移轉。',
      lineKeyword: '分年贈與',
      defaults: { totalGift: 3000, couple: 2, wedding: 0 },
      renderInputs(s) {
        return `
          <div class="fg">
            <label>預計移轉給子女之總資產</label>
            <div class="iw"><input type="number" value="${s.totalGift}" step="100" oninput="igSet('totalGift',+this.value)"><span class="sx">萬元</span></div>
          </div>
          <div class="fg">
            <label>贈與人（每人每年免稅額 244 萬）</label>
            <div class="seg">
              <button type="button" class="${s.couple === 1 ? 'active' : ''}" onclick="igSet('couple',1)">單方（244萬/年）</button>
              <button type="button" class="${s.couple === 2 ? 'active' : ''}" onclick="igSet('couple',2)">夫妻共同（488萬/年）</button>
            </div>
          </div>
          <div class="fg">
            <label>子女婚嫁贈與人數（父母各加 100 萬免稅額）</label>
            <div class="iw"><input type="number" value="${s.wedding}" min="0" max="5" oninput="igSet('wedding',+this.value)"><span class="sx">人</span></div>
          </div>`;
      },
      compute(s) {
        const total = (s.totalGift || 0) * 10000;
        const annualExempt = (s.couple || 1) * 244 * 10000;
        const weddingExempt = (s.wedding || 0) * (s.couple || 1) * 100 * 10000;
        const oneShotNet = Math.max(0, total - annualExempt - weddingExempt);
        // 贈與稅級距（最新調整後約 2,811萬以下 10%、2,811~5,621萬 15%、超過 20%）
        const g1 = 2811 * 10000, g2 = 5621 * 10000;
        let oneShotTax = 0;
        if (oneShotNet <= g1) oneShotTax = oneShotNet * 0.10;
        else if (oneShotNet <= g2) oneShotTax = g1 * 0.10 + (oneShotNet - g1) * 0.15;
        else oneShotTax = g1 * 0.10 + (g2 - g1) * 0.15 + (oneShotNet - g2) * 0.20;

        const remainAfterWed = Math.max(0, total - weddingExempt);
        const yrsZeroTax = Math.ceil(remainAfterWed / annualExempt);
        return {
          heroLabel: '改採分年免稅贈與，最多可省稅',
          heroVal: fmtW(oneShotTax),
          heroSub: `單年一次贈與需繳稅 ${fmtW(oneShotTax)}｜分 ${yrsZeroTax} 年移轉可達成「完全 0 元贈與稅」`,
          heroTone: oneShotTax > 0 ? 'good' : 'default',
          kpis: [
            { l: '每年合法免稅額度', v: fmtW(annualExempt) + '/年', c: 'g' },
            { l: '婚嫁額外免稅額', v: fmtW(weddingExempt) },
            { l: '完全免稅移轉所需年數', v: yrsZeroTax + ' 年', c: 'b' },
            { l: '一次移轉原應納贈與稅', v: fmtW(oneShotTax), c: 'r' }
          ],
          advice: `傳承最怕臨時抱佛腳！提早啟動每年 <strong>${fmtW(annualExempt)}</strong> 免稅移轉（可搭配子女保單或專戶管理，避免子女提早亂花），<strong>${yrsZeroTax} 年</strong>即可無稅移轉 <strong>${s.totalGift} 萬</strong>，直接替家族省下 <strong>${fmtW(oneShotTax)}</strong> 稅金。`,
          storyTitle: '分年免稅贈與省稅試算',
          storyMetric: '省稅 ' + fmtW(oneShotTax),
          storySub: `移轉 ${s.totalGift} 萬 · 分 ${yrsZeroTax} 年完全免稅`,
          storyBullets: [
            `每年可用免稅額：${fmtW(annualExempt)}`,
            `單年一次贈與稅金：${fmtW(oneShotTax)}`,
            `分年移轉合法稅金：0 元`
          ]
        };
      }
    },

    /* 15. 房地合一稅 2.0 試算 */
    {
      id: 'house-tax',
      stage: 4,
      icon: '🏘️',
      title: '房地合一稅 2.0 試算器',
      shortDesc: '精算持有年限 45% / 35% / 20% / 15% 稅率與自用住宅 400 萬免稅優惠。',
      desc: '賣房前先算清楚！自動套用持有年限對應稅率與自用滿 6 年 400 萬免稅額＋10% 優惠稅率。',
      lineKeyword: '房地合一稅',
      defaults: { sellPrice: 2000, buyPrice: 1400, costs: 120, landInc: 80, holdYears: '5to10', selfUse6: 0 },
      renderInputs(s) {
        return `
          <div class="row2">
            <div class="fg"><label>預計成交總價</label><div class="iw"><input type="number" value="${s.sellPrice}" step="50" oninput="igSet('sellPrice',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>當初取得成本</label><div class="iw"><input type="number" value="${s.buyPrice}" step="50" oninput="igSet('buyPrice',+this.value)"><span class="sx">萬元</span></div></div>
          </div>
          <div class="row2">
            <div class="fg"><label>可扣除費用（仲介/裝潢等）</label><div class="iw"><input type="number" value="${s.costs}" step="10" oninput="igSet('costs',+this.value)"><span class="sx">萬元</span></div></div>
            <div class="fg"><label>土地漲價總數額</label><div class="iw"><input type="number" value="${s.landInc}" step="10" oninput="igSet('landInc',+this.value)"><span class="sx">萬元</span></div></div>
          </div>
          <div class="fg">
            <label>持有期間</label>
            <div class="iw">
              <select onchange="igSet('holdYears',this.value)">
                <option value="u2" ${s.holdYears === 'u2' ? 'selected' : ''}>2 年以內（稅率 45%）</option>
                <option value="2to5" ${s.holdYears === '2to5' ? 'selected' : ''}>超過 2 年、未逾 5 年（稅率 35%）</option>
                <option value="5to10" ${s.holdYears === '5to10' ? 'selected' : ''}>超過 5 年、未逾 10 年（稅率 20%）</option>
                <option value="o10" ${s.holdYears === 'o10' ? 'selected' : ''}>超過 10 年（稅率 15%）</option>
              </select>
            </div>
          </div>
          <div class="fg">
            <label>是否符合「自用住宅設籍滿 6 年」優惠？</label>
            <div class="seg">
              <button type="button" class="${s.selfUse6 === 0 ? 'active' : ''}" onclick="igSet('selfUse6',0)">一般非自住</button>
              <button type="button" class="${s.selfUse6 === 1 ? 'active' : ''}" onclick="igSet('selfUse6',1)">自住滿 6 年（400萬免稅＋10%）</button>
            </div>
          </div>`;
      },
      compute(s) {
        const profit = Math.max(0, ((s.sellPrice || 0) - (s.buyPrice || 0) - (s.costs || 0) - (s.landInc || 0)) * 10000);
        const rateMap = { u2: 0.45, '2to5': 0.35, '5to10': 0.20, o10: 0.15 };
        const stdRate = rateMap[s.holdYears] || 0.20;
        let tax = 0, usedRateTxt = `${Math.round(stdRate * 100)}%`;
        const selfTax = Math.max(0, profit - 400 * 10000) * 0.10;
        if (s.selfUse6) {
          tax = selfTax;
          usedRateTxt = '10%（含 400 萬免稅）';
        } else {
          tax = profit * stdRate;
        }
        const netKeep = Math.max(0, ((s.sellPrice || 0) - (s.buyPrice || 0) - (s.costs || 0)) * 10000 - tax);
        return {
          heroLabel: '預估房地合一稅額',
          heroVal: fmtW(tax),
          heroSub: `課稅所得 ${fmtW(profit)}｜適用稅率 ${usedRateTxt}｜稅後淨賺約 ${fmtW(netKeep)}`,
          heroTone: tax === 0 ? 'good' : (stdRate >= 0.35 && !s.selfUse6 ? 'bad' : 'warn'),
          kpis: [
            { l: '課稅房地交易所得', v: fmtW(profit), c: 'b' },
            { l: '適用稅率', v: usedRateTxt },
            { l: '若符合自住 6 年只需繳', v: fmtW(selfTax), c: 'g' },
            { l: '自住 6 年可省下稅金', v: fmtW(Math.max(0, profit * stdRate - selfTax)), c: 'g' }
          ],
          advice: `${!s.selfUse6 && profit > 0 ? `若能規劃符合<strong>自用住宅設籍滿 6 年</strong>，稅金可從 ${fmtW(profit * stdRate)} 降至 <strong>${fmtW(selfTax)}</strong>！` : '你已享有最優自用住宅免稅優惠！'}若是「換屋族」，2 年內買賣自住房還可評估申請<strong>重購退稅</strong>。`,
          storyTitle: '房地合一稅 2.0 試算',
          storyMetric: fmtW(tax),
          storySub: `適用稅率 ${usedRateTxt} · 稅後實拿獲利 ${fmtW(netKeep)}`,
          storyBullets: [
            `成交 ${s.sellPrice} 萬 − 成本 ${s.buyPrice} 萬`,
            `課稅交易所得：${fmtW(profit)}`,
            `符合自住滿 6 年稅額：${fmtW(selfTax)}`
          ]
        };
      }
    },

    /* 16. 股利課稅二擇一＋二代健保補充保費 */
    {
      id: 'dividend-tax',
      stage: 4,
      icon: '🧾',
      title: '股利課稅二擇一＋二代健保',
      shortDesc: '存股族必算！比較「8.5% 合併抵減」vs「28% 分離課稅」哪個最省稅。',
      desc: '依你的綜所稅邊際稅率與全年領息金額，一秒判斷該選合併還是分離課稅，並試算 2.11% 二代健保補充保費。',
      lineKeyword: '股利節稅',
      defaults: { divAnnual: 60, bracket: 20, payoutsOver2w: 60 },
      renderInputs(s) {
        return `
          <div class="fg"><label>全年台灣股利總額</label><div class="iw"><input type="number" value="${s.divAnnual}" step="5" oninput="igSet('divAnnual',+this.value)"><span class="sx">萬元/年</span></div></div>
          <div class="fg">
            <label>目前個人綜所稅邊際稅率</label>
            <div class="iw">
              <select onchange="igSet('bracket',+this.value)">
                <option value="5" ${s.bracket === 5 ? 'selected' : ''}>5%（淨額 59 萬以下）</option>
                <option value="12" ${s.bracket === 12 ? 'selected' : ''}>12%（59 萬 ～ 133 萬）</option>
                <option value="20" ${s.bracket === 20 ? 'selected' : ''}>20%（133 萬 ～ 266 萬）</option>
                <option value="30" ${s.bracket === 30 ? 'selected' : ''}>30%（266 萬 ～ 498 萬）</option>
                <option value="40" ${s.bracket === 40 ? 'selected' : ''}>40%（超過 498 萬）</option>
              </select>
            </div>
          </div>
          <div class="fg">
            <label>其中「單筆滿 2 萬元」之股利合計（計二代健保 2.11%）</label>
            <div class="iw"><input type="number" value="${s.payoutsOver2w}" step="5" oninput="igSet('payoutsOver2w',+this.value)"><span class="sx">萬元</span></div>
            <div class="hint">海外所得／境內外債息（基本稅額 750 萬免稅門檻）不計入二代健保補充保費</div>
          </div>`;
      },
      compute(s) {
        const div = (s.divAnnual || 0) * 10000;
        const br = (s.bracket || 20) / 100;
        const credit = Math.min(80000, div * 0.085);
        const mergeTax = div * br - credit; // 可為負數（退稅）
        const sepTax = div * 0.28;
        const bestIsMerge = mergeTax <= sepTax;
        const bestTax = Math.min(mergeTax, sepTax);
        const saved = Math.abs(mergeTax - sepTax);
        const nhi = Math.min(10000000, (s.payoutsOver2w || 0) * 10000) * 0.0211;
        return {
          heroLabel: `最佳報稅選擇：${bestIsMerge ? '合併計稅（享 8.5% 抵減）' : '28% 分離課稅'}`,
          heroVal: bestTax < 0 ? `可退稅 ${fmt(-bestTax)} 元` : `稅額 ${fmt(bestTax)} 元`,
          heroSub: `比另一種報法省下 ${fmt(saved)} 元｜另須注意二代健保補充保費約 ${fmt(nhi)} 元`,
          heroTone: bestTax <= 0 ? 'good' : (br >= 0.3 ? 'warn' : 'default'),
          kpis: [
            { l: '方案 A：合併計稅（扣抵 ' + fmt(credit) + '）', v: mergeTax < 0 ? '退 ' + fmt(-mergeTax) + ' 元' : fmt(mergeTax) + ' 元', c: bestIsMerge ? 'g' : '' },
            { l: '方案 B：28% 分離課稅', v: fmt(sepTax) + ' 元', c: !bestIsMerge ? 'g' : '' },
            { l: '二代健保補充保費 (2.11%)', v: fmt(nhi) + ' 元', c: 'r' },
            { l: '稅費合計實質負擔率', v: (div > 0 ? ((Math.max(0, bestTax) + nhi) / div * 100) : 0).toFixed(1) + '%', c: 'b' }
          ],
          advice: `高所得族群（稅率 30%–40%）領台灣高股息常面臨<strong>28% 稅負＋2.11% 二代健保</strong>。若將部分配息部位配置於<strong>海外債／海外配息資產</strong>（享海外所得 750 萬免稅額且免二代健保），實質領息效率會大幅提升！`,
          storyTitle: '股利節稅二擇一試算',
          storyMetric: bestIsMerge ? '選合併計稅' : '選 28% 分離',
          storySub: `現省 ${fmt(saved)} 元稅金 · 二代健保約 ${fmt(nhi)} 元`,
          storyBullets: [
            `全年股利：${s.divAnnual} 萬（稅率 ${s.bracket}%）`,
            `合併計稅結果：${mergeTax < 0 ? '退稅 ' + fmt(-mergeTax) : fmt(mergeTax)} 元`,
            `28% 分離課稅：${fmt(sepTax)} 元`
          ]
        };
      }
    },

    /* 17. 保險「實質課稅」八大態樣風險快篩 */
    {
      id: 'substance-tax',
      stage: 4,
      icon: '⚖️',
      badge: '顧問必備',
      title: '保險「實質課稅」風險快篩',
      shortDesc: '勾選國稅局八大實質課稅態樣，10 秒檢視保單傳承是否會被併入遺產課稅。',
      desc: '壽險身故理賠原則免計遺產稅，但若觸及國稅局實質課稅八大態樣，仍可能遭補稅甚至罰鍰。規劃前先做自我快篩！',
      lineKeyword: '實質課稅健診',
      defaults: { c1: 0, c2: 0, c3: 0, c4: 0, c5: 0, c6: 0, c7: 0, c8: 0 },
      renderInputs(s) {
        const items = [
          ['c1', '1. 重病投保', '投保時已罹患重大疾病、住院治療或健康顯著惡化。'],
          ['c2', '2. 高齡投保', '被保險人投保時年齡偏高（實務常關注 70–75 歲以上）。'],
          ['c3', '3. 短期投保', '投保後未滿 2 年（或極短期間內）即身故。'],
          ['c4', '4. 躉繳投保', '一次繳清大筆保費，而非分期年繳。'],
          ['c5', '5. 舉債投保', '投保前向銀行大額借款，並將借得資金轉買保單。'],
          ['c6', '6. 鉅額投保', '保費金額龐大，顯著高於一般保障需求。'],
          ['c7', '7. 密集投保', '短時間內連續向多家或同家保險公司投保多張保單。'],
          ['c8', '8. 保險給付相當於或低於已繳保費', '幾乎無壽險風險移轉功能，純屬儲蓄移轉資產。']
        ];
        return `<div class="chk-list">${items.map(([k, t, d]) => `
          <label class="chk-item ${s[k] ? 'checked' : ''}">
            <input type="checkbox" ${s[k] ? 'checked' : ''} onchange="igSet('${k}', this.checked ? 1 : 0)">
            <div><strong>${t}</strong><span>${d}</span></div>
          </label>`).join('')}</div>`;
      },
      compute(s) {
        const count = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'].reduce((acc, k) => acc + (s[k] ? 1 : 0), 0);
        let level = '低風險（結構健康）', tone = 'good', desc = '目前未見明顯實質課稅紅旗，仍建議確認要保人／被保險人／受益人關係配置正確。';
        if (count >= 3 || (s.c1 && (s.c3 || s.c4))) {
          level = `高風險（符合 ${count} 項態樣）`;
          tone = 'bad';
          desc = '實務上極易遭國稅局依「實質課稅原則」將理賠金計入遺產課稅！務必在投保或調整前請專業顧問重新檢視保單結構。';
        } else if (count >= 1) {
          level = `中度留意（符合 ${count} 項態樣）`;
          tone = 'warn';
          desc = '已觸及部分關注指標，建議改採「分期繳費、健康時提早規劃、拉高保障倍數」來降低被認定規避稅負的風險。';
        }
        return {
          heroLabel: '國稅局實質課稅風險快篩結果',
          heroVal: level,
          heroSub: desc,
          heroTone: tone,
          kpis: [
            { l: '已勾選風險態樣數', v: `${count} / 8 項`, c: count >= 3 ? 'r' : (count >= 1 ? 'a' : 'g') },
            { l: '關鍵避險核心', v: '提早規劃＋分期繳', c: 'b' },
            { l: '關係人結構檢查', v: '要保人≠受益人須留意贈與稅' },
            { l: '最低稅負制門檻', v: '3,740 萬 / 戶（特定受益人）', c: 'a' }
          ],
          advice: `保單傳承不是「買了就免稅」，關鍵在<strong>投保時機、繳費方式、保障槓桿與要被保人關係</strong>。建議加 LINE 預約免費「保單傳承結構健診」，幫你事前把關！`,
          storyTitle: '保險實質課稅風險快篩',
          storyMetric: level,
          storySub: `國稅局八大態樣自我檢核（符合 ${count} 項）`,
          storyBullets: [
            '壽險傳承須留意健康時提早規劃',
            '避免重病、高齡、躉繳、舉債同時重疊',
            '受益人與要保人關係須同步檢核最低稅負制'
          ]
        };
      }
    }
  );
})();
