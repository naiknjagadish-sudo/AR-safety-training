/**
 * js/storage.js
 * LocalStorage persistence layer for ForgeSafe AR.
 *
 * Architecture Note (Backend / Firebase Readiness):
 * All read/write operations go through `window.FORGESAFE_STORAGE`.
 * To connect Firebase Auth + Cloud Firestore or a REST API later, swap the internal
 * `readRaw()` / `writeRaw()` methods for asynchronous cloud calls while keeping the
 * state schema and event listeners unchanged.
 *
 * Important Transparency Rule:
 * Demo baseline data is explicitly flagged with `isDemoData: true` so sample progress
 * is never misrepresented as a real learner's results. Learners can switch to a clean
 * 0% profile or reset progress at any time.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'forgesafe_ar_state_v1';
  const listeners = new Set();

  function createEmptyState(name, role) {
    return {
      schemaVersion: 1,
      isDemoData: false,
      profile: {
        name: name || 'New Vocational Trainee',
        role: role || 'Engineering Student',
        cohort: 'Industrial Safety Cohort 2026'
      },
      points: 0,
      // Module read/completion tracking
      completedModules: [],
      // Individual scenario / checkpoint completion maps
      completedMiningScenarios: [],
      completedMfgScenarios: [],
      completedSimCheckpoints: {
        mining: [],
        manufacturing: []
      },
      completedPpeScenarios: [],
      completedHazards: [],
      completedEmergencies: [],
      // Final assessment attempt history
      quizAttempts: [],
      // Chronological activity feed (newest first)
      activityLog: [
        {
          id: 'act-init',
          timestamp: new Date().toISOString(),
          label: 'Started fresh local training session',
          category: 'System',
          points: 0,
          isSample: false
        }
      ]
    };
  }

  function createDemoState() {
    const now = Date.now();
    const hoursAgo = h => new Date(now - h * 3600 * 1000).toISOString();
    return {
      schemaVersion: 1,
      isDemoData: true,
      profile: {
        name: 'Sample Trainee (Demo)',
        role: 'Vocational Trainee — Mining & Manufacturing',
        cohort: 'Sample Baseline Telemetry'
      },
      points: 185,
      completedModules: ['mining', 'ppe'],
      completedMiningScenarios: ['mine-sc-1', 'mine-sc-2'],
      completedMfgScenarios: ['mfg-sc-1'],
      completedSimCheckpoints: {
        mining: ['mine-rock', 'mine-cable'],
        manufacturing: ['mfg-guard']
      },
      completedHazards: ['haz-rockfall', 'haz-oil-spill'],
      completedPpeScenarios: ['ppe-sc-1', 'ppe-sc-2'],
      completedEmergencies: ['emg-fire'],
      quizAttempts: [
        {
          id: 'demo-attempt-1',
          date: hoursAgo(26),
          score: 16,
          total: 24,
          percentage: 67,
          passed: false,
          isSample: true
        }
      ],
      activityLog: [
        {
          id: 'demo-1',
          timestamp: hoursAgo(2),
          label: '[Sample] Completed PPE Challenge 2: Manual Drill Press',
          category: 'PPE Training',
          points: 20,
          isSample: true
        },
        {
          id: 'demo-2',
          timestamp: hoursAgo(5),
          label: '[Sample] Inspected 3D Mining Checkpoint: Damaged Trailing Cable',
          category: '3D Simulator',
          points: 25,
          isSample: true
        },
        {
          id: 'demo-3',
          timestamp: hoursAgo(18),
          label: '[Sample] Completed Mining Scenario M1: Unsupported Roof Brow',
          category: 'Mining Safety',
          points: 20,
          isSample: true
        },
        {
          id: 'demo-4',
          timestamp: hoursAgo(26),
          label: '[Sample] Attempted Final Safety Assessment (67% — Review Needed)',
          category: 'Assessment',
          points: 40,
          isSample: true
        }
      ]
    };
  }

  function readRaw() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const demo = createDemoState();
        writeRaw(demo);
        return demo;
      }
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (err) {
      console.warn('LocalStorage unavailable or corrupted; falling back to in-memory demo state:', err);
      return createDemoState();
    }
  }

  function normalizeState(s) {
    const base = createEmptyState();
    return {
      ...base,
      ...s,
      profile: { ...base.profile, ...(s.profile || {}) },
      completedModules: Array.isArray(s.completedModules) ? s.completedModules : [],
      completedMiningScenarios: Array.isArray(s.completedMiningScenarios) ? s.completedMiningScenarios : [],
      completedMfgScenarios: Array.isArray(s.completedMfgScenarios) ? s.completedMfgScenarios : [],
      completedSimCheckpoints: {
        mining: Array.isArray(s.completedSimCheckpoints?.mining) ? s.completedSimCheckpoints.mining : [],
        manufacturing: Array.isArray(s.completedSimCheckpoints?.manufacturing) ? s.completedSimCheckpoints.manufacturing : []
      },
      completedPpeScenarios: Array.isArray(s.completedPpeScenarios) ? s.completedPpeScenarios : [],
      completedHazards: Array.isArray(s.completedHazards) ? s.completedHazards : [],
      completedEmergencies: Array.isArray(s.completedEmergencies) ? s.completedEmergencies : [],
      quizAttempts: Array.isArray(s.quizAttempts) ? s.quizAttempts : [],
      activityLog: Array.isArray(s.activityLog) ? s.activityLog : []
    };
  }

  function writeRaw(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to write progress to localStorage:', err);
    }
    notify(state);
  }

  function notify(state) {
    listeners.forEach(fn => {
      try {
        fn(state);
      } catch (e) {
        console.error('Storage listener error:', e);
      }
    });
  }

  let currentState = readRaw();

  function update(mutator) {
    const next = normalizeState(JSON.parse(JSON.stringify(currentState)));
    mutator(next);
    currentState = next;
    writeRaw(next);
    return next;
  }

  function addLog(state, label, category, points) {
    state.activityLog.unshift({
      id: 'act-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      label,
      category,
      points: points || 0,
      isSample: false
    });
    if (state.activityLog.length > 40) {
      state.activityLog = state.activityLog.slice(0, 40);
    }
  }

  function computeMetrics(state) {
    const data = window.FORGESAFE_DATA;
    const totalModules = data.MODULES.length; // 6
    const completedModCount = state.completedModules.length;

    const totalItems =
      data.MINING_SCENARIOS.length + // 4
      data.MANUFACTURING_SCENARIOS.length + // 4
      10 + // 5 mining + 5 manufacturing simulator checkpoints
      data.PPE_SCENARIOS.length + // 5
      data.HAZARD_SCENARIOS.length + // 9
      data.EMERGENCY_DRILLS.length + // 5
      1; // passing final assessment (>= 75%)

    const hasPassedQuiz = state.quizAttempts.some(a => a.passed);
    const completedItems =
      state.completedMiningScenarios.length +
      state.completedMfgScenarios.length +
      state.completedSimCheckpoints.mining.length +
      state.completedSimCheckpoints.manufacturing.length +
      state.completedPpeScenarios.length +
      state.completedHazards.length +
      state.completedEmergencies.length +
      (hasPassedQuiz ? 1 : 0);

    const overallPercent = Math.min(100, Math.round((completedItems / totalItems) * 100));
    const bestQuiz = state.quizAttempts.reduce((best, item) => (!best || item.percentage > best.percentage ? item : best), null);

    return {
      totalModules,
      completedModCount,
      totalItems,
      completedItems,
      overallPercent,
      bestQuiz,
      hasPassedQuiz
    };
  }

  window.FORGESAFE_STORAGE = {
    getState: () => currentState,
    getMetrics: () => computeMetrics(currentState),
    subscribe: fn => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    setProfile: (name, role) => {
      return update(state => {
        state.isDemoData = false;
        state.profile.name = (name || '').trim() || 'Vocational Trainee';
        state.profile.role = role || state.profile.role;
        addLog(state, `Updated learner profile (${state.profile.name})`, 'Profile', 0);
      });
    },
    recordUniqueCompletion: (bucketKey, itemId, label, category, pointsAward) => {
      return update(state => {
        state.isDemoData = false;
        const list = state[bucketKey];
        if (!Array.isArray(list)) return;
        if (!list.includes(itemId)) {
          list.push(itemId);
          state.points += pointsAward;
          addLog(state, label, category, pointsAward);
        }
        // Automatically mark parent module completed when all its scenarios are finished
        const d = window.FORGESAFE_DATA;
        if (state.completedMiningScenarios.length >= d.MINING_SCENARIOS.length && !state.completedModules.includes('mining')) {
          state.completedModules.push('mining');
        }
        if (state.completedMfgScenarios.length >= d.MANUFACTURING_SCENARIOS.length && !state.completedModules.includes('manufacturing')) {
          state.completedModules.push('manufacturing');
        }
        if (state.completedPpeScenarios.length >= d.PPE_SCENARIOS.length && !state.completedModules.includes('ppe')) {
          state.completedModules.push('ppe');
        }
        if (state.completedHazards.length >= d.HAZARD_SCENARIOS.length && !state.completedModules.includes('hazards')) {
          state.completedModules.push('hazards');
        }
        if (state.completedEmergencies.length >= d.EMERGENCY_DRILLS.length && !state.completedModules.includes('emergency')) {
          state.completedModules.push('emergency');
        }
      });
    },
    toggleModuleComplete: (moduleId, moduleTitle) => {
      return update(state => {
        state.isDemoData = false;
        const idx = state.completedModules.indexOf(moduleId);
        if (idx === -1) {
          state.completedModules.push(moduleId);
          state.points += 30;
          addLog(state, `Marked module completed: ${moduleTitle}`, 'Modules', 30);
        } else {
          state.completedModules.splice(idx, 1);
          addLog(state, `Marked module in-progress: ${moduleTitle}`, 'Modules', 0);
        }
      });
    },
    recordSimCheckpoint: (sceneKey, checkpointId, title) => {
      return update(state => {
        state.isDemoData = false;
        const arr = state.completedSimCheckpoints[sceneKey];
        if (arr && !arr.includes(checkpointId)) {
          arr.push(checkpointId);
          state.points += 25;
          addLog(state, `Completed 3D Simulator checkpoint (${sceneKey}): ${title}`, '3D Simulator', 25);
        }
        if (
          state.completedSimCheckpoints.mining.length >= 5 &&
          state.completedSimCheckpoints.manufacturing.length >= 5 &&
          !state.completedModules.includes('simulator')
        ) {
          state.completedModules.push('simulator');
        }
      });
    },
    recordQuizAttempt: (score, total) => {
      const percentage = Math.round((score / total) * 100);
      const passed = percentage >= window.FORGESAFE_DATA.PASS_MARK_PERCENT;
      return update(state => {
        state.isDemoData = false;
        const attempt = {
          id: 'attempt-' + Date.now(),
          date: new Date().toISOString(),
          score,
          total,
          percentage,
          passed,
          isSample: false
        };
        state.quizAttempts.unshift(attempt);
        const pts = passed ? 60 : 20;
        state.points += pts;
        addLog(
          state,
          `Completed Final Safety Assessment: ${score}/${total} (${percentage}% — ${passed ? 'PASS' : 'REVIEW'})`,
          'Assessment',
          pts
        );
      });
    },
    resetToFresh: () => {
      const keepName = currentState.isDemoData || currentState.profile.name === 'Sample Trainee (Demo)'
        ? 'Vocational Trainee'
        : currentState.profile.name;
      const keepRole = currentState.isDemoData
        ? 'Engineering Student'
        : currentState.profile.role;
      const fresh = createEmptyState(keepName, keepRole);
      currentState = fresh;
      writeRaw(fresh);
      return fresh;
    },
    loadSampleDemo: () => {
      const demo = createDemoState();
      currentState = demo;
      writeRaw(demo);
      return demo;
    },
    exportJson: () => {
      return JSON.stringify(currentState, null, 2);
    }
  };
})();
