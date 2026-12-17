'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Test pure production functions without requiring a browser DOM.
const functions=script.slice(0,script.indexOf('function renderResolution'));
const ctx=vm.createContext({TextEncoder,Blob,URL,console});
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","vendor","qrcodegen.js"),"utf8"),ctx);
vm.runInContext(functions,ctx);
const run=s=>JSON.parse(JSON.stringify(vm.runInContext(s,ctx)));
assert.deepEqual(run('calcResolution(25.4,25.4,300,0).pixels'),[300,300]);
assert.deepEqual(run('calcResolution(210,297,300,3).pixels'),[2552,3579]);
assert.equal(run("calcLayout(100,100,20,20,0,0,0,'auto').count"),25);
assert.equal(run("calcLayout(100,100,200,20,0,0,0,'auto').count"),0);
assert.equal(run("calcLayout(100,50,20,40,0,0,0,'auto').count"),5);
assert.deepEqual(run('rgbToCmyk([0,0,0])'),[0,0,0,100]);
assert.deepEqual(run('rgbToCmyk([255,255,255])'),[0,0,0,0]);
assert.deepEqual(run('cmykToRgb([0,100,100,0])'),[255,0,0]);
assert.deepEqual(run('hexToRgb("#166B58")'),[22,107,88]);
assert.throws(()=>run('hexToRgb("invalid")'));
assert.throws(()=>run('qrMatrix("x".repeat(2954))'));
assert.throws(()=>run('qrMatrix("")'));
const payloads=['a','https://example.com','x'.repeat(32),'x'.repeat(53),'x'.repeat(78),'x'.repeat(106),'Hello café'];
const qr=payloads.map(text=>({text,...run('qrMatrix('+JSON.stringify(text)+')')}));
for(const r of qr){assert.equal(r.matrix.length,17+4*r.version);assert.ok(r.matrix.every(row=>row.every(x=>x===0||x===1)));}
assert.match(run('qrSvg(qrMatrix("a").matrix,40)'),/width="40mm"/);
assert.match(run('svgLayout(100,100,calcLayout(100,100,20,20,0,0,0,"auto"),0,0,0)'),/width="100mm"/);
assert.deepEqual(run('calcScaledResolution(200,300,50,0,4000,6000,10).trim'),[2000,3000]);
assert.deepEqual(run('calcScaledResolution(200,300,50,0,4000,6000,10).pixels'),[3938,5906]);
assert.ok(Math.abs(run('calcScaledResolution(200,300,50,0,4000,6000,10).effective[0]')-50.8)<1e-9);
assert.deepEqual(run('calcScaledResolution(10,15,300,3,null,null,10).pixels'),[1252,1843]);
assert.throws(()=>run('calcScaledResolution(10,10,50,0,null,null,0)'));
// Test image-mode ECC H, interleaving (including unequal v5 blocks), and the SVG embed.
const logo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAIAAABvFaqvAAAAn0lEQVR4nK3UuQ2EQAwF0A8ihBzKIVxKgAZogF5ogBZIKYQCaGDz2WAlBGYOHzhyYD3Jlr6z+tPDUMe6/Jv8FcUEXRU9RJSmGzTQUwFQkKF9quJK2c5PBdLVQooMiigCiCjfbSQDLCipsCCOkoaYSgLiKzFIpAQhqeKHFIoH0ikUImnkKzfIouBMv/cziCp/RQGQOefsCsix1coNsigAfpaQQutEJfheAAAAAElFTkSuQmCC';
const logoCases=['a','https://example.com','x'.repeat(34),'x'.repeat(35),'x'.repeat(44),'x'.repeat(45),'x'.repeat(58),'Hello café'];
for(const text of logoCases){const q=run('qrMatrix('+JSON.stringify(text)+',true)');const svg=run('qrSvg(qrMatrix('+JSON.stringify(text)+',true).matrix,40,'+JSON.stringify(logo)+')');assert.equal(q.ecc,'H');assert.ok(q.version>=4&&q.version<=40);assert.match(svg,/xlink:href="data:image\/png;base64,/);assert.match(svg,/preserveAspectRatio="xMidYMid meet"/);qr.push({text,...q,svg});}
assert.equal(run('qrMatrix("x".repeat(34),true).version'),4);
assert.equal(run('qrMatrix("x".repeat(35),true).version'),5);
assert.equal(run('qrMatrix("x".repeat(45),true).version'),6);
assert.throws(()=>run('qrMatrix("x".repeat(1274),true)'));
assert.throws(()=>run('qrSvg(qrMatrix("a",true).matrix,40,"https://example.com/image.png")'));
assert.deepEqual(run('qrLogoBox(33)'),{x:17,y:17,side:7,inset:1});
assert.deepEqual(run('qrLogoBox(41)'),{x:20,y:20,side:9,inset:1});
// Verify all content builders, including escaped text and longer contact cards.
const payload=(type,fields)=>run('qrPayload('+JSON.stringify(type)+','+JSON.stringify(fields)+')');
assert.equal(payload('url',{url:'https://example.com/file.pdf'}),'https://example.com/file.pdf');
assert.throws(()=>payload('url',{url:'javascript:alert(1)'}));
assert.equal(payload('text',{text:'Hello ✓'}),'Hello ✓');
assert.equal(payload('phone',{phone:'+971 50 123 4567'}),'tel:+971501234567');
assert.equal(payload('sms',{phone:'+971501234567',body:'Hello'}),'SMSTO:+971501234567:Hello');
assert.equal(payload('whatsapp',{phone:'+971501234567',body:'Hello & hi'}),'https://wa.me/971501234567?text=Hello%20%26%20hi');
assert.equal(payload('email',{email:'hello@example.com',subject:'A & B',body:'hello'}),'mailto:hello@example.com?subject=A%20%26%20B&body=hello');
assert.equal(payload('wifi',{ssid:'Example;Network',security:'WPA',password:'a:b',hidden:true}),'WIFI:T:WPA;S:Example\\;Network;P:a\\:b;H:true;;');
assert.equal(payload('wifi',{ssid:'Guest',security:'nopass',password:'ignored'}),'WIFI:T:nopass;S:Guest;;');
assert.equal(payload('location',{lat:'25.4',lon:'55.5'}),'geo:25.4,55.5');
assert.throws(()=>payload('location',{lat:'91',lon:'0'}));
assert.throws(()=>payload('whatsapp',{phone:'0501234567'}));
const event=payload('event',{title:'Design meeting',start:'2026-12-20T09:00',end:'2026-12-20T10:00',location:'Studio'});
assert.match(event,/DTSTART:20261220T090000Z/);assert.match(event,/END:VCALENDAR/);
assert.throws(()=>payload('event',{title:'Bad',start:'2026-02-30T09:00',end:'2026-03-01T10:00'}));
const card=payload('contact',{first:'Jane',last:'Doe',company:'Example, Inc.',title:'Designer',mobile:'+971501234567',email:'jane@example.com',website:'https://example.com',street:'1 Sample Street',city:'Ajman',country:'UAE',note:'Synthetic; contact'});
assert.match(card,/BEGIN:VCARD\r\nVERSION:3.0/);assert.ok(card.includes('ORG:Example\\, Inc.'));assert.ok(card.includes('NOTE:Synthetic\\; contact'));assert.match(card,/END:VCARD/);
assert.throws(()=>payload('contact',{}));
for(const t of [card,event,payload('wifi',{ssid:'Guest',security:'nopass'}),payload('email',{email:'hello@example.com',subject:'Test'}),payload('location',{lat:'25.4',lon:'55.5'}),payload('whatsapp',{phone:'+971501234567'}),'x'.repeat(500)]){
 const q=run('qrMatrix('+JSON.stringify(t)+')');qr.push({text:t,...q});
 if(t===card||t===event){const q=run('qrMatrix('+JSON.stringify(t)+',true)');const svg=run('qrSvg(qrMatrix('+JSON.stringify(t)+',true).matrix,60,'+JSON.stringify(logo)+')');qr.push({text:t,...q,svg});assert.ok(q.version>6);}
}
assert.equal(run('qrMatrix("x".repeat(2953)).version'),40);
assert.equal(run('qrMatrix("x".repeat(1273),true).version'),40);
for(let v=7;v<=40;v++){
 const n=17+4*v,b=run('qrLogoBox('+n+')');assert.ok(b.x>=14&&b.y>=14&&b.x+b.side<=n-6&&b.y+b.side<=n-6);
 const count=Math.floor(v/7)+2,step=v===32?26:Math.ceil((v*4+4)/(count*2-2))*2,positions=[6];
 for(let p=n-7;positions.length<count;p-=step)positions.splice(1,0,p);
 assert.ok(!positions.some(y=>positions.some(x=>b.x-4<=x+2&&b.x-4+b.side-1>=x-2&&b.y-4<=y+2&&b.y-4+b.side-1>=y-2)));
}
// Export regression tests: physical dimensions, module alignment, limits, file signatures,
 // resolution tags and byte-accurate PDF cross-reference entries.
assert.deepEqual(run('rasterSize(25.4,50.8,300)'),{width:300,height:600,ppiX:300,ppiY:300});
const qrSize=run('rasterSize(40,40,300,29)');
assert.equal(qrSize.width%29,0);assert.equal(qrSize.width,493);
assert.ok(qrSize.ppiX>=300);
assert.throws(()=>run('rasterSize(1000,1000,1200)'));
assert.throws(()=>run('rasterSize(600,600,300)')); // area limit
assert.throws(()=>run('rasterSize(0,40,300)'));
const evaluate=code=>vm.runInContext(code,ctx);
function checkPdf(buffer){
 const raw=buffer.toString('latin1');
 assert.ok(raw.startsWith('%PDF-1.4'));
 const xref=Number(raw.match(/startxref\n(\d+)/)[1]);assert.equal(raw.slice(xref,xref+4),'xref');
 const entries=raw.slice(xref).split('\n');const count=Number(entries[1].split(' ')[1]);
 for(let i=1;i<count;i++){const offset=Number(entries[i+2].slice(0,10));assert.equal(raw.slice(offset,offset+String(i).length+6),i+' 0 obj');}
 return raw;
}
async function testExports(){
 const matrix=run('qrMatrix("test").matrix');
 const pdf=Buffer.from(await evaluate('buildPdf(40,40,qrPdfCommands(qrMatrix("test").matrix,40))').arrayBuffer());
 const raw=checkPdf(pdf);assert.match(raw,/MediaBox \[0 0 113\.385827 113\.385827\]/);assert.doesNotMatch(raw,/Subtype \/Image/);
 assert.throws(()=>evaluate('buildPdf(6000,40,"")'));
 const layout=Buffer.from(await evaluate('buildPdf(297,420,layoutPdfCommands({sw:297,sh:420,g:calcLayout(297,420,85,55,5,3,2,"auto"),m:5,b:3,gap:2}))').arrayBuffer());
 assert.match(checkPdf(layout),/MediaBox \[0 0 841\.889764 1190\.551181\]/);
 const imagePdf=Buffer.from(await evaluate('(()=>{const logo={width:2,height:1,rgb:Uint8Array.of(255,0,0,0,0,255)};return buildPdf(40,40,qrPdfCommands(qrMatrix("test",true).matrix,40,logo),logo)})()').arrayBuffer());
 const imageRaw=checkPdf(imagePdf);assert.match(imageRaw,/Subtype \/Image \/Width 2 \/Height 1/);assert.match(imageRaw,/\/Logo Do/);
 const tiff=Buffer.from(await evaluate('buildTiff(Uint8Array.of(255,0,0,255,0,255,0,255),{width:2,height:1,ppiX:300,ppiY:600})').arrayBuffer());
 assert.equal(tiff.toString('ascii',0,2),'II');assert.equal(tiff.readUInt16LE(2),42);const count=tiff.readUInt16LE(8),tags=new Map();
 for(let j=0;j<count;j++){const at=10+j*12;tags.set(tiff.readUInt16LE(at),tiff.readUInt32LE(at+8));}
 assert.equal(tags.get(256),2);assert.equal(tags.get(257),1);assert.equal(tiff.readUInt32LE(tags.get(282)),300000);assert.equal(tiff.readUInt32LE(tags.get(283)),600000);
 assert.deepEqual([...tiff.subarray(tags.get(273))],[255,0,0,0,255,0]);
 // Start with a known valid PNG, insert resolution metadata, then replace it.
 ctx.inputPng=new Blob([Buffer.from(logo.split(',')[1],'base64')],{type:'image/png'});
 const png=await evaluate('pngWithResolution(inputPng,{ppiX:300,ppiY:600})');ctx.inputPng=png;
 const png2=Buffer.from(await (await evaluate('pngWithResolution(inputPng,{ppiX:150,ppiY:300})')).arrayBuffer());
 let p=8,phys=0;while(p<png2.length){const size=png2.readUInt32BE(p),type=png2.toString('ascii',p+4,p+8);if(type==='pHYs'){phys++;assert.equal(png2.readUInt32BE(p+8),5906);assert.equal(png2.readUInt32BE(p+12),11811);ctx.crcData=new Uint8Array(png2.subarray(p+4,p+17));assert.equal(png2.readUInt32BE(p+17),evaluate('pngCRC(crcData)'));}p+=size+12;}
 assert.equal(phys,1);
 // Test that the SVG file wrapper retains the source and rejects unsupported types.
 assert.equal(await (await evaluate('exportArtwork({source:"<svg/>"},"svg",300)')).text(),'<svg/>');
 await assert.rejects(evaluate('exportArtwork({source:"<svg/>"},"bad",300)'));
 if(process.argv.includes('--export-fixtures')){
  const dir=process.argv[process.argv.indexOf('--export-fixtures')+1];fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'qr.pdf'),pdf);fs.writeFileSync(path.join(dir,'layout.pdf'),layout);fs.writeFileSync(path.join(dir,'logo.pdf'),imagePdf);fs.writeFileSync(path.join(dir,'sample.tiff'),tiff);fs.writeFileSync(path.join(dir,'sample.png'),png2);
 }
}
async function testMenuHandlers(){
 // Minimal test DOM: exercise the real card/form handlers and download flow.
 // Canvas codecs remain browser APIs; this mock only tests routing and errors.
 const elements=new Map(),downloads=[],objectUrls=new Map();let sequence=0,canvasMode='normal';
 const defaults={rw:'210',rh:'297',rScale:'1',ppi:'300',bleed:'3',iw:'',ih:'',sw:'297',sh:'420',aw:'85',ah:'55',margin:'5',lb:'3',gap:'2',orientation:'auto',colourMode:'hex',hex:'#166B58',qrSize:'40',layoutPpi:'300',qrPpi:'300',preset:'210,297'};
 const make=tag=>({tag,children:[],listeners:{},attrs:{},style:{},dataset:{},value:'',textContent:'',parentElement:{textContent:'test field'},disabled:false,
  setAttribute(key,value){this.attrs[key]=String(value);},getAttribute(key){return this.attrs[key];},addEventListener(key,fn){this.listeners[key]=fn;},
  append(...nodes){this.children.push(...nodes);},replaceChildren(){this.children=[];},remove(){},focus(){},
  querySelectorAll(selector){return this.children.filter(c=>selector==='button'?c.tag==='button':selector==='[data-format]'?c.dataset.format!=null:false);},
  click(){if(this.tag==='a')downloads.push({name:this.download,blob:objectUrls.get(this.href)});else return this.listeners.click?.();}
 });
 const get=id=>{if(!elements.has(id)){const e=make('div');e.value=defaults[id]??'';elements.set(id,e);}return elements.get(id);};
 for(const prefix of ['layout','qr'])for(const format of ['svg','pdf','png','jpg','webp','tiff']){const b=make('button');b.dataset.format=format;get(prefix+'Menu').append(b);}
 const tabIds=[...html.matchAll(/<button role="tab" aria-controls="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(tabIds,['resolution','layout','colour','qr']);
 assert.doesNotMatch(html,/id="cost"|id="tab-cost"/);
 const tabs=tabIds.map(id=>{const t=make('button');t.setAttribute('aria-controls',id);return t;});
 class MockURL extends URL{static createObjectURL(blob){const url='blob:mock'+(++sequence);objectUrls.set(url,blob);return url;}static revokeObjectURL(url){objectUrls.delete(url);}}
 class MockImage{set src(value){this.naturalWidth=24;this.naturalHeight=24;queueMicrotask(()=>this.onload());}}
 const pngFixture=Buffer.from(logo.split(',')[1],'base64');
 const doc={body:make('body'),getElementById:get,querySelectorAll:()=>tabs,createElement:tag=>{
  const e=make(tag);
  if(tag==='canvas'){
   e.getContext=()=>({fillRect(){},drawImage(){},getImageData(){return {data:new Uint8Array(e.width*e.height*4).fill(255)};}});
   e.toBlob=(callback,mime)=>callback(new Blob([pngFixture],{type:canvasMode==='fallback'?'image/png':mime}));
  }
  return e;
 }};
 const ui=vm.createContext({document:doc,TextEncoder,Blob,URL:MockURL,Image:MockImage,setTimeout:()=>{},console});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','vendor','qrcodegen.js'),'utf8'),ui);
 vm.runInContext(script,ui);
 assert.equal(tabs[0].attrs['aria-selected'],'true');
 tabs[2].listeners.keydown({key:'ArrowRight',preventDefault(){}});
 assert.equal(tabs[3].attrs['aria-selected'],'true');
 tabs[3].listeners.keydown({key:'ArrowRight',preventDefault(){}});
 assert.equal(tabs[0].attrs['aria-selected'],'true');
 const cards=prefix=>get(prefix+'Menu').children;
 assert.equal(get('qrTypes').children.length,10);
 assert.ok(cards('qr').every(b=>!b.disabled));
 const select=type=>get('qrTypes').children.find(b=>b.dataset.qrType===type).click();
 select('contact');assert.ok(cards('qr').every(b=>b.disabled));
 const labels=get('qrFields').children;labels[0].children[0].value='Jane';labels[0].children[0].listeners.input();
 assert.ok(cards('qr').every(b=>!b.disabled));assert.match(get('qrPreview').innerHTML,/<svg/);
 await cards('qr').find(b=>b.dataset.format==='pdf').click();assert.equal(downloads.at(-1).name,'print-qr.pdf');assert.equal(downloads.at(-1).blob.type,'application/pdf');
 select('url');select('contact');assert.equal(get('qrFields').children[0].children[0].value,'Jane');
 get('qrSize').value='10000';get('qrSize').listeners.input();assert.equal(cards('qr').filter(b=>!b.disabled).length,1);
 get('qrSize').value='1';get('qrSize').listeners.input();
 for(const [format,mime] of [['svg','image/svg+xml;charset=utf-8'],['png','image/png'],['jpg','image/jpeg'],['webp','image/webp'],['tiff','image/tiff']]){
  await cards('qr').find(b=>b.dataset.format===format).click();assert.equal(downloads.at(-1).name,'print-qr.'+format);assert.equal(downloads.at(-1).blob.type,mime);
 }
 canvasMode='fallback';const count=downloads.length;await cards('qr').find(b=>b.dataset.format==='webp').click();assert.equal(downloads.length,count);assert.match(get('qrExportStatus').textContent,/does not support/);
 await cards('layout').find(b=>b.dataset.format==='pdf').click();assert.equal(downloads.at(-1).name,'print-layout.pdf');
 get('aw').value='99999';get('aw').listeners.input();assert.ok(cards('layout').every(b=>b.disabled));
}

testExports().then(testMenuHandlers).then(()=>{if(process.argv.includes('--qr-json'))console.log(JSON.stringify(qr));else console.log('All calculations, QR structure and export tests passed.');}).catch(e=>{console.error(e);process.exitCode=1;});
