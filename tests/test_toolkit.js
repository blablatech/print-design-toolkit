'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Test pure production functions without requiring a browser DOM.
const functions=script.slice(0,script.indexOf('function renderResolution'));
const ctx=vm.createContext({TextEncoder,console});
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
assert.ok(Math.abs(run('calcCost(100,100,2,50,10,20,25,5).total')-170.625)<1e-8);
assert.throws(()=>run('qrMatrix("x".repeat(107))'));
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
for(const text of logoCases){const q=run('qrMatrix('+JSON.stringify(text)+',true)');const svg=run('qrSvg(qrMatrix('+JSON.stringify(text)+',true).matrix,40,'+JSON.stringify(logo)+')');assert.equal(q.ecc,'H');assert.ok([4,5,6].includes(q.version));assert.match(svg,/xlink:href="data:image\/png;base64,/);assert.match(svg,/preserveAspectRatio="xMidYMid meet"/);qr.push({text,...q,svg});}
assert.equal(run('qrMatrix("x".repeat(34),true).version'),4);
assert.equal(run('qrMatrix("x".repeat(35),true).version'),5);
assert.equal(run('qrMatrix("x".repeat(45),true).version'),6);
assert.throws(()=>run('qrMatrix("x".repeat(59),true)'));
assert.throws(()=>run('qrSvg(qrMatrix("a",true).matrix,40,"https://example.com/image.png")'));
assert.deepEqual(run('qrLogoBox(33)'),{x:17,side:7,inset:1});
assert.deepEqual(run('qrLogoBox(41)'),{x:20,side:9,inset:1});
if(process.argv.includes('--qr-json'))console.log(JSON.stringify(qr));else console.log('All calculation, SVG and QR structure tests passed.');
