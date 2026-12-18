const fs=require('fs'),read=n=>fs.readFileSync('public/'+n,'utf8')
let files={}
for(let name of fs.readdirSync('public/assets').filter(name=>!name.startsWith('.')).sort()){
let type={glb:'model/gltf-binary',jpg:'image/jpeg',mp3:'audio/mpeg'}[name.split('.').pop()]
files[name]='data:'+type+';base64,'+fs.readFileSync('public/assets/'+name).toString('base64')
}
let html=read('index.html').replace('<script src=game.js></script>',()=>'<script>window.files='+JSON.stringify(files)+'</script><script>'+read('game.js').replaceAll('</script','<\\/script')+'</script><!--\n'+read('THREE-LICENSE.txt')+'\nPoly Haven CC0 materials https://polyhaven.com/license\n-->')
fs.writeFileSync('Moonwake.html',html)
