/**
 * I-LAB 3D Chemistry Nomenclature Laboratory - Google Apps Script Backend
 * ----------------------------------------------------------------------
 * Google Sheet = Single Control Center (NO teacher login, NO Google Sign-In)
 * Students are identified solely by Section + Full Name (case- and space-insensitive).
 *
 * Setup / Redeploy Instructions:
 *   1. Open your private Google Sheet -> Extensions > Apps Script.
 *   2. Paste this entire file into Code.gs and Save.
 *   3. Select function "setup" in the top toolbar and click Run once (authorize if prompted)
 *      to create/migrate and format Students, Rules, Progress, Scores, Monitor, Settings,
 *      and hidden _AnswerKeys.
 *   4. Redeploy as a NEW VERSION so the existing Web App URL keeps working:
 *      Deploy > Manage deployments > Edit (pencil icon) > Version: New version > Deploy
 *      (Or for a first-time setup: Deploy > New deployment > Web app, Execute as: Me,
 *      Who has access: Anyone).
 */

const STUDENTS_SHEET_NAME = 'Students';
const RULES_SHEET_NAME = 'Rules';
const PROGRESS_SHEET_NAME = 'Progress';
const SCORES_SHEET_NAME = 'Scores';
const MONITOR_SHEET_NAME = 'Monitor';
const SETTINGS_SHEET_NAME = 'Settings';
const ANSWER_KEYS_SHEET_NAME = '_AnswerKeys';

const DEFAULT_TIME_ZONE = 'Asia/Manila';
const ASSESSMENT_REQUIRED_ITEMS = 10;
const DEFAULT_PASSING_SCORE = 8;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MIN_ASSESSMENT_TIME_MS = 5000; // Realistic minimum time per assessment (5 seconds)
const LOGIN_MAX_ATTEMPTS_PER_MINUTE = 10;
const SUBMIT_MAX_ATTEMPTS_PER_MINUTE_PER_RULE = 4;
const SUBMIT_COOLDOWN_MS = 4000;

const RULE_TITLES = {
  1: 'Criss-Cross Method (Writing Formulas)',
  2: 'Metal (1 oxidation no.) + Nonmetal',
  3: 'Metal (variable oxidation no.) + Nonmetal',
  4: 'Nonmetal + Nonmetal',
  5: 'Binary Acids (Hydrogen + Halogen)',
  6: 'Metal (1 oxidation no.) + Polyatomic Ion',
  7: 'Metal (variable) + Polyatomic Ion',
  8: 'Ternary Acids (Hydrogen + Polyatomic Ion)',
};

// 14-item pools per rule (10 items sampled per assessment attempt; zero lesson examples reused)
const DEFAULT_ANSWER_KEYS = {
  1: {
    'r1-q1': 'Al2O3',
    'r1-q2': 'Ba(NO3)2',
    'r1-q3': 'Ca3N2',
    'r1-q4': 'ZnSO4',
    'r1-q5': 'Al2(CO3)3',
    'r1-q6': 'PbO2',
    'r1-q7': 'Li2S',
    'r1-q8': '(NH4)3PO4',
    'r1-q9': 'Cu(OH)2',
    'r1-q10': 'Fe2(SO4)3',
    'r1-q11': 'SnS2',
    'r1-q12': 'Mg(ClO3)2',
    'r1-q13': 'Ga2S3',
    'r1-q14': 'K2Cr2O7',
  },
  2: {
    'r2-q1': 'sodium bromide',
    'r2-q2': 'sodium hydride',
    'r2-q3': 'aluminum sulfide',
    'r2-q4': 'calcium fluoride',
    'r2-q5': 'potassium nitride',
    'r2-q6': 'magnesium phosphide',
    'r2-q7': 'barium oxide',
    'r2-q8': 'aluminum nitride',
    'r2-q9': 'calcium bromide',
    'r2-q10': 'sodium phosphide',
    'r2-q11': 'potassium sulfide',
    'r2-q12': 'beryllium chloride',
    'r2-q13': 'lithium iodide',
    'r2-q14': 'aluminum carbide',
  },
  3: {
    'r3-q1': 'copper (I) sulfide',
    'r3-q2': 'plumbic oxide',
    'r3-q3': 'cuprous chloride',
    'r3-q4': 'tin (IV) oxide',
    'r3-q5': '"iron two chloride"',
    'r3-q6': 'ferric chloride',
    'r3-q7': 'mercury (I) bromide',
    'r3-q8': 'plumbous sulfide',
    'r3-q9': 'copper (II) iodide',
    'r3-q10': 'stannous bromide',
    'r3-q11': 'cobalt (III) fluoride',
    'r3-q12': 'manganese (II) sulfide',
    'r3-q13': 'cupric bromide',
    'r3-q14': 'mercury (II) bromide',
  },
  4: {
    'r4-q1': 'phosphorus pentabromide',
    'r4-q2': 'sulfur hexafluoride',
    'r4-q3': 'carbon tetrachloride',
    'r4-q4': 'N2O',
    'r4-q5': 'sulfur trioxide',
    'r4-q6': 'tetraphosphorus decoxide',
    'r4-q7': 'nitrogen dioxide',
    'r4-q8': 'CS2',
    'r4-q9': 'silicon tetrafluoride',
    'r4-q10': 'phosphorus trichloride',
    'r4-q11': 'dichlorine heptoxide',
    'r4-q12': 'BF3',
    'r4-q13': 'dinitrogen tetroxide',
    'r4-q14': 'sulfur dioxide',
  },
  5: {
    'r5-q1': 'hydrosulfuric acid',
    'r5-q2': 'HI',
    'r5-q3': 'hydroiodic acid',
    'r5-q4': 'H2S',
    'r5-q5': 'hydro-',
    'r5-q6': '-ic acid',
    'r5-q7': 'Hydrogen and a halogen',
    'r5-q8': 'H2S',
    'r5-q9': '"hydroiodic acid"',
    'r5-q10': 'It is a binary acid with no oxygen',
    'r5-q11': 'chloric',
    'r5-q12': 'iodic',
    'r5-q13': 'H2S (hydrosulfuric) vs. H2SO3 (sulfurous)',
    'r5-q14': 'HI = hydroiodic acid',
  },
  6: {
    'r6-q1': 'potassium sulfate',
    'r6-q2': 'Al(OH)3',
    'r6-q3': 'magnesium carbonate',
    'r6-q4': 'zinc nitrite',
    'r6-q5': 'lithium sulfite',
    'r6-q6': 'CaC2O4',
    'r6-q7': 'aluminum sulfate',
    'r6-q8': 'barium nitrate',
    'r6-q9': 'potassium chromate',
    'r6-q10': 'barium phosphate',
    'r6-q11': 'sodium carbonate',
    'r6-q12': 'LiOH',
    'r6-q13': 'calcium chlorate',
    'r6-q14': 'potassium permanganate',
  },
  7: {
    'r7-q1': 'copper (II) nitrate',
    'r7-q2': 'cuprous nitrate',
    'r7-q3': 'stannic sulfate',
    'r7-q4': 'iron (III) phosphate',
    'r7-q5': 'HgNO3',
    'r7-q6': 'iron (II) carbonate',
    'r7-q7': 'ferrous carbonate',
    'r7-q8': 'copper (I) carbonate',
    'r7-q9': 'tin (II) nitrate',
    'r7-q10': 'plumbous sulfate',
    'r7-q11': 'lead (IV) carbonate',
    'r7-q12': 'mercuric nitrate',
    'r7-q13': 'cobalt (II) nitrate',
    'r7-q14': 'ferric hydroxide',
  },
  8: {
    'r8-q1': 'oxalic acid',
    'r8-q2': 'iodic acid',
    'r8-q3': 'iodous acid',
    'r8-q4': 'carbonic acid',
    'r8-q5': 'phosphoric acid',
    'r8-q6': 'phosphorous acid',
    'r8-q7': 'chloric acid',
    'r8-q8': 'chlorous acid',
    'r8-q9': 'bromic acid',
    'r8-q10': 'chromic acid',
    'r8-q11': 'HClO3',
    'r8-q12': 'H3PO4',
    'r8-q13': 'H2CO3',
    'r8-q14': 'It changes to "-ous acid"',
  },
};

const STUDENTS_HEADERS = [
  'Full Name',
  'Section',
  'Date Registered',
  'Last Login',
  'Blocked',
];

const PROGRESS_HEADERS = [
  'Full Name',
  'Section',
  'Rule ID',
  'Attempts',
  'Best Score (out of 10)',
  'Passed',
  'Date Passed',
  'Opens On',
  'Student Override',
  'Current Status',
];

const SCORES_HEADERS = [
  'Timestamp',
  'Full Name',
  'Section',
  'Assessment',
  'Score (out of 10)',
  'Total Items',
  'Percentage',
  'Passed',
  'Attempt No.',
];

const MONITOR_HEADERS = [
  'Full Name',
  'Section',
  'Blocked',
  'Passed (out of 8)',
  'Total Attempts',
  'Rule 1',
  'Rule 2',
  'Rule 3',
  'Rule 4',
  'Rule 5',
  'Rule 6',
  'Rule 7',
  'Rule 8',
  'Last Login',
];

const ANSWER_KEYS_HEADERS = ['Rule ID', 'Question ID', 'Correct Answer'];

const SETTING_KEY_PASSING_SCORE = 'Passing score (items correct out of 10)';
const SETTING_KEY_ATTEMPTS = 'Attempts allowed per assessment';
const SETTING_KEY_DAYS_TO_WAIT = 'Days to wait after passing before the next rule opens';
const SETTING_KEY_TIME_ZONE = 'Time zone';
const SETTING_KEY_ALLOWED_SECTIONS = 'Allowed sections';

/**
 * Run this once manually from the Apps Script editor to initialize, migrate,
 * and format Students, Rules, Progress, Scores, Monitor, Settings, and hidden
 * _AnswerKeys sheets, and synchronize the spreadsheet time zone.
 */
function setup() {
  getSessionSecret();
  var env = ensureWorkbookStructure(true);
  var settings = readSettings(env.settingsSheet);
  if (settings.timeZone) {
    try {
      env.ss.setSpreadsheetTimeZone(settings.timeZone);
    } catch (_tzErr) {
      env.ss.setSpreadsheetTimeZone(DEFAULT_TIME_ZONE);
    }
  }
  syncAllMonitorRows(env, settings);
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function ok(data) {
  return jsonResponse({ ok: true, data: data });
}

function fail(errorMessage) {
  return jsonResponse({ ok: false, error: String(errorMessage || 'Request failed.') });
}

function doGet() {
  try {
    ensureWorkbookStructure(false);
    return ok({
      status: 'I-LAB Google Sheet Control Center is running',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return fail(err && err.message ? err.message : 'Server initialization error.');
  }
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
    if (!raw || raw.length > 100000) {
      return fail('Invalid request payload.');
    }

    var body;
    try {
      body = JSON.parse(raw);
    } catch (_parseErr) {
      return fail('Malformed JSON request body.');
    }

    if (!body || typeof body !== 'object') {
      return fail('Invalid request object.');
    }

    var action = sanitizeText(body.action, 60);
    if (!action) {
      return fail('Missing action field.');
    }

    switch (action) {
      case 'getConfig':
        return handleGetConfig();
      case 'login':
        return handleLogin(body);
      case 'getRuleStatus':
        return handleGetRuleStatus(body);
      case 'submitScore':
        return handleSubmitScore(body);
      default:
        return fail('Unsupported action.');
    }
  } catch (err) {
    return fail(err && err.message ? err.message : 'Unexpected server error.');
  }
}

/* ============================================================================
 * Sheet Creation, Non-Destructive Migration & Formatting
 * ========================================================================== */

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function removeSheetFilterSafe(sheet) {
  try {
    var existingFilter = sheet.getFilter();
    if (existingFilter) {
      existingFilter.remove();
    }
  } catch (_e) {
    // ignore filter removal error
  }
}

function ensureStudentsSheet(ss, applyFullFormat) {
  var sheet = ss.getSheetByName(STUDENTS_SHEET_NAME);
  var createdOrEmpty = false;
  var migrated = false;

  if (!sheet) {
    sheet = ss.insertSheet(STUDENTS_SHEET_NAME);
    createdOrEmpty = true;
  } else if (sheet.getLastRow() === 0) {
    createdOrEmpty = true;
  } else {
    var headerCol1 = sanitizeText(sheet.getRange(1, 1).getValue(), 60).toLowerCase();
    if (headerCol1 === 'student id') {
      removeSheetFilterSafe(sheet);
      sheet.deleteColumn(1);
      migrated = true;
    }
  }

  if (createdOrEmpty || migrated) {
    sheet.getRange(1, 1, 1, STUDENTS_HEADERS.length).setValues([STUDENTS_HEADERS]);
    applyFullFormat = true;
  }

  if (applyFullFormat) {
    removeSheetFilterSafe(sheet);
    sheet.getRange(1, 1, 1, STUDENTS_HEADERS.length).setValues([STUDENTS_HEADERS]);
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, STUDENTS_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setHorizontalAlignment('center');

    sheet.getRange(1, 1, 1, STUDENTS_HEADERS.length).createFilter();

    var blockedRange = sheet.getRange('E2:E500');
    blockedRange.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
    blockedRange.setHorizontalAlignment('center');

    sheet.getRange(1, 5).setNote(
      'Tick the Blocked checkbox (TRUE) to immediately deny app access for that student.'
    );

    sheet.setColumnWidth(1, 210);
    sheet.setColumnWidth(2, 100);
    sheet.setColumnWidth(3, 170);
    sheet.setColumnWidth(4, 170);
    sheet.setColumnWidth(5, 95);
  }

  return sheet;
}

function ensureRulesSheet(ss, applyFullFormat) {
  var sheet = ss.getSheetByName(RULES_SHEET_NAME);
  var createdOrEmpty = false;
  if (!sheet) {
    sheet = ss.insertSheet(RULES_SHEET_NAME);
    createdOrEmpty = true;
  } else if (sheet.getLastRow() === 0) {
    createdOrEmpty = true;
  }

  if (createdOrEmpty) {
    var headers = ['Rule ID', 'Rule Name', 'ALL SECTIONS', '3F', '2F'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    var rows = [];
    for (var id = 1; id <= 8; id++) {
      rows.push([id, RULE_TITLES[id], 'AUTO', 'AUTO', 'AUTO']);
    }
    sheet.getRange(2, 1, 8, headers.length).setValues(rows);
    applyFullFormat = true;
  }

  if (applyFullFormat) {
    var nameRows = [];
    for (var idSync = 1; idSync <= 8; idSync++) {
      nameRows.push([idSync, RULE_TITLES[idSync]]);
    }
    sheet.getRange(2, 1, 8, 2).setValues(nameRows);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(2);
    var headerRange = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 5));
    headerRange
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setHorizontalAlignment('center');

    sheet.getRange(1, 3).setNote(
      'RULE CONTROL DROPDOWNS:\n' +
        'AUTO = Follow automatic day-by-day progression (gray, default)\n' +
        'UNLOCKED = Open this rule immediately for everyone in the section (green)\n' +
        'LOCKED = Close this rule immediately for everyone in the section (red)\n\n' +
        'Type section names in D1, E1, F1, etc. (for example: 3F, 2F).'
    );

    var controlRange = sheet.getRange('C2:Z9');
    var dropdownRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['AUTO', 'UNLOCKED', 'LOCKED'], true)
      .setAllowInvalid(false)
      .build();
    controlRange.setDataValidation(dropdownRule);
    controlRange.setHorizontalAlignment('center');

    var unlockedFmt = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('UNLOCKED')
      .setBackground('#dcfce7')
      .setFontColor('#166534')
      .setBold(true)
      .setRanges([controlRange])
      .build();

    var lockedFmt = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('LOCKED')
      .setBackground('#fee2e2')
      .setFontColor('#991b1b')
      .setBold(true)
      .setRanges([controlRange])
      .build();

    var autoFmt = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('AUTO')
      .setBackground('#f1f5f9')
      .setFontColor('#334155')
      .setRanges([controlRange])
      .build();

    sheet.setConditionalFormatRules([unlockedFmt, lockedFmt, autoFmt]);
    sheet.setColumnWidth(1, 75);
    sheet.setColumnWidth(2, 310);
    sheet.setColumnWidth(3, 140);
  }

  return sheet;
}

function ensureProgressSheet(ss, applyFullFormat) {
  var sheet = ss.getSheetByName(PROGRESS_SHEET_NAME);
  var createdOrEmpty = false;
  var migrated = false;

  if (!sheet) {
    sheet = ss.insertSheet(PROGRESS_SHEET_NAME);
    createdOrEmpty = true;
  } else if (sheet.getLastRow() === 0) {
    createdOrEmpty = true;
  } else {
    var existingHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 6)).getValues()[0];
    var h0 = sanitizeText(existingHeaders[0], 60).toLowerCase();
    var hadStudentId = h0 === 'student id';
    if (hadStudentId) {
      removeSheetFilterSafe(sheet);
      sheet.deleteColumn(1);
      migrated = true;
      existingHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 6)).getValues()[0];
    }

    var scoreColHeader = sanitizeText(existingHeaders[4], 60).toLowerCase();
    var wasPctColumn = scoreColHeader.indexOf('%') !== -1 || scoreColHeader.indexOf('pct') !== -1;
    if (wasPctColumn && sheet.getLastRow() >= 2) {
      var rowCount = sheet.getLastRow() - 1;
      var scoreRange = sheet.getRange(2, 5, rowCount, 1);
      var scoreVals = scoreRange.getValues();
      for (var r = 0; r < scoreVals.length; r++) {
        var rawNum = Number(scoreVals[r][0]);
        if (isNaN(rawNum) || rawNum <= 0) {
          scoreVals[r][0] = 0;
        } else if (rawNum <= 1) {
          scoreVals[r][0] = Math.round(rawNum * 10);
        } else if (rawNum > 10) {
          scoreVals[r][0] = Math.round(rawNum / 10);
        } else {
          scoreVals[r][0] = Math.round(rawNum);
        }
      }
      scoreRange.setValues(scoreVals);
      migrated = true;
    }
  }

  if (createdOrEmpty || migrated) {
    sheet.getRange(1, 1, 1, PROGRESS_HEADERS.length).setValues([PROGRESS_HEADERS]);
    applyFullFormat = true;
  }

  if (applyFullFormat) {
    removeSheetFilterSafe(sheet);
    sheet.getRange(1, 1, 1, PROGRESS_HEADERS.length).setValues([PROGRESS_HEADERS]);
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, PROGRESS_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setHorizontalAlignment('center');

    sheet.getRange(1, 1, 1, PROGRESS_HEADERS.length).createFilter();

    var overrideRange = sheet.getRange('I2:I2000');
    var overrideRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['AUTO', 'UNLOCKED', 'LOCKED'], true)
      .setAllowInvalid(false)
      .build();
    overrideRange.setDataValidation(overrideRule);
    overrideRange.setHorizontalAlignment('center');

    sheet.getRange('E2:E').setNumberFormat('0');
    sheet.getRange(1, 9).setNote(
      'Student Override:\nAUTO = use Rules / automatic day-by-day schedule\nUNLOCKED = open this rule for this student only\nLOCKED = close this rule for this student only'
    );

    sheet.setColumnWidth(1, 190);
    sheet.setColumnWidth(2, 90);
    sheet.setColumnWidth(3, 75);
    sheet.setColumnWidth(4, 85);
    sheet.setColumnWidth(5, 165);
    sheet.setColumnWidth(6, 80);
    sheet.setColumnWidth(7, 115);
    sheet.setColumnWidth(8, 115);
    sheet.setColumnWidth(9, 130);
    sheet.setColumnWidth(10, 175);
  }

  return sheet;
}

function ensureScoresSheet(ss, applyFullFormat) {
  var sheet = ss.getSheetByName(SCORES_SHEET_NAME);
  var createdOrEmpty = false;
  var migrated = false;

  if (!sheet) {
    sheet = ss.insertSheet(SCORES_SHEET_NAME);
    createdOrEmpty = true;
  } else if (sheet.getLastRow() === 0) {
    createdOrEmpty = true;
  } else {
    var col2Header = sanitizeText(sheet.getRange(1, 2).getValue(), 60).toLowerCase();
    if (col2Header === 'student id') {
      removeSheetFilterSafe(sheet);
      sheet.deleteColumn(2);
      migrated = true;
    }
  }

  if (createdOrEmpty || migrated) {
    sheet.getRange(1, 1, 1, SCORES_HEADERS.length).setValues([SCORES_HEADERS]);
    applyFullFormat = true;
  }

  if (applyFullFormat) {
    removeSheetFilterSafe(sheet);
    sheet.getRange(1, 1, 1, SCORES_HEADERS.length).setValues([SCORES_HEADERS]);
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, SCORES_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setHorizontalAlignment('center');

    sheet.getRange(1, 1, 1, SCORES_HEADERS.length).createFilter();

    sheet.getRange('E2:F').setNumberFormat('0');
    sheet.getRange('G2:G').setNumberFormat('0%');
    sheet.setColumnWidth(1, 170);
    sheet.setColumnWidth(2, 190);
    sheet.setColumnWidth(3, 90);
    sheet.setColumnWidth(4, 290);
    sheet.setColumnWidth(5, 140);
    sheet.setColumnWidth(6, 100);
    sheet.setColumnWidth(7, 100);
    sheet.setColumnWidth(8, 80);
    sheet.setColumnWidth(9, 95);
  }

  return sheet;
}

function ensureMonitorSheet(ss, applyFullFormat) {
  var sheet = ss.getSheetByName(MONITOR_SHEET_NAME);
  var createdOrEmpty = false;
  var migrated = false;

  if (!sheet) {
    sheet = ss.insertSheet(MONITOR_SHEET_NAME);
    createdOrEmpty = true;
  } else if (sheet.getLastRow() === 0) {
    createdOrEmpty = true;
  } else {
    var col1Header = sanitizeText(sheet.getRange(1, 1).getValue(), 60).toLowerCase();
    if (col1Header === 'student id') {
      removeSheetFilterSafe(sheet);
      sheet.deleteColumn(1);
      migrated = true;
    }
  }

  if (createdOrEmpty || migrated) {
    sheet.getRange(1, 1, 1, MONITOR_HEADERS.length).setValues([MONITOR_HEADERS]);
    applyFullFormat = true;
  }

  if (applyFullFormat) {
    removeSheetFilterSafe(sheet);
    sheet.getRange(1, 1, 1, MONITOR_HEADERS.length).setValues([MONITOR_HEADERS]);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(2);
    sheet
      .getRange(1, 1, 1, MONITOR_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setHorizontalAlignment('center');

    sheet.getRange(1, 1, 1, MONITOR_HEADERS.length).createFilter();

    var blockedMonitorRange = sheet.getRange('C2:C500');
    var blockedFmt = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Blocked')
      .setBackground('#fee2e2')
      .setFontColor('#991b1b')
      .setBold(true)
      .setRanges([blockedMonitorRange])
      .build();
    var activeFmt = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Active')
      .setBackground('#dcfce7')
      .setFontColor('#166534')
      .setRanges([blockedMonitorRange])
      .build();
    sheet.setConditionalFormatRules([blockedFmt, activeFmt]);

    sheet.getRange('D2:E').setNumberFormat('0');
    sheet.setColumnWidth(1, 195);
    sheet.setColumnWidth(2, 90);
    sheet.setColumnWidth(3, 95);
    sheet.setColumnWidth(4, 140);
    sheet.setColumnWidth(5, 125);
    for (var col = 6; col <= 13; col++) {
      sheet.setColumnWidth(col, 130);
    }
    sheet.setColumnWidth(14, 170);
  }

  return sheet;
}

function ensureSettingsSheet(ss, applyFullFormat) {
  var sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  var createdOrEmpty = false;
  var existingPassing = DEFAULT_PASSING_SCORE;
  var existingAttempts = 3;
  var existingDays = 1;
  var existingTz = DEFAULT_TIME_ZONE;
  var existingAllowed = '';
  var needsMigration = false;

  if (!sheet) {
    sheet = ss.insertSheet(SETTINGS_SHEET_NAME);
    createdOrEmpty = true;
  } else if (sheet.getLastRow() === 0) {
    createdOrEmpty = true;
  } else {
    var curLastRow = sheet.getLastRow();
    if (curLastRow >= 2) {
      var curVals = sheet.getRange(2, 1, curLastRow - 1, 2).getValues();
      for (var i = 0; i < curVals.length; i++) {
        var k = sanitizeText(curVals[i][0], 140).toLowerCase();
        var v = curVals[i][1];
        if (!k) continue;
        if (k.indexOf('passing percentage') !== -1) {
          var pctVal = parseInt(v, 10);
          if (!isNaN(pctVal) && pctVal >= 1 && pctVal <= 100) {
            existingPassing = Math.max(1, Math.min(10, Math.round(pctVal / 10)));
          }
          needsMigration = true;
        } else if (k.indexOf('passing') !== -1) {
          var scoreVal = parseInt(v, 10);
          if (!isNaN(scoreVal) && scoreVal >= 1 && scoreVal <= 10) {
            existingPassing = scoreVal;
          } else if (!isNaN(scoreVal) && scoreVal > 10 && scoreVal <= 100) {
            existingPassing = Math.max(1, Math.min(10, Math.round(scoreVal / 10)));
            needsMigration = true;
          }
        } else if (k.indexOf('attempt') !== -1) {
          var attStr = sanitizeText(v, 40).toLowerCase();
          if (attStr === 'unlimited') {
            existingAttempts = 'unlimited';
          } else {
            var attNum = parseInt(v, 10);
            if (!isNaN(attNum) && attNum >= 1) existingAttempts = Math.min(attNum, 50);
          }
        } else if (k.indexOf('days to wait') !== -1) {
          var dNum = parseInt(v, 10);
          if (!isNaN(dNum) && dNum >= 0 && dNum <= 365) existingDays = dNum;
        } else if (k.indexOf('time zone') !== -1 || k.indexOf('timezone') !== -1) {
          var tzStr = sanitizeText(v, 80);
          if (tzStr) existingTz = tzStr;
        } else if (k.indexOf('allowed section') !== -1) {
          existingAllowed = sanitizeText(v, 600);
        } else if (k.indexOf('access code') !== -1) {
          needsMigration = true;
        }
      }
    }
  }

  if (createdOrEmpty || needsMigration) {
    sheet.clear();
    var rows = [
      ['Setting', 'Value', 'Description'],
      [
        SETTING_KEY_PASSING_SCORE,
        existingPassing,
        'Minimum items correct out of 10 (1 to 10) required to pass an assessment (default 8).',
      ],
      [
        SETTING_KEY_ATTEMPTS,
        existingAttempts,
        'Attempts allowed per assessment (default 3, or type "unlimited").',
      ],
      [
        SETTING_KEY_DAYS_TO_WAIT,
        existingDays,
        'Days to wait after passing before the next rule opens at 12:00 AM (default 1).',
      ],
      [
        SETTING_KEY_TIME_ZONE,
        existingTz,
        'Time zone for 12:00 AM unlocks and logs (e.g. Asia/Manila, America/New_York).',
      ],
      [
        SETTING_KEY_ALLOWED_SECTIONS,
        existingAllowed,
        'Optional comma-separated list of allowed sections (e.g. 3F, 2F). Leave blank to allow any section.',
      ],
    ];
    sheet.getRange(1, 1, rows.length, 3).setValues(rows);
    applyFullFormat = true;
  }

  if (applyFullFormat) {
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, 3)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc');
    sheet.getRange(2, 1, 5, 1).setFontWeight('bold');
    sheet.setColumnWidth(1, 340);
    sheet.setColumnWidth(2, 210);
    sheet.setColumnWidth(3, 520);
  }

  return sheet;
}

function ensureAnswerKeysSheet(ss, forceRefresh) {
  var sheet = ss.getSheetByName(ANSWER_KEYS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(ANSWER_KEYS_SHEET_NAME);
  }
  if (!sheet.isSheetHidden()) {
    sheet.hideSheet();
  }
  if (forceRefresh || sheet.getLastRow() <= 1) {
    sheet.clear();
    sheet.getRange(1, 1, 1, ANSWER_KEYS_HEADERS.length).setValues([ANSWER_KEYS_HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, ANSWER_KEYS_HEADERS.length).setFontWeight('bold');
    var rows = [];
    for (var ruleId = 1; ruleId <= 8; ruleId++) {
      var qMap = DEFAULT_ANSWER_KEYS[ruleId] || {};
      var qIds = Object.keys(qMap);
      for (var i = 0; i < qIds.length; i++) {
        rows.push([ruleId, qIds[i], qMap[qIds[i]]]);
      }
    }
    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, ANSWER_KEYS_HEADERS.length).setValues(rows);
    }
  }
  return sheet;
}

function ensureWorkbookStructure(applyFullFormat) {
  var ss = getSpreadsheet();
  var studentsSheet = ensureStudentsSheet(ss, Boolean(applyFullFormat));
  var rulesSheet = ensureRulesSheet(ss, Boolean(applyFullFormat));
  var progressSheet = ensureProgressSheet(ss, Boolean(applyFullFormat));
  var scoresSheet = ensureScoresSheet(ss, Boolean(applyFullFormat));
  var monitorSheet = ensureMonitorSheet(ss, Boolean(applyFullFormat));
  var settingsSheet = ensureSettingsSheet(ss, Boolean(applyFullFormat));
  var answerKeysSheet = ensureAnswerKeysSheet(ss, Boolean(applyFullFormat));

  return {
    ss: ss,
    studentsSheet: studentsSheet,
    rulesSheet: rulesSheet,
    progressSheet: progressSheet,
    scoresSheet: scoresSheet,
    monitorSheet: monitorSheet,
    settingsSheet: settingsSheet,
    answerKeysSheet: answerKeysSheet,
  };
}

/* ============================================================================
 * Normalization, Student Keys, Dates & Settings
 * ========================================================================== */

function sanitizeText(val, maxLen) {
  if (val === null || val === undefined) return '';
  var s = String(val).replace(/\s+/g, ' ').trim();
  if (maxLen && s.length > maxLen) {
    s = s.slice(0, maxLen);
  }
  return s;
}

function normalizeSectionKey(val) {
  return sanitizeText(val, 60).replace(/\s+/g, '').toLowerCase();
}

function normalizeSectionDisplay(val) {
  return sanitizeText(val, 60).replace(/\s+/g, '').toUpperCase();
}

function normalizeNameKey(val) {
  return sanitizeText(val, 120).toLowerCase();
}

function getStudentKey(section, name) {
  return normalizeSectionKey(section) + '|' + normalizeNameKey(name);
}

function toProperCase(name) {
  var cleaned = sanitizeText(name, 120);
  if (!cleaned) return '';
  var words = cleaned.split(' ');
  var out = [];
  for (var i = 0; i < words.length; i++) {
    var w = words[i];
    if (!w) continue;
    out.push(w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  }
  return out.join(' ');
}

function sha256Hex(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text || ''));
  var hex = '';
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i] & 0xff;
    hex += (b < 16 ? '0' : '') + b.toString(16);
  }
  return hex;
}

function parseBooleanCell(val) {
  if (val === true) return true;
  if (val === false || val === null || val === undefined || val === '') return false;
  var s = String(val).trim().toUpperCase();
  return s === 'TRUE' || s === 'YES' || s === '1';
}

function normalizeControlState(val) {
  var s = sanitizeText(val, 30).toUpperCase();
  if (s === 'UNLOCKED') return 'UNLOCKED';
  if (s === 'LOCKED') return 'LOCKED';
  return 'AUTO';
}

function constantTimeEquals(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function safeSheetCellText(text) {
  var s = String(text || '');
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function formatDateYmdInTz(ms, tz) {
  return Utilities.formatDate(new Date(ms), tz || DEFAULT_TIME_ZONE, 'yyyy-MM-dd');
}

function formatTimestampInTz(ms, tz) {
  return Utilities.formatDate(new Date(ms), tz || DEFAULT_TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
}

function formatCellTimestamp(val, tz) {
  if (val === null || val === undefined || val === '') return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, tz || DEFAULT_TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
  }
  return sanitizeText(val, 60);
}

function addCalendarDays(ymd, days) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return '';
  var dt = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10) + days));
  var y = dt.getUTCFullYear();
  var mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  var d = String(dt.getUTCDate()).padStart(2, '0');
  return y + '-' + mo + '-' + d;
}

function getMidnightMsInTz(ymd, tz) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return null;
  try {
    return Utilities.parseDate(ymd + ' 00:00:00', tz || DEFAULT_TIME_ZONE, 'yyyy-MM-dd HH:mm:ss').getTime();
  } catch (_e) {
    return null;
  }
}

function extractYmdFromCell(val, tz) {
  if (val === null || val === undefined || val === '') return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, tz || DEFAULT_TIME_ZONE, 'yyyy-MM-dd');
  }
  var s = sanitizeText(val, 40);
  var m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  return m ? m[1] : '';
}

function readSettings(settingsSheet) {
  var out = {
    passingScore: DEFAULT_PASSING_SCORE,
    maxAttempts: 3,
    unlimitedAttempts: false,
    daysToWait: 1,
    timeZone: DEFAULT_TIME_ZONE,
    allowedSections: [],
  };

  var lastRow = settingsSheet.getLastRow();
  if (lastRow < 2) return out;

  var values = settingsSheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (var i = 0; i < values.length; i++) {
    var key = sanitizeText(values[i][0], 140).toLowerCase();
    var rawVal = values[i][1];
    if (!key) continue;

    if (key.indexOf('passing') !== -1) {
      var parsedPass = parseInt(rawVal, 10);
      if (!isNaN(parsedPass)) {
        if (key.indexOf('percentage') !== -1 || parsedPass > 10) {
          out.passingScore = Math.max(1, Math.min(10, Math.round(parsedPass / 10)));
        } else if (parsedPass >= 1 && parsedPass <= 10) {
          out.passingScore = parsedPass;
        }
      }
    } else if (key.indexOf('attempt') !== -1) {
      var attText = sanitizeText(rawVal, 40).toLowerCase();
      if (attText === 'unlimited') {
        out.unlimitedAttempts = true;
        out.maxAttempts = 0;
      } else {
        var parsedAtt = parseInt(rawVal, 10);
        if (!isNaN(parsedAtt) && parsedAtt >= 1) {
          out.unlimitedAttempts = false;
          out.maxAttempts = Math.min(parsedAtt, 50);
        }
      }
    } else if (key.indexOf('days to wait') !== -1) {
      var days = parseInt(rawVal, 10);
      if (!isNaN(days) && days >= 0 && days <= 365) {
        out.daysToWait = days;
      }
    } else if (key.indexOf('time zone') !== -1 || key.indexOf('timezone') !== -1) {
      var tz = sanitizeText(rawVal, 80);
      if (tz) {
        try {
          Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
          out.timeZone = tz;
        } catch (_badTz) {
          out.timeZone = DEFAULT_TIME_ZONE;
        }
      }
    } else if (key.indexOf('allowed section') !== -1) {
      var secRaw = sanitizeText(rawVal, 600);
      if (secRaw) {
        var parts = secRaw.split(/[,\n;]+/);
        for (var j = 0; j < parts.length; j++) {
          var cleanSec = normalizeSectionDisplay(parts[j]);
          if (cleanSec) out.allowedSections.push(cleanSec);
        }
      }
    }
  }

  return out;
}

/* ============================================================================
 * Random Session Tokens & Abuse Protection
 * ========================================================================== */

function getSessionSecret() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('ILAB_SESSION_SECRET');
  if (!secret || secret.length < 24) {
    secret = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('ILAB_SESSION_SECRET', secret);
  }
  return secret;
}

function bytesToBase64Url(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/g, '');
}

function textToBase64Url(str) {
  return Utilities.base64EncodeWebSafe(Utilities.newBlob(str).getBytes()).replace(/=+$/g, '');
}

function base64UrlToText(b64) {
  var padded = String(b64 || '');
  while (padded.length % 4 !== 0) padded += '=';
  var bytes = Utilities.base64DecodeWebSafe(padded);
  return Utilities.newBlob(bytes).getDataAsString();
}

function createSessionToken(studentKey, fullName, section, nowMs) {
  var payload = {
    sk: studentKey,
    name: fullName,
    section: section,
    jti: Utilities.getUuid(),
    iat: nowMs,
    exp: nowMs + SESSION_TTL_MS,
  };
  var payloadB64 = textToBase64Url(JSON.stringify(payload));
  var sigBytes = Utilities.computeHmacSha256Signature(payloadB64, getSessionSecret());
  return payloadB64 + '.' + bytesToBase64Url(sigBytes);
}

function verifySessionToken(rawToken, nowMs) {
  var token = sanitizeText(rawToken, 2048);
  if (!token) {
    return { ok: false, error: 'Session expired. Please sign in again.' };
  }
  var parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  var payloadB64 = parts[0];
  var sigB64 = parts[1];
  var expectedSig = bytesToBase64Url(
    Utilities.computeHmacSha256Signature(payloadB64, getSessionSecret())
  );
  if (!constantTimeEquals(sigB64, expectedSig)) {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  var payload;
  try {
    payload = JSON.parse(base64UrlToText(payloadB64));
  } catch (_err) {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  if (!payload || typeof payload.sk !== 'string' || !payload.sk || typeof payload.name !== 'string' || typeof payload.section !== 'string') {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  if (!payload.exp || Number(payload.exp) <= nowMs) {
    return { ok: false, error: 'Your session expired. Please sign in again.' };
  }
  return {
    ok: true,
    studentKey: payload.sk,
    name: payload.name,
    section: payload.section,
    issuedAtMs: Number(payload.iat) || nowMs,
  };
}

function checkLoginRateLimit(studentKey, nowMs) {
  try {
    var cache = CacheService.getScriptCache();
    var minuteBucket = Math.floor(nowMs / 60000);
    var cacheKey = 'rl_login_' + sha256Hex(studentKey).slice(0, 20) + '_' + minuteBucket;
    var count = parseInt(cache.get(cacheKey) || '0', 10) || 0;
    if (count >= LOGIN_MAX_ATTEMPTS_PER_MINUTE) {
      return {
        ok: false,
        error: 'Too many login attempts. Please wait a minute and try again.',
      };
    }
    cache.put(cacheKey, String(count + 1), 90);
  } catch (_cacheErr) {
    // Allow if cache service is temporarily unavailable
  }
  return { ok: true };
}

function recordAssessmentView(studentKey, ruleId, nowMs) {
  if (!ruleId || ruleId < 1 || ruleId > 8) return;
  try {
    var cache = CacheService.getScriptCache();
    var key = 'view_' + sha256Hex(studentKey + '_' + ruleId).slice(0, 24);
    if (!cache.get(key)) {
      cache.put(key, String(nowMs), 3600);
    }
  } catch (_cacheErr) {
    // Ignore cache errors
  }
}

function checkAndRecordSubmitAbuse(studentKey, ruleId, sessionIssuedAtMs, nowMs, clientElapsedMs) {
  try {
    var cache = CacheService.getScriptCache();
    var idHash = sha256Hex(studentKey + '_' + ruleId).slice(0, 24);
    var minuteBucket = Math.floor(nowMs / 60000);

    var rateKey = 'rl_sub_' + idHash + '_' + minuteBucket;
    var subCount = parseInt(cache.get(rateKey) || '0', 10) || 0;
    if (subCount >= SUBMIT_MAX_ATTEMPTS_PER_MINUTE_PER_RULE) {
      return {
        ok: false,
        error: 'Too many submission attempts on this rule. Please wait a minute.',
      };
    }

    var lastSubKey = 'last_sub_' + idHash;
    var lastSubMs = parseInt(cache.get(lastSubKey) || '0', 10) || 0;
    if (lastSubMs > 0 && nowMs - lastSubMs < SUBMIT_COOLDOWN_MS) {
      return {
        ok: false,
        error: 'Please wait a few seconds before submitting again.',
      };
    }

    var viewKey = 'view_' + idHash;
    var viewedAtMs = parseInt(cache.get(viewKey) || '0', 10) || 0;
    var baselineMs = Math.max(sessionIssuedAtMs || 0, lastSubMs || 0, viewedAtMs || 0);
    if (baselineMs > 0 && nowMs - baselineMs < MIN_ASSESSMENT_TIME_MS) {
      return {
        ok: false,
        error: 'Submission sent too quickly. Please take time to review the questions first.',
      };
    }
    if (typeof clientElapsedMs === 'number' && !isNaN(clientElapsedMs) && clientElapsedMs < MIN_ASSESSMENT_TIME_MS) {
      return {
        ok: false,
        error: 'Submission sent too quickly. Please take time to review the questions first.',
      };
    }

    cache.put(rateKey, String(subCount + 1), 90);
    cache.put(lastSubKey, String(nowMs), 600);
    cache.put(viewKey, String(nowMs), 3600);
  } catch (_cacheErr) {
    if (nowMs - (sessionIssuedAtMs || nowMs) < MIN_ASSESSMENT_TIME_MS) {
      return {
        ok: false,
        error: 'Submission sent too quickly. Please take time to review the questions first.',
      };
    }
  }

  return { ok: true };
}

function checkAllowedSection(settings, cleanSection) {
  if (!settings.allowedSections || settings.allowedSections.length === 0) {
    return { ok: true };
  }
  var targetKey = normalizeSectionKey(cleanSection);
  for (var i = 0; i < settings.allowedSections.length; i++) {
    if (normalizeSectionKey(settings.allowedSections[i]) === targetKey) {
      return { ok: true };
    }
  }
  return {
    ok: false,
    error: 'Section not found. Please check what you typed.',
  };
}

/* ============================================================================
 * Students, Rules, Progress & Monitor Control Engine
 * ========================================================================== */

function findStudentByNameAndSection(studentsSheet, cleanName, cleanSection, tz) {
  var lastRow = studentsSheet.getLastRow();
  if (lastRow < 2) return null;

  var targetKey = getStudentKey(cleanSection, cleanName);
  var values = studentsSheet.getRange(2, 1, lastRow - 1, STUDENTS_HEADERS.length).getValues();
  for (var i = 0; i < values.length; i++) {
    var rowKey = getStudentKey(values[i][1], values[i][0]);
    if (rowKey === targetKey) {
      return {
        rowNumber: i + 2,
        studentKey: rowKey,
        fullName: toProperCase(values[i][0]),
        section: normalizeSectionDisplay(values[i][1]),
        lastLogin: formatCellTimestamp(values[i][3], tz || DEFAULT_TIME_ZONE),
        blocked: parseBooleanCell(values[i][4]),
      };
    }
  }
  return null;
}

function readRulesControlsForSection(rulesSheet, sectionDisplay) {
  var secKey = normalizeSectionKey(sectionDisplay);
  var lastRow = rulesSheet.getLastRow();
  var lastCol = Math.max(rulesSheet.getLastColumn(), 3);
  var headers = rulesSheet.getRange(1, 1, 1, lastCol).getValues()[0];

  var allColIdx = -1;
  var secColIdx = -1;
  for (var c = 2; c < headers.length; c++) {
    var colKey = normalizeSectionKey(headers[c]);
    if (!colKey) continue;
    if (colKey === 'allsections') {
      allColIdx = c;
    } else if (colKey === secKey) {
      secColIdx = c;
    }
  }

  var controls = {};
  for (var id = 1; id <= 8; id++) controls[id] = 'AUTO';

  if (lastRow >= 2) {
    var values = rulesSheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
    for (var r = 0; r < values.length; r++) {
      var rId = parseInt(values[r][0], 10);
      if (rId >= 1 && rId <= 8) {
        var secRaw = secColIdx !== -1 ? sanitizeText(values[r][secColIdx], 30) : '';
        var chosenRaw = secRaw || (allColIdx !== -1 ? sanitizeText(values[r][allColIdx], 30) : '');
        controls[rId] = normalizeControlState(chosenRaw);
      }
    }
  }
  return controls;
}

function ensureAndReadStudentProgress(progressSheet, student, serverToday, tz) {
  var targetKey = getStudentKey(student.section, student.fullName);
  var byRule = {};
  var lastRow = progressSheet.getLastRow();

  if (lastRow >= 2) {
    var values = progressSheet.getRange(2, 1, lastRow - 1, PROGRESS_HEADERS.length).getValues();
    for (var i = 0; i < values.length; i++) {
      if (getStudentKey(values[i][1], values[i][0]) !== targetKey) continue;
      var rId = parseInt(values[i][2], 10);
      if (rId >= 1 && rId <= 8 && !byRule[rId]) {
        var bestVal = parseInt(values[i][4], 10);
        if (isNaN(bestVal) || bestVal < 0) bestVal = 0;
        byRule[rId] = {
          rowNumber: i + 2,
          ruleId: rId,
          attempts: parseInt(values[i][3], 10) || 0,
          bestScore: Math.min(10, bestVal),
          passed: parseBooleanCell(values[i][5]),
          datePassed: extractYmdFromCell(values[i][6], tz),
          opensOn: extractYmdFromCell(values[i][7], tz),
          studentOverride: normalizeControlState(values[i][8]),
          currentStatus: sanitizeText(values[i][9], 80),
        };
      }
    }
  }

  var missingRows = [];
  for (var id = 1; id <= 8; id++) {
    if (!byRule[id]) {
      var initialOpensOn = id === 1 ? serverToday : '';
      var initialStatus = id === 1 ? 'Unlocked' : 'Locked';
      missingRows.push([
        safeSheetCellText(student.fullName),
        safeSheetCellText(student.section),
        id,
        0,
        0,
        false,
        '',
        initialOpensOn,
        'AUTO',
        initialStatus,
      ]);
    }
  }

  if (missingRows.length > 0) {
    var startRow = Math.max(progressSheet.getLastRow() + 1, 2);
    progressSheet.getRange(startRow, 1, missingRows.length, PROGRESS_HEADERS.length).setValues(missingRows);
    var overrideRange = progressSheet.getRange(startRow, 9, missingRows.length, 1);
    overrideRange.setDataValidation(
      SpreadsheetApp.newDataValidation()
        .requireValueInList(['AUTO', 'UNLOCKED', 'LOCKED'], true)
        .setAllowInvalid(false)
        .build()
    );
    overrideRange.setHorizontalAlignment('center');
    progressSheet.getRange(startRow, 5, missingRows.length, 1).setNumberFormat('0');

    var idx = 0;
    for (var id2 = 1; id2 <= 8; id2++) {
      if (!byRule[id2]) {
        byRule[id2] = {
          rowNumber: startRow + idx,
          ruleId: id2,
          attempts: 0,
          bestScore: 0,
          passed: false,
          datePassed: '',
          opensOn: id2 === 1 ? serverToday : '',
          studentOverride: 'AUTO',
          currentStatus: id2 === 1 ? 'Unlocked' : 'Locked',
        };
        idx++;
      }
    }
  }

  return byRule;
}

function buildMonitorRowValues(student, progressByRule, evaluatedRules) {
  var passedCount = 0;
  var totalAttempts = 0;
  var ruleCells = [];

  for (var id = 1; id <= 8; id++) {
    var p = progressByRule[id];
    var r = evaluatedRules[id - 1];
    if (p.passed) passedCount += 1;
    totalAttempts += p.attempts;

    if (p.passed) {
      ruleCells.push('Passed (' + p.bestScore + '/10)');
    } else if (r && r.status === 'locked-next-day' && r.opensOn) {
      ruleCells.push('Opens ' + r.opensOn);
    } else if (r && r.locked) {
      ruleCells.push('Locked');
    } else if (p.attempts > 0) {
      ruleCells.push('In Progress (' + p.bestScore + '/10)');
    } else {
      ruleCells.push('Open');
    }
  }

  return [
    safeSheetCellText(student.fullName),
    safeSheetCellText(student.section),
    student.blocked ? 'Blocked' : 'Active',
    passedCount,
    totalAttempts,
    ruleCells[0],
    ruleCells[1],
    ruleCells[2],
    ruleCells[3],
    ruleCells[4],
    ruleCells[5],
    ruleCells[6],
    ruleCells[7],
    student.lastLogin || '',
  ];
}

function upsertMonitorRow(monitorSheet, student, progressByRule, evaluatedRules) {
  if (!monitorSheet) return;
  var targetKey = getStudentKey(student.section, student.fullName);
  var rowValues = buildMonitorRowValues(student, progressByRule, evaluatedRules);
  var lastRow = monitorSheet.getLastRow();
  var matchedRow = -1;

  if (lastRow >= 2) {
    var nameSec = monitorSheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (var i = 0; i < nameSec.length; i++) {
      if (getStudentKey(nameSec[i][1], nameSec[i][0]) === targetKey) {
        matchedRow = i + 2;
        break;
      }
    }
  }

  if (matchedRow !== -1) {
    monitorSheet.getRange(matchedRow, 1, 1, MONITOR_HEADERS.length).setValues([rowValues]);
  } else {
    var newRow = Math.max(lastRow + 1, 2);
    monitorSheet.getRange(newRow, 1, 1, MONITOR_HEADERS.length).setValues([rowValues]);
  }
}

function evaluateAndSyncStudentRules(env, settings, student, nowMs) {
  var tz = settings.timeZone || DEFAULT_TIME_ZONE;
  var serverToday = formatDateYmdInTz(nowMs, tz);
  var progressByRule = ensureAndReadStudentProgress(env.progressSheet, student, serverToday, tz);
  var sectionControls = readRulesControlsForSection(env.rulesSheet, student.section);

  var evaluated = [];
  for (var id = 1; id <= 8; id++) {
    var p = progressByRule[id];
    var overrideState = p.studentOverride;
    var sheetState = sectionControls[id] || 'AUTO';
    var effectiveControl = overrideState !== 'AUTO' ? overrideState : sheetState;

    var status = 'locked-previous';
    var locked = true;
    var lockReason = '';
    var opensOn = p.opensOn || '';
    var opensAtMs = null;
    var sheetStatusLabel = 'Locked';

    if (effectiveControl === 'LOCKED') {
      status = 'locked-sheet';
      locked = true;
      lockReason = 'Locked by your teacher.';
      sheetStatusLabel = 'Locked';
    } else if (effectiveControl === 'UNLOCKED') {
      locked = false;
      status = p.passed ? 'passed' : 'unlocked';
      sheetStatusLabel = 'Unlocked';
    } else {
      if (p.passed) {
        locked = false;
        status = 'passed';
        sheetStatusLabel = 'Unlocked';
      } else if (id === 1) {
        locked = false;
        status = 'unlocked';
        sheetStatusLabel = 'Unlocked';
      } else {
        var prev = progressByRule[id - 1];
        if (!prev.passed) {
          locked = true;
          status = 'locked-previous';
          lockReason = 'Pass Rule ' + (id - 1) + ' first';
          sheetStatusLabel = 'Locked';
        } else {
          var prevDatePassed = prev.datePassed || serverToday;
          var computedOpensOn = addCalendarDays(prevDatePassed, settings.daysToWait);
          opensOn = computedOpensOn || opensOn;
          if (!opensOn || serverToday >= opensOn) {
            locked = false;
            status = 'unlocked';
            sheetStatusLabel = 'Unlocked';
          } else {
            locked = true;
            status = 'locked-next-day';
            var tomorrowYmd = addCalendarDays(serverToday, 1);
            lockReason =
              opensOn === tomorrowYmd
                ? 'Opens tomorrow at 12:00 AM'
                : 'Opens on ' + opensOn + ' at 12:00 AM';
            opensAtMs = getMidnightMsInTz(opensOn, tz);
            sheetStatusLabel = 'Opens on ' + opensOn;
          }
        }
      }
    }

    if (opensOn !== p.opensOn || sheetStatusLabel !== p.currentStatus) {
      env.progressSheet.getRange(p.rowNumber, 8, 1, 1).setValue(opensOn);
      env.progressSheet.getRange(p.rowNumber, 10, 1, 1).setValue(sheetStatusLabel);
    }

    evaluated.push({
      ruleId: id,
      ruleName: RULE_TITLES[id],
      section: student.section,
      status: status,
      locked: locked,
      passed: p.passed,
      lockReason: lockReason,
      opensOn: opensOn || null,
      opensAtMs: opensAtMs,
      attemptsUsed: p.attempts,
      maxAttempts: settings.unlimitedAttempts ? null : settings.maxAttempts,
      unlimitedAttempts: settings.unlimitedAttempts,
    });
  }

  upsertMonitorRow(env.monitorSheet, student, progressByRule, evaluated);

  return {
    serverNowMs: nowMs,
    serverToday: serverToday,
    timeZone: tz,
    daysToWait: settings.daysToWait,
    maxAttempts: settings.unlimitedAttempts ? null : settings.maxAttempts,
    unlimitedAttempts: settings.unlimitedAttempts,
    rules: evaluated,
    progressByRule: progressByRule,
  };
}

function syncAllMonitorRows(env, settings) {
  var lastRow = env.studentsSheet.getLastRow();
  if (lastRow < 2) return;

  var tz = settings.timeZone || DEFAULT_TIME_ZONE;
  var nowMs = Date.now();
  var studentValues = env.studentsSheet.getRange(2, 1, lastRow - 1, STUDENTS_HEADERS.length).getValues();
  var monitorRows = [];

  for (var i = 0; i < studentValues.length; i++) {
    var fullName = toProperCase(studentValues[i][0]);
    var section = normalizeSectionDisplay(studentValues[i][1]);
    if (!fullName || !section) continue;

    var student = {
      rowNumber: i + 2,
      studentKey: getStudentKey(section, fullName),
      fullName: fullName,
      section: section,
      lastLogin: formatCellTimestamp(studentValues[i][3], tz),
      blocked: parseBooleanCell(studentValues[i][4]),
    };

    var serverToday = formatDateYmdInTz(nowMs, tz);
    var progressByRule = ensureAndReadStudentProgress(env.progressSheet, student, serverToday, tz);
    var sectionControls = readRulesControlsForSection(env.rulesSheet, student.section);

    var evaluated = [];
    for (var id = 1; id <= 8; id++) {
      var p = progressByRule[id];
      var effectiveControl = p.studentOverride !== 'AUTO' ? p.studentOverride : sectionControls[id] || 'AUTO';
      var locked = true;
      var status = 'locked-previous';
      var opensOn = p.opensOn || '';

      if (effectiveControl === 'LOCKED') {
        locked = true;
        status = 'locked-sheet';
      } else if (effectiveControl === 'UNLOCKED') {
        locked = false;
        status = p.passed ? 'passed' : 'unlocked';
      } else if (p.passed) {
        locked = false;
        status = 'passed';
      } else if (id === 1) {
        locked = false;
        status = 'unlocked';
      } else {
        var prev = progressByRule[id - 1];
        if (prev.passed) {
          opensOn = addCalendarDays(prev.datePassed || serverToday, settings.daysToWait) || opensOn;
          if (!opensOn || serverToday >= opensOn) {
            locked = false;
            status = 'unlocked';
          } else {
            locked = true;
            status = 'locked-next-day';
          }
        }
      }
      evaluated.push({ ruleId: id, status: status, locked: locked, opensOn: opensOn || null });
    }

    monitorRows.push(buildMonitorRowValues(student, progressByRule, evaluated));
  }

  var monLastRow = env.monitorSheet.getLastRow();
  if (monLastRow >= 2) {
    env.monitorSheet.getRange(2, 1, monLastRow - 1, MONITOR_HEADERS.length).clearContent();
  }
  if (monitorRows.length > 0) {
    env.monitorSheet.getRange(2, 1, monitorRows.length, MONITOR_HEADERS.length).setValues(monitorRows);
  }
}

function readAnswerKeysMap(answerKeysSheet) {
  var map = {};
  var lastRow = answerKeysSheet.getLastRow();
  if (lastRow >= 2) {
    var values = answerKeysSheet.getRange(2, 1, lastRow - 1, 3).getValues();
    for (var i = 0; i < values.length; i++) {
      var rId = parseInt(values[i][0], 10);
      var qId = sanitizeText(values[i][1], 40);
      var ans = sanitizeText(values[i][2], 240);
      if (rId >= 1 && rId <= 8 && qId && ans) {
        if (!map[rId]) map[rId] = {};
        map[rId][qId] = ans;
      }
    }
  }
  return map;
}

/* ============================================================================
 * Student Endpoint Handlers (ZERO score numbers returned to client)
 * ========================================================================== */

function handleGetConfig() {
  var env = ensureWorkbookStructure(false);
  var settings = readSettings(env.settingsSheet);
  return ok({
    hasAllowedSections: settings.allowedSections.length > 0,
    maxAttempts: settings.unlimitedAttempts ? null : settings.maxAttempts,
    unlimitedAttempts: settings.unlimitedAttempts,
    daysToWait: settings.daysToWait,
    timeZone: settings.timeZone,
  });
}

function handleLogin(body) {
  var cleanSection = normalizeSectionDisplay(body.section);
  if (!cleanSection) {
    return fail('Please enter your class section.');
  }

  var cleanName = toProperCase(body.name);
  if (!cleanName || cleanName.length < 2) {
    return fail('Please enter your full name.');
  }

  var nowMs = Date.now();
  var studentKey = getStudentKey(cleanSection, cleanName);
  var rateCheck = checkLoginRateLimit(studentKey, nowMs);
  if (!rateCheck.ok) {
    return fail(rateCheck.error);
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return fail('Server is busy. Please try signing in again.');
  }

  try {
    var env = ensureWorkbookStructure(false);
    var settings = readSettings(env.settingsSheet);

    var sectionCheck = checkAllowedSection(settings, cleanSection);
    if (!sectionCheck.ok) {
      return fail(sectionCheck.error);
    }

    var tz = settings.timeZone || DEFAULT_TIME_ZONE;
    var nowFormatted = formatTimestampInTz(nowMs, tz);
    var existing = findStudentByNameAndSection(env.studentsSheet, cleanName, cleanSection, tz);
    var student;

    if (existing) {
      if (existing.blocked) {
        return fail('Your account has been blocked by your teacher.');
      }
      env.studentsSheet.getRange(existing.rowNumber, 4).setValue(nowFormatted);
      existing.lastLogin = nowFormatted;
      student = existing;
    } else {
      if (!body.confirmed) {
        return ok({
          needsConfirmation: true,
          cleanName: cleanName,
          cleanSection: cleanSection,
        });
      }

      var newRowNum = Math.max(env.studentsSheet.getLastRow() + 1, 2);
      env.studentsSheet.appendRow([
        safeSheetCellText(cleanName),
        safeSheetCellText(cleanSection),
        nowFormatted,
        nowFormatted,
        false,
      ]);
      var chkRange = env.studentsSheet.getRange(newRowNum, 5);
      chkRange.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
      chkRange.setHorizontalAlignment('center');

      student = {
        rowNumber: newRowNum,
        studentKey: studentKey,
        fullName: cleanName,
        section: cleanSection,
        lastLogin: nowFormatted,
        blocked: false,
      };
    }

    var evalResult = evaluateAndSyncStudentRules(env, settings, student, nowMs);
    var sessionToken = createSessionToken(student.studentKey, student.fullName, student.section, nowMs);

    return ok({
      needsConfirmation: false,
      sessionToken: sessionToken,
      name: student.fullName,
      section: student.section,
      serverNowMs: evalResult.serverNowMs,
      timeZone: evalResult.timeZone,
      daysToWait: evalResult.daysToWait,
      maxAttempts: evalResult.maxAttempts,
      unlimitedAttempts: evalResult.unlimitedAttempts,
      rules: evalResult.rules,
    });
  } finally {
    lock.releaseLock();
  }
}

function handleGetRuleStatus(body) {
  var nowMs = Date.now();
  var tokenRes = verifySessionToken(body.sessionToken, nowMs);
  if (!tokenRes.ok) {
    return fail(tokenRes.error);
  }

  var env = ensureWorkbookStructure(false);
  var settings = readSettings(env.settingsSheet);
  var tz = settings.timeZone || DEFAULT_TIME_ZONE;
  var student = findStudentByNameAndSection(env.studentsSheet, tokenRes.name, tokenRes.section, tz);
  if (!student) {
    return fail('Student record not found. Please sign in again.');
  }
  if (student.blocked) {
    return fail('Your account has been blocked by your teacher.');
  }

  var openedRuleId = parseInt(body.ruleId, 10);
  if (!isNaN(openedRuleId) && openedRuleId >= 1 && openedRuleId <= 8) {
    recordAssessmentView(student.studentKey, openedRuleId, nowMs);
  }

  var evalResult = evaluateAndSyncStudentRules(env, settings, student, nowMs);
  return ok({
    name: student.fullName,
    section: student.section,
    serverNowMs: evalResult.serverNowMs,
    timeZone: evalResult.timeZone,
    daysToWait: evalResult.daysToWait,
    maxAttempts: evalResult.maxAttempts,
    unlimitedAttempts: evalResult.unlimitedAttempts,
    rules: evalResult.rules,
  });
}

function handleSubmitScore(body) {
  var nowMs = Date.now();
  var tokenRes = verifySessionToken(body.sessionToken, nowMs);
  if (!tokenRes.ok) {
    return fail(tokenRes.error);
  }

  var ruleId = parseInt(body.ruleId, 10);
  if (isNaN(ruleId) || ruleId < 1 || ruleId > 8) {
    return fail('Invalid rule ID.');
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return fail('Server is busy. Please try submitting again.');
  }

  try {
    var env = ensureWorkbookStructure(false);
    var settings = readSettings(env.settingsSheet);
    var tz = settings.timeZone || DEFAULT_TIME_ZONE;
    var student = findStudentByNameAndSection(env.studentsSheet, tokenRes.name, tokenRes.section, tz);
    if (!student) {
      return fail('Student record not found. Please sign in again.');
    }
    if (student.blocked) {
      return fail('Your account has been blocked by your teacher.');
    }

    var abuseCheck = checkAndRecordSubmitAbuse(
      student.studentKey,
      ruleId,
      tokenRes.issuedAtMs,
      nowMs,
      typeof body.elapsedMs === 'number' ? body.elapsedMs : undefined
    );
    if (!abuseCheck.ok) {
      return fail(abuseCheck.error);
    }

    var serverToday = formatDateYmdInTz(nowMs, tz);
    var preEval = evaluateAndSyncStudentRules(env, settings, student, nowMs);
    var targetRule = preEval.rules[ruleId - 1];

    if (!targetRule || targetRule.locked) {
      return fail(targetRule && targetRule.lockReason ? targetRule.lockReason : 'Locked by your teacher.');
    }

    var pRow = preEval.progressByRule[ruleId];
    if (!settings.unlimitedAttempts && pRow.attempts >= settings.maxAttempts) {
      return fail('No attempts left. Please see your teacher.');
    }

    var keysMap = readAnswerKeysMap(env.answerKeysSheet);
    var ruleKeys = keysMap[ruleId] || DEFAULT_ANSWER_KEYS[ruleId];
    var totalItems = Math.min(ASSESSMENT_REQUIRED_ITEMS, Object.keys(ruleKeys).length);

    var answers = body.answers;
    if (!Array.isArray(answers) || answers.length !== totalItems) {
      return fail('Please answer all ' + totalItems + ' questions before submitting.');
    }

    var chosenById = {};
    var score = 0;
    for (var j = 0; j < answers.length; j++) {
      var entry = answers[j];
      if (!entry || typeof entry.id !== 'string' || typeof entry.answer !== 'string') {
        return fail('Invalid answer submission.');
      }
      var qId = sanitizeText(entry.id, 40);
      var ans = sanitizeText(entry.answer, 240);
      if (!ruleKeys[qId] || !ans || chosenById[qId]) {
        return fail('Incomplete or invalid question answers.');
      }
      chosenById[qId] = ans;
      if (ans === ruleKeys[qId]) {
        score += 1;
      }
    }

    if (Object.keys(chosenById).length !== totalItems) {
      return fail('Please answer all ' + totalItems + ' questions before submitting.');
    }

    var percentageDecimal = totalItems > 0 ? score / totalItems : 0;
    var passedThisAttempt = score >= settings.passingScore;
    var attemptNo = pRow.attempts + 1;
    var assessmentName = 'Rule ' + ruleId + ': ' + (RULE_TITLES[ruleId] || '');

    var nextScoreRow = Math.max(env.scoresSheet.getLastRow() + 1, 2);
    env.scoresSheet.appendRow([
      formatTimestampInTz(nowMs, tz),
      safeSheetCellText(student.fullName),
      safeSheetCellText(student.section),
      safeSheetCellText(assessmentName),
      score,
      totalItems,
      percentageDecimal,
      passedThisAttempt,
      attemptNo,
    ]);
    env.scoresSheet.getRange(nextScoreRow, 5, 1, 2).setNumberFormat('0');
    env.scoresSheet.getRange(nextScoreRow, 7).setNumberFormat('0%');

    var updatedBest = Math.max(pRow.bestScore || 0, score);
    var wasAlreadyPassed = Boolean(pRow.passed);
    var nowPassed = wasAlreadyPassed || passedThisAttempt;
    var datePassed = pRow.datePassed || (nowPassed ? serverToday : '');

    env.progressSheet.getRange(pRow.rowNumber, 4).setValue(attemptNo);
    env.progressSheet.getRange(pRow.rowNumber, 5).setValue(updatedBest).setNumberFormat('0');
    env.progressSheet.getRange(pRow.rowNumber, 6).setValue(nowPassed);
    if (datePassed && !pRow.datePassed) {
      env.progressSheet.getRange(pRow.rowNumber, 7).setValue(datePassed);
    }

    var nextOpensOn = '';
    if (passedThisAttempt && ruleId < 8) {
      nextOpensOn = addCalendarDays(datePassed || serverToday, settings.daysToWait);
      var nextProgress = preEval.progressByRule[ruleId + 1];
      if (nextProgress && !nextProgress.opensOn) {
        env.progressSheet.getRange(nextProgress.rowNumber, 8).setValue(nextOpensOn);
      }
    }

    var postEval = evaluateAndSyncStudentRules(env, settings, student, nowMs);
    var attemptsExhausted = !settings.unlimitedAttempts && attemptNo >= settings.maxAttempts;

    var message;
    if (passedThisAttempt) {
      if (ruleId >= 8) {
        message = 'You passed! All 8 rules completed.';
      } else if (settings.daysToWait === 0) {
        message = 'You passed! The next rule is now open.';
      } else if (settings.daysToWait === 1) {
        message = 'You passed! The next rule opens tomorrow at 12:00 AM.';
      } else {
        message = 'You passed! The next rule opens on ' + nextOpensOn + ' at 12:00 AM.';
      }
    } else if (attemptsExhausted) {
      message = 'No attempts left. Please see your teacher.';
    } else {
      message = 'Not yet passed. Review the rule and try again.';
    }

    // Return ZERO score numbers, percentages, or answer keys
    return ok({
      submitted: true,
      passed: passedThisAttempt,
      attemptsExhausted: attemptsExhausted,
      message: message,
      ruleId: ruleId,
      attemptNo: attemptNo,
      maxAttempts: postEval.maxAttempts,
      unlimitedAttempts: postEval.unlimitedAttempts,
      serverNowMs: postEval.serverNowMs,
      rules: postEval.rules,
    });
  } finally {
    lock.releaseLock();
  }
}
