const fs = require('node:fs')
fs.writeFileSync('Turncheck.html',fs.readFileSync('template.html','utf8').replace('/*CHECK*/',()=>fs.readFileSync('check.cjs','utf8')))
