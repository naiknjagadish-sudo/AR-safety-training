/**
 * js/views.js
 * Renders all 10 application views and binds interactive scenarios, PPE checks,
 * hazard practice, emergency drills, 24-question assessment, and progress history.
 */

(function () {
  'use strict';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch {
      return iso;
    }
  }

  function renderPhotoFigure(photo, tall = false) {
    if (!photo) return '';
    return `
      <figure class="photo-figure ${tall ? 'tall' : ''}">
        <img
          src="${esc(photo.url)}"
          alt="${esc(photo.alt)}"
          onerror="this.onerror=null; this.src='${photo.fallback}';"
        />
        <figcaption class="photo-caption">
          ${esc(photo.caption)}
          <br/>
          <span>Photo: <strong>${esc(photo.author)}</strong> (${esc(photo.license)}, Wikimedia Commons)</span>
        </figcaption>
      </figure>
    `;
  }

  function getPpeIconSvg(id) {
    const icons = {
      helmet: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 18h20v2H2z"/><path d="M4 18v-3a8 8 0 0 1 16 0v3"/><path d="M12 7v4"/></svg>',
      goggles: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10h20v4a3 3 0 0 1-3 3h-3l-2-2h-4l-2 2H5a3 3 0 0 1-3-3v-4z"/><circle cx="7" cy="13" r="1.5"/><circle cx="17" cy="13" r="1.5"/></svg>',
      gloves: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10V5a2 2 0 0 0-4 0v9l-1.5-1.5a2 2 0 0 0-2.8 2.8L6 20h10a4 4 0 0 0 4-4v-5a2 2 0 0 0-2-2z"/></svg>',
      footwear: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h6v8l7 2a3 3 0 0 1 2 3v3H4V4z"/><path d="M4 17h16"/></svg>',
      vest: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3l3 2 3-2 3 2 3-2 2 5-2 2v10H6V10L4 8l2-5z"/><line x1="6" y1="14" x2="18" y2="14"/></svg>',
      respirator: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 11a7 7 0 0 1 14 0v3a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-3z"/><circle cx="9" cy="14" r="1.5"/><circle cx="15" cy="14" r="1.5"/></svg>',
      hearing: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 13V9a8 8 0 0 1 16 0v4"/><rect x="2" y="13" width="4" height="6" rx="1.5"/><rect x="18" y="13" width="4" height="6" rx="1.5"/></svg>',
      harness: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M8 9h8l2 11H6L8 9z"/><path d="M8 14h8"/></svg>'
    };
    return icons[id] || icons.helmet;
  }

  /**
   * Reusable helper to bind a multiple-choice scenario card with retry support.
   */
  function t(key, vars) {
    return window.FORGESAFE_I18N ? window.FORGESAFE_I18N.t(key, vars) : key;
  }

  function renderScenarioCard(sc, isCompleted, bucketKey, pointsAward, categoryLabel) {
    return `
      <article class="scenario-card" data-scenario-id="${esc(sc.id)}">
        <div class="scenario-header">
          <span class="badge badge-navy">${esc(sc.topic || sc.category)}</span>
          <span class="badge ${isCompleted ? 'badge-safe' : 'badge-amber'}" data-sc-status>
            ${esc(isCompleted ? t('statusCompleted') : t('practiceScenario'))}
          </span>
        </div>
        <h3>${esc(sc.title)}</h3>
        <div class="scenario-prompt">${esc(sc.prompt || sc.situation)}</div>
        <div class="option-list">
          ${sc.options.map((opt, idx) => `
            <button type="button" class="option-btn" data-opt-idx="${idx}">
              <span class="option-key">${String.fromCharCode(65 + idx)}</span>
              <span>${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
        <div class="sc-feedback"></div>
        <div class="scenario-actions">
          <button type="button" class="btn btn-secondary btn-sm sc-retry-btn" style="display:none;">${esc(t('retryScenario'))}</button>
        </div>
      </article>
    `;
  }

  function bindScenarioCards(container, list, bucketKey, pointsAward, categoryLabel, onAfterUpdate) {
    list.forEach(sc => {
      const card = container.querySelector(`[data-scenario-id="${sc.id}"]`);
      if (!card) return;
      const optBtns = card.querySelectorAll('[data-opt-idx]');
      const fb = card.querySelector('.sc-feedback');
      const retryBtn = card.querySelector('.sc-retry-btn');
      const statusBadge = card.querySelector('[data-sc-status]');

      const resetCard = () => {
        optBtns.forEach(b => {
          b.disabled = false;
          b.classList.remove('correct', 'incorrect', 'selected');
        });
        fb.innerHTML = '';
        retryBtn.style.display = 'none';
      };

      retryBtn.addEventListener('click', resetCard);

      optBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.dataset.optIdx);
          const isCorrect = chosen === sc.correctIndex;
          optBtns.forEach((b, idx) => {
            b.disabled = true;
            if (idx === sc.correctIndex) b.classList.add('correct');
            else if (idx === chosen && !isCorrect) b.classList.add('incorrect');
          });

          if (isCorrect) {
            window.FORGESAFE_STORAGE.recordUniqueCompletion(
              bucketKey,
              sc.id,
              `Completed ${categoryLabel}: ${sc.title}`,
              categoryLabel,
              pointsAward
            );
            statusBadge.className = 'badge badge-safe';
            statusBadge.textContent = t('statusCompleted');
            fb.innerHTML = `<div class="feedback-panel correct"><strong>${esc(t('correctResp'))}</strong> ${esc(sc.explanation)}</div>`;
          } else {
            fb.innerHTML = `<div class="feedback-panel incorrect"><strong>${esc(t('incorrectResp'))}</strong> ${esc(sc.explanation)}</div>`;
          }

          retryBtn.style.display = 'inline-flex';
          if (onAfterUpdate) onAfterUpdate();
        });
      });
    });
  }

  // =========================================================================
  // VIEW 1: DASHBOARD
  // =========================================================================
  function renderDashboard(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();
    const metrics = window.FORGESAFE_STORAGE.getMetrics();
    const initials = state.profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(s => s[0].toUpperCase())
      .join('') || 'VT';

    // Determine next suggested training actions dynamically
    const suggestions = [];
    if (state.completedMiningScenarios.length < data.MINING_SCENARIOS.length) {
      suggestions.push({ title: 'Mining Safety Scenarios', meta: `${state.completedMiningScenarios.length}/${data.MINING_SCENARIOS.length} completed`, nav: 'mining' });
    }
    if (state.completedMfgScenarios.length < data.MANUFACTURING_SCENARIOS.length) {
      suggestions.push({ title: 'Manufacturing Shop-Floor Scenarios', meta: `${state.completedMfgScenarios.length}/${data.MANUFACTURING_SCENARIOS.length} completed`, nav: 'manufacturing' });
    }
    if (state.completedSimCheckpoints.mining.length + state.completedSimCheckpoints.manufacturing.length < 10) {
      suggestions.push({ title: '3D Mining & Workshop Hazard Checkpoints', meta: `${state.completedSimCheckpoints.mining.length + state.completedSimCheckpoints.manufacturing.length}/10 checkpoints passed`, nav: 'simulator' });
    }
    if (!metrics.hasPassedQuiz) {
      suggestions.push({ title: 'Final Safety Assessment (24 Questions)', meta: `Pass mark: ${data.PASS_MARK_PERCENT}%`, nav: 'assessment' });
    }
    if (!suggestions.length) {
      suggestions.push({ title: 'Retake Final Safety Assessment', meta: 'All primary tracks completed', nav: 'assessment' });
    }

    const recentLogs = state.activityLog.slice(0, 5);

    root.innerHTML = `
      <div class="stack-lg">
        <!-- Welcome & Profile Banner -->
        <section class="welcome-banner">
          <div>
            <span class="badge badge-amber">${esc(state.isDemoData ? t('dashSampleBadge') : t('dashLiveBadge'))}</span>
            <h2>${esc(t('dashWelcome', { name: state.profile.name }))}</h2>
            <p>${esc(t('dashLead'))}</p>
            <div class="welcome-meta">
              <button type="button" class="btn btn-amber" id="dashStartTrainingBtn">${esc(t('topStartBtn'))}</button>
              <a href="#simulator" class="btn btn-navy-outline" data-nav="simulator">${esc(t('dashLaunchSim'))}</a>
              <a href="#assessment" class="btn btn-navy-outline" data-nav="assessment">${esc(t('dashTakeQuiz'))}</a>
            </div>
          </div>
          <div class="profile-panel">
            <div class="profile-panel-head">
              <div class="avatar-badge">${esc(initials)}</div>
              <div>
                <strong>${esc(state.profile.name)}</strong>
                <small>${esc(state.profile.role)}</small>
              </div>
            </div>
            <p class="profile-panel-note">
              ${esc(state.isDemoData ? t('dashDemoNote') : t('dashLiveNote'))}
            </p>
            <div class="profile-panel-actions">
              <button type="button" class="btn btn-sm btn-navy-outline" id="dashFreshStartBtn">${esc(t('dashStartClean'))}</button>
            </div>
          </div>
        </section>

        <!-- 4 Truthful KPI Cards -->
        <section class="grid-4" aria-label="Training Progress Summary">
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiModules'))}</span>
            <div class="kpi-value">${metrics.completedModCount} / ${metrics.totalModules}</div>
            <span class="kpi-foot">${esc(t('kpiPending', { n: metrics.totalModules - metrics.completedModCount }))}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiProgress'))}</span>
            <div class="kpi-value">${metrics.overallPercent}%</div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill navy" style="width:${metrics.overallPercent}%"></div>
            </div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiPoints'))}</span>
            <div class="kpi-value">${state.points} pts</div>
            <span class="kpi-foot">${esc(state.isDemoData ? t('kpiPointsDemo') : t('kpiPointsLive'))}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiQuiz'))}</span>
            <div class="kpi-value">${metrics.bestQuiz ? metrics.bestQuiz.percentage + '%' : '—'}</div>
            <span class="kpi-foot">
              ${metrics.bestQuiz
                ? `${metrics.bestQuiz.score}/${metrics.bestQuiz.total} (${metrics.bestQuiz.passed ? 'Pass' : 'Below 75% Pass'})`
                : esc(t('kpiNoQuiz'))}
            </span>
          </div>
        </section>

        <!-- Recent Activity & Suggested Upcoming Training -->
        <section class="grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${esc(t('recentTitle'))}</h3>
                <p class="card-subtitle">${esc(state.isDemoData ? t('recentSubDemo') : t('recentSubLive'))}</p>
              </div>
            </div>
            <div>
              ${recentLogs.map(item => `
                <div class="list-row">
                  <div class="list-row-main">
                    <strong>${esc(item.label)}</strong>
                    <small>${esc(item.category)} · ${formatDate(item.timestamp)}</small>
                  </div>
                  ${item.points ? `<span class="badge badge-navy">+${item.points} pts</span>` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${esc(t('upcomingTitle'))}</h3>
                <p class="card-subtitle">${esc(t('upcomingSub'))}</p>
              </div>
              <a href="#modules" class="btn btn-secondary btn-sm" data-nav="modules">${esc(t('allModulesBtn'))}</a>
            </div>
            <div>
              ${suggestions.map(s => `
                <div class="list-row">
                  <div class="list-row-main">
                    <strong>${esc(s.title)}</strong>
                    <small>${esc(s.meta)}</small>
                  </div>
                  <a href="#${s.nav}" class="btn btn-primary btn-sm" data-nav="${s.nav}">${esc(t('openBtn'))}</a>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Quick Access to Core Modules -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${esc(t('quickAccessTitle'))}</h3>
              <p class="card-subtitle">${esc(t('quickAccessSub'))}</p>
            </div>
          </div>
          <div class="grid-3">
            ${data.MODULES.map(rawMod => {
              const m = window.FORGESAFE_I18N.getModule(rawMod);
              const done = state.completedModules.includes(m.id);
              return `
                <div class="card" style="padding:16px; background:var(--bg-subtle);">
                  <div class="scenario-header" style="margin-bottom:6px;">
                    <span class="badge badge-navy">${esc(m.code)}</span>
                    <span class="badge ${done ? 'badge-safe' : 'badge-amber'}">${esc(done ? t('statusCompleted') : t('statusPending'))}</span>
                  </div>
                  <strong style="display:block; font-size:15px; color:var(--text-heading); margin-bottom:4px;">${esc(m.title)}</strong>
                  <p style="margin:0 0 12px; font-size:12.5px; color:var(--text-secondary);">${esc(m.summary)}</p>
                  <a href="#${m.view}" class="btn btn-secondary btn-sm" data-nav="${m.view}">${esc(t('openModuleArrow'))}</a>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <!-- Required Platform Benefits Section -->
        <section class="card" id="why-platform">
          <div class="card-header">
            <div>
              <span class="section-eyebrow">${esc(t('whyEyebrow'))}</span>
              <h3 class="card-title" style="font-size:20px;">${esc(t('whyTitle'))}</h3>
              <p class="card-subtitle">${esc(t('whySub'))}</p>
            </div>
          </div>
          <div class="benefits-grid">
            ${data.PLATFORM_BENEFITS.map((rawB, i) => {
              const b = window.FORGESAFE_I18N.getBenefit(i, rawB);
              return `
                <div class="benefit-card">
                  <h4><span class="topic-num">0${i + 1}</span> ${esc(b.title)}</h4>
                  <p>${esc(b.description)}</p>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('dashStartTrainingBtn')?.addEventListener('click', () => {
      const target = suggestions[0]?.nav || 'modules';
      window.FORGESAFE_APP.navigate(target);
    });

    document.getElementById('dashFreshStartBtn')?.addEventListener('click', () => {
      window.FORGESAFE_STORAGE.resetToFresh();
      window.FORGESAFE_APP.rerender();
    });
  }

  // =========================================================================
  // VIEW 2: TRAINING MODULES
  // =========================================================================
  function renderModules(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('modEyebrow'))}</span>
            <h2 class="section-title">${esc(t('modTitle'))}</h2>
            <p class="section-desc">${esc(t('modDesc'))}</p>
          </div>
          <div class="filter-bar" id="moduleFilterBar">
            <button type="button" class="filter-btn active" data-filter="all">${esc(t('filterAll'))}</button>
            <button type="button" class="filter-btn" data-filter="Mining">${esc(t('filterMining'))}</button>
            <button type="button" class="filter-btn" data-filter="Manufacturing">${esc(t('filterMfg'))}</button>
            <button type="button" class="filter-btn" data-filter="PPE & Vision">${esc(t('filterPpe'))}</button>
            <button type="button" class="filter-btn" data-filter="Emergency & Assessment">${esc(t('filterEmergency'))}</button>
          </div>
        </div>

        <div class="grid-3" id="modulesCatalogGrid">
          ${data.MODULES.map(rawMod => {
            const m = window.FORGESAFE_I18N.getModule(rawMod);
            const done = state.completedModules.includes(m.id);
            return `
              <article class="module-card" data-cat="${esc(m.category)}">
                ${renderPhotoFigure(m.photo)}
                <div class="module-card-body">
                  <div class="scenario-header" style="margin-bottom:2px;">
                    <span class="badge badge-navy">${esc(m.code)} · ${esc(m.duration)}</span>
                    <span class="badge ${done ? 'badge-safe' : 'badge-amber'}">${esc(done ? t('statusCompleted') : t('statusInProgress'))}</span>
                  </div>
                  <h3>${esc(m.title)}</h3>
                  <p>${esc(m.summary)}</p>
                  <ul class="topic-checklist">
                    ${m.objectives.map(obj => `<li>${esc(obj)}</li>`).join('')}
                  </ul>
                  <div class="module-card-footer">
                    <a href="#${m.view}" class="btn btn-primary btn-sm" data-nav="${m.view}">${esc(t('openBtn'))}</a>
                    <button type="button" class="btn btn-secondary btn-sm" data-toggle-mod="${m.id}" data-mod-title="${esc(m.title)}">
                      ${esc(done ? t('markPending') : t('markComplete'))}
                    </button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <div class="notice-box">
          <strong>${esc(t('instructorNotePrefix'))}</strong> ${esc(t('instructorNoteBody'))}
        </div>
      </div>
    `;

    root.querySelectorAll('#moduleFilterBar .filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('#moduleFilterBar .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        root.querySelectorAll('#modulesCatalogGrid .module-card').forEach(card => {
          const cat = card.dataset.cat;
          card.style.display = filter === 'all' || cat.includes(filter) ? 'flex' : 'none';
        });
      });
    });

    root.querySelectorAll('[data-toggle-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.FORGESAFE_STORAGE.toggleModuleComplete(btn.dataset.toggleMod, btn.dataset.modTitle);
        window.FORGESAFE_APP.rerender();
      });
    });
  }

  // =========================================================================
  // VIEW 3: MINING SAFETY MODULE
  // =========================================================================
  function renderMining(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('mineEyebrow'))}</span>
            <h2 class="section-title">${esc(t('mineTitle'))}</h2>
            <p class="section-desc">${esc(t('mineDesc'))}</p>
          </div>
          <a href="#simulator" class="btn btn-amber" data-nav="simulator" data-sim-preset="mining">${esc(t('mineSimBtn'))}</a>
        </div>

        <section class="grid-2">
          <div class="card" style="padding:0; overflow:hidden;">
            ${renderPhotoFigure(data.PHOTOS.miningTeam, true)}
          </div>
          <div class="card" style="padding:0; overflow:hidden;">
            ${renderPhotoFigure(data.PHOTOS.haulTruckBlindZones, true)}
          </div>
        </section>

        <section>
          <h3 style="margin:0 0 12px; color:var(--text-heading);">${esc(t('mineTopicsTitle'))}</h3>
          <div class="topic-grid">
            ${data.MINING_TOPICS.map((rawT, idx) => {
              const tp = window.FORGESAFE_I18N.getMiningTopic(idx, rawT);
              return `
                <article class="topic-card">
                  <div class="topic-card-top">
                    <span class="topic-num">${esc(t('topicPrefix'))} ${esc(tp.num)}</span>
                    <span class="badge badge-navy">${esc(tp.badge)}</span>
                  </div>
                  <h3>${esc(tp.title)}</h3>
                  <p>${esc(tp.summary)}</p>
                  <ul class="topic-checklist">
                    ${tp.points.map(p => `<li>${esc(p)}</li>`).join('')}
                  </ul>
                </article>
              `;
            }).join('')}
          </div>
        </section>

        <section>
          <div class="section-header" style="margin-bottom:14px;">
            <div>
              <h3 style="margin:0; color:var(--text-heading);">${esc(t('mineScenariosTitle'))}</h3>
              <p style="margin:4px 0 0; font-size:13.5px; color:var(--text-secondary);">${esc(t('scenariosCountSub', { done: state.completedMiningScenarios.length, total: data.MINING_SCENARIOS.length }))}</p>
            </div>
          </div>
          <div class="grid-2" id="miningScenariosGrid">
            ${data.MINING_SCENARIOS.map(sc => renderScenarioCard(sc, state.completedMiningScenarios.includes(sc.id))).join('')}
          </div>
        </section>
      </div>
    `;

    bindScenarioCards(
      root.querySelector('#miningScenariosGrid'),
      data.MINING_SCENARIOS,
      'completedMiningScenarios',
      20,
      'Mining Safety'
    );
  }

  // =========================================================================
  // VIEW 4: MANUFACTURING SAFETY MODULE
  // =========================================================================
  function renderManufacturing(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('mfgEyebrow'))}</span>
            <h2 class="section-title">${esc(t('mfgTitle'))}</h2>
            <p class="section-desc">${esc(t('mfgDesc'))}</p>
          </div>
          <a href="#simulator" class="btn btn-amber" data-nav="simulator" data-sim-preset="manufacturing">${esc(t('mfgSimBtn'))}</a>
        </div>

        <section class="grid-3">
          <div class="card" style="padding:0; overflow:hidden;">${renderPhotoFigure(data.PHOTOS.cncFacility)}</div>
          <div class="card" style="padding:0; overflow:hidden;">${renderPhotoFigure(data.PHOTOS.millingFactory)}</div>
          <div class="card" style="padding:0; overflow:hidden;">${renderPhotoFigure(data.PHOTOS.weldingWorkshop)}</div>
        </section>

        <section>
          <h3 style="margin:0 0 12px; color:var(--text-heading);">${esc(t('mfgTopicsTitle'))}</h3>
          <div class="topic-grid">
            ${data.MANUFACTURING_TOPICS.map((rawT, idx) => {
              const tp = window.FORGESAFE_I18N.getMfgTopic(idx, rawT);
              return `
                <article class="topic-card">
                  <div class="topic-card-top">
                    <span class="topic-num">${esc(t('topicPrefix'))} ${esc(tp.num)}</span>
                    <span class="badge badge-navy">${esc(tp.badge)}</span>
                  </div>
                  <h3>${esc(tp.title)}</h3>
                  <p>${esc(tp.summary)}</p>
                  <ul class="topic-checklist">
                    ${tp.points.map(p => `<li>${esc(p)}</li>`).join('')}
                  </ul>
                </article>
              `;
            }).join('')}
          </div>
        </section>

        <section>
          <div class="section-header" style="margin-bottom:14px;">
            <div>
              <h3 style="margin:0; color:var(--text-heading);">${esc(t('mfgScenariosTitle'))}</h3>
              <p style="margin:4px 0 0; font-size:13.5px; color:var(--text-secondary);">${esc(t('scenariosCountSub', { done: state.completedMfgScenarios.length, total: data.MANUFACTURING_SCENARIOS.length }))}</p>
            </div>
          </div>
          <div class="grid-2" id="mfgScenariosGrid">
            ${data.MANUFACTURING_SCENARIOS.map(sc => renderScenarioCard(sc, state.completedMfgScenarios.includes(sc.id))).join('')}
          </div>
        </section>
      </div>
    `;

    bindScenarioCards(
      root.querySelector('#mfgScenariosGrid'),
      data.MANUFACTURING_SCENARIOS,
      'completedMfgScenarios',
      20,
      'Manufacturing Safety'
    );
  }

  // =========================================================================
  // VIEW 5: AR & 3D SIMULATOR
  // =========================================================================
  function renderSimulator(root, initialScene = 'mining') {
    const isFileProtocol = window.location.protocol === 'file:';

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('simEyebrow'))}</span>
            <h2 class="section-title" id="simSceneHeading">${esc(t('simTitle'))}</h2>
            <p class="section-desc" id="simSceneSubheading">${esc(t('simSub'))}</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${initialScene === 'mining' ? 'btn-primary' : 'btn-secondary'}" data-scene-switch="mining">${esc(t('simSceneMineBtn'))}</button>
            <button type="button" class="btn btn-sm ${initialScene === 'manufacturing' ? 'btn-primary' : 'btn-secondary'}" data-scene-switch="manufacturing">${esc(t('simSceneMfgBtn'))}</button>
          </div>
        </div>

        <div class="simulator-toolbar">
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="simResetCamBtn">${esc(t('simResetCam'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="simToggleLabelsBtn">${esc(t('simHideLabels'))}</button>
            <button type="button" class="btn btn-amber btn-sm" id="simCameraOverlayBtn">${esc(t('simEnableCam'))}</button>
            <button type="button" class="btn btn-primary btn-sm" id="simStartXrBtn" disabled>${esc(t('simStartXr'))}</button>
          </div>
          <span style="font-size:12px; color:var(--text-muted);" id="simXrStatusText">${esc(t('simCheckingCaps'))}</span>
        </div>

        <div id="simStatusBanner" class="notice-box">
          ${esc(t('simEnvNotice'))}
        </div>

        <div class="simulator-grid">
          <div class="stack-md">
            <div class="viewport-container" id="simViewportWrap">
              <video id="simCameraBg" class="camera-feed-bg" playsinline muted></video>
              <div id="simCanvasHost" aria-label="Interactive Three.js 3D industrial safety scene"></div>
              <div id="simLabelsLayer" class="sim-labels-layer"></div>

              <div class="sim-hud-top">
                <span class="sim-hud-badge">${esc(t('simHudTop'))}</span>
                <span class="sim-hud-badge" id="simSceneScoreText">0 / 5</span>
              </div>

              <div class="sim-overlay-warning" id="simOverlayWarning">
                ${esc(t('simOverlayWarn'))}
              </div>

              <div class="sim-hud-bottom">
                <span class="sim-controls-hint">${esc(t('simHudBottom'))}</span>
              </div>

              <div class="sim-fallback-panel ${isFileProtocol ? 'visible' : ''}" id="simFallbackPanel">
                <h3 style="margin:0 0 8px;">Local Web Server Required for 3D ES Modules, Camera &amp; WebXR</h3>
                <p style="max-width:480px; font-size:13.5px; color:#cbd5e1;">
                  ${isFileProtocol
                    ? 'You opened index.html via file://. Browsers restrict ES module imports, camera access, and WebXR on file:// URLs. Open this folder in VS Code and start Live Server (or run python -m http.server 8000) to unlock the full 3D/AR simulator.'
                    : 'WebGL could not initialize in this browser environment. Check hardware acceleration or try a modern desktop/mobile browser.'}
                </p>
              </div>
            </div>

            <div class="cap-grid" id="simCapabilityBox"></div>

            <div class="notice-box amber">
              <strong>${esc(t('simHttpsNotePrefix'))}</strong> ${esc(t('simHttpsNoteBody'))}
            </div>
          </div>

          <aside class="stack-md">
            <div class="card">
              <div class="card-header" style="margin-bottom:10px;">
                <div>
                  <span class="section-eyebrow">${esc(t('simSceneProgress'))}</span>
                  <h3 class="card-title">${esc(t('simCheckpointsTitle'))}</h3>
                </div>
              </div>
              <div class="progress-bar-track" style="margin-bottom:12px;">
                <div class="progress-bar-fill safe" id="simSceneProgressBar" style="width:0%;"></div>
              </div>
              <div class="sim-checkpoint-list" id="simCheckpointsHost"></div>
            </div>

            <div class="card">
              <div class="card-header" style="margin-bottom:10px;">
                <div>
                  <span class="section-eyebrow">${esc(t('simInspectorEyebrow'))}</span>
                  <h3 class="card-title">${esc(t('simInspectorTitle'))}</h3>
                </div>
              </div>
              <div id="simInspectorHost"></div>
            </div>
          </aside>
        </div>
      </div>
    `;

    if (isFileProtocol || !window.FORGESAFE_SIMULATOR) {
      return;
    }

    const sim = window.FORGESAFE_SIMULATOR;
    sim.mount(
      {
        viewportWrap: document.getElementById('simViewportWrap'),
        canvasHost: document.getElementById('simCanvasHost'),
        labelsLayer: document.getElementById('simLabelsLayer'),
        videoBg: document.getElementById('simCameraBg'),
        overlayWarning: document.getElementById('simOverlayWarning'),
        fallbackPanel: document.getElementById('simFallbackPanel'),
        capabilityBox: document.getElementById('simCapabilityBox'),
        checkpointsHost: document.getElementById('simCheckpointsHost'),
        inspectorHost: document.getElementById('simInspectorHost'),
        sceneScoreText: document.getElementById('simSceneScoreText'),
        sceneProgressBar: document.getElementById('simSceneProgressBar'),
        sceneHeading: document.getElementById('simSceneHeading'),
        sceneSubheading: document.getElementById('simSceneSubheading'),
        statusBanner: document.getElementById('simStatusBanner'),
        xrBtn: document.getElementById('simStartXrBtn'),
        xrStatusText: document.getElementById('simXrStatusText'),
        camBtn: document.getElementById('simCameraOverlayBtn')
      },
      initialScene
    );

    root.querySelectorAll('[data-scene-switch]').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('[data-scene-switch]').forEach(b => {
          b.className = 'btn btn-sm btn-secondary';
        });
        btn.className = 'btn btn-sm btn-primary';
        sim.setScene(btn.dataset.sceneSwitch);
      });
    });

    document.getElementById('simResetCamBtn')?.addEventListener('click', () => sim.resetCamera());
    document.getElementById('simToggleLabelsBtn')?.addEventListener('click', e => {
      const visible = sim.toggleLabels();
      e.target.textContent = visible ? t('simHideLabels') : t('simShowLabels');
    });
    document.getElementById('simCameraOverlayBtn')?.addEventListener('click', () => sim.toggleCameraOverlay());
    document.getElementById('simStartXrBtn')?.addEventListener('click', () => sim.startWebXR());
  }

  // =========================================================================
  // VIEW 6: PPE TRAINING & AI DEMONSTRATION
  // =========================================================================
  function renderPpeAndAi(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('ppeEyebrow'))}</span>
            <h2 class="section-title">${esc(t('ppeTitle'))}</h2>
            <p class="section-desc">${esc(t('ppeDesc'))}</p>
          </div>
        </div>

        <div class="tab-bar" role="tablist">
          <button type="button" class="tab-btn active" data-ppe-tab="reference">${esc(t('ppeTab1', { done: state.completedPpeScenarios.length, total: data.PPE_SCENARIOS.length }))}</button>
          <button type="button" class="tab-btn" data-ppe-tab="ai-demo">${esc(t('ppeTab2'))}</button>
        </div>

        <!-- TAB 1: PPE Reference & Interactive Kit Challenges -->
        <div id="ppeTabReference" class="stack-lg">
          <div class="notice-box amber">
            <strong>${esc(t('ppeRulePrefix'))}</strong> ${esc(t('ppeRuleBody'))}
          </div>

          <section class="grid-2">
            <div class="card" style="padding:0; overflow:hidden;">${renderPhotoFigure(data.PHOTOS.ppeEquipment)}</div>
            <div class="card" style="padding:0; overflow:hidden;">${renderPhotoFigure(data.PHOTOS.workerPpe)}</div>
          </section>

          <section>
            <h3 style="margin:0 0 12px; color:var(--text-heading);">${esc(t('ppeCatalogTitle'))}</h3>
            <div class="grid-2">
              ${data.PPE_CATALOG.map(item => `
                <article class="ppe-card">
                  <div class="ppe-card-head">
                    <div class="ppe-icon-box">${getPpeIconSvg(item.id)}</div>
                    <div>
                      <h4 style="margin:0; font-size:15.5px; color:var(--text-heading);">${esc(window.FORGESAFE_I18N.getPpeName(item))}</h4>
                      <span class="badge badge-navy" style="margin-top:4px;">${esc(item.standard)}</span>
                    </div>
                  </div>
                  <ul class="ppe-spec-list">
                    <li><strong>${esc(t('ppePurpose'))}</strong> ${esc(item.purpose)}</li>
                    <li><strong>${esc(t('ppeHazards'))}</strong> ${esc(item.hazards)}</li>
                    <li><strong>${esc(t('ppeContext'))}</strong> ${esc(item.context)}</li>
                    <li><strong>${esc(t('ppeFit'))}</strong> ${esc(item.fitNotes)}</li>
                  </ul>
                </article>
              `).join('')}
            </div>
          </section>

          <section>
            <h3 style="margin:0 0 6px; color:var(--text-heading);">${esc(t('ppeChallengeTitle'))}</h3>
            <p style="margin:0 0 14px; font-size:13.5px; color:var(--text-secondary);">${esc(t('ppeChallengeSub'))}</p>
            <div class="stack-md" id="ppeChallengesHost">
              ${data.PPE_SCENARIOS.map(sc => {
                const done = state.completedPpeScenarios.includes(sc.id);
                return `
                  <article class="scenario-card" data-ppe-sc="${esc(sc.id)}">
                    <div class="scenario-header">
                      <span class="badge badge-navy">TASK-BASED PPE CHECK</span>
                      <span class="badge ${done ? 'badge-safe' : 'badge-amber'}" data-ppe-badge>${esc(done ? t('statusCompleted') : t('statusPending'))}</span>
                    </div>
                    <h3>${esc(sc.title)}</h3>
                    <div class="scenario-prompt">${esc(sc.description)}</div>
                    <div class="ppe-kit-grid">
                      ${data.PPE_CATALOG.map(item => `
                        <label class="ppe-check-tile">
                          <input type="checkbox" value="${esc(item.id)}" />
                          <span>${esc(window.FORGESAFE_I18N.getPpeName(item))}</span>
                        </label>
                      `).join('')}
                    </div>
                    <div class="scenario-actions">
                      <button type="button" class="btn btn-primary btn-sm" data-verify-ppe>${esc(t('ppeVerifyBtn'))}</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-reset-ppe>${esc(t('ppeClearBtn'))}</button>
                    </div>
                    <div class="ppe-fb"></div>
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        </div>

        <!-- TAB 2: Honest AI PPE Detection Demonstration -->
        <div id="ppeTabAiDemo" class="stack-lg" style="display:none;">
          <div class="notice-box danger">
            <strong>${esc(t('aiDisclosurePrefix'))}</strong> ${esc(t('aiDisclosureBody'))}
          </div>

          <div class="ai-stage-wrap">
            <div class="stack-md">
              <div class="card" style="padding:14px;">
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:space-between;">
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-amber btn-sm" id="aiStartCamBtn">${esc(t('aiStartCam'))}</button>
                    <button type="button" class="btn btn-danger btn-sm" id="aiStopCamBtn" disabled>${esc(t('aiStopCam'))}</button>
                    <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                      ${esc(t('aiUploadImg'))}
                      <input type="file" id="aiFileInput" accept="image/*" hidden />
                    </label>
                    <button type="button" class="btn btn-secondary btn-sm" id="aiSampleImgBtn">${esc(t('aiSampleBtn'))}</button>
                  </div>
                  <span class="badge badge-navy" id="aiStatusBadge">Idle</span>
                </div>
              </div>

              <div id="aiStatusBox" class="notice-box">Ready. Click "Start Camera AI Demo" or upload a local image to run COCO-SSD in-browser.</div>

              <div class="ai-canvas-box">
                <video id="aiVideo" playsinline muted></video>
                <canvas id="aiOverlayCanvas"></canvas>
                <div class="ai-placeholder" id="aiPlaceholder">
                  <strong style="display:block; margin-bottom:6px; font-size:15px;">${esc(t('aiCanvasTitle'))}</strong>
                  <span style="font-size:13px; color:#94a3b8;">${esc(t('aiCanvasHint'))}</span>
                </div>
              </div>
            </div>

            <div class="stack-md">
              <div class="card">
                <div class="card-header" style="margin-bottom:8px;">
                  <div>
                    <h3 class="card-title">${esc(t('aiOutputTitle'))}</h3>
                    <p class="card-subtitle">${esc(t('aiOutputSub'))}</p>
                  </div>
                </div>
                <div id="aiResultsList">
                  <p style="margin:0; font-size:13px; color:var(--text-muted);">${esc(t('aiNoFrames'))}</p>
                </div>
              </div>

              <div class="card">
                <h3 class="card-title" style="margin-bottom:8px;">${esc(t('aiHookTitle'))}</h3>
                <p style="margin:0 0 10px; font-size:13px; color:var(--text-secondary);">
                  In <code>js/ai-ppe.js</code>, the controller exposes <code>window.FORGESAFE_AI_DEMO.registerCustomPpeModel(detectorFn, meta)</code>.
                  To enable genuine automated PPE checks later, connect a TensorFlow.js <code>GraphModel</code> trained and validated on labeled industrial datasets (e.g., <code>hardhat</code>, <code>no-hardhat</code>, <code>safety-vest</code>, <code>goggles</code>) with precision/recall verification across site lighting conditions.
                </p>
                <div class="notice-box">
                  <strong>Never rely on unvalidated vision models</strong> for live workplace compliance enforcement or access control.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Tab switching + safe camera cleanup when leaving AI tab
    const tabBtns = root.querySelectorAll('[data-ppe-tab]');
    const refTab = document.getElementById('ppeTabReference');
    const aiTab = document.getElementById('ppeTabAiDemo');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.ppeTab;
        if (target === 'reference') {
          window.FORGESAFE_AI_DEMO.stopCameraDemo();
          refTab.style.display = 'flex';
          aiTab.style.display = 'none';
        } else {
          refTab.style.display = 'none';
          aiTab.style.display = 'flex';
        }
      });
    });

    // Bind PPE Kit Verification Challenges
    data.PPE_SCENARIOS.forEach(sc => {
      const card = root.querySelector(`[data-ppe-sc="${sc.id}"]`);
      if (!card) return;
      const checkboxes = Array.from(card.querySelectorAll('input[type="checkbox"]'));
      const fb = card.querySelector('.ppe-fb');
      const badge = card.querySelector('[data-ppe-badge]');

      card.querySelector('[data-reset-ppe]').addEventListener('click', () => {
        checkboxes.forEach(cb => { cb.checked = false; });
        fb.innerHTML = '';
      });

      card.querySelector('[data-verify-ppe]').addEventListener('click', () => {
        const picked = checkboxes.filter(cb => cb.checked).map(cb => cb.value);
        const missing = sc.required.filter(r => !picked.includes(r));
        const unsafePicked = sc.unsafe.filter(u => picked.includes(u));
        const extra = picked.filter(p => !sc.required.includes(p) && !sc.unsafe.includes(p));

        const nameOf = id => data.PPE_CATALOG.find(item => item.id === id)?.name || id;

        if (missing.length === 0 && unsafePicked.length === 0) {
          window.FORGESAFE_STORAGE.recordUniqueCompletion(
            'completedPpeScenarios',
            sc.id,
            `Completed PPE Challenge: ${sc.title}`,
            'PPE Training',
            20
          );
          badge.className = 'badge badge-safe';
          badge.textContent = 'Completed';
          fb.innerHTML = `
            <div class="feedback-panel correct">
              <strong>PPE Kit Verified!</strong> ${esc(sc.explanation)}
              ${extra.length ? `<br/><small>Note: Additional item(s) selected (${extra.map(nameOf).join(', ')}) are not strictly required for this specific hazard unless specified by your site SOP.</small>` : ''}
            </div>
          `;
        } else {
          const issues = [];
          if (unsafePicked.length) {
            issues.push(`<strong>UNSAFE ITEM SELECTED:</strong> ${unsafePicked.map(nameOf).join(', ')} creates an entanglement/hazard risk here.`);
          }
          if (missing.length) {
            issues.push(`<strong>Missing required PPE:</strong> ${missing.map(nameOf).join(', ')}.`);
          }
          fb.innerHTML = `
            <div class="feedback-panel incorrect">
              ${issues.join('<br/>')}
              <div style="margin-top:6px;">${esc(sc.explanation)}</div>
            </div>
          `;
        }
      });
    });

    // Attach AI Demo DOM controls
    window.FORGESAFE_AI_DEMO.attachDom({
      video: document.getElementById('aiVideo'),
      canvas: document.getElementById('aiOverlayCanvas'),
      placeholder: document.getElementById('aiPlaceholder'),
      statusBadge: document.getElementById('aiStatusBadge'),
      statusBox: document.getElementById('aiStatusBox'),
      resultsList: document.getElementById('aiResultsList'),
      stopBtn: document.getElementById('aiStopCamBtn')
    });

    document.getElementById('aiStartCamBtn')?.addEventListener('click', () => window.FORGESAFE_AI_DEMO.startCameraDemo());
    document.getElementById('aiStopCamBtn')?.addEventListener('click', () => window.FORGESAFE_AI_DEMO.stopCameraDemo());
    document.getElementById('aiSampleImgBtn')?.addEventListener('click', () => window.FORGESAFE_AI_DEMO.analyzeSampleWorkerImage());
    document.getElementById('aiFileInput')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) window.FORGESAFE_AI_DEMO.analyzeImageFile(file);
    });
  }

  // =========================================================================
  // VIEW 7: HAZARD IDENTIFICATION PRACTICE
  // =========================================================================
  function renderHazards(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('hazEyebrow'))}</span>
            <h2 class="section-title">${esc(t('hazTitle'))}</h2>
            <p class="section-desc">${esc(t('hazDesc'))}</p>
          </div>
          <span class="badge badge-navy" id="hazardsCounterBadge">${state.completedHazards.length} / ${data.HAZARD_SCENARIOS.length} ${esc(t('statusCompleted'))}</span>
        </div>

        <div class="filter-bar" id="hazardFilterBar">
          <button type="button" class="filter-btn active" data-hfilter="all">${esc(t('hazAll'))}</button>
          <button type="button" class="filter-btn" data-hfilter="Mining">${esc(t('hazMining'))}</button>
          <button type="button" class="filter-btn" data-hfilter="Manufacturing">${esc(t('hazMfg'))}</button>
        </div>

        <div class="grid-2" id="hazardsGrid">
          ${data.HAZARD_SCENARIOS.map(sc => {
            const done = state.completedHazards.includes(sc.id);
            return `
              <article class="scenario-card" data-scenario-id="${esc(sc.id)}" data-hsector="${esc(sc.sector)}">
                <div class="scenario-header">
                  <div>
                    <span class="badge badge-navy">${esc(sc.sector)} · ${esc(sc.category)}</span>
                    <span class="badge ${sc.severity === 'CRITICAL' ? 'badge-danger' : 'badge-amber'}">${esc(sc.severity)}</span>
                  </div>
                  <span class="badge ${done ? 'badge-safe' : 'badge-amber'}" data-sc-status>${esc(done ? t('statusCompleted') : t('statusPending'))}</span>
                </div>
                <h3>${esc(sc.title)}</h3>
                <div class="scenario-prompt">${esc(sc.situation)}</div>
                <div class="option-list">
                  ${sc.options.map((opt, idx) => `
                    <button type="button" class="option-btn" data-opt-idx="${idx}">
                      <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                      <span>${esc(opt)}</span>
                    </button>
                  `).join('')}
                </div>
                <div class="sc-feedback"></div>
                <div class="scenario-actions">
                  <button type="button" class="btn btn-secondary btn-sm sc-retry-btn" style="display:none;">${esc(t('retryScenario'))}</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    root.querySelectorAll('#hazardFilterBar .filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('#hazardFilterBar .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.hfilter;
        root.querySelectorAll('#hazardsGrid .scenario-card').forEach(card => {
          card.style.display = filter === 'all' || card.dataset.hsector === filter ? 'block' : 'none';
        });
      });
    });

    bindScenarioCards(
      root.querySelector('#hazardsGrid'),
      data.HAZARD_SCENARIOS,
      'completedHazards',
      15,
      'Hazard Practice',
      () => {
        const count = window.FORGESAFE_STORAGE.getState().completedHazards.length;
        const badge = document.getElementById('hazardsCounterBadge');
        if (badge) badge.textContent = `${count} / ${data.HAZARD_SCENARIOS.length} Completed`;
      }
    );
  }

  // =========================================================================
  // VIEW 8: EMERGENCY RESPONSE TRAINING
  // =========================================================================
  function renderEmergency(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('emgEyebrow'))}</span>
            <h2 class="section-title">${esc(t('emgTitle'))}</h2>
            <p class="section-desc">${esc(t('emgDesc'))}</p>
          </div>
          <span class="badge badge-navy" id="emgCounterBadge">${state.completedEmergencies.length} / ${data.EMERGENCY_DRILLS.length} ${esc(t('statusCompleted'))}</span>
        </div>

        <div class="notice-box danger">
          <strong>${esc(t('emgReminderPrefix'))}</strong> ${esc(t('emgReminderBody'))}
        </div>

        <div class="stack-lg" id="emergencyDrillsHost">
          ${data.EMERGENCY_DRILLS.map(drill => {
            const done = state.completedEmergencies.includes(drill.id);
            return `
              <article class="card" data-emg-id="${esc(drill.id)}">
                <div class="grid-2" style="align-items:start;">
                  <div>
                    <div class="scenario-header">
                      <span class="badge badge-danger">${esc(drill.tag)}</span>
                      <span class="badge ${done ? 'badge-safe' : 'badge-amber'}" data-emg-badge>${esc(done ? t('statusCompleted') : '2-Step Drill')}</span>
                    </div>
                    <h3 style="margin:6px 0 8px; font-size:18px; color:var(--text-heading);">${esc(drill.title)}</h3>
                    <p style="margin:0 0 14px; font-size:13.5px; color:var(--text-secondary);">${esc(drill.summary)}</p>
                    ${renderPhotoFigure(drill.photo)}
                  </div>
                  <div class="stack-md">
                    ${drill.steps.map((st, sIdx) => `
                      <div class="scenario-card" style="padding:16px;" data-emg-step="${sIdx}">
                        <strong style="display:block; font-size:14px; color:var(--text-heading); margin-bottom:10px;">${esc(st.prompt)}</strong>
                        <div class="option-list">
                          ${st.options.map((opt, oIdx) => `
                            <button type="button" class="option-btn" data-emg-opt="${oIdx}">
                              <span class="option-key">${String.fromCharCode(65 + oIdx)}</span>
                              <span>${esc(opt)}</span>
                            </button>
                          `).join('')}
                        </div>
                        <div class="emg-step-fb"></div>
                      </div>
                    `).join('')}
                    <div>
                      <button type="button" class="btn btn-secondary btn-sm" data-emg-retry>${esc(t('emgResetDrill'))}</button>
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    data.EMERGENCY_DRILLS.forEach(drill => {
      const card = root.querySelector(`[data-emg-id="${drill.id}"]`);
      if (!card) return;
      const stepPassed = drill.steps.map(() => false);
      const badge = card.querySelector('[data-emg-badge]');

      const resetDrill = () => {
        stepPassed.fill(false);
        card.querySelectorAll('[data-emg-step]').forEach(stepEl => {
          stepEl.querySelectorAll('[data-emg-opt]').forEach(b => {
            b.disabled = false;
            b.classList.remove('correct', 'incorrect');
          });
          stepEl.querySelector('.emg-step-fb').innerHTML = '';
        });
      };

      card.querySelector('[data-emg-retry]').addEventListener('click', resetDrill);

      drill.steps.forEach((st, sIdx) => {
        const stepEl = card.querySelector(`[data-emg-step="${sIdx}"]`);
        const btns = stepEl.querySelectorAll('[data-emg-opt]');
        const fb = stepEl.querySelector('.emg-step-fb');

        btns.forEach(btn => {
          btn.addEventListener('click', () => {
            const chosen = Number(btn.dataset.emgOpt);
            const ok = chosen === st.correctIndex;
            btns.forEach((b, idx) => {
              b.disabled = true;
              if (idx === st.correctIndex) b.classList.add('correct');
              else if (idx === chosen && !ok) b.classList.add('incorrect');
            });

            if (ok) {
              stepPassed[sIdx] = true;
              fb.innerHTML = `<div class="feedback-panel correct"><strong>Correct Step:</strong> ${esc(st.explanation)}</div>`;
              if (stepPassed.every(Boolean)) {
                window.FORGESAFE_STORAGE.recordUniqueCompletion(
                  'completedEmergencies',
                  drill.id,
                  `Completed Emergency Drill: ${drill.title}`,
                  'Emergency Response',
                  25
                );
                badge.className = 'badge badge-safe';
                badge.textContent = 'Drill Completed';
                const counter = document.getElementById('emgCounterBadge');
                if (counter) {
                  counter.textContent = `${window.FORGESAFE_STORAGE.getState().completedEmergencies.length} / ${data.EMERGENCY_DRILLS.length} Completed`;
                }
              }
            } else {
              fb.innerHTML = `<div class="feedback-panel incorrect"><strong>Review Priority Action:</strong> ${esc(st.explanation)}</div>`;
            }
          });
        });
      });
    });
  }

  // =========================================================================
  // VIEW 9: FINAL SAFETY ASSESSMENT (24 Questions, Pass Mark 75%)
  // =========================================================================
  let quizSession = null;

  function startNewQuizSession() {
    const questions = window.FORGESAFE_DATA.ASSESSMENT_QUESTIONS;
    quizSession = {
      currentIndex: 0,
      answers: new Array(questions.length).fill(null),
      finished: false
    };
  }

  function renderAssessment(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();
    const questions = data.ASSESSMENT_QUESTIONS;

    if (!quizSession) {
      startNewQuizSession();
    }

    if (quizSession.finished) {
      const correctCount = questions.reduce(
        (acc, q, idx) => acc + (quizSession.answers[idx] === q.correctIndex ? 1 : 0),
        0
      );
      const pct = Math.round((correctCount / questions.length) * 100);
      const passed = pct >= data.PASS_MARK_PERCENT;

      // Category breakdown
      const categories = {};
      questions.forEach((q, idx) => {
        if (!categories[q.category]) categories[q.category] = { total: 0, correct: 0 };
        categories[q.category].total += 1;
        if (quizSession.answers[idx] === q.correctIndex) categories[q.category].correct += 1;
      });

      root.innerHTML = `
        <div class="stack-lg">
          <div class="section-header">
            <div>
              <span class="section-eyebrow">${esc(t('quizEvalEyebrow'))}</span>
              <h2 class="section-title">${esc(t('quizDoneTitle'))}</h2>
            </div>
            <button type="button" class="btn btn-amber" id="retakeQuizBtn">${esc(t('quizRetake'))}</button>
          </div>

          <div class="card" style="border-left:5px solid ${passed ? 'var(--safe)' : 'var(--danger)'};">
            <div class="grid-3" style="align-items:center;">
              <div>
                <span class="badge ${passed ? 'badge-safe' : 'badge-danger'}">${esc(passed ? t('quizPassBadge') : t('quizFailBadge'))}</span>
                <h3 style="margin:10px 0 4px; font-size:28px; font-family:var(--font-mono); color:var(--text-heading);">
                  ${correctCount} / ${questions.length} (${pct}%)
                </h3>
                <p style="margin:0; font-size:13.5px; color:var(--text-secondary);">${esc(t('quizReqPass', { pass: data.PASS_MARK_PERCENT, total: questions.length }))}</p>
              </div>
              <div style="grid-column: span 2;">
                <strong style="display:block; margin-bottom:8px; font-size:14px; color:var(--text-heading);">${esc(t('quizBreakdown'))}</strong>
                <div class="grid-2" style="gap:10px;">
                  ${Object.entries(categories).map(([cat, stats]) => `
                    <div class="notice-box" style="padding:10px 12px;">
                      <strong>${esc(cat)}:</strong> ${stats.correct} / ${stats.total} (${Math.round((stats.correct / stats.total) * 100)}%)
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title" style="margin-bottom:12px;">${esc(t('quizHistoryTitle'))}</h3>
            ${renderAttemptTable(state.quizAttempts)}
          </div>
        </div>
      `;

      document.getElementById('retakeQuizBtn')?.addEventListener('click', () => {
        startNewQuizSession();
        renderAssessment(root);
      });
      return;
    }

    const q = questions[quizSession.currentIndex];
    const selected = quizSession.answers[quizSession.currentIndex];
    const answeredCount = quizSession.answers.filter(a => a !== null).length;
    const isAnswered = selected !== null;

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('quizEyebrow', { pass: data.PASS_MARK_PERCENT }))}</span>
            <h2 class="section-title">${esc(t('quizTitle', { total: questions.length }))}</h2>
            <p class="section-desc">${esc(t('quizDesc', { pass: data.PASS_MARK_PERCENT, total: questions.length }))}</p>
          </div>
          <span class="badge badge-navy" style="font-size:13px; padding:7px 12px;">
            ${esc(t('quizAnswered', { done: answeredCount, total: questions.length }))}
          </span>
        </div>

        <div class="card">
          <div style="margin-bottom:12px;">
            <strong style="display:block; font-size:12px; color:var(--text-muted); margin-bottom:8px; text-transform:uppercase;">${esc(t('quizNavigator'))}</strong>
            <div class="question-nav-grid">
              ${questions.map((item, idx) => {
                const ans = quizSession.answers[idx];
                let cls = 'q-pill';
                if (idx === quizSession.currentIndex) cls += ' current';
                if (ans !== null) cls += ans === item.correctIndex ? ' correct' : ' incorrect';
                return `<button type="button" class="${cls}" data-q-jump="${idx}">${idx + 1}</button>`;
              }).join('')}
            </div>
          </div>
        </div>

        <article class="scenario-card">
          <div class="scenario-header">
            <span class="badge badge-navy">${esc(t('quizQLabel', { cur: quizSession.currentIndex + 1, total: questions.length }))}</span>
            <span class="badge badge-amber">${esc(q.category)}</span>
          </div>
          <h3 style="font-size:18px; margin-bottom:14px;">${esc(q.question)}</h3>

          <div class="option-list">
            ${q.options.map((opt, idx) => {
              let cls = 'option-btn';
              if (isAnswered) {
                if (idx === q.correctIndex) cls += ' correct';
                else if (idx === selected && selected !== q.correctIndex) cls += ' incorrect';
              }
              return `
                <button type="button" class="${cls}" data-quiz-opt="${idx}" ${isAnswered ? 'disabled' : ''}>
                  <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${isAnswered ? `
            <div class="feedback-panel ${selected === q.correctIndex ? 'correct' : 'incorrect'}">
              <strong>${esc(selected === q.correctIndex ? t('correctResp') : t('incorrectResp'))}</strong> ${esc(q.explanation)}
            </div>
          ` : ''}

          <div class="scenario-actions" style="justify-content:space-between; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="quizPrevBtn" ${quizSession.currentIndex === 0 ? 'disabled' : ''}>${esc(t('quizPrev'))}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="quizNextBtn" ${quizSession.currentIndex === questions.length - 1 ? 'disabled' : ''}>${esc(t('quizNext'))}</button>
            </div>
            <button type="button" class="btn btn-amber" id="quizFinishBtn" ${answeredCount < questions.length ? 'disabled' : ''}>
              ${esc(answeredCount < questions.length ? t('quizAnswerRemaining', { done: answeredCount, total: questions.length }) : t('quizSubmit'))}
            </button>
          </div>
        </article>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">${esc(t('quizHistoryTitle'))}</h3>
          ${renderAttemptTable(state.quizAttempts)}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-q-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        quizSession.currentIndex = Number(btn.dataset.qJump);
        renderAssessment(root);
      });
    });

    root.querySelectorAll('[data-quiz-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (quizSession.answers[quizSession.currentIndex] !== null) return;
        quizSession.answers[quizSession.currentIndex] = Number(btn.dataset.quizOpt);
        renderAssessment(root);
      });
    });

    document.getElementById('quizPrevBtn')?.addEventListener('click', () => {
      if (quizSession.currentIndex > 0) {
        quizSession.currentIndex -= 1;
        renderAssessment(root);
      }
    });

    document.getElementById('quizNextBtn')?.addEventListener('click', () => {
      if (quizSession.currentIndex < questions.length - 1) {
        quizSession.currentIndex += 1;
        renderAssessment(root);
      }
    });

    document.getElementById('quizFinishBtn')?.addEventListener('click', () => {
      const score = questions.reduce((acc, item, idx) => acc + (quizSession.answers[idx] === item.correctIndex ? 1 : 0), 0);
      window.FORGESAFE_STORAGE.recordQuizAttempt(score, questions.length);
      quizSession.finished = true;
      renderAssessment(root);
    });
  }

  function renderAttemptTable(attempts) {
    if (!attempts || !attempts.length) {
      return '<p style="margin:0; font-size:13px; color:var(--text-muted);">No assessment attempts saved yet.</p>';
    }
    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Attempt</th>
              <th>Date &amp; Time</th>
              <th>Score</th>
              <th>Percentage</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${attempts.map((a, idx) => `
              <tr>
                <td>#${attempts.length - idx} ${a.isSample ? '<span class="badge badge-amber">Sample</span>' : ''}</td>
                <td>${formatDate(a.date)}</td>
                <td>${a.score} / ${a.total}</td>
                <td><strong>${a.percentage}%</strong></td>
                <td><span class="badge ${a.passed ? 'badge-safe' : 'badge-danger'}">${a.passed ? 'PASS' : 'REVIEW NEEDED'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // =========================================================================
  // VIEW 10: STUDENT PROGRESS & TRAINING HISTORY
  // =========================================================================
  function renderProgress(root) {
    const data = window.FORGESAFE_DATA;
    const state = window.FORGESAFE_STORAGE.getState();
    const metrics = window.FORGESAFE_STORAGE.getMetrics();

    root.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">${esc(t('progEyebrow'))}</span>
            <h2 class="section-title">${esc(t('progTitle'))}</h2>
            <p class="section-desc">${esc(t('progDesc'))}</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="exportProgressBtn">${esc(t('progExport'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="loadDemoDataBtn">${esc(t('progLoadDemo'))}</button>
            <button type="button" class="btn btn-danger btn-sm" id="resetProgressBtn">${esc(t('progResetAll'))}</button>
          </div>
        </div>

        <div class="notice-box amber">
          <strong>${esc(t('progLocalNoticePrefix'))}</strong> ${esc(t('progLocalNoticeBody'))}
        </div>

        <!-- Profile Editor -->
        <section class="card">
          <h3 class="card-title" style="margin-bottom:12px;">${esc(t('progProfileTitle'))}</h3>
          <form id="profileForm" style="display:flex; gap:12px; flex-wrap:wrap; align-items:flex-end;">
            <div style="flex:1; min-width:220px;">
              <label for="profileNameInput" style="display:block; font-size:12px; font-weight:600; color:var(--text-secondary); margin-bottom:4px;">${esc(t('progNameLabel'))}</label>
              <input id="profileNameInput" type="text" value="${esc(state.profile.name)}" style="width:100%; padding:9px 11px; border:1px solid var(--border-strong); border-radius:4px; background:var(--input-bg); color:var(--input-text);" required />
            </div>
            <div style="flex:1; min-width:220px;">
              <label for="profileRoleSelect" style="display:block; font-size:12px; font-weight:600; color:var(--text-secondary); margin-bottom:4px;">${esc(t('progRoleLabel'))}</label>
              <select id="profileRoleSelect" style="width:100%; padding:9px 11px; border:1px solid var(--border-strong); border-radius:4px; background:var(--input-bg); color:var(--input-text);">
                ${['Engineering Student', 'Mining Worker', 'Manufacturing Worker', 'Vocational Trainee', 'Safety Instructor'].map(role => `
                  <option value="${esc(role)}" ${state.profile.role === role ? 'selected' : ''}>${esc(role)}</option>
                `).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn-primary">${esc(t('progSaveProfile'))}</button>
          </form>
        </section>

        <!-- Overall Summary -->
        <section class="grid-4">
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiProgress'))}</span>
            <div class="kpi-value">${metrics.overallPercent}%</div>
            <span class="kpi-foot">${metrics.completedItems} / ${metrics.totalItems}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiModules'))}</span>
            <div class="kpi-value">${metrics.completedModCount} / ${metrics.totalModules}</div>
            <span class="kpi-foot">${esc(t('kpiPending', { n: metrics.totalModules - metrics.completedModCount }))}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('kpiPoints'))}</span>
            <div class="kpi-value">${state.points}</div>
            <span class="kpi-foot">${esc(state.isDemoData ? t('badgeDemo') : t('badgeLive'))}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${esc(t('simCheckpointsTitle'))}</span>
            <div class="kpi-value">${state.completedSimCheckpoints.mining.length + state.completedSimCheckpoints.manufacturing.length} / 10</div>
            <span class="kpi-foot">5 Mine + 5 Factory</span>
          </div>
        </section>

        <!-- Completed vs Pending Modules + Quiz Attempts -->
        <section class="grid-2">
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">${esc(t('progModStatus'))}</h3>
            ${data.MODULES.map(rawMod => {
              const m = window.FORGESAFE_I18N.getModule(rawMod);
              const done = state.completedModules.includes(m.id);
              return `
                <div class="list-row">
                  <div class="list-row-main">
                    <strong>${esc(m.code)}: ${esc(m.title)}</strong>
                    <small>${esc(m.category)} · ${esc(m.duration)}</small>
                  </div>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <span class="badge ${done ? 'badge-safe' : 'badge-amber'}">${esc(done ? t('statusCompleted') : t('statusPending'))}</span>
                    <a href="#${m.view}" class="btn btn-secondary btn-sm" data-nav="${m.view}">${esc(t('openBtn'))}</a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">${esc(t('progAttempts'))}</h3>
            ${renderAttemptTable(state.quizAttempts)}
          </div>
        </section>

        <!-- Full Activity History -->
        <section class="card">
          <h3 class="card-title" style="margin-bottom:10px;">${esc(t('progActivityLog'))}</h3>
          <div>
            ${state.activityLog.map(entry => `
              <div class="list-row">
                <div class="list-row-main">
                  <strong>${esc(entry.label)}</strong>
                  <small>${esc(entry.category)} · ${formatDate(entry.timestamp)}</small>
                </div>
                ${entry.points ? `<span class="badge badge-navy">+${entry.points} pts</span>` : ''}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('profileForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('profileNameInput').value;
      const role = document.getElementById('profileRoleSelect').value;
      window.FORGESAFE_STORAGE.setProfile(name, role);
      window.FORGESAFE_APP.rerender();
    });

    document.getElementById('resetProgressBtn')?.addEventListener('click', () => {
      if (window.confirm('Reset all local progress, points, and quiz history to 0%?')) {
        window.FORGESAFE_STORAGE.resetToFresh();
        quizSession = null;
        window.FORGESAFE_APP.rerender();
      }
    });

    document.getElementById('loadDemoDataBtn')?.addEventListener('click', () => {
      window.FORGESAFE_STORAGE.loadSampleDemo();
      quizSession = null;
      window.FORGESAFE_APP.rerender();
    });

    document.getElementById('exportProgressBtn')?.addEventListener('click', () => {
      const json = window.FORGESAFE_STORAGE.exportJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'forgesafe-ar-training-progress.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  window.FORGESAFE_VIEWS = {
    dashboard: { getTitle: () => t('navDashboard'), render: renderDashboard },
    modules: { getTitle: () => t('navModules'), render: renderModules },
    mining: { getTitle: () => t('navMining'), render: renderMining },
    manufacturing: { getTitle: () => t('navManufacturing'), render: renderManufacturing },
    simulator: { getTitle: () => t('navSimulator'), render: renderSimulator },
    ppe: { getTitle: () => t('navPpe'), render: renderPpeAndAi },
    hazards: { getTitle: () => t('navHazards'), render: renderHazards },
    emergency: { getTitle: () => t('navEmergency'), render: renderEmergency },
    assessment: { getTitle: () => t('navAssessment'), render: renderAssessment }
  };
})();
