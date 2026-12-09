import { OPTS, STORE } from "./render"

// 첫 페인트 전에 적용하고, 컨트롤러에서도 같은 검증과 CSS 값을 사용한다.
export const preferenceScript = `(function(){try{var o=JSON.parse(localStorage.getItem(${JSON.stringify(
  STORE
)})||'{}'),defs=${JSON.stringify(
  OPTS
)},r=document.documentElement;Object.keys(defs).forEach(function(k){if(!defs[k].vals.includes(o[k]))o[k]=defs[k].def});r.style.setProperty('--bf-fs',o.fs+'px');r.style.setProperty('--bf-lh',o.lh);r.style.setProperty('--bf-mw',o.mw);r.classList.toggle('bf-titles',o.view==='titles');r.classList.toggle('bf-no-kw',o.kw==='off')}catch(e){}})()`
