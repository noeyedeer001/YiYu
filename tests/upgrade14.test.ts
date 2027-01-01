import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { initDatabase,closeDatabase,getDb } from '../electron/db/database';
import { initializeWorkspaceData } from '../electron/workspace';
import { sceneAt, readClock, defaultClock } from '../src/core/sceneClock';
import { reportRange, summarize, reportText } from '../src/core/weekly';
import { layoutFor, tileRows, moveTile, presets } from '../src/core/desktop';

describe('automatic scene changes',()=>{
  const at=(hm:string)=>new Date('2026-12-31T'+hm+':00');
  it('uses local start times and rolls over midnight',()=>{
    for (const [hour,light] of [['06:59',false],['07:00',true],['18:59',true],['19:00',false]] as const) {
      const result=sceneAt(defaultClock,'other',at(hour));
      expect(result.light).toBe(light);
      expect(result.id).toBe(light?defaultClock.day:defaultClock.night);
    }
    const late=sceneAt(defaultClock,'manual',at('23:58'));
    expect(new Date(late.next)).toEqual(new Date('2027-01-01T07:00:00'));
  });
  it('keeps manual selection only until next switch',()=>{
    const plan={...defaultClock,manualUntil:at('19:00').getTime()};
    expect(sceneAt(plan,'manual',at('18:59')).id).toBe('manual');
    expect(sceneAt(plan,'manual',at('19:00')).id).toBe(defaultClock.night);
  });
  it('preserves legacy custom choices and disables invalid plans',()=>{
    expect(readClock(undefined,'custom:mine').enabled).toBe(false);
    expect(readClock({...defaultClock,dayAt:'19:00'}).enabled).toBe(false);
    expect(sceneAt({...defaultClock,dayAt:'20:00',nightAt:'10:00'},'custom',at('23:00')).light).toBe(true);
  });
});

describe('calendar week report',()=>{
  it('aligns Monday through Sunday across years and compares elapsed days',()=>{
    const range=reportRange('2027-01-01',0);
    expect([range.start,range.end]).toEqual(['2026-12-28','2027-01-03']);
    const a={topic:'复习',date:'2027-01-01',mode:'focus',duration_seconds:1200} as const;
    const report=summarize(range,[a,{...a,mode:'stopwatch',duration_seconds:300},{...a,mode:'short_break'},
      {...a,date:'2026-12-25'},{...a,date:'2026-12-26'},{...a,date:'2027-01-02'}]);
    expect(report).toMatchObject({count:2,active:1,total:1500,previous:1200,longest:1200,ranked:[['复习',1500]]});
    expect(reportText(report)).toContain('比上周同期多 5 分钟');
  });
  it('handles empty and full past weeks',()=>{
    const range=reportRange('2027-01-04',-1);
    expect(summarize(range,[]).days.filter(d=>!d.future)).toHaveLength(7);
    expect(summarize(range,[]).total).toBe(0);
  });
});
describe('desktop layout',()=>{
  const enabled={scene:true,stats:true,tasks:true,week:true,notes:true,charts:true,heat:true};
  it('pairs adjacent half cards and respects hidden widgets',()=>{
    expect(tileRows(layoutFor(),enabled)).toContainEqual(['tasks','notes']);
    expect(tileRows(presets['专注'],enabled).flat()).not.toContain('notes');
    expect(tileRows(layoutFor(),{...enabled,notes:false})).toContainEqual(['tasks']);
  });
  it('deduplicates, restores missing items and moves cards',()=>{
    const initial=layoutFor({order:['notes','notes'],hidden:[],half:[]});
    expect(initial.order.length).toBe(7);
    expect(moveTile(initial,'scene','notes').order[0]).toBe('scene');
  });
});
describe('legacy guides',()=>{
  let dir:string,old:string,next:string,other:string;
  beforeEach(async()=>{
    dir=fs.mkdtempSync(path.join(os.tmpdir(),'yiyu-guide-'));
    const db=await initDatabase(dir);
    initializeWorkspaceData(dir);
    old=path.join(dir,'notes/新手指南/欢迎使用窗畔.md');
    next=path.join(dir,'notes/新手指南/欢迎使用一隅.md');
    other=path.join(dir,'notes/新手指南/康奈尔笔记法实践.md');
    fs.renameSync(next,old);
    for(const f of [old,other])fs.writeFileSync(f,fs.readFileSync(f,'utf8').replaceAll('一隅','窗畔'));
    db.run("UPDATE todos SET linked_note_path='新手指南/欢迎使用窗畔.md' WHERE linked_note_path LIKE '%一隅%'");
  });
  afterEach(()=>{closeDatabase();fs.rmSync(dir,{recursive:true,force:true});});
  it('backs up and updates the exact shipped files, backlinks, task and index once',()=>{
    initializeWorkspaceData(dir);
    initializeWorkspaceData(dir);
    expect(fs.existsSync(old)).toBe(false);
    expect(fs.readFileSync(next,'utf8')).not.toContain('窗畔');
    expect(fs.readFileSync(other,'utf8')).toContain('[[欢迎使用一隅]]');
    expect(getDb().all("SELECT * FROM todos WHERE linked_note_path LIKE '%一隅%'")).toHaveLength(1);
    expect(getDb().all("SELECT * FROM notes_index WHERE title LIKE '%窗畔%'")).toHaveLength(0);
    expect(fs.readdirSync(path.join(dir,'.workbench')).filter(n=>n.startsWith('guide-'))).toHaveLength(1);
  });
  it('does not touch an edited guide',()=>{
    fs.appendFileSync(old,'个人备注');
    initializeWorkspaceData(dir);
    expect(fs.readFileSync(old,'utf8')).toContain('个人备注');
    expect(fs.existsSync(next)).toBe(false);
  });
  it('never overwrites another note at the target path',()=>{
    fs.writeFileSync(next,'保留');
    initializeWorkspaceData(dir);
    expect(fs.readFileSync(next,'utf8')).toBe('保留');
    expect(fs.existsSync(old)).toBe(true);
  });
});
