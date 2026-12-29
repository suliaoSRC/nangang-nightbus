// node build.cjs   Build the self-contained launch page to reduce round trips.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const norm=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const js=['assets/qrcode','route','folds','watch','items','lockers','foley2','stage','common','dispatch','paper','game','link','session','scenes','app'];
const css=['night','dispatch','paper'];
const code=js.map(n=>norm(n+'.js')).join('\n;\n');
new vm.Script(code);
if(/<\/script/i.test(code))throw Error('Cannot inline scripts');
const style=css.map(n=>norm(n+'.css')).join('\n');
let html=norm('index.html').replace(/<!-- styles -->[\s\S]*?<!-- end styles -->/,()=>'<!-- styles -->\n<style>\n'+style+'\n</style>\n<!-- end styles -->')
 .replace(/<!-- scripts -->[\s\S]*?<!-- end scripts -->/,()=>'<!-- scripts -->\n<script>\n'+code+'\n</script>\n<!-- end scripts -->');
if(!html.includes(code)||!html.includes(style))throw Error('Missing HTML markers');
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('Ready:',Buffer.byteLength(html),'bytes');
