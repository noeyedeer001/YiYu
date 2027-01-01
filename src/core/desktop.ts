export const tileNames = {
  scene: '专注场景', stats: '今日概览', tasks: '待办清单', notes: '最近笔记',
  week: '专注周报', charts: '最近图表', heat: '年度学习记录',
};
export type Tile = keyof typeof tileNames;
export interface DesktopLayout {
  order: Tile[];
  hidden: Tile[];
  half: Tile[];
}
export const tiles = Object.keys(tileNames) as Tile[];
export const presets: Record<string,DesktopLayout> = {
  '均衡': {order:tiles, hidden:[], half:['tasks','notes']},
  '专注': {order:['scene','stats','week','tasks','notes','charts','heat'], hidden:['notes','charts','heat'], half:[]},
  '创作': {order:['notes','tasks','charts','scene','stats','week','heat'], hidden:['heat','stats'], half:['notes','tasks']},
};
export function layoutFor(input?:DesktopLayout):DesktopLayout {
  if (!input) return presets['均衡'];
  const unique = (v:Tile[]) => Array.isArray(v) ? [...new Set(v.filter(t => tiles.includes(t)))] : [];
  return {
    order:[...new Set([...unique(input.order), ...tiles])],
    hidden:unique(input.hidden),
    half:unique(input.half).filter(t=>t==='tasks'||t==='notes'||t==='charts'),
  };
}
export function moveTile(layout:DesktopLayout, from:Tile, to:Tile) {
  const order=[...layout.order];
  const a=order.indexOf(from), b=order.indexOf(to);
  if (a<0 || b<0 || a===b) return layout;
  order.splice(a,1);
  order.splice(b,0,from);
  return {...layout,order};
}
export function tileRows(layout:DesktopLayout, enabled:Record<Tile,boolean>) {
  const items=layout.order.filter(t=>enabled[t] && !layout.hidden.includes(t));
  const rows:Tile[][]=[];
  for(let i=0;i<items.length;i++){
    const tile=items[i], next=items[i+1];
    if(next && layout.half.includes(tile) && layout.half.includes(next)){
      rows.push([tile,next]);
      i++;
    } else rows.push([tile]);
  }
  return rows;
}
