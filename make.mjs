import fs from 'node:fs'
import * as lib from 'lucide-react'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const icons=Object.fromEntries('Compass PanelsTopLeft Inbox Bookmark Plus ChevronDown Search Leaf Bot AudioLines Utensils Box PawPrint Users X'.split(' ').map(k=>[k,renderToStaticMarkup(createElement(lib[k]))]))
const html=fs.readFileSync('index.html','utf8').replace('=ICONS','='+JSON.stringify(icons))+'<!-- '+fs.readFileSync('node_modules/lucide-react/LICENSE','utf8')+' -->'
fs.writeFileSync('public/home.html',html)
new Function(html.split('<script>')[1].split('</script>')[0])
