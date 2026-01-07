import qrcode from 'qrcode-generator';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const userAgent = (request.headers.get('User-Agent') || '').toLowerCase();
    const userInput = url.searchParams.get('text');

    if (!userInput) {
      return new Response(renderPage('<h1>QR Generator</h1><form><input name="text"><button>Generate</button></form>'), { 
        headers: { 'Content-Type': 'text/html' } 
      });
    }

    const qr = qrcode(0, 'L');
    qr.addData(userInput);
    qr.make();
    const count = qr.getModuleCount();

    // 1. CURL/WGET: Pure terminal Unicode
    if (userAgent.includes('curl') || userAgent.includes('wget')) {
      let ascii = '\n'; 
      for (let r = 0; r < count; r++) {
        ascii += '  '; // Quiet zone
        for (let c = 0; c < count; c++) {
          ascii += qr.isDark(r, c) ? '██' : '  ';
        }
        ascii += '\n';
      }
      return new Response(ascii + `\n\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    // 2. LYNX & MODERN BROWSER: High-Contrast Table
    // We use border="10" to create a white quiet zone specifically for Lynx
    let tableHtml = `<table border="10" cellpadding="0" cellspacing="0" bgcolor="#FFFFFF" style="border-collapse: collapse; background-color: #ffffff; border: 20px solid white; line-height: 1;">`;
    
    for (let r = 0; r < count; r++) {
      tableHtml += '<tr>';
      for (let c = 0; c < count; c++) {
        const isDark = qr.isDark(r, c);
        const color = isDark ? '#000000' : '#FFFFFF';
        // We use the block character to ensure visibility even if CSS fails
        const char = isDark ? '██' : '&nbsp;&nbsp;';
        
        tableHtml += `<td bgcolor="${color}" style="background-color: ${color}; color: ${color}; padding: 0; font-family: monospace; font-size: 12px;">${char}</td>`;
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</table>';

    return new Response(renderPage(tableHtml, userInput), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
};

function renderPage(content, text = '') {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { background: #222; color: white; font-family: monospace; padding: 20px; text-align: center; }
        table { margin: 20px auto; border-spacing: 0; }
        input { padding: 8px; }
      </style>
    </head>
    <body>
      ${content}
    </body>
    </html>
  `;
}