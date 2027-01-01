import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';

it('previews three scenes, pauses, switches duration, finishes and exports a consistent week', async () => {
  const html = readFileSync('docs/site/index.html','utf8');
  class Button {
    children: Button[] = [];
    textContent = ''; src = ''; download = '';
    onclick = () => {};
    appendChild(child: Button) { this.children.push(child); }
    click() { this.onclick(); }
    setAttribute() {}
    remove() {}
  }
  const elements = new Map<string,Button>();
  const get = (name:string) => {
    if (!elements.has(name)) elements.set(name,new Button());
    return elements.get(name)!;
  };
  for (const key of ['.scenes','.presets']) {
    get(key).children = [new Button(),new Button(),new Button()];
  }
  let now = 10000;
  let tick = () => {};
  let report: Blob | undefined;
  const doc = {
    querySelector:get, createElement:()=>new Button(), addEventListener:()=>{}, body:new Button()
  };
  runInNewContext(html.split('<script>')[1].split('</script>')[0], {
    document:doc, Date:{now:()=>now}, setTimeout:()=>{}, clearInterval:()=>{},
    setInterval(fn:()=>void){tick=fn;return 1;}, Blob,
    URL:{createObjectURL(blob:Blob){report=blob;return 'example';}}
  });
  for(const b of get('.scenes').children){
    b.click();
    expect(existsSync('docs/site/'+get('#scene').src)).toBe(true);
  }
  get('#start').click();now+=5100;tick();expect(get('.time').textContent).toBe('24:55');
  get('#start').click();now+=15000;tick();expect(get('.time').textContent).toBe('24:55');
  get('#start').click();now+=900;tick();expect(get('.time').textContent).toBe('24:54');
  get('.presets').children[2].click();expect(get('.time').textContent).toBe('01:00');
  get('#start').click();now+=60001;tick();expect(get('#state').textContent).toBe('本次完成');
  get('#reset').click();expect(get('.time').textContent).toBe('01:00');
  expect(get('.chart').children).toHaveLength(7);
  get('.chart').children[2].click();expect(get('#summary').textContent).toContain('75 分钟');
  get('#export').click();
  const md=await report!.text();
  const total=[...md.matchAll(/· (\d+) 分钟/g)].reduce((n,m)=>n+Number(m[1]),0);
  expect(total).toBe(350);
  expect(md).toContain('本周共 '+total+' 分钟');
});

