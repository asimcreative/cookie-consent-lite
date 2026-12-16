// Default stylesheet, injected once (opt out with `injectStyles: false` and
// load dist/cookie-consent-lite.css). Theme it with CSS custom properties:
// .ccl { --ccl-accent: #7c3aed; }
// "Accept all" and "Reject all" share the same style on purpose: refusing
// should be as easy as agreeing.

const dark =
  '--ccl-bg:#121a24;--ccl-fg:#eef2f7;--ccl-muted:#a3adbd;--ccl-border:rgba(255,255,255,.12);' +
  '--ccl-accent:#4ade80;--ccl-on-accent:#06240f;--ccl-btn:#1e2835;--ccl-switch-off:#3a4656;' +
  '--ccl-focus:#93c5fd;--ccl-shadow:0 18px 48px -16px rgba(0,0,0,.8);--ccl-overlay:rgba(0,0,0,.6);color-scheme:dark';

export const css = `
.ccl{--ccl-bg:#fff;--ccl-fg:#111827;--ccl-muted:#4b5563;--ccl-border:rgba(17,24,39,.14);--ccl-accent:#15803d;--ccl-on-accent:#fff;--ccl-btn:#f3f4f6;--ccl-switch-off:#9ca3af;--ccl-focus:#2563eb;--ccl-radius:14px;--ccl-shadow:0 18px 48px -16px rgba(17,24,39,.35);--ccl-overlay:rgba(17,24,39,.5);--ccl-z:2147483000;--ccl-width:420px;font-family:var(--ccl-font,inherit);font-size:var(--ccl-font-size,15px);line-height:1.5;color:var(--ccl-fg)}
.ccl[data-theme=dark]{${dark}}
@media (prefers-color-scheme:dark){.ccl[data-theme=auto]{${dark}}}
.ccl *,.ccl *::before,.ccl *::after{box-sizing:border-box}
.ccl [hidden]{display:none!important}
.ccl-banner{position:fixed;z-index:var(--ccl-z);background:var(--ccl-bg);color:var(--ccl-fg);border:1px solid var(--ccl-border);box-shadow:var(--ccl-shadow);padding:20px;display:flex;flex-direction:column;gap:14px;animation:ccl-in .3s cubic-bezier(.2,.8,.2,1)}
.ccl-banner[data-position=bottom],.ccl-banner[data-position=top]{left:0;right:0;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:18px max(20px,calc((100% - 1120px) / 2))}
.ccl-banner[data-position=bottom]{bottom:0;border-width:1px 0 0}
.ccl-banner[data-position=top]{top:0;border-width:0 0 1px;--ccl-y:-16px}
.ccl-banner[data-position^=bottom-]{bottom:16px;width:min(var(--ccl-width),calc(100% - 32px));border-radius:var(--ccl-radius)}
.ccl-banner[data-position=bottom-left]{left:16px}
.ccl-banner[data-position=bottom-right]{right:16px}
.ccl-text{flex:1 1 420px;min-width:0}
.ccl-title{margin:0 0 4px;font-size:1.07em;font-weight:700;line-height:1.3;color:inherit}
.ccl p{margin:0;color:var(--ccl-muted)}
.ccl a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.ccl-actions{display:flex;flex-wrap:wrap;gap:8px}
.ccl-banner[data-position^=bottom-] .ccl-actions .ccl-btn{flex:1 1 auto}
.ccl-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 16px;border-radius:10px;border:1px solid var(--ccl-border);background:var(--ccl-btn);color:var(--ccl-fg);font:inherit;font-weight:600;line-height:1.2;cursor:pointer;transition:filter .15s}
.ccl-btn:hover{filter:brightness(.96)}
.ccl-btn-primary{background:var(--ccl-accent);border-color:var(--ccl-accent);color:var(--ccl-on-accent)}
.ccl-btn-primary:hover{filter:brightness(1.08)}
.ccl :focus-visible{outline:2px solid var(--ccl-focus);outline-offset:2px}
.ccl-overlay{position:fixed;inset:0;z-index:calc(var(--ccl-z) + 1);background:var(--ccl-overlay);display:grid;place-items:center;padding:16px;animation:ccl-fade .2s ease}
.ccl-modal{width:min(560px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;background:var(--ccl-bg);color:var(--ccl-fg);border:1px solid var(--ccl-border);border-radius:var(--ccl-radius);box-shadow:var(--ccl-shadow);padding:22px;animation:ccl-in .25s cubic-bezier(.2,.8,.2,1)}
.ccl-modal:focus{outline:none}
.ccl-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:6px}
.ccl-modal-head .ccl-title{font-size:1.2em;margin:0}
.ccl-x{appearance:none;flex:none;width:34px;height:34px;margin:-6px;margin-inline-end:-8px;display:grid;place-items:center;border:0;border-radius:8px;background:none;color:inherit;cursor:pointer;font:inherit;font-size:22px;line-height:1}
.ccl-x:hover{background:var(--ccl-btn)}
.ccl-cats{list-style:none;margin:16px 0;padding:0;border:1px solid var(--ccl-border);border-radius:12px}
.ccl-cat{padding:14px 16px}
.ccl-cat+.ccl-cat{border-top:1px solid var(--ccl-border)}
.ccl-cat-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:2px}
.ccl-cat-head label{font-weight:600;cursor:pointer}
.ccl-cat p{font-size:.93em}
.ccl-always{font-size:.85em;font-weight:600;color:var(--ccl-accent);white-space:nowrap}
.ccl-switch{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:44px;height:26px;margin:0;border-radius:999px;background:var(--ccl-switch-off);cursor:pointer;transition:background .2s}
.ccl-switch::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.ccl-switch:checked{background:var(--ccl-accent)}
.ccl-switch:checked::after{transform:translateX(18px)}
.ccl[dir=rtl] .ccl-switch:checked::after{transform:translateX(-18px)}
.ccl-switch:disabled{opacity:.6;cursor:not-allowed}
.ccl-modal .ccl-actions{justify-content:flex-end}
html.ccl-lock{overflow:hidden}
@keyframes ccl-in{from{opacity:0;transform:translateY(var(--ccl-y,16px))}}
@keyframes ccl-fade{from{opacity:0}}
@media (max-width:640px){.ccl-banner[data-position=bottom],.ccl-banner[data-position=top]{flex-direction:column;align-items:stretch}.ccl-actions .ccl-btn{flex:1 1 auto}}
@media (prefers-reduced-motion:reduce){.ccl-banner,.ccl-overlay,.ccl-modal{animation:none}.ccl-switch,.ccl-switch::after{transition:none}}
@media (forced-colors:active){.ccl-switch{border:1px solid CanvasText}.ccl-switch:checked{background:Highlight}}
`;
