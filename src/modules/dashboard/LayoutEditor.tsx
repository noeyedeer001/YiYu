import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, RotateCcw } from 'lucide-react';
import { layoutFor, moveTile, presets, tileNames, tileRows, type Tile } from '../../core/desktop';
import { useAppStore } from '../../store/useAppStore';
import { Modal } from '../../components/common/Modal';

export function LayoutEditor({available, close}:{available:Record<Tile,boolean>;close:()=>void}) {
  const config=useAppStore(s=>s.config);
  const [draft,set]=useState(()=>layoutFor(config?.desktopLayout));
  const [dragging,drag]=useState<Tile>();
  const [target,over]=useState<Tile>();
  const [busy,saving]=useState(false);
  const toggle=(list:Tile[],tile:Tile)=>list.includes(tile)?list.filter(t=>t!==tile):[...list,tile];
  const rows=tileRows(draft,available);
  const save=async()=>{
    const {updateConfig,pushToast}=useAppStore.getState();
    saving(true);
    try { await updateConfig({desktopLayout:draft}); close(); }
    catch { pushToast('布局保存失败，请重试','error'); }
    finally { saving(false); }
  };
  return <Modal open title="自定义布局" subtitle="拖动卡片或用箭头调整顺序。相邻的半宽卡片会并排显示。" onClose={close} maxWidthClass="max-w-[600px]">
    <div className="flex gap-2 items-center mb-4">
      {Object.keys(presets).map(name=><button key={name} className="wb-btn-outline" onClick={()=>set(presets[name])}>{name}</button>)}
      <button className="ml-auto wb-btn-ghost" onClick={()=>set(layoutFor())}><RotateCcw size={14}/>恢复默认</button>
    </div>
    <div className="space-y-1.5">
      {draft.order.map((id,i)=>{
        const visible=!draft.hidden.includes(id);
        const name=tileNames[id];
        return <div key={id} data-tile={id} draggable className={'layout-item '+(target===id?'is-target':'')}
          onDragStart={e=>{e.dataTransfer.setData('text/plain',id);drag(id);}}
          onDragOver={e=>{if(dragging){e.preventDefault();over(id);}}}
          onDrop={e=>{e.preventDefault();if(dragging)set(moveTile(draft,dragging,id));drag(undefined);over(undefined);}}
          onDragEnd={()=>{drag(undefined);over(undefined);}}>
          <GripVertical size={16} className="text-txt-muted"/>
          <span className={'flex-1 '+(visible&&available[id]?'':'text-txt-muted')}>{name}</span>
          {!available[id] ? <small>模块未启用</small> : (['tasks','notes','charts'].includes(id)) &&
            <button title={'切换'+name+'宽度'} onClick={()=>set({...draft,half:toggle(draft.half,id)})}>{draft.half.includes(id)?'半宽':'整行'}</button>}
          <button title={'上移'+name} disabled={!i} onClick={()=>set(moveTile(draft,id,draft.order[i-1]))}><ArrowUp size={16}/></button>
          <button title={'下移'+name} disabled={i===draft.order.length-1} onClick={()=>set(moveTile(draft,id,draft.order[i+1]))}><ArrowDown size={16}/></button>
          <button title={(visible?'隐藏':'显示')+name} aria-pressed={visible} disabled={!available[id]}
            onClick={()=>set({...draft,hidden:toggle(draft.hidden,id)})}>{visible?<Eye size={16}/>:<EyeOff size={16}/>}</button>
        </div>;
      })}
    </div>
    <div className="flex items-center gap-2 mt-5">
      <span className="text-xs text-txt-secondary mr-auto">{rows.length?'共 '+rows.flat().length+' 张卡片，排成 '+rows.length+' 行':'至少保留一张可用卡片'}</span>
      <button className="wb-btn-outline" onClick={close}>取消</button>
      <button className="wb-btn-primary" disabled={!rows.length||busy} onClick={save}>保存布局</button>
    </div>
  </Modal>;
}
