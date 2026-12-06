(function () {
  'use strict';

  var Core = window.PlannerCore;
  var Seed = window.PlannerSeed;
  var STORAGE_KEY = 'ayushman_timetable_planner_v1';

  var state = {
    weeks: [],
    activeWeekId: '',
    chartMode: 'time',
    editingTaskKey: null, // { dayId, taskId } or { dayId, taskId: '__NEW__' }
    editingDayId: null
  };

  var toastTimer = null;
  var pendingConfirmAction = null;

  /* ---------- Persistence ---------- */

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.weeks) && parsed.weeks.length > 0) {
          state.weeks = sortWeeks(parsed.weeks);
          state.activeWeekId = parsed.activeWeekId || state.weeks[0].id;
          state.chartMode = parsed.chartMode === 'score' ? 'score' : 'time';
          if (!getActiveWeek()) {
            state.activeWeekId = state.weeks[0].id;
          }
          return;
        }
      }
    } catch (e) {
      // Fall back to fresh Trial Week seed if storage is unreadable
    }

    var trialWeek = Seed.createTrialWeekNov23();
    state.weeks = [trialWeek];
    state.activeWeekId = trialWeek.id;
    state.chartMode = 'time';
    saveState();
  }

  function saveState() {
    state.weeks = sortWeeks(state.weeks);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        weeks: state.weeks,
        activeWeekId: state.activeWeekId,
        chartMode: state.chartMode
      }));
    } catch (e) {
      showToast('Could not save to browser storage; use Backup JSON to keep your data.');
    }
  }

  function sortWeeks(weeks) {
    return weeks.slice().sort(function (a, b) {
      return (a.startDate || '').localeCompare(b.startDate || '');
    });
  }

  function sortDayTasks(day) {
    day.tasks.sort(function (a, b) {
      var cmp = Core.parseTimeMinutes(a.startTime) - Core.parseTimeMinutes(b.startTime);
      if (cmp !== 0) return cmp;
      return Core.parseTimeMinutes(a.endTime) - Core.parseTimeMinutes(b.endTime);
    });
  }

  function getActiveWeek() {
    return state.weeks.find(function (w) { return w.id === state.activeWeekId; }) || state.weeks[0];
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2800);
  }

  /* ---------- Rendering ---------- */

  function renderAll() {
    var week = getActiveWeek();
    if (!week) return;
    renderTopNav(week);
    renderHero(week);
    renderRecordsTable(week);
    renderGlanceTable(week);
    renderChart(week);
    renderSchedule(week);
    renderMethodAndReflection(week);
    renderSmartTable(week);
    renderQuote(week);
  }

  function renderTopNav(activeWeek) {
    var select = document.getElementById('weekSelect');
    var idx = state.weeks.findIndex(function (w) { return w.id === activeWeek.id; });

    select.innerHTML = state.weeks.map(function (w) {
      var stats = Core.computeWeekStats(w);
      var range = Core.formatWeekRange(w.startDate, w.endDate);
      var selected = w.id === activeWeek.id ? ' selected' : '';
      return '<option value="' + Core.escapeHtml(w.id) + '"' + selected + '>' +
        Core.escapeHtml(w.label + ' · ' + range + ' (' + Core.formatScore(stats.score) + ')') +
        '</option>';
    }).join('');

    document.getElementById('btnPrevWeek').disabled = idx <= 0;
    document.getElementById('btnNextWeek').disabled = idx >= state.weeks.length - 1;
  }

  function renderHero(week) {
    var stats = Core.computeWeekStats(week);
    var scoreClass = stats.score > 0 ? 'pos' : (stats.score < 0 ? 'neg' : '');
    var rangeLong = Core.formatWeekRangeLong(week.startDate, week.endDate);
    var c1 = week.scopeCards && week.scopeCards[0] ? week.scopeCards[0] : { subject: 'bio', num: '', title: '', desc: '' };
    var c2 = week.scopeCards && week.scopeCards[1] ? week.scopeCards[1] : { subject: 'phy', num: '', title: '', desc: '' };

    var html = '' +
      '<div class="hero-meta-row">' +
        '<span class="date-pill">' + Core.escapeHtml(week.label + ' · ' + rangeLong) + '</span>' +
        '<div class="table-actions no-print">' +
          '<button type="button" class="btn-rule btn-sm" id="btnEditWeekOverview">Edit Week Overview</button>' +
        '</div>' +
      '</div>' +
      '<h1>' + Core.escapeHtml(week.title) + '</h1>' +
      '<p class="deck">' + Core.escapeHtml(week.deck) + '</p>' +
      '<div class="strip-3">' +
        renderScopeCard(c1) +
        renderScopeCard(c2) +
        '<div class="strip-item score-item">' +
          '<div class="strip-num ' + scoreClass + '">' + Core.escapeHtml(Core.formatScore(stats.score)) + '</div>' +
          '<div class="strip-title">Weekly Score · Max +' + stats.maxScore + ' pts</div>' +
          '<p class="strip-desc">Each task done adds <strong>+5 points</strong>; each task not done gives <strong>&minus;5 points</strong>.</p>' +
          '<div class="score-breakdown">' +
            '<span class="score-chip done">&check; ' + stats.done + ' Done (+' + (stats.done * 5) + ')</span>' +
            '<span class="score-chip missed">&times; ' + stats.missed + ' Not Done (&minus;' + (stats.missed * 5) + ')</span>' +
            '<span class="score-chip">' + stats.pending + ' Unmarked</span>' +
          '</div>' +
          '<div class="score-actions-inline no-print">' +
            (stats.pending > 0
              ? '<button type="button" class="btn-rule btn-sm" id="btnFinalizeWeek">Finalize Week (Mark Unmarked &minus;5)</button>'
              : '') +
            '<button type="button" class="btn-rule btn-sm" id="btnResetWeekMarks">Clear All Marks</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('heroSection').innerHTML = html;
  }

  function renderScopeCard(card) {
    var cls = card.subject === 'phy' ? 'phy' : (card.subject === 'chem' ? 'chem' : '');
    return '<div class="strip-item ' + cls + '">' +
      '<div class="strip-num">' + Core.escapeHtml(card.num) + '</div>' +
      '<div class="strip-title">' + Core.escapeHtml(card.title) + '</div>' +
      '<p class="strip-desc">' + Core.escapeHtml(card.desc) + '</p>' +
      '</div>';
  }

  function renderRecordsTable(activeWeek) {
    var totalDoneAll = 0;
    var totalMissedAll = 0;
    var totalScoreAll = 0;

    var rowsHtml = state.weeks.map(function (w) {
      var ws = Core.computeWeekStats(w);
      totalDoneAll += ws.done;
      totalMissedAll += ws.missed;
      totalScoreAll += ws.score;

      var isCurrent = w.id === activeWeek.id;
      var scoreCls = ws.score > 0 ? 'score-val-pos' : (ws.score < 0 ? 'score-val-neg' : '');
      var canDelete = state.weeks.length > 1;

      return '<tr class="' + (isCurrent ? 'active-week-row' : '') + '">' +
        '<td><strong>' + Core.escapeHtml(w.label) + '</strong>' + (isCurrent ? ' <span class="score-chip done">Open</span>' : '') + '</td>' +
        '<td class="mono-col">' + Core.escapeHtml(Core.formatWeekRange(w.startDate, w.endDate)) + '</td>' +
        '<td class="mono-col">' + ws.done + ' (+' + (ws.done * 5) + ')</td>' +
        '<td class="mono-col">' + ws.missed + ' (&minus;' + (ws.missed * 5) + ')</td>' +
        '<td class="mono-col">' + ws.pending + '</td>' +
        '<td class="mono-col ' + scoreCls + '">' + Core.escapeHtml(Core.formatScore(ws.score)) + ' / +' + ws.maxScore + '</td>' +
        '<td class="no-print">' +
          '<div class="table-actions">' +
            (!isCurrent ? '<button type="button" class="btn-rule btn-sm" data-open-week="' + Core.escapeHtml(w.id) + '">Open</button>' : '') +
            '<button type="button" class="btn-rule btn-sm" data-clone-week="' + Core.escapeHtml(w.id) + '">Copy to New Week</button>' +
            (canDelete ? '<button type="button" class="btn-danger-outline btn-sm" data-delete-week="' + Core.escapeHtml(w.id) + '">Delete</button>' : '') +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');

    var nextMonday = Core.addDays(state.weeks[state.weeks.length - 1].startDate, 7);
    var nextSat = Core.addDays(nextMonday, 5);

    var html = '' +
      '<div class="sec-head-row">' +
        '<h2>Weekly records &amp; score ledger</h2>' +
        '<div class="table-actions no-print">' +
          '<button type="button" class="btn-accent btn-sm" id="btnQuickNextWeek">+ Start Next Week (' + Core.escapeHtml(Core.formatWeekRange(nextMonday, nextSat)) + ')</button>' +
        '</div>' +
      '</div>' +
      '<p class="measure">Track every week in chronological order. Click any week to inspect its hour-by-hour timetable, edit tasks, or share completed work.</p>' +
      '<div class="ledger-summary">' +
        '<span>Weeks Tracked: <strong>' + state.weeks.length + '</strong></span>' +
        '<span>All-Time Done: <strong>' + totalDoneAll + '</strong></span>' +
        '<span>All-Time Not Done: <strong>' + totalMissedAll + '</strong></span>' +
        '<span>Cumulative Score: <strong>' + Core.escapeHtml(Core.formatScore(totalScoreAll)) + '</strong></span>' +
      '</div>' +
      '<div class="table-scroll">' +
        '<table>' +
          '<thead>' +
            '<tr>' +
              '<th>Week Record</th>' +
              '<th>Date Range (Mon–Sat)</th>' +
              '<th>Done (+5)</th>' +
              '<th>Not Done (&minus;5)</th>' +
              '<th>Unmarked</th>' +
              '<th>Weekly Score</th>' +
              '<th class="no-print">Actions</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>';

    document.getElementById('recordsSection').innerHTML = html;
  }

  function renderGlanceTable(week) {
    var rowsHtml = week.days.map(function (day) {
      var ds = Core.computeDayStats(day);
      var scoreCls = ds.score > 0 ? 'score-val-pos' : (ds.score < 0 ? 'score-val-neg' : '');
      return '<tr>' +
        '<td class="mono-col"><a href="#' + Core.escapeHtml(day.id) + '" style="color:inherit;text-decoration:underline;text-underline-offset:3px;">' + Core.escapeHtml(Core.formatDayShort(day.date)) + '</a></td>' +
        '<td>' + Core.escapeHtml(day.amSummary) + '</td>' +
        '<td>' + Core.escapeHtml(day.pmSummary) + '</td>' +
        '<td class="mono-col">' + Core.escapeHtml(day.screenLoad) + '</td>' +
        '<td class="mono-col ' + scoreCls + '">' + Core.escapeHtml(Core.formatScore(ds.score)) + ' (' + ds.done + '&check; / ' + ds.missed + '&times;)</td>' +
      '</tr>';
    }).join('');

    var html = '' +
      '<h2>' + Core.escapeHtml(week.label) + ' at a glance</h2>' +
      '<p class="measure">Daily overview for <strong>' + Core.escapeHtml(Core.formatWeekRangeLong(week.startDate, week.endDate)) + '</strong>. Click any day label to jump straight to that day\'s hour-by-hour slots.</p>' +
      '<div class="table-scroll">' +
        '<table>' +
          '<thead>' +
            '<tr>' +
              '<th>Day</th>' +
              '<th>Morning Focus</th>' +
              '<th>Evening Deep Block</th>' +
              '<th>Screen Load</th>' +
              '<th>Day Score (+5 / &minus;5)</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>';

    document.getElementById('glanceSection').innerHTML = html;
  }

  function renderChart(week) {
    var isScoreMode = state.chartMode === 'score';
    var svgContent = isScoreMode ? buildScoreChartSvg(week) : buildTimeChartSvg(week);
    var titleText = isScoreMode
      ? 'Daily points earned (+5 Done) vs. deducted (\u22125 Not Done) across the week'
      : 'Weekly study balance: screen-free reading, practice, and unhurried lectures';
    var captionText = isScoreMode
      ? 'Teal bars above zero show points gained from completed tasks (+5 each); red bars below zero show negative marking for tasks not done (\u22125 each).'
      : 'Bars update automatically whenever you edit task durations, subjects, or study types across Monday through Saturday.';

    var html = '' +
      '<figure>' +
        '<div class="chart-head">' +
          '<div class="fig-title">' + Core.escapeHtml(titleText) + '</div>' +
          '<div class="seg-toggle no-print" role="group" aria-label="Chart mode">' +
            '<button type="button" data-chart-mode="time" class="' + (!isScoreMode ? 'active' : '') + '">Time Balance</button>' +
            '<button type="button" data-chart-mode="score" class="' + (isScoreMode ? 'active' : '') + '">Score (+5/&minus;5)</button>' +
          '</div>' +
        '</div>' +
        '<div class="svg-wrap">' + svgContent + '</div>' +
        '<figcaption>' + Core.escapeHtml(captionText) + '</figcaption>' +
      '</figure>';

    document.getElementById('chartSection').innerHTML = html;
  }

  function buildTimeChartSvg(week) {
    var dayBuckets = week.days.map(function (day) {
      var amSF = 0;
      var pmLec = 0;
      var pmSF = 0;
      var lecLabels = [];

      day.tasks.forEach(function (t) {
        if (t.mode === 'routine') return;
        var dur = Core.computeDurationMinutes(t.startTime, t.endTime);
        var startMin = Core.parseTimeMinutes(t.startTime);
        if (t.mode === 'lecture') {
          pmLec += dur;
          lecLabels.push(t.activity);
        } else if (startMin < 720) {
          amSF += dur;
        } else {
          pmSF += dur;
        }
      });

      return {
        shortLabel: Core.formatDayShort(day.date).split(' · ')[0],
        dateLabel: Core.formatDayShort(day.date).split(' · ')[1],
        amSF: amSF,
        pmLec: pmLec,
        pmSF: pmSF,
        total: amSF + pmLec + pmSF,
        topTag: pmLec === 0 && pmSF > 0 ? '0 Screen' : (lecLabels[0] ? lecLabels[0].replace(/Physics · |Biology · /g, '') : (amSF + pmSF > 0 ? 'Study' : '0m'))
      };
    });

    var maxMin = 150;
    dayBuckets.forEach(function (b) {
      if (b.total > maxMin) maxMin = Math.ceil(b.total / 30) * 30;
    });

    var baseY = 296;
    var topY = 74;
    var plotH = baseY - topY;
    var scale = plotH / maxMin;

    var gridSteps = [0, Math.round(maxMin / 3), Math.round((maxMin * 2) / 3), maxMin];
    var gridLines = gridSteps.map(function (val, idx) {
      var y = baseY - val * scale;
      var stroke = idx === 0 ? '#111827' : '#CCD6D3';
      var sw = idx === 0 ? '1.2' : '1';
      return '<line x1="76" y1="' + y.toFixed(1) + '" x2="640" y2="' + y.toFixed(1) + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>' +
             '<text x="64" y="' + (y + 5).toFixed(1) + '" fill="#3F4856" font-family="Google Sans Code, monospace" font-size="12.5" text-anchor="end">' + (val === 0 ? '0' : val + 'm') + '</text>';
    }).join('');

    var totalSFMin = 0;
    var totalLecMin = 0;
    var xs = [98, 192, 286, 380, 474, 568];

    var bars = dayBuckets.map(function (b, i) {
      totalSFMin += b.amSF + b.pmSF;
      totalLecMin += b.pmLec;
      var x = xs[i];
      var h1 = b.amSF * scale;
      var h2 = b.pmLec * scale;
      var h3 = b.pmSF * scale;
      var y1 = baseY - h1;
      var y2 = y1 - h2;
      var y3 = y2 - h3;
      var tagY = Math.min(y3, baseY) - 10;
      var tagColor = b.pmLec === 0 ? '#115E59' : '#1E3A8A';

      return '' +
        (h1 > 0 ? '<rect x="' + x + '" y="' + y1.toFixed(1) + '" width="54" height="' + h1.toFixed(1) + '" fill="#0F766E"/>' : '') +
        (h2 > 0 ? '<rect x="' + x + '" y="' + y2.toFixed(1) + '" width="54" height="' + h2.toFixed(1) + '" fill="#1D4ED8"/>' : '') +
        (h3 > 0 ? '<rect x="' + x + '" y="' + y3.toFixed(1) + '" width="54" height="' + h3.toFixed(1) + '" fill="#64748B"/>' : '') +
        '<text x="' + (x + 27) + '" y="' + tagY.toFixed(1) + '" fill="' + tagColor + '" font-family="Google Sans Code, monospace" font-size="11.5" text-anchor="middle">' + Core.escapeHtml(b.topTag.slice(0, 12)) + '</text>' +
        '<text x="' + (x + 27) + '" y="320" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="600" text-anchor="middle">' + Core.escapeHtml(b.shortLabel) + '</text>' +
        '<text x="' + (x + 27) + '" y="335" fill="#3F4856" font-family="Google Sans Code, monospace" font-size="11" text-anchor="middle">' + Core.escapeHtml(b.dateLabel) + '</text>';
    }).join('');

    var totalHrs = ((totalSFMin + totalLecMin) / 60).toFixed(1);
    var sfHrs = (totalSFMin / 60).toFixed(1);
    var lecHrs = (totalLecMin / 60).toFixed(1);

    return '<svg viewBox="0 0 680 375" width="100%" role="img" aria-label="Weekly study time breakdown">' +
      '<rect x="76" y="18" width="14" height="14" fill="#0F766E"/>' +
      '<text x="96" y="30" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5">AM Screen-Free Study</text>' +
      '<rect x="266" y="18" width="14" height="14" fill="#64748B"/>' +
      '<text x="286" y="30" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5">PM Screen-Free / Practice</text>' +
      '<rect x="480" y="18" width="14" height="14" fill="#1D4ED8"/>' +
      '<text x="500" y="30" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5">PM Slow 1.0x Lecture</text>' +
      gridLines + bars +
      '<text x="358" y="362" fill="#3F4856" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" text-anchor="middle">' +
      'Weekly study total: ' + totalHrs + ' hours (' + sfHrs + 'h screen-free reading/notes/practice + ' + lecHrs + 'h lectures)' +
      '</text></svg>';
  }

  function buildScoreChartSvg(week) {
    var ws = Core.computeWeekStats(week);
    var maxAbs = 70;
    ws.dayStats.forEach(function (ds) {
      var pos = ds.done * 5;
      var neg = ds.missed * 5;
      if (pos > maxAbs) maxAbs = Math.ceil(pos / 10) * 10;
      if (neg > maxAbs) maxAbs = Math.ceil(neg / 10) * 10;
    });

    var zeroY = 185;
    var halfH = 115;
    var scale = halfH / maxAbs;
    var xs = [98, 192, 286, 380, 474, 568];

    var gridVals = [maxAbs, Math.round(maxAbs / 2), 0, -Math.round(maxAbs / 2), -maxAbs];
    var gridLines = gridVals.map(function (v) {
      var y = zeroY - v * scale;
      var isZero = v === 0;
      return '<line x1="76" y1="' + y.toFixed(1) + '" x2="640" y2="' + y.toFixed(1) + '" stroke="' + (isZero ? '#111827' : '#CCD6D3') + '" stroke-width="' + (isZero ? '1.5' : '1') + '"/>' +
             '<text x="64" y="' + (y + 4).toFixed(1) + '" fill="#3F4856" font-family="Google Sans Code, monospace" font-size="12" text-anchor="end">' + (v > 0 ? '+' + v : v) + '</text>';
    }).join('');

    var bars = week.days.map(function (day, i) {
      var ds = ws.dayStats[i];
      var posPts = ds.done * 5;
      var negPts = ds.missed * 5;
      var posH = posPts * scale;
      var negH = negPts * scale;
      var x = xs[i];
      var parts = Core.formatDayShort(day.date).split(' · ');

      return '' +
        (posH > 0 ? '<rect x="' + x + '" y="' + (zeroY - posH).toFixed(1) + '" width="54" height="' + posH.toFixed(1) + '" fill="#0F766E"/>' : '') +
        (negH > 0 ? '<rect x="' + x + '" y="' + zeroY + '" width="54" height="' + negH.toFixed(1) + '" fill="#B91C1C"/>' : '') +
        '<text x="' + (x + 27) + '" y="' + (zeroY - posH - 8).toFixed(1) + '" fill="' + (ds.score >= 0 ? '#115E59' : '#991B1B') + '" font-family="Google Sans Code, monospace" font-size="12" font-weight="500" text-anchor="middle">Net ' + Core.escapeHtml(Core.formatScore(ds.score).replace(' pts', '')) + '</text>' +
        '<text x="' + (x + 27) + '" y="330" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="600" text-anchor="middle">' + Core.escapeHtml(parts[0]) + '</text>' +
        '<text x="' + (x + 27) + '" y="346" fill="#3F4856" font-family="Google Sans Code, monospace" font-size="11" text-anchor="middle">' + Core.escapeHtml(parts[1]) + '</text>';
    }).join('');

    return '<svg viewBox="0 0 680 375" width="100%" role="img" aria-label="Daily score chart">' +
      '<rect x="76" y="18" width="14" height="14" fill="#0F766E"/>' +
      '<text x="96" y="30" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5">Done (+5 pts/task)</text>' +
      '<rect x="266" y="18" width="14" height="14" fill="#B91C1C"/>' +
      '<text x="286" y="30" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5">Not Done (&minus;5 pts/task)</text>' +
      gridLines + bars +
      '<text x="358" y="366" fill="#3F4856" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" text-anchor="middle">' +
      'Weekly Net Score: ' + Core.escapeHtml(Core.formatScore(ws.score)) + ' (' + ws.done + ' Done, ' + ws.missed + ' Not Done, ' + ws.pending + ' Unmarked)' +
      '</text></svg>';
  }

  function renderSchedule(week) {
    var daysHtml = week.days.map(function (day) {
      return renderDayBlock(day);
    }).join('');

    var html = '' +
      '<h2>Hour-by-hour daily schedules (Monday to Saturday)</h2>' +
      '<p class="measure">Mark any task <strong>Done (+5)</strong> or <strong>Not Done (&minus;5)</strong>, or click <strong>Edit</strong> to change whatever you want to do in that specific time slot. All changes save automatically.</p>' +
      daysHtml;

    document.getElementById('scheduleSection').innerHTML = html;
  }

  function renderDayBlock(day) {
    var ds = Core.computeDayStats(day);
    var subMeta = Core.SUBJECT_META[day.themeSubject] || Core.SUBJECT_META.routine;
    var scoreCls = ds.score > 0 ? 'pos' : (ds.score < 0 ? 'neg' : '');
    var isEditingDay = state.editingDayId === day.id;

    var rowsHtml = day.tasks.map(function (task) {
      var isEditingTask = state.editingTaskKey &&
        state.editingTaskKey.dayId === day.id &&
        state.editingTaskKey.taskId === task.id;
      if (isEditingTask) {
        return renderTaskEditorForm(day.id, task, false);
      }
      return renderTaskRow(day.id, task);
    }).join('');

    if (state.editingTaskKey && state.editingTaskKey.dayId === day.id && state.editingTaskKey.taskId === '__NEW__') {
      rowsHtml += renderTaskEditorForm(day.id, {
        id: '__NEW__',
        startTime: '18:45',
        endTime: '19:00',
        activity: '',
        subject: 'general',
        mode: 'screen-free',
        detail: ''
      }, true);
    }

    return '' +
      '<div class="day-block" id="' + Core.escapeHtml(day.id) + '">' +
        '<div class="day-head ' + subMeta.dayClass + '">' +
          '<h3>' + Core.escapeHtml(Core.formatDayFull(day.date)) + '</h3>' +
          '<div class="day-head-meta">' +
            '<span class="day-pair">' + Core.escapeHtml(day.pairLabel) + '</span>' +
            '<span class="day-score-badge ' + scoreCls + '">' + Core.escapeHtml(Core.formatScore(ds.score)) + ' · ' + ds.done + '&check; / ' + ds.missed + '&times;</span>' +
          '</div>' +
        '</div>' +

        '<div class="day-goal-row">' +
          '<p class="day-goal"><strong>Day Target:</strong> ' + Core.escapeHtml(day.goal) + '</p>' +
          '<div class="day-tools no-print">' +
            '<button type="button" class="btn-rule btn-sm" data-add-slot="' + Core.escapeHtml(day.id) + '">+ Add Slot</button>' +
            '<button type="button" class="btn-rule btn-sm" data-edit-day="' + Core.escapeHtml(day.id) + '">' + (isEditingDay ? 'Close Day Edit' : 'Edit Day Info') + '</button>' +
            '<button type="button" class="btn-rule btn-sm" data-mark-day-done="' + Core.escapeHtml(day.id) + '">All Done (+5)</button>' +
            '<button type="button" class="btn-rule btn-sm" data-share-day="' + Core.escapeHtml(day.id) + '">Send Day</button>' +
          '</div>' +
        '</div>' +

        (isEditingDay ? renderDayEditor(day) : '') +

        '<div class="timeline">' + rowsHtml + '</div>' +
      '</div>';
  }

  function renderDayEditor(day) {
    return '' +
      '<form class="day-editor no-print" data-day-form="' + Core.escapeHtml(day.id) + '">' +
        '<div class="day-editor-grid">' +
          '<label class="field">' +
            '<span>Day Pair Tag (top right)</span>' +
            '<input type="text" name="pairLabel" value="' + Core.escapeHtml(day.pairLabel) + '" required>' +
          '</label>' +
          '<label class="field">' +
            '<span>Day Highlight Color</span>' +
            '<select name="themeSubject">' +
              renderSubjectOptions(day.themeSubject) +
            '</select>' +
          '</label>' +
          '<label class="field">' +
            '<span>At-a-Glance Morning Summary</span>' +
            '<input type="text" name="amSummary" value="' + Core.escapeHtml(day.amSummary) + '">' +
          '</label>' +
          '<label class="field">' +
            '<span>At-a-Glance Evening Summary</span>' +
            '<input type="text" name="pmSummary" value="' + Core.escapeHtml(day.pmSummary) + '">' +
          '</label>' +
          '<label class="field">' +
            '<span>Screen Load Label</span>' +
            '<input type="text" name="screenLoad" value="' + Core.escapeHtml(day.screenLoad) + '">' +
          '</label>' +
          '<label class="field">' +
            '<span>Day Target</span>' +
            '<input type="text" name="goal" value="' + Core.escapeHtml(day.goal) + '">' +
          '</label>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-rule btn-sm" data-cancel-day-edit>Cancel</button>' +
          '<button type="submit" class="btn-primary btn-sm">Save Day Info</button>' +
        '</div>' +
      '</form>';
  }

  function renderTaskRow(dayId, task) {
    var subMeta = Core.SUBJECT_META[task.subject] || Core.SUBJECT_META.routine;
    var dur = Core.computeDurationMinutes(task.startTime, task.endTime);
    var durLabel = Core.formatDurationLabel(dur);
    var statusCls = task.status === 'done' ? 'status-done' : (task.status === 'missed' ? 'status-missed' : '');

    return '' +
      '<div class="t-row ' + subMeta.rowClass + ' ' + statusCls + '">' +
        '<span class="t-time">' + Core.escapeHtml(Core.formatTimeRange(task.startTime, task.endTime)) + '</span>' +
        '<span class="t-dur">' + Core.escapeHtml(durLabel) + '</span>' +
        '<span class="t-act ' + subMeta.actClass + '">' + Core.escapeHtml(task.activity) + '</span>' +
        '<span class="t-detail">' + Core.renderRichText(task.detail) + '</span>' +
        '<span class="t-controls no-print">' +
          '<button type="button" class="mark-btn done ' + (task.status === 'done' ? 'active' : '') + '" data-toggle-status="done" data-day-id="' + Core.escapeHtml(dayId) + '" data-task-id="' + Core.escapeHtml(task.id) + '" title="Mark Done (+5 pts)">&check; +5</button>' +
          '<button type="button" class="mark-btn missed ' + (task.status === 'missed' ? 'active' : '') + '" data-toggle-status="missed" data-day-id="' + Core.escapeHtml(dayId) + '" data-task-id="' + Core.escapeHtml(task.id) + '" title="Mark Not Done (-5 pts)">&times; &minus;5</button>' +
          '<button type="button" class="edit-slot-btn" data-edit-task="' + Core.escapeHtml(task.id) + '" data-day-id="' + Core.escapeHtml(dayId) + '">Edit</button>' +
        '</span>' +
      '</div>';
  }

  function renderTaskEditorForm(dayId, task, isNew) {
    return '' +
      '<form class="t-editor no-print" data-task-form data-day-id="' + Core.escapeHtml(dayId) + '" data-task-id="' + Core.escapeHtml(task.id) + '">' +
        '<div class="t-editor-grid">' +
          '<label class="field">' +
            '<span>Start Time</span>' +
            '<input type="time" name="startTime" value="' + Core.escapeHtml(task.startTime) + '" required>' +
          '</label>' +
          '<label class="field">' +
            '<span>End Time</span>' +
            '<input type="time" name="endTime" value="' + Core.escapeHtml(task.endTime) + '" required>' +
          '</label>' +
          '<label class="field">' +
            '<span>Subject / Tag</span>' +
            '<select name="subject">' + renderSubjectOptions(task.subject) + '</select>' +
          '</label>' +
          '<label class="field">' +
            '<span>Session Type</span>' +
            '<select name="mode">' +
              '<option value="routine"' + (task.mode === 'routine' ? ' selected' : '') + '>Routine / Break</option>' +
              '<option value="screen-free"' + (task.mode === 'screen-free' ? ' selected' : '') + '>Screen-Free Study</option>' +
              '<option value="lecture"' + (task.mode === 'lecture' ? ' selected' : '') + '>1.0x Lecture</option>' +
              '<option value="practice"' + (task.mode === 'practice' ? ' selected' : '') + '>Practice / Numericals</option>' +
            '</select>' +
          '</label>' +
          '<label class="field">' +
            '<span>What to do (Activity Title)</span>' +
            '<input type="text" name="activity" value="' + Core.escapeHtml(task.activity) + '" placeholder="e.g. Chemistry · NCERT Reading" required>' +
          '</label>' +
        '</div>' +
        '<label class="field mt-10">' +
          '<span>Plan / Notes (supports **bold**, *italic*, `code`)</span>' +
          '<textarea name="detail" rows="2" placeholder="Describe what you plan to cover in this slot...">' + Core.escapeHtml(task.detail) + '</textarea>' +
        '</label>' +
        '<div class="t-editor-actions">' +
          '<div>' +
            (!isNew
              ? '<button type="button" class="btn-danger-outline btn-sm" data-delete-task="' + Core.escapeHtml(task.id) + '" data-day-id="' + Core.escapeHtml(dayId) + '">Delete Slot</button>'
              : '') +
          '</div>' +
          '<div class="table-actions">' +
            '<button type="button" class="btn-rule btn-sm" data-cancel-task-edit>Cancel</button>' +
            '<button type="submit" class="btn-primary btn-sm">' + (isNew ? 'Add Time Slot' : 'Save Slot') + '</button>' +
          '</div>' +
        '</div>' +
      '</form>';
  }

  function renderSubjectOptions(selected) {
    var keys = ['routine', 'bio', 'phy', 'chem', 'math', 'general'];
    return keys.map(function (k) {
      return '<option value="' + k + '"' + (selected === k ? ' selected' : '') + '>' + Core.SUBJECT_META[k].label + '</option>';
    }).join('');
  }

  function renderMethodAndReflection(week) {
    var ref = week.reflection || { q1: '', q2: '', q3: '' };
    var html = '' +
      '<h2>How the "Pause, Read, Note" workflow prevents rushing</h2>' +
      '<p class="measure">Going slowly is not falling behind—when you merge lecture notes and NCERT notes in one clean pass, you don\'t have to re-learn the same chapter three times before exams.</p>' +
      '<div class="cols-3">' +
        '<div class="col-rule bio">' +
          '<h3>1 · Slow Morning NCERT</h3>' +
          '<ul class="method-list">' +
            '<li><strong>1–2 pages only:</strong> Never try to read a whole chapter at 5:15 AM. Read 1–2 pages slowly until every sentence makes sense.</li>' +
            '<li><strong>Own words:</strong> Summarize each paragraph in 2–3 short bullet points in your notebook.</li>' +
            '<li><strong>4 cards a day:</strong> Just 4 Biology flashcards per morning builds 16 rock-solid terms by Saturday without feeling heavy.</li>' +
          '</ul>' +
        '</div>' +
        '<div class="col-rule phy">' +
          '<h3>2 · 1.0x Pause-and-Note Lectures</h3>' +
          '<ul class="method-list">' +
            '<li><strong>No 1.5x pressure:</strong> Every lecture gets 65 full minutes at normal speed so you can pause, rewind, and write cleanly.</li>' +
            '<li><strong>NCERT beside you:</strong> Keep your textbook open during the video; underline matching lines as your teacher explains them.</li>' +
            '<li><strong>Separate practice days:</strong> Doing Physics numericals on dedicated paper days keeps your mind fresh and your eyes rested.</li>' +
          '</ul>' +
        '</div>' +
        '<div class="col-rule">' +
          '<h3>3 · Weekly Reflection (' + Core.escapeHtml(week.label) + ')</h3>' +
          '<div class="reflection-inputs">' +
            '<textarea rows="2" data-reflection-key="q1" placeholder="1. Did 90 minutes feel comfortable for 1 lecture + notes?">' + Core.escapeHtml(ref.q1) + '</textarea>' +
            '<textarea rows="2" data-reflection-key="q2" placeholder="2. Did morning screen-free study make evening lectures easier?">' + Core.escapeHtml(ref.q2) + '</textarea>' +
            '<textarea rows="2" data-reflection-key="q3" placeholder="3. What will I adjust or keep for next week?">' + Core.escapeHtml(ref.q3) + '</textarea>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('methodSection').innerHTML = html;
  }

  function renderSmartTable(week) {
    var stats = Core.computeWeekStats(week);
    var smartRows = week.smartRows || [];

    var rowsHtml = smartRows.map(function (r) {
      return '<tr>' +
        '<td><strong>' + Core.escapeHtml(r.pillar) + '</strong></td>' +
        '<td>' + Core.escapeHtml(r.standard) + '</td>' +
        '<td>' + Core.escapeHtml(r.check) + '</td>' +
      '</tr>';
    }).join('');

    var html = '' +
      '<h2>Saturday SMART verification (' + Core.escapeHtml(week.label) + ')</h2>' +
      '<p class="measure">Current week tally: <strong>' + Core.escapeHtml(Core.formatScore(stats.score)) + '</strong> (' + stats.done + ' tasks Done at +5 pts, ' + stats.missed + ' tasks Not Done at &minus;5 pts, ' + stats.pending + ' unmarked).</p>' +
      '<div class="table-scroll">' +
        '<table>' +
          '<thead>' +
            '<tr>' +
              '<th>SMART Pillar</th>' +
              '<th>Week Standard (' + Core.escapeHtml(Core.formatWeekRange(week.startDate, week.endDate)) + ')</th>' +
              '<th>How You Check It on Saturday</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>';

    document.getElementById('smartSection').innerHTML = html;
  }

  function renderQuote(week) {
    var html = '' +
      '<blockquote>' + Core.escapeHtml(week.quote || '') + '</blockquote>' +
      '<p class="attr">Ayushman\'s Timetable Planner · ' + Core.escapeHtml(week.label + ' · ' + Core.formatWeekRange(week.startDate, week.endDate)) + '</p>';
    document.getElementById('quoteSection').innerHTML = html;
  }

  /* ---------- Modals ---------- */

  function openModal(id) {
    document.getElementById(id).hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  function askConfirm(title, message, confirmLabel, onConfirm) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    document.getElementById('btnConfirmOk').textContent = confirmLabel || 'Confirm';
    pendingConfirmAction = onConfirm;
    openModal('confirmModal');
  }

  function openNewWeekModal(sourceWeekId, suggestedStartDate) {
    var latest = state.weeks[state.weeks.length - 1];
    var defaultMonday = suggestedStartDate || Core.addDays(latest.startDate, 7);
    var nextNum = state.weeks.length + 1;

    document.getElementById('nwStartDate').value = defaultMonday;
    document.getElementById('nwLabel').value = 'Week ' + nextNum;
    document.getElementById('nwTitle').value = 'Week ' + nextNum + ': Slow, deep study & steady progress';
    document.getElementById('nwMode').value = 'clone';
    document.getElementById('newWeekForm').dataset.sourceWeekId = sourceWeekId || state.activeWeekId;
    updateNewWeekDatePreview();
    openModal('newWeekModal');
  }

  function updateNewWeekDatePreview() {
    var raw = document.getElementById('nwStartDate').value;
    var previewEl = document.getElementById('nwDatePreview');
    if (!raw) {
      previewEl.textContent = '';
      return;
    }
    var mon = Core.getMondayOfWeek(raw);
    var sat = Core.addDays(mon, 5);
    var exists = state.weeks.some(function (w) { return w.startDate === mon; });
    previewEl.textContent = 'Mon–Sat: ' + Core.formatWeekRange(mon, sat) + (exists ? ' (already has a record — another copy can still be added)' : '');
  }

  function openEditWeekModal() {
    var week = getActiveWeek();
    var c1 = week.scopeCards && week.scopeCards[0] ? week.scopeCards[0] : { num: '', title: '', desc: '' };
    var c2 = week.scopeCards && week.scopeCards[1] ? week.scopeCards[1] : { num: '', title: '', desc: '' };

    document.getElementById('ewLabel').value = week.label;
    document.getElementById('ewStartDate').value = week.startDate;
    document.getElementById('ewTitle').value = week.title;
    document.getElementById('ewDeck').value = week.deck;
    document.getElementById('ewScope1Title').value = c1.title;
    document.getElementById('ewScope1Num').value = c1.num;
    document.getElementById('ewScope1Desc').value = c1.desc;
    document.getElementById('ewScope2Title').value = c2.title;
    document.getElementById('ewScope2Num').value = c2.num;
    document.getElementById('ewScope2Desc').value = c2.desc;
    document.getElementById('ewQuote').value = week.quote || '';
    openModal('editWeekModal');
  }

  function openShareModal(preselectScope) {
    var week = getActiveWeek();
    var scopeSelect = document.getElementById('shareScope');
    var optionsHtml = '<option value="week">Full Week (' + Core.escapeHtml(Core.formatWeekRange(week.startDate, week.endDate)) + ')</option>';
    week.days.forEach(function (d) {
      optionsHtml += '<option value="' + Core.escapeHtml(d.id) + '">' + Core.escapeHtml(Core.formatDayFull(d.date)) + '</option>';
    });
    scopeSelect.innerHTML = optionsHtml;
    scopeSelect.value = preselectScope || 'week';

    var nativeBtn = document.getElementById('btnNativeShare');
    nativeBtn.hidden = typeof navigator.share !== 'function';

    refreshSharePreview();
    openModal('shareModal');
  }

  function getShareOptionsFromModal() {
    return {
      scope: document.getElementById('shareScope').value,
      filterMode: document.getElementById('shareFilterMode').value,
      recipient: document.getElementById('shareRecipient').value,
      includeDetails: document.getElementById('shareIncludeDetails').checked,
      includeScore: document.getElementById('shareIncludeScore').checked,
      note: document.getElementById('shareNote').value
    };
  }

  function updateShareCharHint(text) {
    var hintEl = document.getElementById('shareCharHint');
    if (!hintEl) return;
    var len = (text || '').length;
    if (len > 1800) {
      hintEl.textContent = len + ' characters — for full multi-day schedules, "Copy Message" (then paste) or "Download .html" avoids browser URL limits on Email/WhatsApp.';
    } else {
      hintEl.textContent = len + ' characters — ready to send directly.';
    }
  }

  function refreshSharePreview() {
    var week = getActiveWeek();
    var report = Core.buildShareReport(week, getShareOptionsFromModal());
    document.getElementById('sharePreview').value = report;
    updateShareCharHint(report);
  }

  /* ---------- Event Wiring ---------- */

  function bindStaticEvents() {
    document.getElementById('weekSelect').addEventListener('change', function (e) {
      state.activeWeekId = e.target.value;
      state.editingTaskKey = null;
      state.editingDayId = null;
      saveState();
      renderAll();
    });

    document.getElementById('btnPrevWeek').addEventListener('click', function () {
      var idx = state.weeks.findIndex(function (w) { return w.id === state.activeWeekId; });
      if (idx > 0) {
        state.activeWeekId = state.weeks[idx - 1].id;
        saveState();
        renderAll();
      }
    });

    document.getElementById('btnNextWeek').addEventListener('click', function () {
      var idx = state.weeks.findIndex(function (w) { return w.id === state.activeWeekId; });
      if (idx < state.weeks.length - 1) {
        state.activeWeekId = state.weeks[idx + 1].id;
        saveState();
        renderAll();
      }
    });

    document.getElementById('btnNewWeek').addEventListener('click', function () {
      openNewWeekModal(state.activeWeekId);
    });

    document.getElementById('btnOpenShare').addEventListener('click', function () {
      openShareModal('week');
    });

    document.getElementById('btnPrint').addEventListener('click', function () {
      window.print();
    });

    document.getElementById('btnExportJson').addEventListener('click', function () {
      var payload = JSON.stringify({ exportedAt: new Date().toISOString(), weeks: state.weeks }, null, 2);
      downloadTextFile(payload, 'timetable-records-' + Core.toIsoDate(new Date()) + '.json', 'application/json');
      showToast('Backup JSON downloaded.');
    });

    document.getElementById('inputImportJson').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(String(ev.target.result || ''));
          if (!parsed || !Array.isArray(parsed.weeks) || parsed.weeks.length === 0) {
            throw new Error('Invalid format');
          }
          state.weeks = sortWeeks(parsed.weeks);
          state.activeWeekId = state.weeks[0].id;
          saveState();
          renderAll();
          showToast('Restored ' + state.weeks.length + ' week record(s).');
        } catch (err) {
          showToast('Could not read backup file. Please choose a valid planner JSON.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Modal close handlers
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    document.getElementById('btnConfirmOk').addEventListener('click', function () {
      var action = pendingConfirmAction;
      pendingConfirmAction = null;
      closeModal('confirmModal');
      if (typeof action === 'function') action();
    });

    // New Week form
    document.getElementById('nwStartDate').addEventListener('change', updateNewWeekDatePreview);
    document.getElementById('newWeekForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var startRaw = document.getElementById('nwStartDate').value;
      var label = document.getElementById('nwLabel').value.trim();
      var title = document.getElementById('nwTitle').value.trim();
      var mode = document.getElementById('nwMode').value;
      var srcId = e.target.dataset.sourceWeekId || state.activeWeekId;
      var srcWeek = state.weeks.find(function (w) { return w.id === srcId; }) || getActiveWeek();

      var newWeek = Core.createWeekFromTemplate({
        startDate: startRaw,
        label: label,
        title: title,
        mode: mode,
        sourceWeek: srcWeek
      });

      state.weeks.push(newWeek);
      state.activeWeekId = newWeek.id;
      saveState();
      closeModal('newWeekModal');
      renderAll();
      showToast('Created ' + newWeek.label + ' (' + Core.formatWeekRange(newWeek.startDate, newWeek.endDate) + ').');
    });

    // Edit Week Overview form
    document.getElementById('editWeekForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var week = getActiveWeek();
      var monday = Core.getMondayOfWeek(document.getElementById('ewStartDate').value);
      week.label = document.getElementById('ewLabel').value.trim() || week.label;
      week.startDate = monday;
      week.endDate = Core.addDays(monday, 5);
      week.title = document.getElementById('ewTitle').value.trim() || week.title;
      week.deck = document.getElementById('ewDeck').value.trim();
      week.quote = document.getElementById('ewQuote').value.trim();

      week.days.forEach(function (day, idx) {
        day.date = Core.addDays(monday, idx);
      });

      week.scopeCards = [
        {
          subject: week.scopeCards && week.scopeCards[0] ? week.scopeCards[0].subject : 'bio',
          num: document.getElementById('ewScope1Num').value.trim(),
          title: document.getElementById('ewScope1Title').value.trim(),
          desc: document.getElementById('ewScope1Desc').value.trim()
        },
        {
          subject: week.scopeCards && week.scopeCards[1] ? week.scopeCards[1].subject : 'phy',
          num: document.getElementById('ewScope2Num').value.trim(),
          title: document.getElementById('ewScope2Title').value.trim(),
          desc: document.getElementById('ewScope2Desc').value.trim()
        }
      ];

      saveState();
      closeModal('editWeekModal');
      renderAll();
      showToast('Week overview updated.');
    });

    // Share modal dynamic preview + send channels
    ['shareScope', 'shareFilterMode', 'shareRecipient', 'shareIncludeDetails', 'shareIncludeScore', 'shareNote'].forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener('input', refreshSharePreview);
      el.addEventListener('change', refreshSharePreview);
    });

    document.getElementById('sharePreview').addEventListener('input', function (e) {
      updateShareCharHint(e.target.value);
    });

    document.getElementById('btnCopyShare').addEventListener('click', function () {
      var text = document.getElementById('sharePreview').value;
      copyText(text);
    });

    document.getElementById('btnDownloadTxt').addEventListener('click', function () {
      var week = getActiveWeek();
      var text = document.getElementById('sharePreview').value;
      downloadTextFile(text, 'timetable-' + week.startDate + '.txt', 'text/plain;charset=utf-8');
      showToast('Timetable text file downloaded.');
    });

    document.getElementById('btnDownloadHtml').addEventListener('click', function () {
      var week = getActiveWeek();
      var html = Core.buildShareableWeekHtml(week, getShareOptionsFromModal());
      downloadTextFile(html, 'timetable-' + week.startDate + '.html', 'text/html;charset=utf-8');
      showToast('Shareable HTML timetable downloaded.');
    });

    document.getElementById('btnWhatsAppShare').addEventListener('click', function () {
      var text = document.getElementById('sharePreview').value;
      var contact = document.getElementById('shareContact').value.trim();
      var digits = contact.replace(/[^\d]/g, '');
      var url = (!contact.includes('@') && digits.length >= 8)
        ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text)
        : 'https://wa.me/?text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener');
    });

    document.getElementById('btnEmailShare').addEventListener('click', function () {
      var week = getActiveWeek();
      var text = document.getElementById('sharePreview').value;
      var contact = document.getElementById('shareContact').value.trim();
      var to = contact.includes('@') ? contact : '';
      var mode = document.getElementById('shareFilterMode').value;
      var prefix = mode === 'done' ? 'Completed Tasks' : 'Timetable';
      var subject = prefix + ' — ' + week.label + ' (' + Core.formatWeekRange(week.startDate, week.endDate) + ')';
      window.location.href = 'mailto:' + encodeURIComponent(to) +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(text);
    });

    document.getElementById('btnNativeShare').addEventListener('click', function () {
      var week = getActiveWeek();
      if (navigator.share) {
        navigator.share({
          title: 'Timetable — ' + week.label,
          text: document.getElementById('sharePreview').value
        }).catch(function () {});
      }
    });

    // Global delegated clicks inside .page
    document.querySelector('.page').addEventListener('click', handlePageClick);
    document.querySelector('.page').addEventListener('submit', handlePageSubmit);
    document.querySelector('.page').addEventListener('input', handlePageInput);
  }

  function handlePageClick(e) {
    var target = e.target.closest('button');
    if (!target) return;
    var week = getActiveWeek();

    if (target.id === 'btnEditWeekOverview') {
      openEditWeekModal();
      return;
    }

    if (target.id === 'btnFinalizeWeek') {
      var ws = Core.computeWeekStats(week);
      if (ws.pending === 0) return;
      askConfirm(
        'Finalize ' + week.label,
        'Mark all ' + ws.pending + ' remaining unmarked tasks as Not Done (-5 points each)?',
        'Finalize Week',
        function () {
          week.days.forEach(function (d) {
            d.tasks.forEach(function (t) {
              if (t.status === 'pending') t.status = 'missed';
            });
          });
          saveState();
          renderAll();
          showToast('Week finalized. Score updated.');
        }
      );
      return;
    }

    if (target.id === 'btnResetWeekMarks') {
      askConfirm(
        'Clear marks for ' + week.label,
        'Reset all Done (+5) and Not Done (-5) marks in this week back to Unmarked?',
        'Clear All Marks',
        function () {
          week.days.forEach(function (d) {
            d.tasks.forEach(function (t) { t.status = 'pending'; });
          });
          saveState();
          renderAll();
          showToast('Marks cleared for ' + week.label + '.');
        }
      );
      return;
    }

    if (target.id === 'btnQuickNextWeek') {
      var latest = state.weeks[state.weeks.length - 1];
      openNewWeekModal(latest.id, Core.addDays(latest.startDate, 7));
      return;
    }

    if (target.hasAttribute('data-open-week')) {
      state.activeWeekId = target.getAttribute('data-open-week');
      state.editingTaskKey = null;
      state.editingDayId = null;
      saveState();
      renderAll();
      return;
    }

    if (target.hasAttribute('data-clone-week')) {
      var srcId = target.getAttribute('data-clone-week');
      var latestW = state.weeks[state.weeks.length - 1];
      openNewWeekModal(srcId, Core.addDays(latestW.startDate, 7));
      return;
    }

    if (target.hasAttribute('data-delete-week')) {
      var delId = target.getAttribute('data-delete-week');
      var delWeek = state.weeks.find(function (w) { return w.id === delId; });
      if (delWeek && state.weeks.length > 1) {
        askConfirm(
          'Delete week record',
          'Permanently delete "' + delWeek.label + '" and all its scores?',
          'Delete Week',
          function () {
            state.weeks = state.weeks.filter(function (w) { return w.id !== delId; });
            if (state.activeWeekId === delId) {
              state.activeWeekId = state.weeks[0].id;
            }
            saveState();
            renderAll();
            showToast('Week record deleted.');
          }
        );
      }
      return;
    }

    if (target.hasAttribute('data-chart-mode')) {
      state.chartMode = target.getAttribute('data-chart-mode');
      saveState();
      renderChart(week);
      return;
    }

    if (target.hasAttribute('data-toggle-status')) {
      var nextStatus = target.getAttribute('data-toggle-status');
      var dayId = target.getAttribute('data-day-id');
      var taskId = target.getAttribute('data-task-id');
      var day = week.days.find(function (d) { return d.id === dayId; });
      var task = day && day.tasks.find(function (t) { return t.id === taskId; });
      if (!task) return;
      task.status = task.status === nextStatus ? 'pending' : nextStatus;
      saveState();
      renderAll();
      return;
    }

    if (target.hasAttribute('data-edit-task')) {
      state.editingTaskKey = {
        dayId: target.getAttribute('data-day-id'),
        taskId: target.getAttribute('data-edit-task')
      };
      renderSchedule(week);
      var editInput = document.querySelector('[data-task-form] input[name="activity"]');
      if (editInput) editInput.focus();
      return;
    }

    if (target.hasAttribute('data-cancel-task-edit')) {
      state.editingTaskKey = null;
      renderSchedule(week);
      return;
    }

    if (target.hasAttribute('data-delete-task')) {
      var dId = target.getAttribute('data-day-id');
      var tId = target.getAttribute('data-delete-task');
      var targetDay = week.days.find(function (d) { return d.id === dId; });
      if (targetDay) {
        askConfirm(
          'Delete time slot',
          'Remove this time slot from ' + Core.formatDayShort(targetDay.date) + '?',
          'Delete Slot',
          function () {
            targetDay.tasks = targetDay.tasks.filter(function (t) { return t.id !== tId; });
            state.editingTaskKey = null;
            saveState();
            renderAll();
            showToast('Time slot removed.');
          }
        );
      }
      return;
    }

    if (target.hasAttribute('data-add-slot')) {
      state.editingTaskKey = {
        dayId: target.getAttribute('data-add-slot'),
        taskId: '__NEW__'
      };
      renderSchedule(week);
      var newInput = document.querySelector('[data-task-form] input[name="activity"]');
      if (newInput) {
        newInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        newInput.focus();
      }
      return;
    }

    if (target.hasAttribute('data-edit-day')) {
      var edId = target.getAttribute('data-edit-day');
      state.editingDayId = state.editingDayId === edId ? null : edId;
      renderSchedule(week);
      return;
    }

    if (target.hasAttribute('data-cancel-day-edit')) {
      state.editingDayId = null;
      renderSchedule(week);
      return;
    }

    if (target.hasAttribute('data-mark-day-done')) {
      var mdId = target.getAttribute('data-mark-day-done');
      var mdDay = week.days.find(function (d) { return d.id === mdId; });
      if (mdDay) {
        mdDay.tasks.forEach(function (t) { t.status = 'done'; });
        saveState();
        renderAll();
        showToast('All tasks on ' + Core.formatDayShort(mdDay.date) + ' marked Done (+5 each).');
      }
      return;
    }

    if (target.hasAttribute('data-share-day')) {
      openShareModal(target.getAttribute('data-share-day'));
    }
  }

  function handlePageSubmit(e) {
    var form = e.target;
    var week = getActiveWeek();

    if (form.hasAttribute('data-task-form')) {
      e.preventDefault();
      var dayId = form.getAttribute('data-day-id');
      var taskId = form.getAttribute('data-task-id');
      var day = week.days.find(function (d) { return d.id === dayId; });
      if (!day) return;

      var payload = {
        startTime: form.elements.startTime.value,
        endTime: form.elements.endTime.value,
        subject: form.elements.subject.value,
        mode: form.elements.mode.value,
        activity: form.elements.activity.value.trim(),
        detail: form.elements.detail.value.trim()
      };

      if (taskId === '__NEW__') {
        day.tasks.push({
          id: Core.makeId('t'),
          startTime: payload.startTime,
          endTime: payload.endTime,
          subject: payload.subject,
          mode: payload.mode,
          activity: payload.activity,
          detail: payload.detail,
          status: 'pending'
        });
        showToast('New time slot added.');
      } else {
        var existing = day.tasks.find(function (t) { return t.id === taskId; });
        if (existing) {
          existing.startTime = payload.startTime;
          existing.endTime = payload.endTime;
          existing.subject = payload.subject;
          existing.mode = payload.mode;
          existing.activity = payload.activity;
          existing.detail = payload.detail;
          showToast('Time slot updated.');
        }
      }

      sortDayTasks(day);
      state.editingTaskKey = null;
      saveState();
      renderAll();
      return;
    }

    if (form.hasAttribute('data-day-form')) {
      e.preventDefault();
      var dId = form.getAttribute('data-day-form');
      var dObj = week.days.find(function (d) { return d.id === dId; });
      if (!dObj) return;

      dObj.pairLabel = form.elements.pairLabel.value.trim();
      dObj.themeSubject = form.elements.themeSubject.value;
      dObj.amSummary = form.elements.amSummary.value.trim();
      dObj.pmSummary = form.elements.pmSummary.value.trim();
      dObj.screenLoad = form.elements.screenLoad.value.trim();
      dObj.goal = form.elements.goal.value.trim();

      state.editingDayId = null;
      saveState();
      renderAll();
      showToast('Day details saved.');
    }
  }

  function handlePageInput(e) {
    if (e.target.hasAttribute('data-reflection-key')) {
      var week = getActiveWeek();
      if (!week.reflection) week.reflection = { q1: '', q2: '', q3: '' };
      week.reflection[e.target.getAttribute('data-reflection-key')] = e.target.value;
      saveState();
    }
  }

  /* ---------- Utilities ---------- */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Copied completed tasks message to clipboard!');
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.getElementById('sharePreview');
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Copied completed tasks message to clipboard!');
    } catch (e) {
      showToast('Press Ctrl+C to copy the selected message.');
    }
  }

  function downloadTextFile(content, filename, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- Init ---------- */

  loadState();
  bindStaticEvents();
  renderAll();
})();
