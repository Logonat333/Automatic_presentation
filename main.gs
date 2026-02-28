function openDriveFolder() {
  var config;
  try {
    config = getProjectConfigOrThrow();
  } catch (err) {
    SpreadsheetApp.getUi().alert(err.message);
    return;
  }

  const url = 'https://drive.google.com/drive/folders/' + config.outputFolderId;
  const html = HtmlService
    .createHtmlOutput(`
      <!DOCTYPE html>
      <html>
      <head>
        <base target="_blank">
        <style>
          html, body {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: transparent;
          }
          button {
            padding: 10px 24px;
            font-size: 14px;
            font-weight: 500;
            color: #ffffff;
            background: #7e57c2; /* фиолетовый */
            border: none;
            border-radius: 6px;
            cursor: pointer;
          }
          button:hover {
            background: #6a1b9a;
          }
        </style>
      </head>
      <body>
        <button onclick="
          window.open('${url}', '_blank');
          google.script.host.close();
        ">
          Открыть папку / Open folder
        </button>
      </body>
      </html>
    `)
    // Подберите под ваш дизайн — тут 240×120 пикселей
    .setWidth(240)
    .setHeight(120);

  // Заголовок не пустой (пробел), чтобы не было ошибки
  SpreadsheetApp.getUi().showModalDialog(html, ' ');
}
