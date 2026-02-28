var PROJECT_CONFIG = {
  calculatorSheetName: 'Калькулятор',
  outputFolderId: 'PASTE_OUTPUT_FOLDER_ID_HERE',
  templates: {
    h2: 'PASTE_TEMPLATE_H2_ID_HERE',
    i2: 'PASTE_TEMPLATE_I2_ID_HERE'
  }
};

function getProjectConfigOrThrow() {
  if (!PROJECT_CONFIG || !PROJECT_CONFIG.outputFolderId || !PROJECT_CONFIG.templates) {
    throw new Error('Project config is missing. Проверьте файл config.gs.');
  }

  var hasPlaceholders =
    PROJECT_CONFIG.outputFolderId.indexOf('PASTE_') === 0 ||
    PROJECT_CONFIG.templates.h2.indexOf('PASTE_') === 0 ||
    PROJECT_CONFIG.templates.i2.indexOf('PASTE_') === 0;

  if (hasPlaceholders) {
    throw new Error(
      'Set real Google IDs in config.gs before running the script. ' +
      'Укажите реальные Google ID в config.gs перед запуском.'
    );
  }

  return PROJECT_CONFIG;
}

