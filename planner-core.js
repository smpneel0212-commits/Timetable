(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PlannerCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var POINTS_DONE = 5;
  var POINTS_MISSED = -5;

  var MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  var MONTH_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  var DAY_NAMES = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  var DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  var SUBJECT_META = {
    bio: { label: 'Biology', rowClass: 'study-bio', actClass: 'bio', dayClass: 'bio-day', color: '#0F766E' },
    phy: { label: 'Physics', rowClass: 'study-phy', actClass: 'phy', dayClass: 'phy-day', color: '#1D4ED8' },
    chem: { label: 'Chemistry', rowClass: 'study-chem', actClass: 'chem', dayClass: 'chem-day', color: '#B45309' },
    math: { label: 'Maths', rowClass: 'study-math', actClass: 'math', dayClass: 'math-day', color: '#6D28D9' },
    general: { label: 'Study / Other', rowClass: 'study-gen', actClass: 'gen', dayClass: 'gen-day', color: '#334155' },
    routine: { label: 'Routine / Rest', rowClass: '', actClass: '', dayClass: '', color: '#3F4856' }
  };

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /**
   * Parse YYYY-MM-DD into a local Date without UTC offset drift.
   */
  function parseLocalDate(isoDate) {
    if (!isoDate || typeof isoDate !== 'string') return null;
    var parts = isoDate.split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }

  function toIsoDate(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function addDays(isoDate, offset) {
    var d = parseLocalDate(isoDate);
    if (!d) return isoDate;
    d.setDate(d.getDate() + offset);
    return toIsoDate(d);
  }

  /**
   * Snap any date to the Monday of that calendar week (Mon..Sun).
   */
  function getMondayOfWeek(isoDate) {
    var d = parseLocalDate(isoDate);
    if (!d) return isoDate;
    var day = d.getDay(); // 0=Sun, 1=Mon, ...
    var diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return toIsoDate(d);
  }

  function formatDayFull(isoDate) {
    var d = parseLocalDate(isoDate);
    if (!d) return isoDate;
    return DAY_NAMES[d.getDay()] + ' · ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  function formatDayShort(isoDate) {
    var d = parseLocalDate(isoDate);
    if (!d) return isoDate;
    return DAY_SHORT[d.getDay()] + ' · ' + MONTH_SHORT[d.getMonth()] + ' ' + d.getDate();
  }

  function formatWeekRange(startIso, endIso) {
    var s = parseLocalDate(startIso);
    var e = parseLocalDate(endIso || addDays(startIso, 5));
    if (!s || !e) return '';
    if (s.getFullYear() === e.getFullYear()) {
      if (s.getMonth() === e.getMonth()) {
        return MONTH_SHORT[s.getMonth()] + ' ' + s.getDate() + '–' + e.getDate() + ', ' + s.getFullYear();
      }
      return MONTH_SHORT[s.getMonth()] + ' ' + s.getDate() + ' – ' + MONTH_SHORT[e.getMonth()] + ' ' + e.getDate() + ', ' + s.getFullYear();
    }
    return MONTH_SHORT[s.getMonth()] + ' ' + s.getDate() + ', ' + s.getFullYear() + ' – ' + MONTH_SHORT[e.getMonth()] + ' ' + e.getDate() + ', ' + e.getFullYear();
  }

  function formatWeekRangeLong(startIso, endIso) {
    var s = parseLocalDate(startIso);
    var e = parseLocalDate(endIso || addDays(startIso, 5));
    if (!s || !e) return '';
    return DAY_NAMES[s.getDay()] + ', ' + MONTH_NAMES[s.getMonth()] + ' ' + s.getDate() + ' to ' +
      DAY_NAMES[e.getDay()] + ', ' + MONTH_NAMES[e.getMonth()] + ' ' + e.getDate() + ', ' + e.getFullYear();
  }

  function parseTimeMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string') return 0;
    var parts = hhmm.split(':');
    var h = parseInt(parts[0], 10) || 0;
    var m = parseInt(parts[1], 10) || 0;
    return h * 60 + m;
  }

  function formatTime12(hhmm) {
    var total = parseTimeMinutes(hhmm);
    var h24 = Math.floor(total / 60) % 24;
    var m = total % 60;
    var suffix = h24 >= 12 ? 'PM' : 'AM';
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return pad2(h12) + ':' + pad2(m) + ' ' + suffix;
  }

  function formatTimeRange(startTime, endTime) {
    var sMin = parseTimeMinutes(startTime);
    var eMin = parseTimeMinutes(endTime);
    var sMer = sMin >= 720 ? 'PM' : 'AM';
    var eMer = eMin >= 720 ? 'PM' : 'AM';
    var sFull = formatTime12(startTime);
    var eFull = formatTime12(endTime);
    if (sMer === eMer) {
      return sFull.slice(0, 5) + ' – ' + eFull;
    }
    return sFull + ' – ' + eFull;
  }

  function computeDurationMinutes(startTime, endTime) {
    var s = parseTimeMinutes(startTime);
    var e = parseTimeMinutes(endTime);
    var diff = e - s;
    if (diff < 0) diff += 24 * 60;
    return diff;
  }

  function formatDurationLabel(minutes) {
    if (!minutes || minutes <= 0) return '0 min';
    if (minutes < 90) return minutes + ' min';
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    if (m === 0) return h + 'h';
    return h + 'h ' + m + 'm';
  }

  function formatScore(points) {
    if (points > 0) return '+' + points + ' pts';
    if (points < 0) return points + ' pts';
    return '0 pts';
  }

  function computeDayStats(day) {
    var tasks = Array.isArray(day && day.tasks) ? day.tasks : [];
    var done = 0;
    var missed = 0;
    var pending = 0;
    var screenFreeStudyMin = 0;
    var lectureMin = 0;
    var totalStudyMin = 0;

    for (var i = 0; i < tasks.length; i++) {
      var t = tasks[i];
      if (t.status === 'done') done++;
      else if (t.status === 'missed') missed++;
      else pending++;

      var dur = computeDurationMinutes(t.startTime, t.endTime);
      if (t.mode === 'lecture') {
        lectureMin += dur;
        totalStudyMin += dur;
      } else if (t.mode === 'screen-free' || t.mode === 'practice') {
        screenFreeStudyMin += dur;
        totalStudyMin += dur;
      }
    }

    var total = tasks.length;
    var score = done * POINTS_DONE + missed * POINTS_MISSED;
    var maxScore = total * POINTS_DONE;
    var decided = done + missed;

    return {
      total: total,
      done: done,
      missed: missed,
      pending: pending,
      decided: decided,
      score: score,
      maxScore: maxScore,
      completionPct: total > 0 ? Math.round((done / total) * 100) : 0,
      screenFreeStudyMin: screenFreeStudyMin,
      lectureMin: lectureMin,
      totalStudyMin: totalStudyMin
    };
  }

  function computeWeekStats(week) {
    var days = Array.isArray(week && week.days) ? week.days : [];
    var done = 0;
    var missed = 0;
    var pending = 0;
    var total = 0;
    var screenFreeStudyMin = 0;
    var lectureMin = 0;
    var totalStudyMin = 0;
    var dayStats = [];

    for (var i = 0; i < days.length; i++) {
      var ds = computeDayStats(days[i]);
      dayStats.push(ds);
      done += ds.done;
      missed += ds.missed;
      pending += ds.pending;
      total += ds.total;
      screenFreeStudyMin += ds.screenFreeStudyMin;
      lectureMin += ds.lectureMin;
      totalStudyMin += ds.totalStudyMin;
    }

    var score = done * POINTS_DONE + missed * POINTS_MISSED;
    var maxScore = total * POINTS_DONE;

    return {
      total: total,
      done: done,
      missed: missed,
      pending: pending,
      decided: done + missed,
      score: score,
      maxScore: maxScore,
      completionPct: total > 0 ? Math.round((done / total) * 100) : 0,
      screenFreeStudyMin: screenFreeStudyMin,
      lectureMin: lectureMin,
      totalStudyMin: totalStudyMin,
      dayStats: dayStats
    };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Render lightweight safe inline formatting (**bold**, *italic*, `code`).
   */
  function renderRichText(str) {
    var escaped = escapeHtml(str);
    escaped = escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return escaped;
  }

  function stripRichText(str) {
    return String(str || '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
  }

  function makeId(prefix) {
    return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Build a new week starting on the Monday of startIso, either cloning
   * an existing week's time slots (with fresh pending statuses) or using a routine skeleton.
   */
  function createWeekFromTemplate(options) {
    var opts = options || {};
    var mondayIso = getMondayOfWeek(opts.startDate || toIsoDate(new Date()));
    var saturdayIso = addDays(mondayIso, 5);
    var label = (opts.label || '').trim() || ('Week of ' + formatWeekRange(mondayIso, saturdayIso));
    var title = (opts.title || '').trim() || ('Weekly Plan · ' + formatWeekRange(mondayIso, saturdayIso));
    var deck = (opts.deck || '').trim() ||
      ('Hour-by-hour SMART timetable for ' + formatWeekRangeLong(mondayIso, saturdayIso) +
       '. Edit any time slot to plan your sessions, mark tasks Done (+5 pts) or Not Done (-5 pts), and share your completed work.');

    var sourceWeek = opts.sourceWeek || null;
    var mode = opts.mode || (sourceWeek ? 'clone' : 'skeleton');
    var days = [];

    for (var i = 0; i < 6; i++) {
      var dateIso = addDays(mondayIso, i);
      var srcDay = sourceWeek && sourceWeek.days && sourceWeek.days[i] ? sourceWeek.days[i] : null;
      var tasks = [];

      if (mode === 'clone' && srcDay) {
        for (var j = 0; j < srcDay.tasks.length; j++) {
          var st = srcDay.tasks[j];
          tasks.push({
            id: makeId('task'),
            startTime: st.startTime,
            endTime: st.endTime,
            activity: st.activity,
            subject: st.subject,
            mode: st.mode,
            detail: st.detail,
            status: 'pending'
          });
        }
      } else if (mode === 'skeleton') {
        tasks = buildRoutineSkeletonTasks(i);
      } else {
        tasks = [
          {
            id: makeId('task'),
            startTime: '05:15',
            endTime: '06:00',
            activity: 'Morning Study Block',
            subject: 'bio',
            mode: 'screen-free',
            detail: 'Click Edit to customize this session.',
            status: 'pending'
          }
        ];
      }

      days.push({
        id: makeId('day'),
        date: dateIso,
        themeSubject: srcDay && mode === 'clone' ? srcDay.themeSubject : (i % 2 === 0 ? 'phy' : 'bio'),
        pairLabel: srcDay && mode === 'clone' ? srcDay.pairLabel : 'AM: Morning Study · PM: Evening Deep Block',
        goal: srcDay && mode === 'clone' ? srcDay.goal : 'Set your daily target by clicking Edit Day.',
        amSummary: srcDay && mode === 'clone' ? srcDay.amSummary : 'Morning study focus',
        pmSummary: srcDay && mode === 'clone' ? srcDay.pmSummary : 'Evening study focus',
        screenLoad: srcDay && mode === 'clone' ? srcDay.screenLoad : 'Custom',
        tasks: tasks
      });
    }

    return {
      id: 'week-' + mondayIso + '-' + Math.random().toString(36).slice(2, 5),
      startDate: mondayIso,
      endDate: saturdayIso,
      label: label,
      title: title,
      deck: deck,
      scopeCards: sourceWeek && mode === 'clone'
        ? cloneDeep(sourceWeek.scopeCards)
        : [
            {
              subject: 'bio',
              num: 'AM · 45 min daily',
              title: 'Morning Screen-Free Focus',
              desc: 'Use 5:15–6:00 AM for calm NCERT reading, diagrams, flashcards, and self-notes.'
            },
            {
              subject: 'phy',
              num: 'PM · 90 min deep block',
              title: 'Evening Deep Study & Practice',
              desc: 'Use 5:15–6:45 PM for unhurried 1.0x lectures, problem solving, and revision.'
            }
          ],
      days: days,
      smartRows: sourceWeek && mode === 'clone'
        ? cloneDeep(sourceWeek.smartRows)
        : [
            { pillar: 'Specific', standard: 'Clear subjects and topics assigned to each morning and evening block.', check: 'All planned slots reviewed on Saturday.' },
            { pillar: 'Measurable', standard: 'Every task scored: +5 pts for Done, -5 pts for Not Done.', check: 'Check weekly net score and completion %.' },
            { pillar: 'Achievable', standard: 'Jogging, afternoon rest, Maths tuition, playtime, and 7h sleep protected.', check: 'Zero skipped health or rest blocks.' },
            { pillar: 'Relevant', standard: 'Supports steady, low-rush understanding without backlog.', check: 'Saturday reflection completed.' },
            { pillar: 'Time-Bound', standard: '6-day cycle from Monday 5:00 AM to Saturday 10:00 PM.', check: 'Completed tasks report shared on Saturday.' }
          ],
      reflection: {
        q1: '',
        q2: '',
        q3: ''
      },
      quote: sourceWeek && mode === 'clone'
        ? sourceWeek.quote
        : 'Slow is smooth, and smooth is fast: consistency every week builds effortless mastery.'
    };
  }

  function buildRoutineSkeletonTasks(dayIndex) {
    var morningSub = dayIndex % 2 === 0 ? 'bio' : 'bio';
    var eveningSub = dayIndex === 3 || dayIndex === 5 ? 'bio' : 'phy';
    return [
      { id: makeId('t'), startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: 'Drink water, wash face, set up books for the morning block.', status: 'pending' },
      { id: makeId('t'), startTime: '05:15', endTime: '06:00', activity: 'Morning Study (Screen-Free)', subject: morningSub, mode: 'screen-free', detail: 'Click Edit to set your 45-minute morning NCERT / flashcard goal.', status: 'pending' },
      { id: makeId('t'), startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog, stretching, and hydration.', status: 'pending' },
      { id: makeId('t'), startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school and pack bag.', status: 'pending' },
      { id: makeId('t'), startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Regular classes at school; return home at 3:30 PM.', status: 'pending' },
      { id: makeId('t'), startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Eat lunch, rest or power nap, light snack before starting at 5:15 PM.', status: 'pending' },
      { id: makeId('t'), startTime: '17:15', endTime: '18:45', activity: 'Evening Deep Study Block', subject: eveningSub, mode: 'practice', detail: 'Click Edit to plan your 90-minute lecture, NCERT notes, or practice block.', status: 'pending' },
      { id: makeId('t'), startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Close Science books, snack, and shift to Maths tuition.', status: 'pending' },
      { id: makeId('t'), startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
      { id: makeId('t'), startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
      { id: makeId('t'), startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner with family.', status: 'pending' },
      { id: makeId('t'), startTime: '21:30', endTime: '22:00', activity: 'Homework & 5m Recall', subject: 'routine', mode: 'routine', detail: 'Finish school homework and quick recall before 10:00 PM sleep.', status: 'pending' }
    ];
  }

  /**
   * Build plain-text shareable timetable/report (all tasks, only done, or scored tasks).
   */
  function buildShareReport(week, options) {
    var opts = options || {};
    var scope = opts.scope || 'week'; // 'week' or specific day.id
    var filterMode = opts.filterMode || (opts.includeMissed ? 'scored' : 'all'); // 'all' | 'done' | 'scored'
    var includeScore = opts.includeScore !== false;
    var includeDetails = opts.includeDetails !== false;
    var recipient = (opts.recipient || '').trim();
    var note = (opts.note || '').trim();

    var lines = [];
    if (recipient) {
      lines.push('Hi ' + recipient + ',');
      lines.push('');
    }

    var targetDays = [];
    if (scope === 'week') {
      targetDays = week.days;
      var ws = computeWeekStats(week);
      lines.push('WEEKLY TIMETABLE — ' + week.label + ' (' + formatWeekRange(week.startDate, week.endDate) + ')');
      if (includeScore) {
        lines.push('Weekly Score: ' + formatScore(ws.score) + ' (Max: +' + ws.maxScore + ' pts)');
        lines.push('Summary: ' + ws.done + ' Done (+5 each = +' + (ws.done * 5) + ') | ' +
          ws.missed + ' Not Done (-5 each = -' + (ws.missed * 5) + ') | ' + ws.pending + ' Planned/Unmarked');
      }
    } else {
      var foundDay = week.days.find(function (d) { return d.id === scope; }) || week.days[0];
      targetDays = [foundDay];
      var ds = computeDayStats(foundDay);
      lines.push('DAILY TIMETABLE — ' + formatDayFull(foundDay.date));
      if (includeScore) {
        lines.push('Day Score: ' + formatScore(ds.score) + ' | Done: ' + ds.done + ' | Not Done: ' + ds.missed + ' | Planned: ' + ds.pending);
      }
    }

    lines.push('');

    var totalListed = 0;
    for (var i = 0; i < targetDays.length; i++) {
      var day = targetDays[i];
      var tasksToList = day.tasks.filter(function (t) {
        if (filterMode === 'all') return true;
        if (filterMode === 'done') return t.status === 'done';
        if (filterMode === 'scored') return t.status === 'done' || t.status === 'missed';
        return true;
      });

      if (tasksToList.length === 0) continue;

      var dayStats = computeDayStats(day);
      var dayHeader = '--- ' + formatDayFull(day.date);
      if (includeScore) {
        dayHeader += ' (' + formatScore(dayStats.score) + ')';
      }
      dayHeader += ' ---';
      lines.push(dayHeader);

      if (filterMode === 'all' && day.pairLabel) {
        lines.push(day.pairLabel);
      }

      for (var j = 0; j < tasksToList.length; j++) {
        var t = tasksToList[j];
        totalListed++;
        var statusTag = '[○ Planned]';
        var ptsSuffix = '';
        if (t.status === 'done') {
          statusTag = '[✓ Done]';
          ptsSuffix = includeScore ? ' (+5)' : '';
        } else if (t.status === 'missed') {
          statusTag = '[✕ Not Done]';
          ptsSuffix = includeScore ? ' (-5)' : '';
        }

        lines.push('  ' + statusTag + ' ' + formatTimeRange(t.startTime, t.endTime) + ' — ' + t.activity + ptsSuffix);
        if (includeDetails && t.detail) {
          lines.push('      ' + stripRichText(t.detail));
        }
      }
      lines.push('');
    }

    if (totalListed === 0) {
      lines.push('No matching tasks found for this selection.');
      lines.push('');
    }

    if (note) {
      lines.push('Note: ' + note);
    }

    return lines.join('\n').trim();
  }

  /**
   * Build a clean, standalone HTML timetable document that can be sent to anyone.
   */
  function buildShareableWeekHtml(week, options) {
    var opts = options || {};
    var scope = opts.scope || 'week';
    var filterMode = opts.filterMode || 'all';
    var includeScore = opts.includeScore !== false;
    var includeDetails = opts.includeDetails !== false;
    var recipient = (opts.recipient || '').trim();
    var note = (opts.note || '').trim();

    var targetDays = scope === 'week'
      ? week.days
      : [week.days.find(function (d) { return d.id === scope; }) || week.days[0]];

    var ws = computeWeekStats(week);
    var titleRange = scope === 'week'
      ? (week.label + ' · ' + formatWeekRangeLong(week.startDate, week.endDate))
      : formatDayFull(targetDays[0].date);

    var dayBlocksHtml = targetDays.map(function (day) {
      var ds = computeDayStats(day);
      var filtered = day.tasks.filter(function (t) {
        if (filterMode === 'all') return true;
        if (filterMode === 'done') return t.status === 'done';
        return t.status === 'done' || t.status === 'missed';
      });
      if (filtered.length === 0) return '';

      var rows = filtered.map(function (t) {
        var meta = SUBJECT_META[t.subject] || SUBJECT_META.routine;
        var dur = formatDurationLabel(computeDurationMinutes(t.startTime, t.endTime));
        var badge = '<span class="badge pending">Planned</span>';
        if (t.status === 'done') badge = '<span class="badge done">Done' + (includeScore ? ' +5' : '') + '</span>';
        if (t.status === 'missed') badge = '<span class="badge missed">Not Done' + (includeScore ? ' &minus;5' : '') + '</span>';

        return '<div class="row ' + meta.rowClass + '">' +
          '<span class="time">' + escapeHtml(formatTimeRange(t.startTime, t.endTime)) + '</span>' +
          '<span class="dur">' + escapeHtml(dur) + '</span>' +
          '<span class="act ' + meta.actClass + '">' + escapeHtml(t.activity) + '</span>' +
          '<span class="detail">' + (includeDetails ? renderRichText(t.detail) : '') + '</span>' +
          '<span class="status">' + badge + '</span>' +
        '</div>';
      }).join('');

      return '<section class="day">' +
        '<div class="day-head">' +
          '<h2>' + escapeHtml(formatDayFull(day.date)) + '</h2>' +
          '<span class="meta">' + escapeHtml(day.pairLabel || '') + (includeScore ? ' · ' + escapeHtml(formatScore(ds.score)) : '') + '</span>' +
        '</div>' +
        (day.goal ? '<p class="goal"><strong>Target:</strong> ' + escapeHtml(day.goal) + '</p>' : '') +
        '<div class="timeline">' + rows + '</div>' +
      '</section>';
    }).join('');

    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + escapeHtml(titleRange) + '</title>' +
      '<style>' +
      'body{margin:0;padding:40px clamp(16px,6vw,84px);background:#F3F6F5;color:#111827;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.55}' +
      '.page{max-width:1040px;margin:0 auto}' +
      'h1{font-family:Georgia,serif;font-size:clamp(28px,4vw,44px);line-height:1.1;margin:0 0 10px}' +
      '.sub{color:#2D3748;margin:0 0 20px;font-size:16px}' +
      '.summary{border-top:2px solid #111827;border-bottom:1px solid #CCD6D3;padding:14px 0;margin-bottom:32px;font-family:monospace;font-size:13.5px}' +
      '.day{margin-top:34px}' +
      '.day-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:10px;border-top:2px solid #111827;padding-top:12px;margin-bottom:6px}' +
      '.day-head h2{font-family:Georgia,serif;font-size:21px;margin:0}' +
      '.meta{font-family:monospace;font-size:12.5px;color:#115E59}' +
      '.goal{color:#3F4856;font-size:14px;margin:0 0 12px}' +
      '.timeline{border-top:1px solid #111827}' +
      '.row{display:grid;grid-template-columns:150px 66px 190px 1fr auto;gap:12px;padding:10px 0;border-bottom:1px solid #CCD6D3;align-items:start}' +
      '.row.study-bio{border-left:3px solid #0F766E;padding-left:10px}' +
      '.row.study-phy{border-left:3px solid #1D4ED8;padding-left:10px}' +
      '.row.study-chem{border-left:3px solid #B45309;padding-left:10px}' +
      '.row.study-math{border-left:3px solid #6D28D9;padding-left:10px}' +
      '.time,.dur{font-family:monospace;font-size:12.5px;white-space:nowrap}' +
      '.dur{color:#3F4856}' +
      '.act{font-weight:700;font-size:14px}' +
      '.act.bio{color:#115E59}.act.phy{color:#1E3A8A}.act.chem{color:#92400E}.act.math{color:#5B21B6}' +
      '.detail{font-size:14px;color:#2D3748}' +
      '.badge{font-family:monospace;font-size:11.5px;padding:2px 8px;border-radius:3px;border:1px solid #CCD6D3;white-space:nowrap}' +
      '.badge.done{background:rgba(15,118,110,.1);border-color:#0F766E;color:#115E59}' +
      '.badge.missed{background:rgba(185,28,28,.08);border-color:#B91C1C;color:#991B1B}' +
      '.badge.pending{background:#fff;color:#3F4856}' +
      '@media(max-width:800px){.row{grid-template-columns:1fr;gap:4px}}' +
      '</style></head><body><div class="page">' +
      (recipient ? '<p class="sub">Shared with <strong>' + escapeHtml(recipient) + '</strong></p>' : '') +
      '<h1>' + escapeHtml(week.title) + '</h1>' +
      '<p class="sub">' + escapeHtml(titleRange) + '</p>' +
      (note ? '<p class="sub"><strong>Note:</strong> ' + escapeHtml(note) + '</p>' : '') +
      (includeScore
        ? '<div class="summary">Score: <strong>' + escapeHtml(formatScore(ws.score)) + '</strong> / +' + ws.maxScore +
          ' &nbsp;|&nbsp; Done (+5): ' + ws.done + ' &nbsp;|&nbsp; Not Done (&minus;5): ' + ws.missed + ' &nbsp;|&nbsp; Planned: ' + ws.pending + '</div>'
        : '') +
      dayBlocksHtml +
      '</div></body></html>';
  }

  return {
    POINTS_DONE: POINTS_DONE,
    POINTS_MISSED: POINTS_MISSED,
    SUBJECT_META: SUBJECT_META,
    parseLocalDate: parseLocalDate,
    toIsoDate: toIsoDate,
    addDays: addDays,
    getMondayOfWeek: getMondayOfWeek,
    formatDayFull: formatDayFull,
    formatDayShort: formatDayShort,
    formatWeekRange: formatWeekRange,
    formatWeekRangeLong: formatWeekRangeLong,
    parseTimeMinutes: parseTimeMinutes,
    formatTime12: formatTime12,
    formatTimeRange: formatTimeRange,
    computeDurationMinutes: computeDurationMinutes,
    formatDurationLabel: formatDurationLabel,
    formatScore: formatScore,
    computeDayStats: computeDayStats,
    computeWeekStats: computeWeekStats,
    escapeHtml: escapeHtml,
    renderRichText: renderRichText,
    stripRichText: stripRichText,
    makeId: makeId,
    cloneDeep: cloneDeep,
    createWeekFromTemplate: createWeekFromTemplate,
    buildShareReport: buildShareReport,
    buildShareableWeekHtml: buildShareableWeekHtml
  };
});
