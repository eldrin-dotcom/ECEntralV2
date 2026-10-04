import{c as s,j as t,M as m,a as u}from"./constants.CHvcBnXL.js";import{r as c}from"./index.-iFofLld.js";/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=s("BookOpen",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=s("Ellipsis",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"19",cy:"12",r:"1",key:"1wjl8i"}],["circle",{cx:"5",cy:"12",r:"1",key:"1pcz8c"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=s("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=s("Heart",[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",key:"c3ymky"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=s("House",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"1d0kgt"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=s("Share2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b=s("Users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75",key:"1da9ce"}]]),v={home:p,library:k,share:y,heart:f,more:x},E=({currentPath:o})=>{const[a,n]=c.useState(!1),l=c.useRef(null);c.useEffect(()=>{const e=r=>{l.current&&!l.current.contains(r.target)&&n(!1)};return a&&document.addEventListener("mousedown",e),()=>{document.removeEventListener("mousedown",e)}},[a]);const h={"/transparency":d,"/about":b};return t.jsx("div",{className:"md:hidden fixed bottom-0 inset-x-0 z-50 transition-transform duration-[250ms] ease-out",children:t.jsxs("div",{className:"w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-t border-slate-200/80 dark:border-slate-700/80 shadow-[0_-8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_-8px_32px_rgba(0,0,0,0.4)] rounded-t-3xl px-4 pt-3 pb-[max(env(safe-area-inset-bottom),24px)] flex items-center justify-around",children:[m.filter(e=>e.icon!=="more").map(e=>{const r=e.href==="/"?o==="/":o.startsWith(e.href),i=v[e.icon]??p;return t.jsxs("a",{href:e.href,className:"relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 w-[4.2rem] rounded-2xl transition-all duration-[200ms] ease-out group",children:[r&&t.jsx("span",{className:"absolute top-0 w-8 h-1 bg-gradient-to-r from-[#29C4F0] to-[#1E88E5] rounded-full shadow-[0_2px_8px_rgba(30,136,229,0.5)] -mt-1.5 animate-in fade-in zoom-in duration-[250ms]"}),t.jsx(i,{size:22,className:`transition-all duration-[250ms] ${r?"text-[#1E88E5] dark:text-[#29C4F0] scale-110":"text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"}`}),t.jsx("span",{className:`text-[10px] font-bold tracking-wide transition-colors duration-[250ms] ${r?"nav-active-indicator":"text-slate-600 dark:text-slate-400"}`,children:e.label})]},e.href)}),t.jsxs("div",{className:"relative flex flex-col items-center justify-center",ref:l,children:[t.jsxs("button",{type:"button",onClick:()=>n(!a),className:"relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 w-[4.2rem] rounded-2xl transition-all duration-[200ms] ease-out group outline-none","aria-label":"More navigation options","aria-expanded":a,children:[a&&t.jsx("span",{className:"absolute top-0 w-8 h-1 bg-gradient-to-r from-[#29C4F0] to-[#1E88E5] rounded-full shadow-[0_2px_8px_rgba(30,136,229,0.5)] -mt-1.5 animate-in fade-in zoom-in duration-[250ms]"}),t.jsx(x,{size:22,className:`transition-all duration-[250ms] ${a?"text-[#1E88E5] dark:text-[#29C4F0] scale-110":"text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"}`}),t.jsx("span",{className:`text-[10px] font-bold tracking-wide transition-colors duration-[250ms] ${a?"nav-active-indicator":"text-slate-600 dark:text-slate-400"}`,children:"More"})]}),a&&t.jsx("div",{className:"absolute bottom-[calc(100%+12px)] right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-[0_16px_48px_-12px_rgba(122,134,154,0.3)] dark:shadow-[0_16px_48px_-12px_rgba(0,0,0,0.5)] border border-slate-100/50 dark:border-slate-800/50 p-2 min-w-[180px] animate-in slide-in-from-bottom-2 fade-in duration-[200ms] ease-out",children:t.jsx("div",{className:"flex flex-col space-y-1",children:u.map(e=>{const r=o.startsWith(e.href),i=h[e.href]??d;return t.jsxs("a",{href:e.href,onClick:()=>n(!1),className:`flex items-center gap-3 px-4 py-3 rounded-2xl text-[14px] font-bold transition-all duration-[200ms] ${r?"bg-[#EEF3F8] dark:bg-slate-800 text-[#1E88E5] dark:text-[#29C4F0]":"text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"}`,children:[t.jsx(i,{size:18,className:r?"text-[#1E88E5] dark:text-[#29C4F0]":"text-slate-500 dark:text-slate-400"}),t.jsx("span",{children:e.label})]},e.href)})})})]})]})})};export{E as MobileBottomNav};
