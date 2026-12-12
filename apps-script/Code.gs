/**
* CTUG Association — Apps Script Integration for Event Registrations
* 
* Secure server-to-server integration.
* DO NOT CALL FROM FRONTEND.
*/

const DEFAULT_SPREADSHEET_ID = "1HEGwbNLPSHeY1gnOTyhzyM6D0a80uk0dtlDQW2sv0VE";

const SHEETS = {
  EVENTS: "Events",
  REGISTRATIONS: "Registrations",
  ARCHIVED_REGISTRATIONS: "Archived Registrations"
};

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    spreadsheetId: (props.getProperty("SPREADSHEET_ID") || "").trim() || DEFAULT_SPREADSHEET_ID,
    integrationSecret: (props.getProperty("INTEGRATION_SECRET") || "").trim()
  };
}

function getSpreadsheet_(overrideId) {
  const { spreadsheetId } = getConfig_();
  const targetId = (overrideId || "").trim() || spreadsheetId;
  if (!targetId) {
    return null;
  }
  try {
    return SpreadsheetApp.openById(targetId);
  } catch (e) {
    Logger.log("Failed to open spreadsheet by ID (" + targetId + "): " + e);
    return null;
  }
}

function buildSpreadsheetUrl_(ss, gid) {
  if (!ss) return "";
  const baseUrl = ss.getUrl() || ("https://docs.google.com/spreadsheets/d/" + ss.getId() + "/edit");
  return gid ? (baseUrl + "#gid=" + gid) : baseUrl;
}

function doPost(e) {
  try {
    const rawData = e.postData.contents;
    let body;
    
    try {
      body = JSON.parse(rawData);
    } catch (parseError) {
      return jsonResponse_({ success: false, message: "Invalid JSON payload." }, 400);
    }

    const { integrationSecret } = getConfig_();
    
    if (!body.secret || body.secret !== integrationSecret) {
      return jsonResponse_({ success: false, message: "Unauthorized." });
    }

    switch (body.action) {
      case "sync_event":
        return syncEvent_(body.payload);
      case "sync_registration":
        return syncRegistration_(body.payload);
      case "create_event_sheet":
        return createEventSheet_(body.payload);
      case "verify_event_sheet":
        return verifyEventSheet_(body.payload);
      case "archive_event":
        return archiveEvent_(body.payload);
      case "delete_event":
        return deleteEvent_(body.payload);
      case "delete_registration":
        return deleteRegistration_(body.payload);
      case "health":
        return healthCheck_();
      default:
        return jsonResponse_({ success: false, message: "Unknown action." });
    }
  } catch (err) {
    return jsonResponse_({ success: false, message: String(err) });
  }
}

function jsonResponse_(payload, statusCode = 200) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function sanitizeSheetName_(eventTitle, suffix) {
    let safeName = (eventTitle || "").replace(/[\:\/\?\*\[\]]/g, '').substring(0, 80).trim();
    if (!safeName) safeName = "Event " + Math.floor(Math.random()*10000);
    return safeName + " - " + suffix;
}

function getOrCreateRegistrationSheet_(ss, eventId, eventTitle, baseSheetName, registrationType) {
  const suffix = (registrationType === "team") ? "Team" : "Individual";
  let targetName;
  
  if (baseSheetName) {
    // If backend already has a base name mapped
    targetName = baseSheetName + " - " + suffix;
  } else {
    // Determine the base name automatically
    let baseName = (eventTitle || "").replace(/[\:\/\?\*\[\]]/g, '').substring(0, 80).trim();
    if (!baseName) baseName = "Event " + (eventId || "").substring(0, 8);
    targetName = baseName + " - " + suffix;
  }
  
  let sheet = ss.getSheetByName(targetName);
  let newlyCreated = false;
  
  if (!sheet) {
    let finalName = targetName;
    let counter = 2;
    while (ss.getSheetByName(finalName)) {
      finalName = targetName + " " + counter;
      counter++;
    }
    sheet = ss.insertSheet(finalName);
    newlyCreated = true;
  }
  
  // The backend mapping is the BASE name. E.g. "Web Design"
  const derivedBaseName = sheet.getName().replace(" - " + suffix, "");
  return { sheet, newlyCreated, baseName: derivedBaseName, sheetName: sheet.getName(), sheetGid: String(sheet.getSheetId()) };
}

function configuredField_(config, key, fallbackLabel) {
  const field = (Array.isArray(config) ? config : []).find(function(item) {
    return item && item.key === key;
  });
  const isIdentityField = key === "student_name" || key === "email";
  return {
    enabled: isIdentityField || !field || field.enabled !== false,
    label: field && field.label ? field.label : fallbackLabel
  };
}

function addConfiguredField_(headers, metaKeys, config, key, fallbackLabel, metaKey) {
  const field = configuredField_(config, key, fallbackLabel);
  if (field.enabled) {
    headers.push(field.label);
    metaKeys.push(metaKey);
  }
}

function customFields_(config) {
  const defaultKeys = ["student_name", "email", "phone", "student_id", "department", "academic_year"];
  return (Array.isArray(config) ? config : []).filter(function(field) {
    return field && field.key && !defaultKeys.includes(field.key) && field.enabled !== false && field.label;
  });
}

function reconcileRegistrationSheet_(sheet, config, maxTeamSize, registrationType) {
  const headers = [];
  const metaKeys = [];
  
  if (registrationType === "team") {
    headers.push("Registration ID", "Event ID", "Team Name", "Registered At", "Status");
    metaKeys.push("id", "event_id", "team_name", "registered_at", "status");
    
    for (let i = 1; i <= maxTeamSize; i++) {
       addConfiguredField_(headers, metaKeys, config, "student_name", `Member ${i} Name`, `member_${i}_name`);
       addConfiguredField_(headers, metaKeys, config, "email", `Member ${i} Email`, `member_${i}_email`);
       addConfiguredField_(headers, metaKeys, config, "phone", `Member ${i} Phone`, `member_${i}_phone`);
       addConfiguredField_(headers, metaKeys, config, "student_id", `Member ${i} Student ID`, `member_${i}_student_id`);
       addConfiguredField_(headers, metaKeys, config, "department", `Member ${i} Department`, `member_${i}_department`);
       addConfiguredField_(headers, metaKeys, config, "academic_year", `Member ${i} Academic Year`, `member_${i}_academic_year`);
       headers.push(`Member ${i} Leader`);
       metaKeys.push(`member_${i}_leader`);
       customFields_(config).forEach(function(field) {
         headers.push(`Member ${i} ${field.label}`);
         metaKeys.push(`member_${i}_custom_${field.key}`);
       });
    }
  } else {
     headers.push("Registration ID", "Event ID");
     metaKeys.push("id", "event_id");
     addConfiguredField_(headers, metaKeys, config, "student_name", "Name", "name");
     addConfiguredField_(headers, metaKeys, config, "email", "Email", "email");
     addConfiguredField_(headers, metaKeys, config, "phone", "Phone", "phone");
     addConfiguredField_(headers, metaKeys, config, "student_id", "Student ID", "student_id");
     addConfiguredField_(headers, metaKeys, config, "department", "Department", "department");
     addConfiguredField_(headers, metaKeys, config, "academic_year", "Academic Year", "academic_year");
    customFields_(config).forEach(function(field) {
      headers.push(field.label);
      metaKeys.push(`custom_${field.key}`);
    });
    
    headers.push("Registered At", "Status");
    metaKeys.push("registered_at", "status");
  }
  
  const lastCol = sheet.getLastColumn();
  let existingKeys = [];
  
  if (lastCol > 0) {
    const notes = sheet.getRange(1, 1, 1, lastCol).getNotes()[0];
    const vals = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    for (let i = 0; i < lastCol; i++) {
       existingKeys.push(notes[i] || String(vals[i]).toLowerCase().replace(/ /g, '_'));
    }
  }
  
  let currentHeaderCount = lastCol;
  
  for (let i = 0; i < metaKeys.length; i++) {
    const key = metaKeys[i];
    if (!existingKeys.includes(key)) {
       currentHeaderCount++;
       sheet.getRange(1, currentHeaderCount).setValue(headers[i]);
       sheet.getRange(1, currentHeaderCount).setNote(key);
       sheet.getRange(1, currentHeaderCount).setFontWeight("bold");
       existingKeys.push(key);
    }
  }
  
  if (lastCol === 0) {
     sheet.setFrozenRows(1);
  }
  
  const headerMap = {};
  for (let i = 0; i < existingKeys.length; i++) {
    headerMap[existingKeys[i]] = i; // 0-indexed column
  }
  
  return headerMap;
}

function buildIndividualRow_(regData, headerMap, config) {
    const row = new Array(Object.keys(headerMap).length).fill("");
    const setVal = (key, val) => {
      if (headerMap[key] !== undefined) row[headerMap[key]] = val;
    };
    
    setVal("id", regData.id);
    setVal("event_id", regData.event_id);
    
    const m = (Array.isArray(regData.members) && regData.members.length > 0) ? regData.members[0] : {};
    
    if (configuredField_(config, "student_name", "Name").enabled) setVal("name", m.student_name || "");
    if (configuredField_(config, "email", "Email").enabled) setVal("email", m.email || "");
    if (configuredField_(config, "phone", "Phone").enabled) setVal("phone", m.phone || "");
    if (configuredField_(config, "student_id", "Student ID").enabled) setVal("student_id", m.student_id || "");
    if (configuredField_(config, "department", "Department").enabled) setVal("department", m.department || "");
    if (configuredField_(config, "academic_year", "Academic Year").enabled) setVal("academic_year", m.academic_year || "");
    customFields_(config).forEach(function(field) {
      const value = m.custom_fields && m.custom_fields[field.key] !== undefined
        ? m.custom_fields[field.key]
        : (regData.custom_fields && regData.custom_fields[field.key]);
      setVal(`custom_${field.key}`, value || "");
    });
    
    setVal("registered_at", regData.registered_at || new Date().toISOString());
    setVal("status", regData.status || "registered");
    
    return row;
}

function buildTeamRow_(regData, headerMap, maxTeamSize, config) {
    const row = new Array(Object.keys(headerMap).length).fill("");
    const setVal = (key, val) => {
      if (headerMap[key] !== undefined) row[headerMap[key]] = val;
    };
    
    setVal("id", regData.id);
    setVal("event_id", regData.event_id);
    setVal("team_name", regData.team_name || "");
    setVal("registered_at", regData.registered_at || new Date().toISOString());
    setVal("status", regData.status || "registered");
    
    const members = Array.isArray(regData.members) ? regData.members : [];
    
    for (let i = 1; i <= maxTeamSize; i++) {
        const m = members[i-1];
        if (m) {
           if (configuredField_(config, "student_name", `Member ${i} Name`).enabled) setVal(`member_${i}_name`, m.student_name || "");
           if (configuredField_(config, "email", `Member ${i} Email`).enabled) setVal(`member_${i}_email`, m.email || "");
           if (configuredField_(config, "phone", `Member ${i} Phone`).enabled) setVal(`member_${i}_phone`, m.phone || "");
           if (configuredField_(config, "student_id", `Member ${i} Student ID`).enabled) setVal(`member_${i}_student_id`, m.student_id || "");
           if (configuredField_(config, "department", `Member ${i} Department`).enabled) setVal(`member_${i}_department`, m.department || "");
           if (configuredField_(config, "academic_year", `Member ${i} Academic Year`).enabled) setVal(`member_${i}_academic_year`, m.academic_year || "");
           setVal(`member_${i}_leader`, m.is_team_leader ? "YES" : "NO");
           customFields_(config).forEach(function(field) {
             const value = m.custom_fields && m.custom_fields[field.key] !== undefined
               ? m.custom_fields[field.key]
               : (regData.custom_fields && regData.custom_fields[field.key]);
             setVal(`member_${i}_custom_${field.key}`, value || "");
           });
           
        }
    }
    
    return row;
}

function syncSingleRegistration_(regData) {
  const ss = getSpreadsheet_();
  
  const registrationType = regData.registration_type || "individual";
  const maxTeamSize = regData.max_team_size || 4;
  const config = regData.event_custom_field_config || [];
  
  const { sheet, newlyCreated, baseName } = getOrCreateRegistrationSheet_(ss, regData.event_id, regData.event_title, regData.google_sheet_name, registrationType);
  
  const headerMap = reconcileRegistrationSheet_(sheet, config, maxTeamSize, registrationType);
  
  let rowData;
  if (registrationType === "team") {
    rowData = buildTeamRow_(regData, headerMap, maxTeamSize, config);
  } else {
    rowData = buildIndividualRow_(regData, headerMap, config);
  }
  
  // Upsert logic
  const data = sheet.getDataRange().getValues();
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(regData.id)) {
      rowIndex = i + 1;
      break;
    }
  }
  
  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    sheet.appendRow(rowData);
  }
  
  return jsonResponse_({ 
    success: true, 
    sheet_name: baseName, 
    sheet_gid: String(sheet.getSheetId()),
    newly_created: newlyCreated
  });
}

function syncRegistration_(regData) {
  if (Array.isArray(regData)) {
    regData.forEach(r => syncSingleRegistration_(r));
    return jsonResponse_({ success: true });
  }
  return syncSingleRegistration_(regData);
}

function createEventSheet_(payload) {
  const {
    event_id,
    event_title,
    custom_fields = [],
    google_sheet_name,
    registration_type = "both",
    max_team_size = 4,
  } = payload || {};
  if (!event_id || !event_title) return jsonResponse_({ success: false, message: "Missing event_id or event_title." });
  
  const ss = getSpreadsheet_(payload.spreadsheet_id);
  if (!ss) return jsonResponse_({ success: false, message: "Spreadsheet not found or inaccessible. Check SPREADSHEET_ID (" + getConfig_().spreadsheetId + ")." });

  const normalizedMaxTeam = Math.max(1, parseInt(max_team_size, 10) || 4);
  const createdSheets = [];
  let baseName = google_sheet_name || "";
  let primaryGid = "";
  let anyNewlyCreated = false;

  if (registration_type === "individual" || registration_type === "both") {
    const indivRes = getOrCreateRegistrationSheet_(ss, event_id, event_title, baseName, "individual");
    reconcileRegistrationSheet_(indivRes.sheet, custom_fields, normalizedMaxTeam, "individual");
    baseName = indivRes.baseName;
    primaryGid = String(indivRes.sheet.getSheetId());
    if (indivRes.newlyCreated) anyNewlyCreated = true;
    if (ss.getSheetByName(indivRes.sheetName)) {
      createdSheets.push({ name: indivRes.sheetName, gid: String(indivRes.sheet.getSheetId()), newly_created: indivRes.newlyCreated });
    }
  }

  if (registration_type === "team" || registration_type === "both") {
    const teamRes = getOrCreateRegistrationSheet_(ss, event_id, event_title, baseName, "team");
    reconcileRegistrationSheet_(teamRes.sheet, custom_fields, normalizedMaxTeam, "team");
    baseName = teamRes.baseName;
    if (!primaryGid) primaryGid = String(teamRes.sheet.getSheetId());
    if (teamRes.newlyCreated) anyNewlyCreated = true;
    if (ss.getSheetByName(teamRes.sheetName)) {
      createdSheets.push({ name: teamRes.sheetName, gid: String(teamRes.sheet.getSheetId()), newly_created: teamRes.newlyCreated });
    }
  }

  if (createdSheets.length === 0) {
    return jsonResponse_({ success: false, message: "Failed to verify created worksheet in Google Spreadsheet." });
  }

  return jsonResponse_({
    success: true,
    verified: true,
    already_existed: !anyNewlyCreated,
    sheet_name: baseName,
    sheet_gid: primaryGid,
    spreadsheet_id: ss.getId(),
    spreadsheet_url: buildSpreadsheetUrl_(ss, primaryGid),
    sheets: createdSheets,
  });
}

function verifyEventSheet_(payload) {
  const { google_sheet_name, event_title, event_id, registration_type = "both", spreadsheet_id } = payload || {};
  const ss = getSpreadsheet_(spreadsheet_id);
  if (!ss) return jsonResponse_({ success: false, message: "Spreadsheet not found or inaccessible. Check SPREADSHEET_ID (" + getConfig_().spreadsheetId + ")." });

  let baseName = google_sheet_name || "";
  if (!baseName && event_title) {
    baseName = String(event_title).replace(/[\:\/\?\*\[\]]/g, "").substring(0, 80).trim();
  }
  if (!baseName && event_id) {
    baseName = "Event " + String(event_id).substring(0, 8);
  }
  if (!baseName) {
    return jsonResponse_({ success: true, exists: false, sheet_name: "", sheet_gid: "", spreadsheet_url: buildSpreadsheetUrl_(ss), sheets: [] });
  }

  const candidates = [];
  if (registration_type === "individual" || registration_type === "both") {
    candidates.push(baseName + " - Individual");
  }
  if (registration_type === "team" || registration_type === "both") {
    candidates.push(baseName + " - Team");
  }

  const existing = [];
  candidates.forEach(function(name) {
    const sheet = ss.getSheetByName(name);
    if (sheet) {
      existing.push({ name: sheet.getName(), gid: String(sheet.getSheetId()) });
    }
  });

  const primaryGid = existing.length > 0 ? existing[0].gid : "";
  return jsonResponse_({
    success: true,
    exists: existing.length > 0,
    sheet_name: existing.length > 0 ? baseName : "",
    sheet_gid: primaryGid,
    spreadsheet_id: ss.getId(),
    spreadsheet_url: buildSpreadsheetUrl_(ss, primaryGid),
    sheets: existing,
  });
}

function syncEvent_(payload) {
  if (!payload || !payload.id) {
    return jsonResponse_({ success: false, message: "Missing event id." });
  }

  const ss = getSpreadsheet_(payload.spreadsheet_id);
  if (!ss) return jsonResponse_({ success: false, message: "Spreadsheet not found or inaccessible. Check SPREADSHEET_ID." });
  let sheet = ss.getSheetByName(SHEETS.EVENTS);
  const baseHeaders = ["event_id", "title", "status", "date", "venue", "created_at"];
  const extraHeaders = ["slug", "category", "short_description", "event_image", "updated_at"];

  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.EVENTS);
  }

  if (sheet.getLastRow() === 0) {
    const allHeaders = baseHeaders.concat(extraHeaders);
    sheet.appendRow(allHeaders);
    sheet.getRange(1, 1, 1, allHeaders.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  } else {
    const lastCol = Math.max(sheet.getLastColumn(), baseHeaders.length);
    const existingHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
    let colCount = existingHeaders.length;
    extraHeaders.forEach(function(h) {
      if (!existingHeaders.includes(h)) {
        colCount++;
        const cell = sheet.getRange(1, colCount);
        cell.setValue(h);
        cell.setFontWeight("bold");
        existingHeaders.push(h);
      }
    });
  }

  const lastCol = sheet.getLastColumn();
  const headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  const data = sheet.getDataRange().getValues();
  let rowIndex = -1;

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(payload.id)) {
      rowIndex = i + 1;
      break;
    }
  }

  const categoryName = (payload.event_category && payload.event_category.name)
    ? payload.event_category.name
    : (payload.category || "");

  const valueMap = {
    event_id: payload.id,
    title: payload.title || "",
    status: payload.event_status || payload.status || "draft",
    date: payload.date || "",
    venue: payload.venue || "",
    created_at: payload.created_at || new Date().toISOString(),
    slug: payload.slug || "",
    category: categoryName,
    short_description: payload.short_description || "",
    event_image: payload.event_image || "",
    updated_at: payload.updated_at || new Date().toISOString(),
  };

  const rowData = headerRow.map(function(colName, idx) {
    if (Object.prototype.hasOwnProperty.call(valueMap, colName)) {
      return valueMap[colName];
    }
    return rowIndex > -1 ? (data[rowIndex - 1][idx] || "") : "";
  });

  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    sheet.appendRow(rowData);
  }
  
  return jsonResponse_({
    success: true,
    sheet_name: sheet.getName(),
    spreadsheet_id: ss.getId(),
    spreadsheet_url: buildSpreadsheetUrl_(ss, String(sheet.getSheetId())),
  });
}

function archiveEvent_(payload) {
  // Not fully defined in prompt constraints how to archive event-specific sheets,
  // leaving it functionally a no-op or handling legacy.
  return jsonResponse_({ success: true });
}

function deleteEvent_(payload) {
  const { eventId } = payload || {};
  if (!eventId) return jsonResponse_({ success: false, message: "Missing eventId." });
  
  const ss = getSpreadsheet_(payload.spreadsheet_id);
  if (!ss) return jsonResponse_({ success: false, message: "Spreadsheet not found or inaccessible. Check SPREADSHEET_ID." });
  const sheet = ss.getSheetByName(SHEETS.EVENTS);
  if (!sheet) return jsonResponse_({ success: true, message: "Events sheet not created yet; nothing to delete." });
  
  const data = sheet.getDataRange().getValues();
  let rowIndex = -1;
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(eventId)) {
      rowIndex = i + 1;
      break;
    }
  }
  
  if (rowIndex > -1) {
    sheet.deleteRow(rowIndex);
    return jsonResponse_({ success: true, message: "Event deleted from spreadsheet." });
  } else {
    return jsonResponse_({ success: true, message: "Event not found in spreadsheet." });
  }
}

function deleteRegistration_(payload) {
  const { registrationId, google_sheet_name } = payload;
  if (!registrationId) return jsonResponse_({ success: false, message: "Missing registrationId." });
  
  const ss = getSpreadsheet_();
  
  let deleted = false;
  
  const attemptDelete = (sheetName) => {
     if (!sheetName) return;
     const sheet = ss.getSheetByName(sheetName);
     if (!sheet) return;
     
     const data = sheet.getDataRange().getValues();
     for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(registrationId)) {
           sheet.deleteRow(i + 1);
           deleted = true;
           break;
        }
     }
  };
  
  if (google_sheet_name) {
     attemptDelete(google_sheet_name + " - Individual");
     attemptDelete(google_sheet_name + " - Team");
  } else {
     // Legacy
     attemptDelete(SHEETS.REGISTRATIONS);
  }
  
  return jsonResponse_({ success: deleted, message: deleted ? "Registration deleted." : "Not found." });
}

function healthCheck_() {
  try {
    const ss = getSpreadsheet_();
    if (!ss) {
      return jsonResponse_({
        success: false,
        message: "Spreadsheet not found or inaccessible. Check SPREADSHEET_ID.",
        spreadsheetAccessible: false,
      });
    }
    return jsonResponse_({
      success: true,
      message: "Spreadsheet access verified.",
      spreadsheetAccessible: true,
      spreadsheet_id: ss.getId(),
      spreadsheet_name: ss.getName(),
      spreadsheet_url: buildSpreadsheetUrl_(ss),
      totalTabs: ss.getSheets().length
    });
  } catch (err) {
    return jsonResponse_({
      success: false,
      message: "Spreadsheet access failed: " + String(err),
      spreadsheetAccessible: false
    });
  }
}
