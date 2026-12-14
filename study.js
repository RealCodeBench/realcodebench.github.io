/* User characteristics in the final benchmark tasks. */
(() => {
  'use strict';

  const percent = (n, d) => (100 * n / d).toFixed(1) + '%';
  const meter = (n, d) => `<span class="rcs-track" aria-hidden="true"><i style="width:${percent(n, d)}"></i></span>`;

  // Each final task contributes one simulated user profile.
  function profiles(data, n, t) {
    const roles = {
      engineering_owner:t('工程负责人','Engineering lead'),
      product_design_requester:t('产品与设计需求方','Product or design requester'),
      domain_business_operator:t('业务操作人员','Business operator'),
      qa_release_gatekeeper:t('测试与发布把关人','QA or release reviewer'),
      learner_explorer:t('学习与探索者','Learner')
    };
    const delivery = {
      incremental_iterative:t('分阶段提出','Introduced in stages'),
      upfront_structured_spec:t('开头列明规格','Upfront specification'),
      example_or_artifact_anchored:t('借助示例或材料','Examples or artifacts'),
      coarse_open_goal:t('只给大致目标','Open-ended goal')
    };
    const fields = {
      D1_primary:[t('主责角色','Primary role'), roles],
      D1_values:[t('承担过的职责','All roles taken on'), roles, true],
      D2_tech_depth:[t('技术介入','Technical involvement'), {
        blackbox_outcome:t('使用效果与业务结果','User experience or outcome'),
        contract_and_mechanism:t('接口、字段与运行机制','Interfaces, fields or mechanisms'),
        code_and_system:t('代码与系统实现','Code or system internals')
      }],
      D3_gating:[t('授权方式','Delegation'), {
        strict_stage_gated:t('操作前审批或限定范围','Prior approval or limits'),
        selective_milestone:t('关键节点把关','Milestone checks'),
        broad_end_to_end:t('授权智能体全程处理','Broad delegation')
      }],
      D4_division:[t('执行与验证分工','Execution and verification'), {
        user_local_or_device_exec:t('用户在本地或设备上运行','Runs locally or on a device'),
        user_hands_on_edit:t('用户亲自修改','Makes edits directly'),
        user_artifact_or_evidence_audit:t('用户核对交付物或证据','Inspects artifacts or evidence'),
        user_blackbox_ux_check:t('用户试用并检查效果','Tests the user experience'),
        external_tool_or_reviewer_relay:t('转达外部工具或评审意见','Relays tool or reviewer feedback'),
        delegated_verification:t('主要依靠智能体报告','Relies on the agent’s report')
      },true],
      D4_env_constraint_driven:[t('环境对分工的影响','Effect of access constraints'), {
        yes:t('主要由环境限制决定','Mainly determined by access'),
        partial:t('部分受环境限制','Partly determined by access'),
        no:t('没有环境硬限制','No hard constraint')
      }],
      D5a_spec_primary:[t('需求表达方式','How users specify requests'), delivery],
      D5a_spec_values:[t('使用过的需求表达方式','Ways of specifying requests'), delivery, true],
      D5b_guardrails:[t('限制说明频率','How often users set limits'), {
        high_recurring:t('跨轮反复申明','Repeated across turns'),
        situational_selective:t('针对特定操作说明','Specific to a situation'),
        minimal_or_none:t('很少或没有明示','Few or none stated')
      }],
      D6_epistemic_rigor:[t('验收依据','Acceptance evidence'), {
        implicit_or_lightweight_acceptance:t('简单确认或默认接受','Light or implicit checks'),
        empirical_outcome_check:t('核对实际结果','Checks actual results'),
        strict_raw_evidence_and_anti_overclaim:t('要求原始证据','Requires direct evidence')
      }],
      D7_register:[t('表达风格','Communication style'), {
        protocolized_structured:t('按固定格式列出步骤','Structured instructions'),
        terse_telegraphic:t('短句或直接贴出日志','Brief messages or raw logs'),
        conversational_colloquial:t('日常口语交流','Conversational wording'),
        polite_or_affirming_buffer:t('先肯定或致谢再提意见','Politeness or affirmation'),
        bimodal_register_shift:t('长规格与短句之间切换','Switches between specs and short replies'),
        affect_neutral_under_friction:t('出错时平静陈述事实','Neutral wording after a setback'),
        programmatic_or_factual_challenge:t('用事实质疑或叫停','Challenges a claim using facts'),
        explicit_emotional_frustration:t('明确表达不满','Voices frustration'),
        prompt_mediation_suspected:t('疑似引用模板或外部改写文本','Possible template or external editing')
      },true]
    };
    const chart = key => {
      const [title,labels,multi] = fields[key];
      const stat = code => data.dims[key].values[code].D;
      const codes = Object.keys(labels).filter(code => stat(code).count > 0);
      if (!codes.length) return '';
      const {valid_n,unknown} = stat(codes[0]);
      const lines = codes.map(code=>{
        const {count} = stat(code);
        return `<li data-code="${code}"><span>${labels[code]}</span>
          <b>${count}</b><small>${percent(count,valid_n)}</small>${meter(count,valid_n)}</li>`;
      }).join('');
      return `<article data-measure="${key}">
        <h3>${title}</h3>
        <p>${multi?t('多选','Multiple labels'):t('单选','One label')} · n = ${valid_n}${unknown?t(` · ${unknown} 题未知`,` · ${unknown} unknown`):''}</p>
        <ul role="list">${lines}</ul></article>`;
    };
    const grid = keys=>`<div class="trait-grid">${keys.map(chart).join('')}</div>`;
    const columns = ['D1_primary','D2_tech_depth','D3_gating','D6_epistemic_rigor'].map(key=>fields[key]);
    const rows = data.top_combos_D;
    const frequent = rows.reduce((sum,row)=>sum+row.count,0);
    const unique = data.unique_combos_D;
    const combos = rows.map(({tuple, count}) => `<tr>
        ${tuple.map((code,i) => `<td><span aria-hidden="true">${columns[i][0]}</span>${columns[i][1][code]}</td>`).join('')}
        <td><span aria-hidden="true">${t('题数','Tasks')}</span><b>${count}</b> <small>${percent(count,n)}</small></td>
      </tr>`).join('');
    return `<div class="profiles">
      <h3 id="profile-distributions">${t('任务角色与用户设定','Task roles and user profiles')}</h3>
      <p class="trait-scope">${t(
        `以下展示 ${n} 道评测任务中的模拟用户设定。`,
        `These profiles describe the simulated users in the ${n} benchmark tasks.`
      )}</p>
      ${grid(['D1_primary','D2_tech_depth','D3_gating','D5a_spec_primary','D5b_guardrails','D6_epistemic_rigor'])}
      ${grid(['D7_register','D4_division'])}
      <details class="profile-method trait-more"><summary>${t('兼任职责、需求表达方式与环境限制','Additional roles, ways of expressing requirements and access constraints')}</summary>
        ${grid(['D1_values','D5a_spec_values','D4_env_constraint_driven'])}
      </details>
      <h3 id="profile-combinations">${t('常见用户特征组合','Common user profiles')}</h3>
      <p>${t(
        `按主责角色、技术介入、授权方式和验收依据划分，${n} 道题共有 ${unique} 种组合。最常见的 ${rows.length} 种覆盖 ${frequent} 道题（${percent(frequent,n)}）。`,
        `The ${n} tasks define ${unique} combinations of role, technical involvement, delegation and acceptance criteria. The ${rows.length} most common combinations cover ${frequent} tasks (${percent(frequent,n)}).`
      )}</p>
      <table class="profile-table" aria-labelledby="profile-combinations">
        <thead><tr>${columns.map(([title])=>`<th scope="col">${title}</th>`).join('')}<th scope="col">${t('题数与占比','Tasks and share')}</th></tr></thead>
        <tbody>${combos}</tbody>
      </table>
    </div>`;
  }

  window.renderStudy = function renderStudy({ meta, fig2b }, lang) {
    const t = (zh, en) => lang === 'zh' ? zh : en;
    return `<div class="rcs">${profiles(fig2b, meta.tasks, t)}</div>`;
  };
})();
