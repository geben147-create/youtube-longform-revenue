/* V15 compact card layout (user rules): fixed 4-line block under the thumbnail for every sector grid. Original data/features kept (hidden, toggle to restore). */
'use strict';
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
  const KEY = 'lf-v15:compact:v1';
  let on = LS(KEY, true);
  // Korean short number, truncated (never rounded): 835,000 -> 83만, 21,000 -> 2만, 9,500 -> 9,500
  function short(x) {
    if (x == null || !Number.isFinite(x)) return null;
    const n = Math.floor(Math.abs(x)), s = x < 0 ? '-' : '';
    if (n >= 1e8) { const e = Math.floor(n / 1e8), m = Math.floor(n % 1e8 / 1e7); return s + e + '억' + (m ? ' ' + m * 1000 + '만' : ''); }
    if (n >= 1e4) return s + Math.floor(n / 1e4) + '만';
    return s + n.toLocaleString('ko-KR');
  }
  const D2 = d => { const m = String(d || '').match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? String(d).slice(2, 4) + '.' + m[1] + '.' + m[2] : null; };
  // provisional grade from the existing opportunity score (V14, unchanged). Boundaries are provisional.
  const GRADE = [[70, 'S', '#ff4d4d'], [55, 'A', '#FFEB00'], [40, 'B', '#4da3ff'], [25, 'C', '#3ddc84'], [-1, 'D', '#9aa3b2']];
  const grade = r => r == null ? null : GRADE.find(g => r >= g[0]);
  const A = () => window.LFData, M = (k, v) => window.LFMetric && window.LFMetric.get(k, v);
  function block(v) {
    const info = (() => { try { return window.LFV6.info(v) || {}; } catch { return {}; } })();
    const E = window.LFV14UI && window.LFV14UI.engine && window.LFV14UI.engine();
    const s = E && E.scores.get(v.id), r = s ? s.rank : null, g = grade(r);
    const est = Number.isFinite(v.v) ? [1, 2, 4].map(k => v.v * k) : [null, null, null];
    const monthly = M('chMonthly', v), out = M('outlier', v), daily = M('daily', v), x = info.x;
    const na = '<span class="v15-na">미확인</span>';
    const cell = (lab, val, tip, cls) => '<span class="v15-c' + (cls ? ' ' + cls : '') + '"><i>' + lab + '</i><b' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + (val == null ? na : val) + '</b></span>';
    const tag = [];
    for (const t of v.src || []) { if (t === '사용자 최초 선정') tag.push('사용자 최초 선정'); else if (t === 'GPT 선정 42편 · 1차') tag.push('GPT 최초 선정'); else if (/^GPT 선정 42편/.test(t)) tag.push('GPT 추가 선정'); else if (/디포라이즈 유사/.test(t)) tag.push('디포라이즈 유사'); else if (/천만뷰 유사/.test(t)) tag.push('GPT 천만뷰 유사'); else if (/V14 신규 발굴/.test(t)) tag.push('AISDE 추가 선정'); }
    return '<div class="v15" data-v15="' + esc(v.id) + '" data-sig="' + (r == null ? 'x' : Math.floor(r)) + '|' + (monthly == null ? 'x' : 1) + '">'
      + '<div class="v15-r1">' + cell('낮음', short(est[0] == null ? null : est[0]), '조회 × 1,000원 ÷ 1,000 (추정)') + cell('기준', short(est[1]), '조회 × 2,000원 ÷ 1,000 (추정)', 'v15-mid') + cell('높음', short(est[2]), '조회 × 4,000원 ÷ 1,000 (추정)') + cell('월', short(monthly), '채널 월 추정(중): 표본 중앙값 × 월 업로드 × 2,000원 ÷ 1,000 · 영상 수익과 별개', 'v15-mo') + '</div>'
      + '<div class="v15-r2">' + (g ? '<span class="v15-g" style="color:' + g[2] + ';border-color:' + g[2] + '" title="잠정 등급(기회 점수 ' + r.toFixed(1) + ' 기준 S≥70 A≥55 B≥40 C≥25) · 근거 ' + Math.round(s.coverage * 100) + '%">' + g[1] + '</span> <span class="v15-sc">' + Math.floor(r) + '점</span>' : '<span class="v15-na">점수 미산정</span>')
      + ' <span class="v15-ol" title="영상 조회 ÷ 같은 채널 다른 영상 중앙값(자기 제외, 누적 조회 기준 참고 배수)">' + (out == null ? na : Math.floor(out) + '배') + '</span>'
      + ' <span class="v15-dl" title="조회 ÷ 게시 경과일">일평균 조회 <b>' + (short(daily) ?? na) + '</b></span></div>'
      + '<div class="v15-r3"><span>구독 <b>' + (short(info.subs) ?? na) + '</b></span> <span>조회 <b>' + (short(v.v) ?? na) + '</b></span> <span class="v15-x" title="구독자 대비 X배수 = 조회 ÷ 구독자">X<b>' + (x == null ? na : Math.floor(x)) + '</b></span></div>'
      + '<div class="v15-r4"><span class="v15-ch">개설 ' + (D2(info.joined) ? D2(info.joined) + '(' + info.chAge + '일)' : na) + '</span> <span class="v15-po">게시 ' + (D2(v.d) ? D2(v.d) + '(' + Math.max(0, Math.floor((Date.now() - Date.parse(v.d)) / 864e5)) + '일)' : na) + '</span></div>'
      + (tag.length ? '<div class="v15-tags">' + [...new Set(tag)].map(t => '<em>' + esc(t) + '</em>').join('') + '</div>' : '') + '</div>';
  }
  const css = `
.v15{font-size:11px;line-height:1.3;margin:2px 0 0}.v15 i{font-size:10px}.v15-g{min-width:16px;font-size:11px!important;border-width:1.5px!important}.v15 b{font-weight:700}.v15 i{font-style:normal;color:#8a93a6;font-size:11px;display:block}
.v15-r1{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:left}.v15-r1 b{color:#7dff7a;font-size:12px}.v15-r1 .v15-mid b{color:#FFEB00!important}.v15-r1 .v15-mo b{color:#ff4d4d!important}
.v15-r2,.v15-r3,.v15-r4{display:flex;flex-wrap:wrap;gap:0 6px;align-items:center;margin-top:1px;white-space:nowrap}.v15-r1{gap:2px}
.v15-g{display:inline-block;min-width:20px;text-align:center;border:2px solid;border-radius:3px;padding:0 4px;font-weight:900;font-size:12px;line-height:1.35;background:transparent}
.v15-sc{font-weight:700}.v15-ol,.v15-ol b{color:#FFEB00!important;font-weight:800}
.v15-x,.v15-x b{color:#ff4d4d!important;font-weight:800}
.v15-ch{color:#ff4d4d!important;font-weight:700}.v15-po{color:#7dd3fc!important;font-weight:700}
.v15-na{color:#8a93a6;font-weight:400;font-size:11px}.v15-tags{margin-top:3px}.v15-tags em{font-style:normal;font-size:10px;border:1px solid #FFEB00;color:#FFEB00;border-radius:3px;padding:0 4px;margin-right:3px}
html.v15-compact .grid{gap:5px!important}html.v15-compact .grid article{border-radius:6px}html.v15-compact .grid article .cardbody{padding:4px 6px 5px!important}html.v15-compact .grid article .cardbody .cardtitle{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;line-height:1.3;margin:0 0 2px!important;min-height:0!important}html.v15-compact .grid article .cardbody>.meta{margin:0!important;font-size:11px;line-height:1.3}html.v15-compact .grid article .lf-actions{margin-top:3px!important;gap:3px!important}html.v15-compact .grid article .lf-actions button{padding:1px 5px!important;font-size:10px!important}
html.v15-compact .grid article .cardbody>.v15~*:not(.v13-player):not(.v13-audit){display:none!important}
html.v15-compact .grid article .cardbody>.pay,html.v15-compact .grid article .cardbody>.lf-labels,html.v15-compact .grid article .cardbody>.v14-badge,html.v15-compact .grid article .cardbody>.v13-req,html.v15-compact .grid article .cardbody>small.lf-gray,html.v15-compact .grid article .cardbody>dl.v6-card,html.v15-compact .grid article .cardbody>.meta:nth-of-type(2){display:none!important}
html:not(.v15-compact) .grid article .v15{display:none}
html.v13-no-desc.v15-compact .grid article .cardbody>.v15.v15.v15.v15{display:block!important}html.v13-no-desc.v15-compact .grid article .cardbody>.meta.meta.meta.meta:nth-of-type(1){display:block!important}
`;
  function apply() { document.documentElement.classList.toggle('v15-compact', on); const b = document.getElementById('v15-toggle'); if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '컴팩트 카드 (켜짐)' : '컴팩트 카드 (꺼짐 · 원본 상세)'; } }
  function decorate() {
    const get = A() && A().get; if (!get) return;
    for (const a of document.querySelectorAll('.grid article.item[data-id]')) {
      const v = get(a.dataset.id); if (!v) continue;
      const host = a.querySelector('.cardbody'); if (!host) continue;
      const old = host.querySelector(':scope>.v15'); const html = block(v);
      const sigM = html.match(/data-sig="([^"]*)"/)[1];
      if (old && old.dataset.sig === sigM) continue;
      const tmp = document.createElement('div'); tmp.innerHTML = html; const el = tmp.firstChild;
      if (old) old.replaceWith(el); else { const m = host.querySelector(':scope>.meta') || host.querySelector('.cardtitle'); m.after(el); }
    }
  }
  window.LFV15UI = {
    mount() {
      if (window.__v15) return; window.__v15 = true;
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      const bar = document.querySelector('.v13-visbar');
      if (bar && !document.getElementById('v15-toggle')) { bar.insertAdjacentHTML('beforeend', '<button type="button" id="v15-toggle" title="썸네일 아래 4줄 컴팩트 배치 / 원본 상세 정보 전환"></button>'); document.getElementById('v15-toggle').addEventListener('click', () => { on = !on; try { localStorage.setItem(KEY, JSON.stringify(on)); } catch { /* optional */ } apply(); }); }
      apply();
      let pend = false; const root = document.getElementById('grid') || document.body;
      new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; decorate(); if (!document.getElementById('v15-toggle')) { const b2 = document.querySelector('.v13-visbar'); if (b2) { b2.insertAdjacentHTML('beforeend', '<button type="button" id="v15-toggle"></button>'); document.getElementById('v15-toggle').addEventListener('click', () => { on = !on; try { localStorage.setItem(KEY, JSON.stringify(on)); } catch { /* optional */ } apply(); }); apply(); } } }); }).observe(root, { childList: true, subtree: true });
      decorate();
    },
    short, grade
  };
})();
