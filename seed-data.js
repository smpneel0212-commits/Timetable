(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PlannerSeed = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function createTrialWeekNov23() {
    return {
      id: 'week-2026-11-23',
      startDate: '2026-11-23',
      endDate: '2026-11-28',
      label: 'Trial Week (Week 1)',
      title: 'Slow, deep trial week: Biology in the morning, Physics in the evening, zero rush',
      deck: 'Your unhurried, hour-by-hour SMART timetable for Monday, November 23 to Saturday, November 28, 2026. Chemistry is paused completely for this trial week. Every 5:15–6:00 AM morning is slow, screen-free Biology (NCERT reading, NCERT notes, and flashcards), and every 5:15–6:45 PM evening gives you a full 90 minutes to pause lectures at 1.0x speed, make neat notes, read NCERT side-by-side, and solve numericals calmly—with jogging, rest, Maths tuition, and playtime 100% protected.',
      scopeCards: [
        {
          subject: 'bio',
          num: '2 Lectures + Daily NCERT',
          title: 'Biology · Reproduction: How Life Continues',
          desc: "Slow, screen-free NCERT reading, NCERT note-making, diagrams, and flashcards every morning (5:15–6:00 AM), paired with just 2 unhurried evening lectures (Samridhi Ma'am L1 on Thursday, L2 on Saturday) at 1.0x speed."
        },
        {
          subject: 'phy',
          num: '2 Lectures + 2 Deep Practice Days',
          title: 'Physics · Work, Energy & Simple Machines',
          desc: 'Four dedicated 5:15–6:45 PM evenings (Mon, Tue, Wed, Fri). Each lecture (Rakshak Sir L1 Work & L2 Kinetic/Potential Energy) gets a full 90-minute pause-and-note day PLUS a full screen-free NCERT notes & numericals day right after.'
        }
      ],
      days: [
        {
          id: 'day-2026-11-23',
          date: '2026-11-23',
          themeSubject: 'phy',
          pairLabel: 'AM: Biology (NCERT) · PM: Physics L1 (Slow Lecture)',
          goal: 'Read 1–2 pages of Biology NCERT slowly with own notes; watch Physics L1 (Work) at 1.0x pausing freely for clean lecture notes.',
          amSummary: 'NCERT read + own notes: Intro & Fission/Budding',
          pmSummary: 'Physics L1 (Work) — slow 1.0x lecture + pause for notes + NCERT check',
          screenLoad: '1 lecture (1.0x)',
          tasks: [
            { id: 't-1123-01', startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: 'Drink water, wash face, open NCERT Science book and Biology notebook.', status: 'pending' },
            { id: 't-1123-02', startTime: '05:15', endTime: '06:00', activity: 'Biology (Screen-Free)', subject: 'bio', mode: 'screen-free', detail: '**5:15–5:35:** Slowly read NCERT *Reproduction* intro + Fission & Budding (just 1–2 pages, no rush). **5:35–5:52:** Write short, neat NCERT notes in your own words + sketch binary fission & budding. **5:52–6:00:** Make 4 term flashcards (front: term; back: 1-line meaning + example).', status: 'pending' },
            { id: 't-1123-03', startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog, stretching, and hydration.', status: 'pending' },
            { id: 't-1123-04', startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school and pack bag.', status: 'pending' },
            { id: 't-1123-05', startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Regular classes at school; return home at 3:30 PM.', status: 'pending' },
            { id: 't-1123-06', startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Eat lunch, rest or power nap, light snack before starting at 5:15 PM.', status: 'pending' },
            { id: 't-1123-07', startTime: '17:15', endTime: '18:20', activity: 'Physics · L1 (Work)', subject: 'phy', mode: 'lecture', detail: 'Watch Rakshak Sir **L1: Work** at **1.0x normal speed**. Pause whenever needed to write clean lecture notes (scientific definition of work, `W = Fs cosθ`, positive/negative/zero work, Joule) and keep NCERT open beside you.', status: 'pending' },
            { id: 't-1123-08', startTime: '18:20', endTime: '18:25', activity: 'Eye Rest & Water', subject: 'routine', mode: 'routine', detail: 'Close screen, look 20 feet away, stretch, drink water.', status: 'pending' },
            { id: 't-1123-09', startTime: '18:25', endTime: '18:45', activity: 'Physics · Side-by-Side Read', subject: 'phy', mode: 'screen-free', detail: 'Read back your own L1 lecture notes slowly + skim the matching "Work" section in NCERT to verify every definition and highlight 1 formula box.', status: 'pending' },
            { id: 't-1123-10', startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Close Science books, snack, and shift to Maths tuition.', status: 'pending' },
            { id: 't-1123-11', startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
            { id: 't-1123-12', startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
            { id: 't-1123-13', startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner with family.', status: 'pending' },
            { id: 't-1123-14', startTime: '21:30', endTime: '22:00', activity: 'Homework & 5m Recall', subject: 'routine', mode: 'routine', detail: "**9:30–9:55:** Finish school homework. **9:55–10:00:** Calmly flip through today's 4 Biology flashcards, then sleep at 10:00 PM.", status: 'pending' }
          ]
        },
        {
          id: 'day-2026-11-24',
          date: '2026-11-24',
          themeSubject: 'phy',
          pairLabel: 'AM: Biology (NCERT) · PM: Physics L1 NCERT Notes & Numericals (0 Screen)',
          goal: 'Zero video day! Finish Asexual Reproduction NCERT notes in the morning; read Physics Work NCERT deeply, write NCERT notes, and solve 6–8 numericals in the evening.',
          amSummary: 'NCERT read + own notes: Spore Formation & Vegetative Prop.',
          pmSummary: 'Physics L1 Deepening — NCERT reading, NCERT notes & 6–8 Work numericals',
          screenLoad: 'Zero video (Paper)',
          tasks: [
            { id: 't-1124-01', startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: "Water, wash face, open NCERT and Monday's 4 flashcards.", status: 'pending' },
            { id: 't-1124-02', startTime: '05:15', endTime: '06:00', activity: 'Biology (Screen-Free)', subject: 'bio', mode: 'screen-free', detail: "**5:15–5:22:** Quick recall of Mon's 4 cards. **5:22–5:40:** Slowly read NCERT Spore Formation & Vegetative Propagation. **5:40–6:00:** Write concise NCERT notes in your own words + make 4 new term flashcards (sporangium, cutting, layering, grafting).", status: 'pending' },
            { id: 't-1124-03', startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog and hydration.', status: 'pending' },
            { id: 't-1124-04', startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school.', status: 'pending' },
            { id: 't-1124-05', startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Regular classes at school; return home at 3:30 PM.', status: 'pending' },
            { id: 't-1124-06', startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Full afternoon rest, lunch, and snack.', status: 'pending' },
            { id: 't-1124-07', startTime: '17:15', endTime: '17:55', activity: 'Physics · NCERT Read & Notes', subject: 'phy', mode: 'screen-free', detail: '**Zero video.** Read the full "Work" section of NCERT line by line. Add any extra NCERT examples, activities, or definitions into your Physics notebook so your lecture notes and NCERT notes live in one clean place.', status: 'pending' },
            { id: 't-1124-08', startTime: '17:55', endTime: '18:00', activity: 'Stretch & Water Break', subject: 'routine', mode: 'routine', detail: 'Stand up, stretch, sip water.', status: 'pending' },
            { id: 't-1124-09', startTime: '18:00', endTime: '18:45', activity: 'Physics · Work Numericals', subject: 'phy', mode: 'practice', detail: 'Calmly solve **6–8 Work numericals** (NCERT solved examples first, then in-text Qs & PW DHA). Write Given → Formula → SI Unit Conversion → Answer for each.', status: 'pending' },
            { id: 't-1124-10', startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Snack and prep for Maths tuition.', status: 'pending' },
            { id: 't-1124-11', startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
            { id: 't-1124-12', startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
            { id: 't-1124-13', startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner.', status: 'pending' },
            { id: 't-1124-14', startTime: '21:30', endTime: '22:00', activity: 'Homework & 5m Recall', subject: 'routine', mode: 'routine', detail: "**9:30–9:55:** School homework. **9:55–10:00:** Flip through today's 4 Biology flashcards; sleep at 10:00 PM.", status: 'pending' }
          ]
        },
        {
          id: 'day-2026-11-25',
          date: '2026-11-25',
          themeSubject: 'phy',
          pairLabel: 'AM: Biology (Revision) · PM: Physics L2 (Slow Lecture)',
          goal: 'Consolidate all Asexual Reproduction terms & diagrams in the morning; watch Physics L2 (Kinetic & Potential Energy) slowly at 1.0x with full notes.',
          amSummary: 'Revise Mon–Tue Bio notes + 8 asexual flashcards + diagrams',
          pmSummary: 'Physics L2 (KE & PE) — slow 1.0x lecture + pause for notes + NCERT check',
          screenLoad: '1 lecture (1.0x)',
          tasks: [
            { id: 't-1125-01', startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: 'Water, wash face, open Biology notebook and 8 flashcards.', status: 'pending' },
            { id: 't-1125-02', startTime: '05:15', endTime: '06:00', activity: 'Biology (Screen-Free)', subject: 'bio', mode: 'screen-free', detail: '**5:15–5:30:** Re-read your Mon–Tue Asexual Reproduction NCERT notes slowly aloud. **5:30–5:48:** Draw all 4 asexual modes on a blank sheet from memory and check labels. **5:48–6:00:** Shuffle & test all 8 flashcards until you hit 8/8.', status: 'pending' },
            { id: 't-1125-03', startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog and hydration.', status: 'pending' },
            { id: 't-1125-04', startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school.', status: 'pending' },
            { id: 't-1125-05', startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Regular classes at school; return home at 3:30 PM.', status: 'pending' },
            { id: 't-1125-06', startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Full afternoon rest, lunch, and snack.', status: 'pending' },
            { id: 't-1125-07', startTime: '17:15', endTime: '18:20', activity: 'Physics · L2 (KE & PE)', subject: 'phy', mode: 'lecture', detail: 'Watch Rakshak Sir **L2: Energy — Kinetic & Potential** at **1.0x normal speed**. Pause freely to write the step-by-step derivations of `KE = ½mv²` and `PE = mgh` cleanly in your notebook.', status: 'pending' },
            { id: 't-1125-08', startTime: '18:20', endTime: '18:25', activity: 'Eye Rest & Water', subject: 'routine', mode: 'routine', detail: 'Close screen, rest eyes, drink water.', status: 'pending' },
            { id: 't-1125-09', startTime: '18:25', endTime: '18:45', activity: 'Physics · Side-by-Side Read', subject: 'phy', mode: 'screen-free', detail: 'Read back your L2 derivation notes slowly + skim the matching Kinetic & Potential Energy pages in NCERT and add both formulas to your formula card.', status: 'pending' },
            { id: 't-1125-10', startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Snack and prep for Maths tuition.', status: 'pending' },
            { id: 't-1125-11', startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
            { id: 't-1125-12', startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
            { id: 't-1125-13', startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner.', status: 'pending' },
            { id: 't-1125-14', startTime: '21:30', endTime: '22:00', activity: 'Homework & 5m Recall', subject: 'routine', mode: 'routine', detail: '**9:30–9:55:** School homework. **9:55–10:00:** Quick glance at your Physics Work/KE/PE formula card; sleep at 10:00 PM.', status: 'pending' }
          ]
        },
        {
          id: 'day-2026-11-26',
          date: '2026-11-26',
          themeSubject: 'bio',
          pairLabel: 'AM: Biology (NCERT) · PM: Biology L1 (Slow Lecture)',
          goal: 'Read Flower Parts in NCERT slowly in the morning; watch Biology L1 (Asexual Reproduction) at 1.0x in the evening to cement everything you read Mon–Wed.',
          amSummary: 'NCERT read + own notes: Sexual Reprod. & Flower Parts',
          pmSummary: 'Biology L1 (Asexual) — slow 1.0x lecture + merge with morning NCERT notes',
          screenLoad: '1 lecture (1.0x)',
          tasks: [
            { id: 't-1126-01', startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: 'Water, wash face, open NCERT and Biology notebook.', status: 'pending' },
            { id: 't-1126-02', startTime: '05:15', endTime: '06:00', activity: 'Biology (Screen-Free)', subject: 'bio', mode: 'screen-free', detail: '**5:15–5:33:** Slowly read NCERT Sexual Reproduction Basics & Parts of a Flower. **5:33–5:52:** Draw a clean labeled bisexual flower + write short NCERT notes. **5:52–6:00:** Make 4 term flashcards (stamen, anther, carpel, stigma).', status: 'pending' },
            { id: 't-1126-03', startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog and hydration.', status: 'pending' },
            { id: 't-1126-04', startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school.', status: 'pending' },
            { id: 't-1126-05', startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Regular classes at school; return home at 3:30 PM.', status: 'pending' },
            { id: 't-1126-06', startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Full afternoon rest, lunch, and snack.', status: 'pending' },
            { id: 't-1126-07', startTime: '17:15', endTime: '18:20', activity: 'Biology · L1 (Asexual)', subject: 'bio', mode: 'lecture', detail: "Watch Samridhi Ma'am **L1: Intro, Asexual Reproduction, Vegetative Propagation, Budding, Spore Formation, Fission** at **1.0x speed**. Keep your Mon–Tue NCERT notes open—pause to add extra teacher explanations or examples directly into your notes.", status: 'pending' },
            { id: 't-1126-08', startTime: '18:20', endTime: '18:25', activity: 'Eye Rest & Water', subject: 'routine', mode: 'routine', detail: 'Close screen, rest eyes, drink water.', status: 'pending' },
            { id: 't-1126-09', startTime: '18:25', endTime: '18:45', activity: 'Biology · NCERT Qs & Cards', subject: 'bio', mode: 'screen-free', detail: 'Answer the NCERT in-text questions on Asexual Reproduction in your own words and add any new terms from the lecture to your flashcard stack.', status: 'pending' },
            { id: 't-1126-10', startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Snack and prep for Maths tuition.', status: 'pending' },
            { id: 't-1126-11', startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
            { id: 't-1126-12', startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
            { id: 't-1126-13', startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner.', status: 'pending' },
            { id: 't-1126-14', startTime: '21:30', endTime: '22:00', activity: 'Homework & 5m Recall', subject: 'routine', mode: 'routine', detail: "**9:30–9:55:** School homework. **9:55–10:00:** Flip through today's 4 Flower flashcards; sleep at 10:00 PM.", status: 'pending' }
          ]
        },
        {
          id: 'day-2026-11-27',
          date: '2026-11-27',
          themeSubject: 'phy',
          pairLabel: 'AM: Biology (NCERT) · PM: Physics L2 NCERT Notes & Numericals (0 Screen)',
          goal: 'Second zero-video day! Finish Pollination & Seed NCERT notes in the morning; read Physics Energy NCERT, complete NCERT notes, and solve 8 KE/PE numericals in the evening.',
          amSummary: 'NCERT read + own notes: Pollination, Fertilization & Seed',
          pmSummary: 'Physics L2 Deepening — NCERT reading, NCERT notes & 8 KE/PE numericals',
          screenLoad: 'Zero video (Paper)',
          tasks: [
            { id: 't-1127-01', startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: "Water, wash face, open NCERT and Thursday's flower flashcards.", status: 'pending' },
            { id: 't-1127-02', startTime: '05:15', endTime: '06:00', activity: 'Biology (Screen-Free)', subject: 'bio', mode: 'screen-free', detail: "**5:15–5:22:** Quick recall of Thu's 4 cards. **5:22–5:40:** Slowly read NCERT Pollination, Fertilization & Seed/Fruit Formation. **5:40–6:00:** Sketch a 5-step pollination-to-seed flowchart + make 4 term flashcards (self/cross pollination, pollen tube, zygote, germination).", status: 'pending' },
            { id: 't-1127-03', startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog and hydration.', status: 'pending' },
            { id: 't-1127-04', startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school.', status: 'pending' },
            { id: 't-1127-05', startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Regular classes at school; return home at 3:30 PM.', status: 'pending' },
            { id: 't-1127-06', startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Full afternoon rest, lunch, and snack.', status: 'pending' },
            { id: 't-1127-07', startTime: '17:15', endTime: '17:55', activity: 'Physics · NCERT Read & Notes', subject: 'phy', mode: 'screen-free', detail: '**Zero video.** Read NCERT Kinetic Energy & Potential Energy pages line by line. Add NCERT points and solved-example logic into your Physics notes so everything is self-contained.', status: 'pending' },
            { id: 't-1127-08', startTime: '17:55', endTime: '18:00', activity: 'Stretch & Water Break', subject: 'routine', mode: 'routine', detail: 'Stand up, stretch, sip water.', status: 'pending' },
            { id: 't-1127-09', startTime: '18:00', endTime: '18:45', activity: 'Physics · KE & PE Numericals', subject: 'phy', mode: 'practice', detail: 'Calmly solve **8 KE & PE numericals** (NCERT examples + in-text + PW DHA). Take time to double-check km/h → m/s and g → kg conversions on paper.', status: 'pending' },
            { id: 't-1127-10', startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Snack and prep for Maths tuition.', status: 'pending' },
            { id: 't-1127-11', startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
            { id: 't-1127-12', startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
            { id: 't-1127-13', startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner.', status: 'pending' },
            { id: 't-1127-14', startTime: '21:30', endTime: '22:00', activity: 'Homework & 5m Recall', subject: 'routine', mode: 'routine', detail: "**9:30–9:55:** School homework. **9:55–10:00:** Flip through today's 4 Pollination flashcards; sleep at 10:00 PM.", status: 'pending' }
          ]
        },
        {
          id: 'day-2026-11-28',
          date: '2026-11-28',
          themeSubject: 'bio',
          pairLabel: 'AM: Biology (Calm Revision) · PM: Biology L2 (Slow Lecture)',
          goal: 'Review all 16 Biology flashcards & NCERT notes calmly in the morning; watch Biology L2 (Flowering Plants) at 1.0x in the evening and finish the Trial Week reflection.',
          amSummary: "Calm revision of all week's Bio NCERT notes + 16 flashcards",
          pmSummary: 'Biology L2 (Flowering Plants) — slow 1.0x lecture + merge notes + NCERT Qs',
          screenLoad: '1 lecture (1.0x)',
          tasks: [
            { id: 't-1128-01', startTime: '05:00', endTime: '05:15', activity: 'Wake up & freshen up', subject: 'routine', mode: 'routine', detail: "Water, wash face, gather your entire week's Biology notebook and 16 flashcards.", status: 'pending' },
            { id: 't-1128-02', startTime: '05:15', endTime: '06:00', activity: 'Biology (Screen-Free)', subject: 'bio', mode: 'screen-free', detail: '**5:15–5:35:** Shuffle all 16 flashcards from the week and test yourself aloud (goal: ≥ 13/16). **5:35–6:00:** Slowly re-read your Thu–Fri Flowering Plant NCERT notes and redraw the bisexual flower cleanly from memory.', status: 'pending' },
            { id: 't-1128-03', startTime: '06:00', endTime: '07:00', activity: 'Morning Jogging', subject: 'routine', mode: 'routine', detail: 'Outdoor jog and hydration.', status: 'pending' },
            { id: 't-1128-04', startTime: '07:00', endTime: '07:45', activity: 'Bath & Breakfast', subject: 'routine', mode: 'routine', detail: 'Get ready for school.', status: 'pending' },
            { id: 't-1128-05', startTime: '07:45', endTime: '15:30', activity: 'School', subject: 'routine', mode: 'routine', detail: 'Saturday school hours (if half-day, enjoy extra afternoon rest before 5:15 PM!).', status: 'pending' },
            { id: 't-1128-06', startTime: '15:30', endTime: '17:15', activity: 'Lunch, Rest & Unwind', subject: 'routine', mode: 'routine', detail: 'Full afternoon rest, lunch, and snack.', status: 'pending' },
            { id: 't-1128-07', startTime: '17:15', endTime: '18:20', activity: 'Biology · L2 (Plants)', subject: 'bio', mode: 'lecture', detail: "Watch Samridhi Ma'am **L2: Sexual Reproduction, Basics & Flowering Plants** at **1.0x speed**. Keep your Thu–Fri NCERT notes open and pause freely to add teacher tricks and diagrams.", status: 'pending' },
            { id: 't-1128-08', startTime: '18:20', endTime: '18:25', activity: 'Eye Rest & Water', subject: 'routine', mode: 'routine', detail: 'Close screen, rest eyes, drink water.', status: 'pending' },
            { id: 't-1128-09', startTime: '18:25', endTime: '18:45', activity: 'Biology · NCERT Qs & Wrap', subject: 'bio', mode: 'screen-free', detail: "Answer the NCERT in-text questions on Flowering Plants and polish your L1–L2 notes so they're completely exam-ready.", status: 'pending' },
            { id: 't-1128-10', startTime: '18:45', endTime: '19:00', activity: 'Break & Transition', subject: 'routine', mode: 'routine', detail: 'Snack and prep for Maths tuition.', status: 'pending' },
            { id: 't-1128-11', startTime: '19:00', endTime: '20:00', activity: 'Maths Tuition', subject: 'math', mode: 'routine', detail: 'Regular Maths tuition class.', status: 'pending' },
            { id: 't-1128-12', startTime: '20:00', endTime: '21:15', activity: 'Playtime / Basketball', subject: 'routine', mode: 'routine', detail: 'Protected outdoor play and basketball.', status: 'pending' },
            { id: 't-1128-13', startTime: '21:15', endTime: '21:30', activity: 'Freshen up & Dinner', subject: 'routine', mode: 'routine', detail: 'Wash up and dinner.', status: 'pending' },
            { id: 't-1128-14', startTime: '21:30', endTime: '22:00', activity: 'Homework & Trial Check', subject: 'routine', mode: 'routine', detail: '**9:30–9:50:** School homework. **9:50–10:00:** Complete the 3-question Trial Week Reflection below to decide how to pace Week 2 (and when to bring Chemistry in).', status: 'pending' }
          ]
        }
      ],
      smartRows: [
        { pillar: 'Specific', standard: 'Biology Reproduction L1–L2 (NCERT notes + lectures) and Physics Work, Energy & Machines L1–L2 (lectures + NCERT notes + numericals). Chemistry intentionally paused.', check: 'All 4 lectures watched at 1.0x with merged lecture + NCERT notes in your notebooks.' },
        { pillar: 'Measurable', standard: '16 Biology term flashcards (≥ 80% recall), 5 labeled Biology diagrams, 14–16 solved Physics numericals (Work, KE & PE), and NCERT in-text questions for all 4 topics.', check: 'Count 16 flashcards + 14+ solved Physics numericals + complete NCERT notes for all 4 subtopics.' },
        { pillar: 'Achievable', standard: 'Zero morning screens, two completely video-free evenings (Tue & Fri), 1h 45m daily afternoon rest, 7h sleep, and 2.5h daily jogging + playtime.', check: 'Zero eye strain, zero skipped jogs or basketball sessions, zero rushing past 10:00 PM.' },
        { pillar: 'Relevant', standard: 'Tests a calm, note-taking-friendly study system on your two priority post-midterm subjects before scaling up to Chemistry.', check: "Saturday 9:50 PM Trial Reflection completed to tune Week 2's pace." },
        { pillar: 'Time-Bound', standard: '6-day trial from Monday, Nov 23 (5:00 AM) to Saturday, Nov 28 (10:00 PM).', check: 'Final check-off completed by 10:00 PM on Saturday, November 28, 2026.' }
      ],
      reflection: {
        q1: '',
        q2: '',
        q3: ''
      },
      quote: 'Slow is smooth, and smooth is fast: one unhurried lecture with clean NCERT notes beats three rushed videos every single time.'
    };
  }

  return {
    createTrialWeekNov23: createTrialWeekNov23
  };
});
