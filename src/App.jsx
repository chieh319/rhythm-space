import { useState, useEffect, useRef, useCallback } from "react";

// ─── BILINGUAL COPY ───────────────────────────────────────────────────────────
const L = {
  morning:      ["早安", "Good morning"],
  afternoon:    ["午安", "Good afternoon"],
  evening:      ["晚安", "Good evening"],
  question:     ["你現在的節奏是？", "What rhythm are you in?"],
  fastLabel:    ["快速行動", "Fast"],
  fastDesc:     ["我有專注的時間", "I can focus briefly"],
  slowLabel:    ["慢速流動", "Slow Flow"],
  slowDesc:     ["生活正在流動", "Life is flowing"],
  freeLabel:    ["自由", "Free"],
  freeDesc:     ["我需要休息", "I want to rest"],
  fastTitle:    ["快速行動", "Fast Now"],
  fastSub:      ["小而清晰，立即可做。", "Small, clear, doable immediately."],
  slowTitle:    ["慢速流動", "Slow Flow"],
  slowSub:      ["無壓力的前進，隨時可暫停。", "Progress without pressure."],
  brewTitle:    ["醞釀中", "Brewing"],
  brewSub:      ["正在成形，快速出現時立即繼續。", "Taking shape — ready when Fast appears."],
  anyTime:      ["任何時間", "Any time"],
  kidFilter:    ["👶 親子", "Kid-friendly"],
  doneBtn:      ["完成", "Done ✓"],
  reopenBtn:    ["重新開啟", "Reopen"],
  editBtn:      ["編輯", "Edit"],
  deleteBtn:    ["刪除", "Delete"],
  deleteConfirm:["確認刪除？", "Delete this task?"],
  deleteYes:    ["刪除", "Yes, delete"],
  deleteNo:     ["取消", "Cancel"],
  sendBrew:     ["移至醞釀", "→ Brewing"],
  promFast:     ["移至快速", "→ Fast"],
  breakDown:    ["拆解步驟", "Break it down"],
  readyStat:    ["待辦", "ready"],
  doneStat:     ["已完成", "done"],
  minUnit:      ["分", "min"],
  captureBtn:   ["記錄", "Capture"],
  captureTitle: ["記錄想法", "Capture a thought"],
  editTitle:    ["編輯任務", "Edit task"],
  capturePH:    ["你在想什麼？ What's on your mind?"],
  titlePH:      ["任務標題… Task title…"],
  addBtn:       ["新增", "Add ↵"],
  saveBtn:      ["儲存", "Save"],
  typeFast:     ["⚡ 快速行動", "Fast"],
  typeSlow:     ["🌿 慢速流動", "Slow"],
  typeBrew:     ["☁️ 醞釀中", "Brewing"],
  backBtn:      ["← 返回", "back"],
  emptyFast:    ["沒有符合的快速任務", "No fast tasks · add one below"],
  emptySlow:    ["還沒有慢速任務", "Nothing here · capture a thought"],
  emptyBrew:    ["沒有醞釀中的任務", "Nothing brewing · send a task here"],
  freeHeading:  ["休息，也是前進。", "Rest is part of the work."],
  freeP1:       ["找個舒適的地方坐下。", "Sit somewhere comfortable."],
  freeP2:       ["讓思緒漫遊，不需要愧疚。", "Let the mind wander without guilt."],
  freeP3:       ["注意附近一件美麗的事物。", "Notice something beautiful nearby."],
  freeP4:       ["你現在不需要有生產力。", "You don't have to be productive right now."],
  addTag:       ["加標籤", "+ tag"],
  tagsLabel:    ["標籤", "Tags"],
  swipeDone:    ["完成", "Done"],
  swipeDel:     ["刪除", "Del"],
  resetBtn:     ["恢復預設", "Reset to defaults"],
  resetConfirm: ["確認恢復預設內容？", "Reset all tasks to defaults?"],
};

// ─── DEFAULT TAGS ─────────────────────────────────────────────────────────────
const DEFAULT_TAG_SUGGESTIONS = [
  "👶 kid friendly",
  "🔇 quiet time",
];

// ─── STORAGE KEY — ONE key, no fallbacks, no legacy aliases ──────────────────
const STORAGE_KEY = "rhythm_app_tasks";
const STORAGE_KEY_FREE = "rhythm_app_free";

// All old keys that may exist in the browser — cleared on reset
const LEGACY_KEYS = ["fsf_v5", "fsf_tasks", "fsf_freenotes_v2"];

// ─── createDefaultTasks — canonical default content ───────────────────────────
function createDefaultTasks() {
  return [
    { id:"f1", title:"運動 15' yoga/pilates",     type:"fast",    time:15, tags:[], substeps:[], status:"pending",     note:"" },
    { id:"f2", title:"打包一件商品",               type:"fast",    time:10, tags:[], substeps:[], status:"pending",     note:"" },
    { id:"f3", title:"記下一個工作專案的想法",      type:"fast",    time:5,  tags:[], substeps:[], status:"pending",     note:"" },
    { id:"s1", title:"烤餅乾",                    type:"slow",    time:30, tags:[], substeps:[], status:"pending",     note:"" },
    { id:"s2", title:"整理衣櫃的一個角落",          type:"slow",    time:20, tags:[], substeps:[], status:"pending",     note:"" },
    { id:"s3", title:"玩水彩（隨意畫就好）",        type:"slow",    time:30, tags:[], substeps:[], status:"pending",     note:"" },
    { id:"b1", title:"想像工作室的樣子",            type:"brewing", time:30, tags:[], substeps:[], status:"in-progress", note:"" },
    { id:"b2", title:"構思一份給媽媽的禮物",        type:"brewing", time:10, tags:[], substeps:[], status:"in-progress", note:"" },
  ];
}

function uid() { return Date.now().toString(36)+Math.random().toString(36).slice(2); }

// Read from the ONE canonical key only — no legacy fallbacks
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : createDefaultTasks();
  } catch {
    return createDefaultTasks();
  }
}
function persistTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// freeNotes — unlimited open text list
const DEFAULT_FREE_NOTES = [
  "閱讀（目前的書）  Reading — current book",
  "冥想（回到呼吸）  Meditation — return to breath",
  "伸展（感受身體）  Stretching — feel the body",
];
function loadFreeNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FREE);
    return raw ? JSON.parse(raw) : [...DEFAULT_FREE_NOTES];
  } catch { return [...DEFAULT_FREE_NOTES]; }
}
function persistFreeNotes(notes) {
  localStorage.setItem(STORAGE_KEY_FREE, JSON.stringify(notes));
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Noto+Serif+TC:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

/* ── GLOBAL: prevent iOS Safari auto-zoom on input focus ── */
/* Any input/select/textarea under 16px triggers zoom — this stops it globally */
input, textarea, select {
  font-size: 16px !important;
  -webkit-text-size-adjust: 100%;
}
/* Override back down only where we explicitly want smaller display text
   (buttons, labels, chips) — those are never focusable inputs so safe to leave */
:root{
  --sand:#F6F1EA; --warm:#EDE6D6; --clay:#C5A87E;
  --ember:#C4826A; --moss:#7A9E7E; --dusk:#7B8FA1;
  --plum:#8878B4; --rose:#C47A7A; --ink:#2B2926;
  --soft:#7A7468; --subtle:#C0B9AE;
  --fast-bg:#FDF6EE; --slow-bg:#EFF4EF; --brew-bg:#EEF1F6;
  --nav-h:60px; --safe-b:env(safe-area-inset-bottom,0px);
  --safe-t:env(safe-area-inset-top,0px);
  --cap-strip:52px;
  --bottom-total:calc(var(--nav-h) + var(--cap-strip) + var(--safe-b));
}
html,body{height:100%;-webkit-text-size-adjust:100%}
body{font-family:'DM Sans',sans-serif;background:var(--sand);color:var(--ink);min-height:100vh;overflow-x:hidden}
#root{max-width:430px;margin:0 auto;min-height:100vh;position:relative}

/* ── SCREEN ── */
.screen{min-height:100vh;display:flex;flex-direction:column;padding-bottom:var(--bottom-total);animation:fadeUp .32s ease both}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.scr-head{padding:calc(var(--safe-t) + 48px) 22px 18px}
.back-btn{background:none;border:none;cursor:pointer;color:var(--soft);font-family:'DM Sans',sans-serif;font-size:12px;display:flex;align-items:center;gap:5px;padding:4px 0 14px;transition:color .2s;-webkit-tap-highlight-color:transparent}
.back-btn:hover{color:var(--ink)}
.scr-title{font-family:'Noto Serif TC','Playfair Display',serif;font-size:24px;font-weight:400;line-height:1.2}
.scr-title em{font-style:italic;opacity:.7}
.scr-sub{color:var(--soft);font-size:12px;font-weight:300;margin-top:7px;line-height:1.6}

/* ── HOME ── */
.home-screen{background:var(--sand);justify-content:center;align-items:center;padding-bottom:calc(var(--nav-h)+var(--safe-b)+16px)}
.home-inner{padding:0 24px;width:100%}

/* Brand header */
.home-brand{
  text-align:center;margin-bottom:28px;
  padding-top:calc(var(--safe-t) + 40px);
}
.home-brand-name{
  font-family:'Noto Serif TC','Playfair Display',serif;
  font-size:17px;font-weight:400;letter-spacing:.04em;
  color:var(--clay);display:block;
}
.home-brand-by{
  font-family:'DM Sans',sans-serif;
  font-size:10.5px;font-weight:300;letter-spacing:.12em;
  text-transform:uppercase;color:var(--subtle);
  display:block;margin-top:4px;
}

/* Hero copy */
.home-hero{
  text-align:center;margin-bottom:32px;
  padding:0 4px;
}
.home-hero-lead{
  font-family:'Noto Serif TC','Playfair Display',serif;
  font-size:22px;font-weight:400;font-style:italic;
  color:var(--ink);line-height:1.3;
  display:block;margin-bottom:16px;
}
.home-hero-body{
  font-family:'DM Sans',sans-serif;
  font-size:13px;font-weight:300;
  color:var(--soft);line-height:1.85;
  letter-spacing:.01em;
}
.home-hero-body em{
  display:block;font-style:normal;
  color:var(--subtle);font-size:12px;
  margin-top:10px;
}

/* Question prompt — kept but smaller now */
.home-q{font-family:'Noto Serif TC','Playfair Display',serif;font-size:13px;font-weight:400;color:var(--soft);text-align:center;margin-bottom:14px;letter-spacing:.02em}

/* Reset button — subtle, at bottom of home */
.reset-btn{
  display:block;margin:22px auto 0;
  background:none;border:none;cursor:pointer;
  font-family:'DM Sans',sans-serif;font-size:11px;
  color:var(--subtle);letter-spacing:.04em;
  padding:6px 12px;border-radius:8px;
  transition:color .2s,background .2s;
  -webkit-tap-highlight-color:transparent;
}
.reset-btn:hover{color:var(--soft);background:rgba(0,0,0,.04)}
.state-cards{display:flex;flex-direction:column;gap:10px}
.state-card{border:none;border-radius:18px;padding:17px 18px;cursor:pointer;text-align:left;transition:transform .2s,box-shadow .2s;display:flex;align-items:center;gap:14px;-webkit-tap-highlight-color:transparent}
.state-card:active{transform:scale(.975)}
.state-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.07)}
.state-card.fast{background:linear-gradient(135deg,#FDF6EE,#FAE9D8)}
.state-card.slow{background:linear-gradient(135deg,#EFF4EF,#D8EAD8)}
.state-card.free{background:linear-gradient(135deg,#F0EDF8,#E3DDF2)}
.scard-icon{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.fast .scard-icon{background:rgba(196,130,106,.13)}
.slow .scard-icon{background:rgba(122,158,126,.13)}
.free .scard-icon{background:rgba(136,120,180,.13)}
.scard-body{flex:1;min-width:0}
.scard-label{font-family:'Noto Serif TC','Playfair Display',serif;font-size:16.5px;font-weight:500;display:block;line-height:1.1}
.scard-label-en{font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.45;font-family:'DM Sans',sans-serif;display:block;margin-top:2px}
.fast .scard-label{color:var(--ember)}
.slow .scard-label{color:var(--moss)}
.free .scard-label{color:var(--plum)}
.scard-desc{font-size:11.5px;color:var(--soft);font-weight:300;margin-top:4px;line-height:1.4}
.scard-desc-en{display:block;font-size:10.5px;opacity:.7;margin-top:1px}
.scard-arrow{margin-left:auto;color:var(--subtle);font-size:17px}

/* ── STAT ── */
.stat-row{display:flex;gap:18px;margin:0 20px 14px;background:rgba(255,255,255,.4);border-radius:13px;padding:10px 14px}
.stat-item{display:flex;flex-direction:column;gap:1px}
.stat-num{font-family:'Playfair Display',serif;font-size:20px;color:var(--ink)}
.stat-lbl{font-size:9.5px;color:var(--soft);line-height:1.4}

/* ── FILTER CHIPS ── */
.chip-row{display:flex;gap:6px;padding:0 18px 12px;overflow-x:auto;scrollbar-width:none}
.chip-row::-webkit-scrollbar{display:none}
.chip{border:1.5px solid transparent;border-radius:16px;padding:5px 12px;font-family:'DM Sans',sans-serif;font-size:11.5px;cursor:pointer;white-space:nowrap;transition:all .16s;flex-shrink:0;background:rgba(255,255,255,.5);color:var(--soft);-webkit-tap-highlight-color:transparent}
.chip:active{transform:scale(.95)}
.chip.on-fast{background:var(--ember);color:#fff;border-color:var(--ember)}
.chip.on-slow{background:var(--moss);color:#fff;border-color:var(--moss)}
.chip.on-brew{background:var(--dusk);color:#fff;border-color:var(--dusk)}
.chip-label{display:flex;flex-direction:column;gap:0;line-height:1.15}
.chip-label .cz{font-size:11.5px}
.chip-label .ce{font-size:9px;opacity:.7;letter-spacing:.04em}
.toggle-row{display:flex;gap:6px;padding:0 18px 12px;flex-wrap:wrap}
.tog{border-radius:8px;padding:5px 11px;font-size:11px;cursor:pointer;border:1.5px solid rgba(0,0,0,.09);background:rgba(255,255,255,.42);color:var(--soft);transition:all .16s;-webkit-tap-highlight-color:transparent}
.tog.on{background:#fff;border-color:var(--clay);color:var(--ink)}

/* ── TASK LIST ── */
.task-list{padding:0 12px;display:flex;flex-direction:column;gap:8px}

/* ── SWIPEABLE WRAPPER ── */
.swipe-wrap{position:relative;border-radius:15px;overflow:hidden;flex-shrink:0}
.swipe-bg{
  position:absolute;inset:0;display:flex;align-items:center;
  border-radius:15px;pointer-events:none;
}
.swipe-done-bg{background:var(--moss);justify-content:flex-start;padding-left:18px}
.swipe-del-bg{background:var(--rose);justify-content:flex-end;padding-right:18px}
.swipe-label{color:#fff;font-size:11px;font-weight:500;display:flex;flex-direction:column;align-items:center;gap:2px;letter-spacing:.04em}
.swipe-label span:first-child{font-size:15px}
.swipe-inner{
  position:relative;z-index:1;
  transition:transform .25s cubic-bezier(.25,.46,.45,.94);
  will-change:transform;
  border-radius:15px;
  touch-action:pan-y;
}

/* ── TASK CARD ── */
.tcard{
  background:rgba(255,255,255,.68);border-radius:15px;
  padding:13px 14px;display:flex;align-items:flex-start;gap:11px;
  cursor:pointer;transition:background .2s,box-shadow .2s;
  border:1.5px solid transparent;
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  -webkit-tap-highlight-color:transparent;
  user-select:none;
}
.tcard:hover{background:rgba(255,255,255,.92);box-shadow:0 4px 16px rgba(0,0,0,.05)}
.tcard.faded{opacity:.42}
.tcard.sel-fast{border-color:var(--ember);background:rgba(255,255,255,.96)}
.tcard.sel-slow{border-color:var(--moss);background:rgba(255,255,255,.96)}
.tcard.sel-brew{border-color:var(--dusk);background:rgba(255,255,255,.96)}
.tchk{width:20px;height:20px;border-radius:50%;border:1.5px solid var(--clay);flex-shrink:0;display:flex;align-items:center;justify-content:center;margin-top:1px;transition:all .18s;background:transparent;cursor:pointer}
.tchk:hover{transform:scale(1.08)}
.tchk.done-fast{background:var(--ember);border-color:var(--ember)}
.tchk.done-slow{background:var(--moss);border-color:var(--moss)}
.tchk.done-brew{background:var(--dusk);border-color:var(--dusk)}
.tbody{flex:1;min-width:0}
.ttitle{font-size:14px;font-weight:400;line-height:1.45;color:var(--ink)}
.ttitle.struck{text-decoration:line-through;color:var(--soft)}

/* ── TASK TAGS ── */
.tmeta{display:flex;gap:5px;margin-top:5px;flex-wrap:wrap;align-items:center}
.mtag{font-size:10px;color:var(--soft);background:rgba(0,0,0,.05);border-radius:6px;padding:2px 6px;white-space:nowrap}
.mtag.t-fast{color:var(--ember);background:rgba(196,130,106,.1)}
.mtag.t-slow{color:var(--moss);background:rgba(122,158,126,.1)}
.mtag.t-brew{color:var(--dusk);background:rgba(123,143,161,.1)}
.mtag.t-custom{color:var(--soft);background:rgba(0,0,0,.05)}

/* ── EXPAND PANEL ── */
.texpand{padding:10px 0 0;border-top:1px solid rgba(0,0,0,.06);margin-top:10px;display:flex;flex-direction:column;gap:9px}
.tnote{font-size:12px;color:var(--soft);font-style:italic;line-height:1.5}
.bd-title{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:var(--clay);margin-bottom:5px;font-weight:500}
.bd-list{list-style:none;display:flex;flex-direction:column;gap:4px}
.bd-item{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink)}
.bd-dot{width:4px;height:4px;border-radius:50%;background:var(--clay);flex-shrink:0}
.act-row{display:flex;gap:6px;flex-wrap:wrap}
.abtn{border:none;border-radius:8px;padding:7px 12px;font-family:'DM Sans',sans-serif;font-size:11.5px;font-weight:500;cursor:pointer;transition:all .16s;-webkit-tap-highlight-color:transparent;display:flex;flex-direction:column;gap:0;line-height:1.25}
.abtn .az{font-size:11.5px}
.abtn .ae{font-size:9px;opacity:.7}
.abtn.p-fast{background:var(--ember);color:#fff}
.abtn.p-slow{background:var(--moss);color:#fff}
.abtn.p-brew{background:var(--dusk);color:#fff}
.abtn.sec{background:rgba(0,0,0,.06);color:var(--soft)}
.abtn.danger{background:rgba(196,122,122,.12);color:var(--rose)}
.abtn:hover{filter:brightness(.92)}

/* ── TAG EDITOR (inline) ── */
.tag-editor{display:flex;flex-direction:column;gap:8px;padding-top:8px}
.tag-editor-label{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:var(--clay);font-weight:500}
.tag-pills{display:flex;flex-wrap:wrap;gap:5px}
.tpill{
  border:1.5px solid transparent;border-radius:12px;padding:4px 10px;
  font-size:11px;cursor:pointer;transition:all .15s;white-space:nowrap;
  background:rgba(0,0,0,.05);color:var(--soft);
  -webkit-tap-highlight-color:transparent;
}
.tpill.active-tag{background:var(--ink);color:#fff;border-color:var(--ink)}
.tpill.add-pill{border:1.5px dashed var(--subtle);background:transparent;color:var(--subtle)}
.tpill.add-pill:hover{border-color:var(--clay);color:var(--clay)}
.tag-input-row{display:flex;gap:6px}
.tag-input{
  border:1.5px solid rgba(0,0,0,.1);border-radius:10px;
  padding:6px 10px;font-family:'DM Sans',sans-serif;font-size:16px;
  background:#fff;color:var(--ink);outline:none;flex:1;
  transition:border-color .18s;
}
.tag-input:focus{border-color:var(--clay)}
.tag-input-btn{
  background:var(--clay);color:#fff;border:none;border-radius:10px;
  padding:6px 12px;font-size:12px;font-weight:500;cursor:pointer;
  -webkit-tap-highlight-color:transparent;flex-shrink:0;
}

/* ── DELETE CONFIRM ── */
.del-confirm{
  background:rgba(196,122,122,.1);border-radius:10px;
  padding:10px 12px;display:flex;align-items:center;
  justify-content:space-between;gap:8px;
}
.del-confirm-text{font-size:12px;color:var(--rose)}
.del-confirm-text span{display:block;font-size:10px;color:var(--soft);margin-top:2px}
.del-btns{display:flex;gap:6px;flex-shrink:0}
.del-yes{background:var(--rose);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:11.5px;font-weight:500;cursor:pointer;-webkit-tap-highlight-color:transparent}
.del-no{background:rgba(0,0,0,.06);color:var(--soft);border:none;border-radius:8px;padding:6px 12px;font-size:11.5px;cursor:pointer;-webkit-tap-highlight-color:transparent}

/* ── PULSE DOT ── */
.pdot{width:6px;height:6px;border-radius:50%;background:var(--dusk);display:inline-block;margin-right:5px;animation:pdot 2.5s ease-in-out infinite}
@keyframes pdot{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.25)}}

/* ── EMPTY ── */
.empty{text-align:center;padding:36px 20px;color:var(--soft);font-size:13px;font-weight:300;line-height:1.7}
.empty-icon{font-size:28px;margin-bottom:10px}

/* ── SCREEN-LEVEL ADD BUTTON ── */
.screen-add-btn{
  background:none;border:1.5px dashed var(--subtle);border-radius:12px;
  padding:10px 16px;font-family:'DM Sans',sans-serif;font-size:13px;
  font-weight:400;cursor:pointer;width:100%;text-align:left;
  color:var(--soft);transition:all .18s;
  -webkit-tap-highlight-color:transparent;
  margin-top:2px;
}
.screen-add-btn:hover,.screen-add-btn:active{background:rgba(255,255,255,.6)}
.screen-add-btn.ember:hover{border-color:var(--ember);color:var(--ember)}
.screen-add-btn.moss:hover{border-color:var(--moss);color:var(--moss)}
.screen-add-btn.dusk:hover{border-color:var(--dusk);color:var(--dusk)}

/* ── BOTTOM BAR ── */
.bottom-bar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:200;display:flex;flex-direction:column;pointer-events:none}
.cap-strip{pointer-events:all;display:flex;justify-content:center;align-items:center;padding:6px 0 4px;background:linear-gradient(to bottom,transparent,rgba(246,241,234,.84) 60%)}
.cap-btn{background:var(--ink);color:#fff;border:none;border-radius:22px;padding:10px 24px;font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:500;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0;box-shadow:0 5px 22px rgba(43,41,38,.22);transition:all .18s;-webkit-tap-highlight-color:transparent;line-height:1.25}
.cap-btn .cbz{font-size:13.5px}
.cap-btn .cbe{font-size:9.5px;opacity:.65;letter-spacing:.06em;text-transform:uppercase}
.cap-btn:hover{transform:translateY(-2px);box-shadow:0 9px 28px rgba(43,41,38,.26)}
.cap-btn:active{transform:scale(.96)}
.bottom-nav{pointer-events:all;background:rgba(246,241,234,.95);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:1px solid rgba(0,0,0,.07);display:flex;justify-content:space-around;align-items:center;padding:6px 0;padding-bottom:calc(6px + var(--safe-b));height:var(--nav-h)}
.nav-btn{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:none;cursor:pointer;padding:4px 14px;border-radius:10px;transition:all .16s;color:var(--subtle);-webkit-tap-highlight-color:transparent;min-width:58px}
.nav-btn.active{color:var(--ink)}
.nav-icon{font-size:18px;line-height:1}
.nav-lbl{font-size:9px;line-height:1.25;text-align:center;white-space:pre-line}
.nav-lbl .nz{display:block;font-size:9.5px}
.nav-lbl .ne{display:block;font-size:8.5px;opacity:.7;letter-spacing:.03em}

/* ── MODAL (capture + edit) ── */
.overlay{position:fixed;inset:0;background:rgba(43,41,38,.38);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:500;display:flex;align-items:flex-end;animation:fadeIn .18s ease}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.modal{width:100%;max-width:430px;margin:0 auto;background:var(--sand);border-radius:22px 22px 0 0;padding:18px 20px calc(22px + var(--safe-b));animation:slideUp .28s cubic-bezier(.34,1.4,.64,1);display:flex;flex-direction:column;gap:13px;max-height:90vh;overflow-y:auto}
@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
.modal-handle{width:32px;height:3.5px;border-radius:2px;background:rgba(0,0,0,.1);margin:0 auto 4px;flex-shrink:0}
.modal-head-zh{font-family:'Noto Serif TC','Playfair Display',serif;font-size:18px;font-weight:400}
.modal-head-en{font-family:'DM Sans',sans-serif;font-size:11.5px;color:var(--soft);font-weight:300;letter-spacing:.03em;margin-top:1px}
.minput{border:1.5px solid rgba(0,0,0,.1);border-radius:12px;padding:12px 14px;font-family:'DM Sans',sans-serif;font-size:16px;background:#fff;color:var(--ink);width:100%;outline:none;transition:border-color .18s;resize:none}
.minput:focus{border-color:var(--clay)}
.mrow{display:flex;gap:8px}
.msel{border:1.5px solid rgba(0,0,0,.1);border-radius:10px;padding:8px 10px;font-family:'DM Sans',sans-serif;font-size:16px;background:#fff;color:var(--ink);outline:none;cursor:pointer;flex:1;min-width:0;transition:border-color .18s;appearance:none;-webkit-appearance:none}
.msel:focus{border-color:var(--clay)}
.msubmit{background:var(--ink);color:#fff;border:none;border-radius:12px;padding:13px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;cursor:pointer;width:100%;display:flex;flex-direction:column;align-items:center;gap:0;transition:all .18s;-webkit-tap-highlight-color:transparent;line-height:1.25}
.msubmit:hover{background:#1a1814}
.bd-prev{background:rgba(255,255,255,.55);border-radius:11px;padding:10px 13px}
.modal-section-label{font-size:10px;text-transform:uppercase;letter-spacing:.13em;color:var(--clay);font-weight:500;margin-bottom:-4px}
/* Type badge shown when adding from a specific context screen */
.mtype-badge{
  flex:1;border:1.5px solid rgba(0,0,0,.08);border-radius:10px;
  padding:8px 12px;font-family:'DM Sans',sans-serif;font-size:13px;
  background:rgba(255,255,255,.5);color:var(--soft);
  display:flex;align-items:center;
}

/* ── SUBSTEP EDITOR ── */
.substep-section{display:flex;flex-direction:column;gap:6px}
.substep-label{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:var(--clay);font-weight:500}
.substep-list{display:flex;flex-direction:column;gap:4px}
.substep-row{display:flex;align-items:center;gap:8px}
.substep-chk{
  width:16px;height:16px;border-radius:4px;
  border:1.5px solid var(--subtle);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  cursor:pointer;transition:all .15s;background:transparent;
  -webkit-tap-highlight-color:transparent;
}
.substep-chk.checked{background:var(--moss);border-color:var(--moss)}
.substep-text{
  flex:1;font-size:16px;color:var(--ink);line-height:1.4;
  border:none;background:transparent;outline:none;
  font-family:'DM Sans',sans-serif;padding:2px 0;
  border-bottom:1px solid transparent;transition:border-color .15s;
}
.substep-text:focus{border-bottom-color:var(--clay)}
.substep-text.done-step{text-decoration:line-through;color:var(--subtle)}
.substep-del{
  background:none;border:none;cursor:pointer;
  color:var(--subtle);font-size:14px;padding:2px 4px;
  line-height:1;transition:color .15s;flex-shrink:0;
  -webkit-tap-highlight-color:transparent;
}
.substep-del:hover{color:var(--rose)}
.substep-add-row{display:flex;align-items:center;gap:8px;padding-top:2px}
.substep-add-input{
  flex:1;border:none;border-bottom:1.5px dashed var(--subtle);
  background:transparent;outline:none;
  font-family:'DM Sans',sans-serif;font-size:16px;
  color:var(--ink);padding:3px 0;transition:border-color .15s;
}
.substep-add-input:focus{border-bottom-color:var(--clay)}
.substep-add-input::placeholder{color:var(--subtle)}
.substep-add-btn{
  background:none;border:none;cursor:pointer;
  color:var(--clay);font-size:18px;line-height:1;padding:0 2px;
  -webkit-tap-highlight-color:transparent;
}

/* ── FREE NOTES SCREEN ── */
.free-screen{
  background:linear-gradient(155deg,#F6F1EA,#EDE6D6);
  padding-top:calc(var(--safe-t)+0px);
  padding-bottom:calc(var(--nav-h)+var(--safe-b)+20px);
  min-height:100vh; display:flex; flex-direction:column;
}
.free-head{padding:calc(var(--safe-t)+48px) 22px 18px}
.free-title-row{display:flex;align-items:baseline;gap:10px;margin-bottom:6px}
.free-main-title{font-family:'Noto Serif TC','Playfair Display',serif;font-size:24px;font-weight:400;font-style:italic;color:var(--ink)}
.free-en-sub{font-size:12px;color:var(--soft);font-weight:300}
.free-notes-list{
  padding:0 14px;
  display:flex;flex-direction:column;gap:10px;
}
.free-note-card{
  background:rgba(255,255,255,.52);
  border-radius:14px;
  padding:14px 16px;
  display:flex;align-items:flex-start;gap:10px;
  transition:background .2s;
  position:relative;
}
.free-note-card:focus-within{background:rgba(255,255,255,.82)}
.free-note-num{
  font-family:'Playfair Display',serif;
  font-size:16px;color:var(--subtle);
  flex-shrink:0;line-height:1.5;margin-top:1px;
  user-select:none;
}
.free-note-input{
  flex:1;border:none;background:transparent;outline:none;
  font-family:'DM Sans',sans-serif;font-size:16px;
  color:var(--ink);line-height:1.6;resize:none;
  min-height:24px;font-weight:300;
}
.free-note-input::placeholder{color:var(--subtle);font-style:italic}
.free-note-del{
  background:none;border:none;cursor:pointer;
  color:var(--subtle);font-size:16px;line-height:1;
  padding:2px 0 2px 4px;flex-shrink:0;
  opacity:0;transition:opacity .15s,color .15s;
  -webkit-tap-highlight-color:transparent;
}
.free-note-card:focus-within .free-note-del,
.free-note-card:hover .free-note-del{ opacity:1; }
.free-note-del:hover{ color:var(--rose); }
/* Add-new row at the bottom of free list */
.free-add-row{
  display:flex;align-items:center;gap:10px;
  padding:12px 16px;
  background:rgba(255,255,255,.3);
  border-radius:14px;
  border:1.5px dashed var(--subtle);
  cursor:text;
  transition:background .2s,border-color .2s;
}
.free-add-row:focus-within{
  background:rgba(255,255,255,.7);
  border-color:var(--clay);
}
.free-add-icon{ color:var(--subtle);font-size:18px;flex-shrink:0;line-height:1;user-select:none; }
.free-add-input{
  flex:1;border:none;background:transparent;outline:none;
  font-family:'DM Sans',sans-serif;font-size:16px;
  color:var(--ink);font-weight:300;
}
.free-add-input::placeholder{color:var(--subtle);font-style:italic}
`;  // ← close CSS template literal

// ─── ICONS ────────────────────────────────────────────────────────────────────
function Chk() {
  return <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 3.5 3.5 6.5 9 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

// ─── ACTION BUTTON ────────────────────────────────────────────────────────────
function ABtn({ zh, en, cls, onClick }) {
  return (
    <button className={`abtn ${cls}`} onClick={onClick}>
      <span className="az">{zh}</span>
      {en && <span className="ae">{en}</span>}
    </button>
  );
}

// ─── TAG EDITOR COMPONENT ────────────────────────────────────────────────────
function TagEditor({ tags, onChange, allTags }) {
  const [showInput, setShowInput] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef(null);

  // Only the 2 defaults + any tags the user has already created across tasks
  const suggestions = [...new Set([...DEFAULT_TAG_SUGGESTIONS, ...allTags])];

  function toggleTag(tag) {
    if (tags.includes(tag)) onChange(tags.filter(t => t !== tag));
    else onChange([...tags, tag]);
  }

  function addCustom() {
    const v = inputVal.trim();
    if (!v) return;
    if (!tags.includes(v)) onChange([...tags, v]);
    setInputVal("");
    setShowInput(false);
  }

  return (
    <div className="tag-editor" onClick={e => e.stopPropagation()}>
      <div className="tag-editor-label">{L.tagsLabel[0]}  {L.tagsLabel[1]}</div>
      <div className="tag-pills">
        {suggestions.map(s => (
          <button
            key={s}
            className={`tpill ${tags.includes(s) ? "active-tag" : ""}`}
            onClick={() => toggleTag(s)}
          >{s}</button>
        ))}
        {/* Show active custom tags not in suggestions */}
        {tags.filter(t => !suggestions.includes(t)).map(t => (
          <button key={t} className="tpill active-tag" onClick={() => toggleTag(t)}>{t} ×</button>
        ))}
        <button
          className="tpill add-pill"
          onClick={() => { setShowInput(v => !v); setTimeout(() => inputRef.current?.focus(), 60); }}
        >{L.addTag[0]}</button>
      </div>
      {showInput && (
        <div className="tag-input-row">
          <input
            ref={inputRef}
            className="tag-input"
            placeholder="new tag…"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") addCustom(); if (e.key === "Escape") setShowInput(false); }}
          />
          <button className="tag-input-btn" onClick={addCustom}>+</button>
        </div>
      )}
    </div>
  );
}

// ─── SUBSTEP EDITOR ──────────────────────────────────────────────────────────
// Inline per-task checklist. Each substep has its own checkbox + editable text.
function SubstepEditor({ substeps = [], onChange }) {
  const [addText, setAddText] = useState("");
  const addRef = useRef(null);

  function toggleStep(id) {
    onChange(substeps.map(s => s.id === id ? {...s, completed: !s.completed} : s));
  }

  function editText(id, text) {
    onChange(substeps.map(s => s.id === id ? {...s, text} : s));
  }

  function deleteStep(id) {
    onChange(substeps.filter(s => s.id !== id));
  }

  function addStep() {
    const v = addText.trim();
    if (!v) return;
    onChange([...substeps, { id: uid(), text: v, completed: false }]);
    setAddText("");
    // keep focus for rapid entry
    setTimeout(() => addRef.current?.focus(), 30);
  }

  return (
    <div className="substep-section" onClick={e => e.stopPropagation()}>
      <div className="substep-label">✦ {L.breakDown[0]}  {L.breakDown[1]}</div>

      {substeps.length > 0 && (
        <div className="substep-list">
          {substeps.map(step => (
            <div key={step.id} className="substep-row">
              <button
                className={`substep-chk ${step.completed ? "checked" : ""}`}
                onClick={() => toggleStep(step.id)}
              >
                {step.completed && <svg width="8" height="7" viewBox="0 0 8 7" fill="none"><path d="M1 3 3 5.5 7 1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </button>
              <input
                className={`substep-text ${step.completed ? "done-step" : ""}`}
                value={step.text}
                onChange={e => editText(step.id, e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addRef.current?.focus(); } }}
              />
              <button className="substep-del" onClick={() => deleteStep(step.id)}>×</button>
            </div>
          ))}
        </div>
      )}

      {/* Add new substep */}
      <div className="substep-add-row">
        <input
          ref={addRef}
          className="substep-add-input"
          placeholder="+ add a step…"
          value={addText}
          onChange={e => setAddText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addStep(); } }}
        />
        {addText.trim() && (
          <button className="substep-add-btn" onClick={addStep}>↵</button>
        )}
      </div>
    </div>
  );
}
function SwipeableCard({ children, onSwipeRight, onSwipeLeft }) {
  const startX = useRef(null);
  const startY = useRef(null);
  const [offset, setOffset] = useState(0);
  const [locked, setLocked] = useState(false); // lock axis once determined
  const THRESHOLD = 72;

  function onTouchStart(e) {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    setLocked(false);
  }

  function onTouchMove(e) {
    if (startX.current === null) return;
    const dx = e.touches[0].clientX - startX.current;
    const dy = e.touches[0].clientY - startY.current;
    // If mostly vertical, don't hijack scroll
    if (!locked && Math.abs(dy) > Math.abs(dx)) { startX.current = null; return; }
    setLocked(true);
    setOffset(Math.max(-110, Math.min(110, dx)));
  }

  function onTouchEnd() {
    if (offset > THRESHOLD) {
      setOffset(0);
      onSwipeRight?.();
    } else if (offset < -THRESHOLD) {
      setOffset(0);
      onSwipeLeft?.();   // calls onDelete(id) directly — no secondary confirm needed
    } else {
      setOffset(0);
    }
    startX.current = null;
    setLocked(false);
  }

  const showDone = offset > 24;
  const showDel  = offset < -24;

  return (
    <div className="swipe-wrap">
      {showDone && (
        <div className="swipe-bg swipe-done-bg">
          <div className="swipe-label"><span>✓</span><span>{L.swipeDone[0]}</span></div>
        </div>
      )}
      {showDel && (
        <div className="swipe-bg swipe-del-bg">
          <div className="swipe-label"><span>✕</span><span>{L.swipeDel[0]}</span></div>
        </div>
      )}
      <div
        className="swipe-inner"
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {children}
      </div>
    </div>
  );
}

// ─── TASK CARD ────────────────────────────────────────────────────────────────
function TaskCard({ task, accent, onToggle, onBrew, onDelete, onUpdate, canBrew, allTags }) {
  const [open, setOpen]           = useState(false);
  const [showDelConfirm, setShowDelConfirm] = useState(false);
  const done = task.status === "done";

  function handleDelete(e) {
    e.stopPropagation();
    setShowDelConfirm(true);
  }

  function confirmDelete(e) {
    e.stopPropagation();
    onDelete(task.id);
  }

  function cancelDelete(e) {
    e.stopPropagation();
    setShowDelConfirm(false);
  }

  return (
    <SwipeableCard
      onSwipeRight={() => onToggle(task.id)}
      onSwipeLeft={() => onDelete(task.id)}
    >
      <div
        className={`tcard ${done ? "faded" : ""} ${open ? `sel-${accent}` : ""}`}
        onClick={() => { setOpen(o => !o); setShowDelConfirm(false); }}
      >
        {/* Check button */}
        <button
          className={`tchk ${done ? `done-${accent}` : ""}`}
          onClick={e => { e.stopPropagation(); onToggle(task.id); }}
        >{done && <Chk/>}</button>

        <div className="tbody">
          <div className={`ttitle ${done ? "struck" : ""}`}>{task.title}</div>

          {/* Tags row */}
          <div className="tmeta">
            <span className={`mtag t-${accent}`}>{task.time}{L.minUnit[0]}</span>
            {(task.tags || []).map(tag => (
              <span key={tag} className="mtag t-custom">{tag}</span>
            ))}
          </div>

          {/* Expanded panel */}
          {open && (
            <div className="texpand" onClick={e => e.stopPropagation()}>
              {task.note && <div className="tnote">"{task.note}"</div>}

              {/* Editable substep checklist */}
              <SubstepEditor
                substeps={task.substeps || []}
                onChange={steps => onUpdate(task.id, { substeps: steps })}
              />

              {/* Tag editor */}
              <TagEditor
                tags={task.tags || []}
                onChange={newTags => onUpdate(task.id, { tags: newTags })}
                allTags={allTags}
              />

              {/* Action buttons */}
              {!showDelConfirm ? (
                <div className="act-row">
                  <ABtn
                    zh={done ? L.reopenBtn[0] : L.doneBtn[0]}
                    en={done ? L.reopenBtn[1] : L.doneBtn[1]}
                    cls={`p-${accent}`}
                    onClick={() => onToggle(task.id)}
                  />
                  {canBrew && !done && (
                    <ABtn zh={L.sendBrew[0]} en={L.sendBrew[1]} cls="sec" onClick={() => onBrew(task.id)}/>
                  )}
                  <ABtn zh={L.deleteBtn[0]} en={L.deleteBtn[1]} cls="danger" onClick={handleDelete}/>
                </div>
              ) : (
                <div className="del-confirm">
                  <div className="del-confirm-text">
                    {L.deleteConfirm[0]}
                    <span>{L.deleteConfirm[1]}</span>
                  </div>
                  <div className="del-btns">
                    <button className="del-no" onClick={cancelDelete}>{L.deleteNo[0]}</button>
                    <button className="del-yes" onClick={confirmDelete}>{L.deleteYes[0]}</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SwipeableCard>
  );
}

// ─── BREW CARD ────────────────────────────────────────────────────────────────
function BrewCard({ task, onToggle, onPromote, onDelete, onUpdate, allTags }) {
  const [open, setOpen] = useState(false);
  const [showDelConfirm, setShowDelConfirm] = useState(false);
  const done = task.status === "done";

  return (
    <SwipeableCard
      onSwipeRight={() => onToggle(task.id)}
      onSwipeLeft={() => onDelete(task.id)}
    >
      <div
        className={`tcard ${done ? "faded" : ""} ${open ? "sel-brew" : ""}`}
        onClick={() => { setOpen(o => !o); setShowDelConfirm(false); }}
      >
        <button
          className={`tchk ${done ? "done-brew" : ""}`}
          onClick={e => { e.stopPropagation(); onToggle(task.id); }}
        >{done && <Chk/>}</button>

        <div className="tbody">
          <div className={`ttitle ${done ? "struck" : ""}`}>{task.title}</div>
          <div className="tmeta">
            <span className="mtag t-brew">{task.time}{L.minUnit[0]}</span>
            {(task.tags || []).map(tag => (
              <span key={tag} className="mtag t-custom">{tag}</span>
            ))}
          </div>

          {open && (
            <div className="texpand" onClick={e => e.stopPropagation()}>
              {task.note && <div className="tnote">"{task.note}"</div>}

              <SubstepEditor
                substeps={task.substeps || []}
                onChange={steps => onUpdate(task.id, { substeps: steps })}
              />

              <TagEditor
                tags={task.tags || []}
                onChange={newTags => onUpdate(task.id, { tags: newTags })}
                allTags={allTags}
              />

              {!showDelConfirm ? (
                <div className="act-row">
                  <ABtn zh={L.promFast[0]} en={L.promFast[1]} cls="p-brew" onClick={() => onPromote(task.id)}/>
                  <ABtn zh={done ? L.reopenBtn[0] : L.doneBtn[0]} en={done ? L.reopenBtn[1] : L.doneBtn[1]} cls="sec" onClick={() => onToggle(task.id)}/>
                  <ABtn zh={L.deleteBtn[0]} en={L.deleteBtn[1]} cls="danger" onClick={e => { e.stopPropagation(); setShowDelConfirm(true); }}/>
                </div>
              ) : (
                <div className="del-confirm">
                  <div className="del-confirm-text">
                    {L.deleteConfirm[0]}
                    <span>{L.deleteConfirm[1]}</span>
                  </div>
                  <div className="del-btns">
                    <button className="del-no" onClick={e => { e.stopPropagation(); setShowDelConfirm(false); }}>{L.deleteNo[0]}</button>
                    <button className="del-yes" onClick={e => { e.stopPropagation(); onDelete(task.id); }}>{L.deleteYes[0]}</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SwipeableCard>
  );
}

// ─── TASK FORM (shared by Capture + Add-in-context) ──────────────────────────
// defaultType: if provided, the type is pre-set and hidden (context-aware add)
function TaskForm({ initial, onSubmit, onClose, isEdit = false, defaultType = null }) {
  const [title,    setTitle]    = useState(initial?.title    || "");
  const [type,     setType]     = useState(initial?.type     || defaultType || "fast");
  const [time,     setTime]     = useState(initial?.time     || 10);
  const [tags,     setTags]     = useState(initial?.tags     || []);
  const [substeps, setSubsteps] = useState(initial?.substeps || []);
  const ref = useRef(null);

  // If defaultType changes (shouldn't, but guard it), sync
  useEffect(() => { if (defaultType && !initial) setType(defaultType); }, [defaultType]);
  useEffect(() => { setTimeout(() => ref.current?.focus(), 100); }, []);

  function submit() {
    if (!title.trim()) return;
    if (document.activeElement) document.activeElement.blur();
    onSubmit({ title: title.trim(), type, time: Number(time), tags, substeps });
    onClose();
  }

  // Label for the locked type badge
  const typeBadge = { fast: L.typeFast[0], slow: L.typeSlow[0], brewing: L.typeBrew[0] };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-handle"/>
        <div>
          <div className="modal-head-zh">{isEdit ? L.editTitle[0] : L.captureTitle[0]}</div>
          <div className="modal-head-en">{isEdit ? L.editTitle[1] : L.captureTitle[1]}</div>
        </div>

        <textarea
          ref={ref} className="minput" rows={2}
          placeholder={L.titlePH[0]}
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
        />

        {/* Type selector: show dropdown only when NOT context-locked */}
        <div className="mrow">
          {defaultType && !isEdit ? (
            <div className="mtype-badge">{typeBadge[type]}</div>
          ) : (
            <select className="msel" value={type} onChange={e => setType(e.target.value)}>
              <option value="fast">{L.typeFast[0]}</option>
              <option value="slow">{L.typeSlow[0]}</option>
              <option value="brewing">{L.typeBrew[0]}</option>
            </select>
          )}
          <select className="msel" value={time} onChange={e => setTime(e.target.value)}>
            {[5,10,15,30].map(t => <option key={t} value={t}>{t} {L.minUnit[0]}</option>)}
          </select>
        </div>

        {/* Steps */}
        <SubstepEditor substeps={substeps} onChange={setSubsteps}/>

        {/* Tags */}
        <div>
          <div className="modal-section-label">{L.tagsLabel[0]}  {L.tagsLabel[1]}</div>
          <div style={{marginTop:8}}>
            <TagEditor tags={tags} onChange={setTags} allTags={tags}/>
          </div>
        </div>

        <button className="msubmit" onClick={submit}>
          <span style={{fontSize:14}}>{isEdit ? L.saveBtn[0] : L.addBtn[0]}</span>
          <span style={{fontSize:10,opacity:.65,letterSpacing:".06em",textTransform:"uppercase"}}>{isEdit ? L.saveBtn[1] : L.addBtn[1]}</span>
        </button>
      </div>
    </div>
  );
}

// ─── BOTTOM BAR ───────────────────────────────────────────────────────────────
function BottomBar({ screen, onNav, showCap, onCap }) {
  const nav = [
    { id:"home", icon:"◎", zh:"主頁", en:"Home" },
    { id:"fast", icon:"⚡", zh:"快速", en:"Fast" },
    { id:"slow", icon:"🌿", zh:"慢速", en:"Slow" },
    { id:"brew", icon:"☁️", zh:"醞釀", en:"Brew" },
  ];
  return (
    <div className="bottom-bar">
      {showCap && (
        <div className="cap-strip">
          <button className="cap-btn" onClick={onCap}>
            <span className="cbz">+ {L.captureBtn[0]}</span>
            <span className="cbe">{L.captureBtn[1]}</span>
          </button>
        </div>
      )}
      <nav className="bottom-nav">
        {nav.map(n => (
          <button key={n.id} className={`nav-btn ${screen===n.id?"active":""}`} onClick={() => onNav(n.id)}>
            <span className="nav-icon">{n.icon}</span>
            <span className="nav-lbl"><span className="nz">{n.zh}</span><span className="ne">{n.en}</span></span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
function HomeScreen({ onSelect, onReset }) {
  const h = new Date().getHours();
  const [grZh, grEn] = h < 12 ? L.morning : h < 17 ? L.afternoon : L.evening;

  // Set browser tab title
  useEffect(() => { document.title = "Rhythm Space by Chieh"; }, []);

  function handleReset() {
    if (window.confirm(`${L.resetConfirm[0]}\n${L.resetConfirm[1]}`)) {
      onReset();
    }
  }

  return (
    <div className="screen home-screen">
      <div className="home-inner">

        {/* ── Brand ── */}
        <div className="home-brand">
          <span className="home-brand-name">Rhythm Space</span>
          <span className="home-brand-by">by Chieh</span>
        </div>

        {/* ── Hero copy ── */}
        <div className="home-hero">
          <span className="home-hero-lead">A space for your rhythm.</span>
          <div className="home-hero-body">
            Fast when it moves.<br/>
            Slow when it flows.
            <em>No pressure. Just life, as it is.</em>
          </div>
        </div>

        {/* ── Greeting + state selector ── */}
        <div className="home-q">{grZh} · {grEn}</div>

        <div className="state-cards">
          {[
            { id:"fast", icon:"⚡", lk:"fastLabel", dk:"fastDesc" },
            { id:"slow", icon:"🌿", lk:"slowLabel", dk:"slowDesc" },
            { id:"free", icon:"🌙", lk:"freeLabel", dk:"freeDesc" },
          ].map(({ id, icon, lk, dk }) => (
            <button key={id} className={`state-card ${id}`} onClick={() => onSelect(id)}>
              <div className="scard-icon">{icon}</div>
              <div className="scard-body">
                <span className="scard-label">{L[lk][0]}</span>
                <span className="scard-label-en">{L[lk][1]}</span>
                <div className="scard-desc">{L[dk][0]}<span className="scard-desc-en">{L[dk][1]}</span></div>
              </div>
              <span className="scard-arrow">›</span>
            </button>
          ))}
        </div>

        <button className="reset-btn" onClick={handleReset}>
          {L.resetBtn[0]}  ·  {L.resetBtn[1]}
        </button>
      </div>
    </div>
  );
}

// ─── FAST SCREEN ──────────────────────────────────────────────────────────────
function FastScreen({ tasks, onToggle, onBrew, onDelete, onUpdate, onAdd, onBack, allTags }) {
  const [tFilter, setTFilter] = useState(null);
  const [kidOnly, setKidOnly] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const list = tasks
    .filter(t => t.type === "fast")
    .filter(t => !tFilter || t.time <= tFilter)
    .filter(t => !kidOnly || (t.tags||[]).some(g => g.includes("親子") || g.includes("kid")));
  const doneCount = list.filter(t => t.status === "done").length;

  return (
    <div className="screen fast-screen">
      <div className="scr-head">
        <button className="back-btn" onClick={onBack}>{L.backBtn[0]}  {L.backBtn[1]}</button>
        <div className="scr-title">{L.fastTitle[0]} <em>{L.fastTitle[1]}</em></div>
        <div className="scr-sub">{L.fastSub[0]}  {L.fastSub[1]}</div>
      </div>
      <div className="stat-row">
        <div className="stat-item"><span className="stat-num">{list.length}</span><span className="stat-lbl">{L.readyStat[0]}<br/>{L.readyStat[1]}</span></div>
        <div className="stat-item"><span className="stat-num">{doneCount}</span><span className="stat-lbl">{L.doneStat[0]}<br/>{L.doneStat[1]}</span></div>
      </div>
      <div className="chip-row">
        <button className={`chip ${!tFilter?"on-fast":""}`} onClick={() => setTFilter(null)}>
          <span className="chip-label"><span className="cz">{L.anyTime[0]}</span><span className="ce">{L.anyTime[1]}</span></span>
        </button>
        {[5,10,15,30].map(t => (
          <button key={t} className={`chip ${tFilter===t?"on-fast":""}`} onClick={() => setTFilter(t)}>≤{t}{L.minUnit[0]}</button>
        ))}
      </div>
      <div className="toggle-row">
        <button className={`tog ${kidOnly?"on":""}`} onClick={() => setKidOnly(k=>!k)}>{L.kidFilter[0]}  {L.kidFilter[1]}</button>
      </div>
      <div className="task-list">
        {list.length === 0
          ? <div className="empty"><div className="empty-icon">✨</div>{L.emptyFast[0]}<br/><span style={{fontSize:12}}>{L.emptyFast[1]}</span></div>
          : list.map(t => <TaskCard key={t.id} task={t} accent="fast" onToggle={onToggle} onBrew={onBrew} onDelete={onDelete} onUpdate={onUpdate} canBrew allTags={allTags}/>)
        }
        {/* Inline add button for this section */}
        <button className="screen-add-btn ember" onClick={() => setShowAdd(true)}>+ {L.addBtn[0]}</button>
      </div>

      {showAdd && (
        <TaskForm
          defaultType="fast"
          onSubmit={onAdd}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

// ─── SLOW SCREEN ──────────────────────────────────────────────────────────────
function SlowScreen({ tasks, onToggle, onDelete, onUpdate, onAdd, onBack, allTags }) {
  const [tFilter, setTFilter] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const list = tasks.filter(t => t.type==="slow").filter(t => !tFilter || t.time<=tFilter);

  return (
    <div className="screen slow-screen">
      <div className="scr-head">
        <button className="back-btn" onClick={onBack}>{L.backBtn[0]}  {L.backBtn[1]}</button>
        <div className="scr-title">{L.slowTitle[0]} <em>{L.slowTitle[1]}</em></div>
        <div className="scr-sub">{L.slowSub[0]}  {L.slowSub[1]}</div>
      </div>
      <div className="chip-row">
        <button className={`chip ${!tFilter?"on-slow":""}`} onClick={() => setTFilter(null)}>
          <span className="chip-label"><span className="cz">{L.anyTime[0]}</span><span className="ce">{L.anyTime[1]}</span></span>
        </button>
        {[10,15,30].map(t => (
          <button key={t} className={`chip ${tFilter===t?"on-slow":""}`} onClick={() => setTFilter(t)}>≤{t}{L.minUnit[0]}</button>
        ))}
      </div>
      <div className="task-list">
        {list.length === 0
          ? <div className="empty"><div className="empty-icon">🌱</div>{L.emptySlow[0]}<br/><span style={{fontSize:12}}>{L.emptySlow[1]}</span></div>
          : list.map(t => <TaskCard key={t.id} task={t} accent="slow" onToggle={onToggle} onBrew={()=>{}} onDelete={onDelete} onUpdate={onUpdate} canBrew={false} allTags={allTags}/>)
        }
        <button className="screen-add-btn moss" onClick={() => setShowAdd(true)}>+ {L.addBtn[0]}</button>
      </div>

      {showAdd && (
        <TaskForm
          defaultType="slow"
          onSubmit={onAdd}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

// ─── BREW SCREEN ──────────────────────────────────────────────────────────────
function BrewScreen({ tasks, onToggle, onPromote, onDelete, onUpdate, onAdd, onBack, allTags }) {
  const [showAdd, setShowAdd] = useState(false);
  const list = tasks.filter(t => t.type==="brewing");
  return (
    <div className="screen brew-screen">
      <div className="scr-head">
        <button className="back-btn" onClick={onBack}>{L.backBtn[0]}  {L.backBtn[1]}</button>
        <div className="scr-title"><span className="pdot"/>{L.brewTitle[0]} <em>{L.brewTitle[1]}</em></div>
        <div className="scr-sub">{L.brewSub[0]}  {L.brewSub[1]}</div>
      </div>
      <div className="task-list">
        {list.length === 0
          ? <div className="empty"><div className="empty-icon">☁️</div>{L.emptyBrew[0]}<br/><span style={{fontSize:12}}>{L.emptyBrew[1]}</span></div>
          : list.map(t => <BrewCard key={t.id} task={t} onToggle={onToggle} onPromote={onPromote} onDelete={onDelete} onUpdate={onUpdate} allTags={allTags}/>)
        }
        <button className="screen-add-btn dusk" onClick={() => setShowAdd(true)}>+ {L.addBtn[0]}</button>
      </div>

      {showAdd && (
        <TaskForm
          defaultType="brewing"
          onSubmit={onAdd}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

// ─── FREE NOTES SCREEN ───────────────────────────────────────────────────────
// Open list of strings — calm, no checkboxes, no structure.
// Default 3 items. User can add unlimited entries or delete any.
function FreeScreen({ onBack, freeNotes, onNotesChange }) {
  const [addVal, setAddVal] = useState("");
  const addRef = useRef(null);
  const textareaRefs = useRef([]);

  function updateNote(i, val) {
    const next = [...freeNotes];
    next[i] = val;
    onNotesChange(next);
  }

  function deleteNote(i) {
    onNotesChange(freeNotes.filter((_, idx) => idx !== i));
  }

  function addNote() {
    const v = addVal.trim();
    if (!v) return;
    if (document.activeElement) document.activeElement.blur();
    onNotesChange([...freeNotes, v]);
    setAddVal("");
  }

  function autoResize(el) {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }

  return (
    <div className="screen free-screen">
      <div className="free-head">
        <button className="back-btn" onClick={onBack}>{L.backBtn[0]}  {L.backBtn[1]}</button>
        <div className="free-title-row">
          <div className="free-main-title">{L.freeHeading[0]}</div>
          <div className="free-en-sub">{L.freeHeading[1]}</div>
        </div>
      </div>

      <div className="free-notes-list">
        {freeNotes.map((note, i) => (
          <div key={i} className="free-note-card">
            <textarea
              ref={el => {
                textareaRefs.current[i] = el;
                if (el) autoResize(el);
              }}
              className="free-note-input"
              placeholder="…"
              value={note}
              rows={1}
              onChange={e => {
                updateNote(i, e.target.value);
                autoResize(e.target);
              }}
            />
            <button
              className="free-note-del"
              onClick={() => deleteNote(i)}
              aria-label="delete"
            >×</button>
          </div>
        ))}

        {/* Add new entry */}
        <div className="free-add-row">
          <span className="free-add-icon">+</span>
          <input
            ref={addRef}
            className="free-add-input"
            placeholder="add something… 加一個…"
            value={addVal}
            onChange={e => setAddVal(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addNote(); } }}
          />
          {addVal.trim() && (
            <button
              style={{background:"none",border:"none",cursor:"pointer",color:"var(--clay)",fontSize:18,lineHeight:1,padding:"0 2px"}}
              onClick={addNote}
            >↵</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,    setScreen]    = useState("home");

  // Lazy initializer — runs ONCE on mount, reads from the ONE canonical key
  const [tasks,     setTasks]     = useState(() => loadTasks());
  const [freeNotes, setFreeNotes] = useState(() => loadFreeNotes());

  // ── Fix iOS Safari zoom ───────────────────────────────────────────────────
  useEffect(() => {
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "viewport"; document.head.appendChild(meta); }
    meta.content = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no";
  }, []);

  // ── Auto-persist — runs whenever tasks or freeNotes change ───────────────
  // Uses the same canonical keys as loadTasks / loadFreeNotes
  useEffect(() => { persistTasks(tasks); }, [tasks]);
  useEffect(() => { persistFreeNotes(freeNotes); }, [freeNotes]);

  const allTags = [...new Set(tasks.flatMap(t => t.tags || []))];

  const toggleTask   = id => setTasks(ts => ts.map(t => t.id===id ? {...t, status: t.status==="done"?"pending":"done"} : t));
  const sendToBrew   = id => setTasks(ts => ts.map(t => t.id===id ? {...t, type:"brewing", status:"in-progress"} : t));
  const promoteToFast= id => setTasks(ts => ts.map(t => t.id===id ? {...t, type:"fast",    status:"pending"} : t));
  const deleteTask   = id => setTasks(ts => ts.filter(t => t.id !== id));
  const updateTask   = (id, patch) => setTasks(ts => ts.map(t => t.id===id ? {...t, ...patch} : t));

  // ── RESET TO DEFAULTS ────────────────────────────────────────────────────
  // Step 1: Delete ALL legacy keys so loadTasks() can never read old data again
  // Step 2: Write defaults to the canonical key immediately (synchronous)
  // Step 3: Update React state — triggers re-render
  // The auto-save useEffect will then re-confirm the write on next render.
  const resetToDefaults = () => {
    const defaults     = createDefaultTasks();
    const defaultNotes = [...DEFAULT_FREE_NOTES];

    // Nuke every key this app has ever used — no stale data survives
    LEGACY_KEYS.forEach(k => localStorage.removeItem(k));

    // Write to the canonical keys immediately
    persistTasks(defaults);
    persistFreeNotes(defaultNotes);

    // Update React state
    setTasks(defaults);
    setFreeNotes(defaultNotes);
  };

  const addTask = ({ title, type, time, tags, substeps }) =>
    setTasks(ts => [{
      id: uid(), title, type, time,
      tags: tags || [], substeps: substeps || [],
      status: type==="brewing" ? "in-progress" : "pending",
      note: "",
    }, ...ts]);

  const sharedProps = { onToggle:toggleTask, onDelete:deleteTask, onUpdate:updateTask, onAdd:addTask, allTags };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }}/>

      {screen==="home" && <HomeScreen onSelect={setScreen} onReset={resetToDefaults}/>}
      {screen==="fast" && <FastScreen tasks={tasks} onBrew={sendToBrew} onBack={()=>setScreen("home")} {...sharedProps}/>}
      {screen==="slow" && <SlowScreen tasks={tasks} onBack={()=>setScreen("home")} {...sharedProps}/>}
      {screen==="brew" && <BrewScreen tasks={tasks} onPromote={promoteToFast} onBack={()=>setScreen("home")} {...sharedProps}/>}
      {screen==="free" && (
        <FreeScreen onBack={()=>setScreen("home")} freeNotes={freeNotes} onNotesChange={setFreeNotes}/>
      )}

      <BottomBar screen={screen} onNav={setScreen} showCap={false}/>
    </>
  );
}
