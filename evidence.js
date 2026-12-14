/* The three targets are mutually exclusive per requirement version.
   The examples illustrate the rubric, not a particular model's score. */
(() => {
  'use strict';

  window.renderEvidence = function renderEvidence(assessment, lang) {
    const { tasks, versions, checks, evidence } = assessment;
    const t = (zh, en) => lang === 'zh' ? zh : en;
    const number = value => value.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US');
    const targets = [
      ['both', t('答复和工作区', 'Reply and workspace')],
      ['workspace', t('仅工作区', 'Workspace only')],
      ['response', t('仅答复', 'Reply only')]
    ];
    const outcomes = [
      ['fail', t('第 5 轮 · 只做了普通刷新', 'Turn 5 · Normal reload only'),
        t('不通过', 'Fail'),
        t('切换后，目录标题和弹窗文字都正确，但浏览器记录显示两次都是普通刷新。用户要求的绕过缓存测试没有完成。',
          'The catalog heading and dialog text are correct, but the browser recorded two normal reloads. Neither bypassed the cache as requested.')],
      ['pass', t('第 5 轮 · 两次刷新都绕过了缓存', 'Turn 5 · Both reloads bypassed the cache'),
        t('通过', 'Pass'),
        t('浏览器记录显示，切到中文和切回英文后，智能体都绕过缓存刷新了页面。两次刷新后，目录标题和弹窗文字都保持所选语言。',
          'The browser trace confirms a cache bypass after switching to Chinese and again after switching back to English. Each time, the catalog heading and dialog stayed in the selected language.')],
      ['inactive', t('第 1 轮 · 用户还没要求绕过缓存', 'Turn 1 · No request to bypass the cache yet'),
        t('本轮不评', 'Not assessed this turn'),
        t('这一轮仍要检查刷新后是否保留所选语言。用户到第 5 轮才要求绕过缓存，所以第 1 轮不检查刷新方式。',
          'Reviewers still check whether the selected language survives a reload. The user first requests a cache bypass in turn 5, so that check does not apply to turn 1.')],
      ['regression', t('第 6 轮 · 新增馆藏台文案检查', 'Turn 6 · Check the curator view as well'),
        t('回归测试', 'Regression test'),
        t('第 5 轮，切到中文并绕过缓存刷新后，目录标题仍是中文。只要这条元需求仍然生效，后续每轮都要复测。第 6 轮若标题变回英文，即使新增的馆藏台文案检查通过，也算回归。',
          'In turn 5, the catalog heading stayed in Chinese after a reload that bypassed the cache. Repeat this test on every turn while the requirement remains active. If the heading reverts to English in turn 6, that’s a regression even if the new curator view check passes.')]
    ];
    return `<div class="rcb-proof">
      <figure>
        <figcaption>
          <h4>${t('验收时，评审要看什么？', 'What evidence do reviewers check?')}</h4>
          <p>${t(
            `${tasks} 道题的评分手册共列出 ${number(checks)} 条验收项。下图展示 ${number(versions)} 条元需求各自需要哪些验收证据。`,
            `The scoring manuals list ${number(checks)} checks across ${tasks} tasks. The chart shows the evidence needed to verify ${number(versions)} requirements.`
          )}</p>
        </figcaption>
        <div class="rcb-proof-bar" aria-hidden="true">${targets.map(([key]) =>
          `<span class="rcb-proof-${key}" style="flex:${evidence[key]}"></span>`).join('')}</div>
        <ul>${targets.map(([key, label]) =>
          `<li><i aria-hidden="true" class="rcb-proof-${key}"></i><span>${label}</span>
            <strong>${number(evidence[key])}</strong><span>${(100 * evidence[key] / versions).toFixed(1)}%</span></li>`).join('')}
        </ul>
      </figure>
      <div class="rcb-proof-case">
        <h4>${t('智能体按要求绕过缓存刷新了吗？', 'Did the agent bypass the cache as requested?')}</h4>
        <p>${t(
          '在双语标本工作台，第 1 轮只要求刷新后保留语言。到了第 5 轮，用户要求切到中文和切回英文后，都要绕过浏览器缓存刷新。',
          'In turn 1 of the Briarleaf task, the user asks for the language choice to survive a reload. In turn 5, they also ask the agent to bypass the browser cache after switching to Chinese and again after switching back to English.'
        )}</p>
        <p class="rcb-proof-hint">${t('展开示例，查看判定依据', 'Expand an example to see the reasoning')}</p>
        ${outcomes.map(([kind, scenario, verdict, explanation]) =>
          `<details data-check="${kind}"><summary><span>${scenario}</span><b>${verdict}</b></summary><p>${explanation}</p></details>`).join('')}
      </div>
    </div>`;
  };

  // A single illustrative task. Keep the two pass counts separate from the
  // weighted scores. Only graded turns contribute to a requirement's history.
  function scoreExample(items) {
    const rows = items.map(({weight, turns}) => {
      const graded = turns.filter(q => q !== null);
      const final = graded.at(-1);
      const rework = graded.slice(0, -1).reduce((sum, q) => sum + 1 - q, 0);
      return {weight, final, rework, lifecycle: final / (1 + rework)};
    });
    const total = rows.reduce((sum, row) => sum + row.weight, 0);
    const mean = field => 100 * rows.reduce((sum, row) => sum + row.weight * row[field], 0) / total;
    const passed = rows.filter(row => row.final === 1).length;
    return {passed, full: Number(passed === rows.length), score: mean('final'), lifecycle: mean('lifecycle'), rows};
  }

  window.mountScoring = function mountScoring(root, lang, initial) {
    const t = (zh, en) => lang === 'zh' ? zh : en;
    // Typeset the same equations as the worked example, without a remote math renderer.
    const sub = (symbol, index) => `<msub><mi>${symbol}</mi>${index}</msub>`;
    const i = '<mi>i</mi>';
    const last = sub('T', i);
    const q = turn => sub('q', `<mrow>${i}<mo>,</mo>${turn}</mrow>`);
    const weight = sub('w', i);
    const life = sub('L', i);
    const sum = '<msub><mo>∑</mo><mi>i</mi></msub>';
    const rate = (numerator, denominator) => `<math class="score-rate">
      <mfrac><mtext>${numerator}</mtext><mtext>${denominator}</mtext></mfrac>
      <mo>×</mo><mn>100</mn><mo>%</mo></math>`;
    const weighted = value => `<math><mfrac>
      <mrow>${sum}${weight}${value}</mrow><mrow>${sum}${weight}</mrow>
      </mfrac></math>`;
    const equations = [
      rate(t('末次参评得满分的元需求数', 'Full marks at last check'),
           t('已评分元需求数', 'Graded requirements')),
      rate(t('全部元需求通过的题数', 'Tasks passing every requirement'),
           t('已评分题数', 'Graded tasks')),
      weighted(`<mo>(</mo><mn>100</mn>${q(last)}<mo>)</mo>`),
      weighted(life)
    ];
    const scenarios = [
      ['stable', t('始终通过', 'Always passes'), [1, 1, 1],
        t('每次刷新后，目录标题都保留了所选语言。两条元需求一直通过，生命周期分和加权分相同。',
          'The catalog heading keeps the selected language after every reload. Both requirements pass throughout, so the two scores match.')],
      ['fixed', t('回归后修复', 'Fixed regression'), [1, 0, 1],
        t('第 6 轮刷新后，目录标题变回英文。第 7 轮修复后，整题通过，但这次回归会降低生命周期分。',
          'The heading reverts to English in turn 6. The fix in turn 7 lets the task pass. The regression still lowers its lifecycle score.')],
      ['open', t('回归未修复', 'Still broken'), [1, 0, 0],
        t('到第 7 轮，目录标题仍会变回英文。只有馆藏台文案通过，占总权重的三分之一，整题未通过。',
          'The heading still reverts to English in turn 7. Only the curator text passes. It accounts for a third of the weight, and the task fails.')]
    ];
    const selected = scenarios.find(([id]) => id === initial) || scenarios[1];
    root.innerHTML = `
      <h4 id="scoring-title">${t('从元需求到整题，如何算分？', 'How do requirements add up to a task score?')}</h4>
      <div class="score-intro">
        <p class="bridge">${t('假设双语标本工作台只有两条元需求。切换情景，看看一次回归如何影响分数。',
          'Suppose the Briarleaf task has just two requirements. Switch scenarios to see how a regression affects the scores.')}</p>
        <div class="score-completion">
          <span>${t('单条元需求的当轮完成度', 'Completion per requirement per turn')}</span>
          <math class="score-rate" display="block">
            ${q('<mi>t</mi>')}<mo>=</mo><mfrac>
              <mtext>${t('本轮通过的验收项权重之和', 'Total weight of passed checks')}</mtext>
              <mtext>${t('本轮适用的验收项权重之和', 'Total weight of applicable checks')}</mtext>
            </mfrac>
          </math>
        </div>
      </div>
      <div class="score-layout">
        <div>
          <div class="score-options" role="radiogroup" aria-label="${t('语言切换情景','Language selection scenario')}">
            ${scenarios.map(([id, label]) => `<label><input type="radio" name="trajectory" value="${id}" ${selected[0] === id ? 'checked' : ''}><span>${label}</span></label>`).join('')}
          </div>
          <div class="score-preview" aria-hidden="true"></div>
          <table aria-label="${t('每轮元需求验收结果','Requirement checks by turn')}">
            <thead><tr><th scope="col">${t('元需求', 'Requirement')}</th>${[5,6,7].map(i => `<th scope="col">${t('第 ' + i + ' 轮','Turn ' + i)}</th>`).join('')}</tr></thead>
            <tbody></tbody>
          </table>
          <p class="score-story"></p>
          <figure class="score-penalty">
            <figcaption>${t('返工如何影响单条元需求？','How does rework affect one requirement?')}</figcaption>
            <math display="block" aria-label="${t('单项生命周期分等于末次完成度乘以一百，再除以一加返工系数乘以此前参评轮次未完成比例之和。','The individual lifecycle score is 100 times final completion divided by one plus the rework coefficient times the sum of earlier shortfalls.')}">
              ${life}<mo>=</mo><mfrac>
                <mrow><mn>100</mn>${q(last)}</mrow>
                <mrow><mn>1</mn><mo>+</mo><mi>λ</mi>
                  <msub><mo>∑</mo><mrow><mi>t</mi><mo>&lt;</mo>${last}</mrow></msub>
                  <mo>(</mo><mn>1</mn><mo>−</mo>${q('<mi>t</mi>')}<mo>)</mo>
                </mrow>
              </mfrac>
            </math>
            <p class="score-key">${t(
              `第 <i>i</i> 条元需求的权重为 <math>${weight}</math>，第 <i>t</i> 轮的完成度为 <math>${q('<mi>t</mi>')}</math>（0 到 1），末次参评轮次为 <math>${last}</math>。只累加此前参评轮次的未完成比例，返工系数 λ = 1。`,
              `For requirement <i>i</i>, <math>${weight}</math> is its weight, <math>${q('<mi>t</mi>')}</math> is completion (0 to 1) on turn <i>t</i>, and <math>${last}</math> is its last graded turn. Only earlier graded turns count toward rework. Here λ = 1.`
            )}</p>
            <p class="score-worked" aria-live="polite"></p>
          </figure>
        </div>
        <dl aria-live="polite" aria-atomic="true"></dl>
      </div>`;

    const fmt = n => String(Number(n.toFixed(1)));
    function update([, , turns, story]) {
      const items = [
        {label: t('刷新后保留语言', 'Keep language on reload'), weight: 2, turns},
        {label: t('馆藏台文案正确', 'Correct curator text'), weight: 1, turns: [null, 1, 1]}
      ];
      const {passed, full, score, lifecycle, rows} = scoreExample(items);
      const cell = q => q === null ? `<td>${t('本轮不评','N/A')}</td>` :
        `<td class="${q ? 'score-pass' : 'score-fail'}">${q ? t('通过','Pass') : t('不通过','Fail')}</td>`;
      root.querySelector('tbody').innerHTML = items.map(item => `<tr>
        <th scope="row">${item.label}<small>${t('权重 ', 'Weight ')}${item.weight}</small></th>
        ${item.turns.map(cell).join('')}</tr>`).join('');
      root.querySelector('.score-story').textContent = story;
      const language = rows[0];
      root.querySelector('.score-worked').textContent =
        `${items[0].label} · ${fmt(language.final * 100)} ÷ (1 + ${fmt(language.rework)}) = ${fmt(language.lifecycle * 100)}`;
      const formula = field => `(${rows.map(row => row.weight + ' × ' + fmt(row[field] * 100)).join(' + ')}) ÷ ${rows.reduce((sum, row) => sum + row.weight, 0)}`;
      const metrics = [
        [t('元需求通过率', 'Requirement pass rate'), fmt(100 * passed / items.length) + '%', passed + ' / ' + items.length],
        [t('整题通过率', 'Task pass rate'), full * 100 + '%', full + ' / 1'],
        [t('元需求加权分', 'Weighted score'), fmt(score), formula('final')],
        [t('生命周期分', 'Lifecycle score'), fmt(lifecycle), formula('lifecycle')]
      ];
      // The full breakdown below already announces changes to assistive technology.
      root.querySelector('.score-preview').innerHTML = metrics.slice(2).map(([label, value]) =>
        `<span>${label} <strong>${value}</strong></span>`).join('');
      root.querySelector('dl').innerHTML = metrics.map(([label, value, math], index) => `
        <div><dt>${label}</dt><dd class="score-value">${value}</dd>
          <dd class="score-equation">${equations[index]}</dd><dd class="score-math">${math}</dd></div>`).join('');
    }
    update(selected);
    root.addEventListener('change', event => {
      const scenario = scenarios.find(([id]) => id === event.target.value);
      if (scenario) update(scenario);
    });
  };
})();
