function createPresentationFromCheckboxes() {
  var config;
  try {
    config = getProjectConfigOrThrow();
  } catch (err) {
    SpreadsheetApp.getUi().alert(err.message);
    return;
  }

  var ss = SpreadsheetApp.getActive();
  var sheet = ss.getSheetByName(config.calculatorSheetName);
  Logger.log('Script started');
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Лист "Калькулятор" не найден / Sheet "Calculator" not found');
    return;
  }

  var checkH = sheet.getRange('H2').isChecked();
  var checkI = sheet.getRange('I2').isChecked();

  // Fetch payment option value for {7}
  var paymentOption = sheet.getRange('D1').getDisplayValue();
  var val7 = getPaymentFrequency(paymentOption);
  var multiplier = getPaymentMultiplier(paymentOption);
  var expirationDate = getOfferExpirationDate(sheet);

  Logger.log('Check states H2=%s I2=%s', checkH, checkI);

  var selected = [checkH, checkI].filter(function(v) { return v; }).length;
  if (selected === 0) {
    SpreadsheetApp.getUi().alert('Не выбрана ни одна галочка / No checkbox selected');
    return;
  }
  if (selected > 1) {
    SpreadsheetApp.getUi().alert('Ошибка: выбрано несколько галочек / Error: multiple checkboxes selected');
    return;
  }

  var templateId;
  if (checkH) {
    templateId = config.templates.h2;
    Logger.log('Template H2 selected');
  } else if (checkI) {
    templateId = config.templates.i2;
    Logger.log('Template I2 selected');
  }

  var folder = DriveApp.getFolderById(config.outputFolderId);

  var props = PropertiesService.getDocumentProperties();
  var runCount = parseInt(props.getProperty('runCount')) || 0;
  runCount += 1;
  props.setProperty('runCount', runCount);
  Logger.log('Run count: %s', runCount);

  var now = new Date();
  var dateStr = Utilities.formatDate(now, Session.getScriptTimeZone(), 'dd.MM');
  var baseFilename = dateStr + '_' + runCount;
  var templateFile = DriveApp.getFileById(templateId);

  var sourceFilename = baseFilename + ' - source';
  var clientFilename = baseFilename + ' - client';

  Logger.log('Creating files: %s (source), %s (client)', sourceFilename, clientFilename);
  var sourceFile = templateFile.makeCopy(sourceFilename, folder);
  var clientFile = templateFile.makeCopy(clientFilename, folder);

  var K2 = sheet.getRange('K2').getValue();
  var b1 = sheet.getRange('B1').getValue();
  var b44 = sheet.getRange('B44').getValue();
  var b55 = sheet.getRange('B55').getValue();
  var b61 = sheet.getRange('B61').getValue();
  var b65 = sheet.getRange('B65').getValue();
  var b70 = sheet.getRange('B70').getValue();
  var b77 = sheet.getRange('B77').getValue();

  var val0 = K2;
  var val1 = K2 * 0.20 + K2; // 20% markup plus base value
  var val2 = b1 - b44 - b55 - b61 - b65 - b70 - b77;
  var val3 = b44 + b55 + b61 + b65 + b70 + b77;
  var val4 = b1 * multiplier;
  var val5 = val4 + val1;

  var financeValues = {
    val0: val0,
    val1: val1,
    val2: val2,
    val3: val3,
    val4: val4,
    val5: val5
  };

  var formatValue = function(num) {
    return 'р.' + Math.round(num).toLocaleString('ru-RU');
  };

  var detailedServiceList = buildServiceList(sheet, formatValue, true);
  var simpleServiceList = buildServiceList(sheet, formatValue, false);

  populatePresentation(sourceFile.getId(), {
    expirationDate: expirationDate,
    financeValues: financeValues,
    formatValue: formatValue,
    paymentFrequency: val7,
    listPlaceholder: '{6}',
    listContent: detailedServiceList
  });

  populatePresentation(clientFile.getId(), {
    expirationDate: expirationDate,
    financeValues: financeValues,
    financeOverrides: {
      val2: val2 + val3
    },
    formatValue: formatValue,
    paymentFrequency: val7,
    listPlaceholder: '{77}',
    listContent: simpleServiceList,
    clearPlaceholders: ['{6}']
  });

  Logger.log('Script finished');

  // После завершения основного скрипта открываем диалог с кнопкой
  // перехода к папке на Google Drive
  openDriveFolder();
}

// Builds a list of selected services with optional prices.
function buildServiceList(sheet, formatValue, includePrice) {
  if (includePrice === undefined) {
    includePrice = true;
  }
  var items = [];
  for (var row = 42; row <= 100; row++) {
    var checkbox = sheet.getRange('B' + row);
    if (checkbox.isChecked()) {
      var label = sheet.getRange('A' + row).getDisplayValue();
      if (includePrice) {
        var price = sheet.getRange('C' + row).getValue();
        items.push(label + ' - ' + formatValue(price));
      } else {
        items.push(label);
      }
    }
  }
  return items.join('\n');
}

function populatePresentation(fileId, options) {
  var presentation = SlidesApp.openById(fileId);
  var slides = presentation.getSlides();
  var appliedFinanceValues = {
    val0: options.financeValues.val0,
    val1: options.financeValues.val1,
    val2: options.financeValues.val2,
    val3: options.financeValues.val3,
    val4: options.financeValues.val4,
    val5: options.financeValues.val5
  };

  if (options.financeOverrides) {
    for (var key in options.financeOverrides) {
      if (options.financeOverrides.hasOwnProperty(key)) {
        appliedFinanceValues[key] = options.financeOverrides[key];
      }
    }
  }

  if (slides.length >= 1) {
    slides[0].replaceAllText('{222}', options.expirationDate);
  }

  if (slides.length >= 3) {
    Logger.log('Replacing placeholders on slide 3 for file %s', fileId);
    var target = slides[2];
    target.replaceAllText('{0}', options.formatValue(appliedFinanceValues.val0));
    target.replaceAllText('{1}', options.formatValue(appliedFinanceValues.val1));
    target.replaceAllText('{2}', options.formatValue(appliedFinanceValues.val2));
    target.replaceAllText('{3}', options.formatValue(appliedFinanceValues.val3));
    target.replaceAllText('{4}', options.formatValue(appliedFinanceValues.val4));
    target.replaceAllText('{5}', options.formatValue(appliedFinanceValues.val5));
    target.replaceAllText(options.listPlaceholder, options.listContent || '');
    target.replaceAllText('{7}', options.paymentFrequency);
    if (options.clearPlaceholders && options.clearPlaceholders.length) {
      options.clearPlaceholders.forEach(function(placeholder) {
        target.replaceAllText(placeholder, '');
      });
    }
  }

  presentation.saveAndClose();
}

function getPaymentFrequency(value) {
  switch (value) {
    case 'Оплата за 1 мес':
    case 'Payment for 1 month':
      return 'Ежемесячная / Monthly';
    case 'Оплата за 3 мес':
    case 'Payment for 3 months':
      return 'Ежеквартальная / Quarterly';
    case 'Оплата за 6 мес':
    case 'Payment for 6 months':
      return 'Полугодовая / Semi-annual';
    case 'Оплата за 1 год':
    case 'Payment for 1 year':
      return 'Ежегодная / Annual';
    default:
      return value;
  }
}

function getPaymentMultiplier(value) {
  switch (value) {
    case 'Оплата за 3 мес':
      return 3;
    case 'Оплата за 6 мес':
      return 6;
    case 'Оплата за 1 год':
      return 12;
    default:
      return 1;
  }
}

function getOfferExpirationDate(sheet) {
  var rawValue = sheet.getRange('E2').getValue();
  var numericValue = (typeof rawValue === 'number') ? rawValue : parseFloat(rawValue);
  var daysToAdd = 14;

  if (!isNaN(numericValue)) {
    if (numericValue >= 1 && numericValue <= 5) {
      daysToAdd = 7;
    } else if (numericValue >= 6) {
      daysToAdd = 14;
    }
  }

  var expiration = new Date();
  expiration.setHours(0, 0, 0, 0);
  expiration.setDate(expiration.getDate() + daysToAdd);

  return Utilities.formatDate(expiration, Session.getScriptTimeZone(), 'dd.MM.yyyy');
}
