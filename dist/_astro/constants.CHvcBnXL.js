import{r as u}from"./index.-iFofLld.js";var c={exports:{}},i={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var f;function d(){if(f)return i;f=1;var a=Symbol.for("react.transitional.element"),t=Symbol.for("react.fragment");function o(s,e,r){var n=null;if(r!==void 0&&(n=""+r),e.key!==void 0&&(n=""+e.key),"key"in e){r={};for(var l in e)l!=="key"&&(r[l]=e[l])}else r=e;return e=r.ref,{$$typeof:a,type:s,key:n,ref:e!==void 0?e:null,props:r}}return i.Fragment=t,i.jsx=o,i.jsxs=o,i}var h;function x(){return h||(h=1,c.exports=d()),c.exports}var A=x();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),p=(...a)=>a.filter((t,o,s)=>!!t&&t.trim()!==""&&s.indexOf(t)===o).join(" ").trim();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var v={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=u.forwardRef(({color:a="currentColor",size:t=24,strokeWidth:o=2,absoluteStrokeWidth:s,className:e="",children:r,iconNode:n,...l},b)=>u.createElement("svg",{ref:b,...v,width:t,height:t,stroke:a,strokeWidth:s?Number(o)*24/Number(t):o,className:p("lucide",e),...l},[...n.map(([E,m])=>u.createElement(E,m)),...Array.isArray(r)?r:[r]]));/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=(a,t)=>{const o=u.forwardRef(({className:s,...e},r)=>u.createElement(_,{ref:r,iconNode:t,className:p(`lucide-${R(a)}`,s),...e}));return o.displayName=`${a}`,o},w=[{label:"Home",href:"/"},{label:"Transparency",href:"/transparency"},{label:"Library",href:"/library"},{label:"ECEshare",href:"/eceshare"},{label:"Safe Space",href:"/safe-space"},{label:"About",href:"/about"}],y=[{label:"Home",href:"/",icon:"home"},{label:"Library",href:"/library",icon:"library"},{label:"ECEshare",href:"/eceshare",icon:"share"},{label:"Safe Space",href:"/safe-space",icon:"heart"},{label:"More",href:"#",icon:"more"}],C=[{label:"Transparency",href:"/transparency"},{label:"About Us",href:"/about"}];export{y as M,w as N,C as a,T as c,A as j};
