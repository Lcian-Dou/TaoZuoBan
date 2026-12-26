const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const sizes = require('./media-sizes.json')
const types = {html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript'}
const files = new Map()
for (const name of fs.readdirSync(__dirname)) {
  const type = types[name.split('.').pop()]
  if (!type) continue
  let body = fs.readFileSync(path.join(__dirname,name),'utf8')
  if (name === 'style.css') body += '\n#speaker, .filmEntry {display:none!important}'
  files.set('/'+name, [type,body])
}
function handle(req,res) {
  const url = req.url.split('?')[0]
  const file = files.get(url==='/'?'/index.html':url)
  if (file) return res.writeHead(200,{'Content-Type':file[0]}).end(file[1])
  const name = url.slice(7)
  if (url.startsWith('/media/') && Object.hasOwn(sizes,name)) {
    const [w,h] = sizes[name]
    const label = name.split('.')[0]
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" rx="8%" fill="#ffe2cc"/><text x="50%" y="54%" text-anchor="middle" font-size="'+Math.min(w/Math.max(6,label.length),h*.55)+'" fill="#09504a">'+label+'</text></svg>'
    return res.writeHead(200,{'Content-Type':'image/svg+xml'}).end(svg)
  }
  res.writeHead(404).end()
}
module.exports = handle
if (require.main===module) http.createServer(handle).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
