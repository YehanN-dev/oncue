const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>OnCue • Show control</title><style>${read('style.css')}</style></head><body><div id="app"></div><dialog id="modal"></dialog><script>
/* ${read('Lucide-LICENSE.txt')} */
${['icons.js','engine.js','app.js','actions.js'].map(read).join('\n;\n')}
</script></body></html>`)
