// Run after building with electron scripts/smoke.cjs, then repeat with --verify.
// Exercise real IPC, media and persistence without opening the user's workspace.
const {app} = require('electron');
let mini;
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../release/smoke');
const verify = process.argv.includes('--verify');
fs.mkdirSync(root, {recursive:true});
const marker = path.join(root, 'latest.txt');
const dir = verify ? fs.readFileSync(marker, 'utf8') : fs.mkdtempSync(path.join(root, 'test-'));
assert.equal(path.dirname(dir), root);
fs.writeFileSync(marker, dir);
process.env.PORTABLE_EXECUTABLE_DIR = dir;
delete process.env.VITE_DEV_SERVER_URL;
app.disableHardwareAcceleration();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const log = message => fs.appendFileSync(path.join(dir, 'smoke.log'), message + '\n');
function fail(err) {
  log(err.stack || String(err));
  app.exit(1);
}
process.on('unhandledRejection', fail);
process.on('uncaughtException', fail);
setTimeout(() => fail(Error('Smoke test timeout')), 60000);
app.once('browser-window-created', (_, win) => {
  // Keep the test off the desktop, including the native fullscreen transition.
  for (const fn of ['show','setAlwaysOnTop','focus','moveTop','setFullScreen','setKiosk','setBounds']) win[fn] = () => {};
  const wc = win.webContents;
  wc.setAudioMuted(true);
  wc.setBackgroundThrottling(false);
  wc.on('console-message', (_,level,message) => { if (level >= 2) log(message); });
  wc.once('did-finish-load', async () => {
    const js = code => wc.executeJavaScript(code, true);
    async function until(condition) {
      for (let i = 0; i < 60; i++) {
        if (await js(condition)) return;
        await sleep(100);
      }
      throw Error(condition + ' failed. ' + await js('document.body.innerText.slice(0,500)'));
    }
    async function capture(name) {
      // A hidden Chromium window can suspend CSS transitions halfway through.
      await js("document.getAnimations().filter(a => a instanceof CSSTransition).forEach(a => a.finish())");
      const [w,h] = win.getSize();
      win.setSize(w+1,h);
      await wc.capturePage(undefined, {stayAwake:true, stayHidden:true});
      win.setSize(w,h);
      await sleep(800);
      const image = await wc.capturePage(undefined, {stayAwake:true, stayHidden:true});
      assert.ok(!image.isEmpty());
      fs.writeFileSync(path.join(dir, name + '.png'), image.resize({width:win.getSize()[0]}).toPNG());
    }
    await until("document.querySelector('.sill-topic select') && document.querySelector('.sill-scene img')?.naturalWidth > 0");
    if (verify) {
      await until("document.body.innerText.includes('京都樱庭') && document.body.innerText.includes('测试待办') && document.body.innerText.includes('已签到')");
      await until("!!document.querySelector('[data-row=notes-tasks]') && !document.querySelector('[data-row=charts]')");
      assert.equal(await js("window.workbenchAPI.system.getConfig().then(c=>c.sceneSchedule.night)"),'study-snow');
      log('PASS relaunch, saved layout and schedule');
      app.quit();
      return;
    }
    win.setSize(1320,840);
    await js("document.querySelector('.sill-scene img').decode()");
    await sleep(500);
    assert.equal(await js("document.querySelector('[data-row=scene]').getBoundingClientRect().bottom === document.querySelector('[data-row=stats]').getBoundingClientRect().top"),true);
    await capture('home');
    const click = selector => js("document.querySelector(" + JSON.stringify(selector) + ").click()");
    const textClick = text => js("Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==="+JSON.stringify(text)+").click()");
    await click('[title=自定义布局]');
    await until("!!document.querySelector('.layout-item')");
    await capture('layout');
    await click('[title=上移最近笔记]');
    await click('[title=隐藏最近图表]');
    await textClick('保存布局');
    await until("!!document.querySelector('[data-row=notes-tasks]') && !document.querySelector('[data-row=charts]')");
    await click('[title=昼夜设置]');
    await capture('schedule');
    await js("document.querySelector('[aria-label=夜间场景]').value='study-snow';document.querySelector('[aria-label=夜间场景]').dispatchEvent(new Event('change',{bubbles:true}))");
    await textClick('保存设置');
    await until("document.querySelector('.sill-gallery').innerText.includes('雪山书房')");
    log('PASS layout reorder and hide, schedule save');
    await js(`(async()=>{
      const mon=new Date();mon.setDate(mon.getDate()-((mon.getDay()+6)%7)-7);
      for(let i=0;i<14;i++){
        const day=new Date(mon);day.setDate(mon.getDate()+i-7);
        const secs=[1500,3000,900,3600,1800,2700,0,2700,1800,4500,3000,5400,1500,2100][i];
        if(!secs)continue;
        await window.workbenchAPI.pomodoro.recordSession({todo_id:null, topic:['项目写作','阅读笔记','英语练习'][i%3],
          mode:i%2?'focus':'stopwatch',duration_seconds:secs,started_at:new Date(day.getTime()-secs*1000).toISOString(),ended_at:day.toISOString(),completed:true});
      }
    })()`);
    await click('[title=查看专注周报]');
    await until("document.querySelectorAll('.week-report').length===2");
    await js("document.querySelectorAll('[title=上一周]')[1].click()");
    await until("document.querySelectorAll('.week-report')[1].innerText.includes('英语练习')");
    await until("!document.body.innerText.includes('已按本机时间切换场景')");
    await capture('report');
    await js("document.querySelectorAll('.week-save')[1].click()");
    await until("document.querySelector('.ProseMirror')?.innerText.includes('主题分布')");
    await js("document.querySelector('nav button').click()");
    await until("!!document.querySelector('.sill-gallery')");
    log('PASS report navigation and markdown export');
    assert.equal(win.getTitle(), '一隅');
    assert.ok(await js("document.querySelector('aside img')?.naturalWidth > 0"));
    const media = path.resolve(__dirname, '../resources/media');
    for (const group of ['wallpapers', 'music', 'sounds']) {
      for (const file of fs.readdirSync(path.join(media,group))) {
        const kind = file.endsWith('.jpg') ? 'img' : file.endsWith('.wav') ? 'audio' : 'video';
        const url = 'workbench-media://' + group + '/' + file;
        const result = await js(`new Promise(resolve=>{
          const el=document.createElement('${kind}');
          el.onerror=()=>resolve('error');
          el.onloadedmetadata=()=>resolve(el.duration>0);
          el.onload=()=>resolve(el.naturalWidth>0);
          el.preload='metadata';
          el.src='${url}';
        })`);
        assert.equal(result,true,file);
      }
      log('PASS '+group);
    }
    await js("Array.from(document.querySelectorAll('.sill-note')).find(el=>el.innerText.includes('欢迎使用一隅')).click()");
    await until("document.querySelector('.ProseMirror')?.innerText.includes('一隅')");
    await js("document.querySelector('nav button').click()");
    await until("document.querySelector('.sill-topic select')!==null");
    log('PASS notes');
    win.setSize(980,640);
    await capture('compact');
    await js("document.querySelector('[title=切换深色主题]').click()");
    await until("document.querySelector('[title=切换浅色主题]') !== null");
    await capture('dark');
    await js("document.querySelector('[title=下一场景]').click()");
    await until("document.body.innerText.includes('京都樱庭') && document.querySelector('.sill-scene img')?.naturalWidth > 0");
    await js("document.querySelector('.sill-gallery').click()");
    await until("document.body.innerText.includes('星夜阁楼')");
    await js("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
    await until("!document.body.innerText.includes('星夜阁楼')");
    await js("Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='今日签到').click()");
    await until("document.body.innerText.includes('已签到')");
    await js(`{
      const input=document.querySelector('.sill-quick input');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'测试待办');
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }`);
    await js("document.querySelector('.sill-quick').requestSubmit()");
    await until("document.body.innerText.includes('测试待办')");
    await js(`{
      const select=document.querySelector('.sill-topic select');
      select.value=Array.from(select.options).find(o=>o.text==='测试待办').value;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }`);
    await until("document.querySelector('.sill-topic span').innerText==='测试待办'");
    await js("document.querySelector('.sill-start').click()");
    await until("window.__studyBackdropDebug?.mode==='study' && window.__studyBackdropDebug?.sceneId==='study-sakura'");
    win.setSize(1320,840);
    await until("document.querySelector('[aria-hidden=true] img')?.naturalWidth > 0");
    await sleep(4200);
    await capture('focus');
    assert.match(win.getTitle(), /^一隅 · 专注中 24:/);
    await until("getComputedStyle(document.querySelector('aside')).opacity==='0' && getComputedStyle(document.querySelector('[aria-hidden=true] img').parentElement.parentElement).opacity==='1'");
    await js("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
    await until("window.workbenchAPI.system.isFocusScreenOpen().then(v=>!v)");
    await js("document.querySelector('nav button').click()");
    await until("document.querySelector('.sill-start')?.innerText.includes('暂停')");
    await js("document.querySelector('.sill-start').click()");
    await until("document.querySelector('.sill-start')?.innerText.includes('继续')");
    assert.ok((await js("document.querySelector('.sill-clock').innerText")).startsWith('24:'));
    await sleep(200);
    assert.match(win.getTitle(), /^一隅 · 专注已暂停 24:/);
    await js("window.workbenchAPI.system.updateConfig({showTimerInSystem:false})");
    assert.equal(win.getTitle(),'一隅');
    await js("window.workbenchAPI.system.updateConfig({showTimerInSystem:true})");
    await js("window.dispatchEvent(new KeyboardEvent('keydown',{ctrlKey:true,shiftKey:true,code:'Space'}))");
    await until("document.querySelector('.yiyu-live')?.innerText.includes('专注中')");
    await js("document.querySelector('.yiyu-live button:last-of-type').click()");
    await until("document.querySelector('.yiyu-live')?.innerText.includes('暂停')");
    app.once('browser-window-created', (_, child) => {
      mini=child;
      for(const method of ['show','showInactive','setAlwaysOnTop','focus']) child[method]=()=>{};
      child.webContents.setBackgroundThrottling(false);
    });
    await js("window.workbenchAPI.system.toggleFloatingTimer(true)");
    await sleep(1700);
    const miniText=await mini.webContents.executeJavaScript('document.body.innerText');
    assert.ok(miniText.includes('一隅') && miniText.includes('暂停') && miniText.includes('测试待办'), miniText);
    await click('[aria-label="开启投屏隐私模式"]');
    await until("document.body.innerText.includes('结束隐私模式') && !document.body.innerText.includes('测试待办')");
    const readMini = () => mini.webContents.executeJavaScript('document.body.innerText');
    async function checkMini(privacy) {
      for (let i=0; i<40; ++i) {
        const label=await readMini();
        if (label.includes(privacy ? '隐私模式' : '测试待办') && !label.includes(privacy ? '测试待办' : '隐私模式')) return;
        await sleep(50);
      }
      throw Error('Floating timer privacy mismatch: '+await readMini());
    }
    await checkMini(true);
    await capture('privacy');
    await js("window.dispatchEvent(new KeyboardEvent('keydown',{ctrlKey:true,shiftKey:true,code:'KeyH'}))");
    await textClick('结束隐私模式，显示工作台');
    await checkMini(false);
    log('PASS projection mode, mini-window redaction and task restoration');
    await mini.webContents.capturePage();
    await sleep(400);
    const floatImage=await mini.webContents.capturePage();
    fs.writeFileSync(path.join(dir,'mini.png'),floatImage.toPNG());
    log('PASS window title, timer visibility, shortcut and paused mini-window');
    log('PASS home, compact, dark, scene, check-in, task, timer, immersive UI, Esc, pause');
    await sleep(600);
    app.quit();
  });
});
if (process.argv.includes('--packed')) {
  const packed = path.resolve(__dirname, '../release/win-unpacked/resources');
  // The development runtime uses a read-only resourcesPath. Stage the shipped media there.
  const staging = path.join(process.resourcesPath, 'media');
  assert.equal(path.resolve(process.resourcesPath), path.resolve(__dirname, '../node_modules/electron/dist/resources'));
  if (!fs.existsSync(staging)) fs.cpSync(path.join(packed, 'media'), staging, {recursive:true});
  Object.defineProperty(app, 'isPackaged', {value:true});
  require(path.join(packed,'app.asar/dist-electron/main.cjs'));
} else {
  require('../dist-electron/main.cjs');
}
