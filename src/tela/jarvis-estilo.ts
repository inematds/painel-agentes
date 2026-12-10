// CSS da versão JARVIS (separado de jarvis.ts para cada arquivo ficar curto).
export const JARVIS_CSS = String.raw`
:root{--bg:#040a17;--painel:rgba(10,28,58,.62);--linha:rgba(95,227,255,.22);--ciano:#5fe3ff;--ciano2:#2bb8e6;--gelo:#e8f7ff;--mut:#8fb2c9;--alerta:#ffb020;--erro:#ff5d6c;
  --mono:ui-monospace,"JetBrains Mono",Menlo,Consolas,monospace;--sans:system-ui,-apple-system,"Segoe UI",Roboto,Inter,sans-serif}
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{background:radial-gradient(ellipse at 50% 40%,#0b2148 0%,var(--bg) 62%) fixed,var(--bg);color:var(--gelo);font:15px/1.45 var(--sans);overflow-x:hidden;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(95,227,255,.035) 0 1px,transparent 1px 3px);z-index:0}
.app{position:relative;z-index:1;display:grid;grid-template-rows:auto 1fr auto;min-height:100vh;max-width:1700px;margin:0 auto;padding:14px 18px 16px;gap:14px}
header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--linha);padding-bottom:10px}
.marca{font:700 13px var(--mono);letter-spacing:.32em;color:var(--ciano)}
.ver{font:11px var(--mono);color:var(--mut)}
.relogio{margin-left:auto;font:600 22px var(--mono);letter-spacing:.06em}
.data{font:12px var(--mono);color:var(--mut);letter-spacing:.12em;text-transform:uppercase}
.selo{font:600 11px var(--mono);letter-spacing:.16em;text-transform:uppercase;border:1px solid var(--linha);color:var(--ciano);background:transparent;border-radius:999px;padding:6px 12px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;min-height:32px}
.selo.desl{color:var(--mut)}.selo:hover{border-color:var(--ciano)}
form.in{display:inline;margin:0}
button:focus-visible,a:focus-visible{outline:2px solid var(--ciano);outline-offset:2px}
main{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,1.05fr) minmax(0,1fr);gap:16px;align-items:stretch;min-height:0}
.painel{background:var(--painel);border:1px solid var(--linha);border-radius:14px;padding:14px 14px 10px;display:flex;flex-direction:column;min-height:0;max-height:calc(100vh - 230px);transition:opacity .5s;position:relative}
.painel::after{content:"";position:absolute;top:-1px;left:16px;width:56px;height:2px;background:var(--ciano);box-shadow:0 0 12px var(--ciano)}
.painel h2{margin:0 0 4px;font:700 12px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ciano)}
.painel h3{margin:12px 0 2px;font:700 11px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--mut)}
.painel .sub{margin:0 0 8px;font-size:12px;color:var(--mut)}
.rolar{overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--ciano2) transparent;padding-right:4px}
.lista{list-style:none;margin:0;padding:0}
.lista li{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:2px 10px;align-items:start;padding:8px 2px;border-bottom:1px solid rgba(95,227,255,.09)}
.ponto{width:9px;height:9px;border-radius:50%;margin-top:6px;background:var(--ciano);box-shadow:0 0 8px var(--ciano)}
.ponto.erro{background:var(--erro);box-shadow:0 0 10px var(--erro);animation:pisca 1.2s infinite}
.ponto.aviso{background:var(--alerta);box-shadow:0 0 10px var(--alerta)}
.ponto.rodando{background:#fff;box-shadow:0 0 10px #fff;animation:pisca .8s infinite}
.ponto.semdados,.ponto.info{background:transparent;border:1px solid var(--mut);box-shadow:none}
@keyframes pisca{50%{opacity:.35}}
.nome{font:600 13px var(--mono);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.acao{grid-column:2/4;font-size:12px;color:var(--mut);overflow-wrap:anywhere}
.rot{font:600 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--mut);white-space:nowrap}
.rot.erro{color:var(--erro)}.rot.aviso{color:var(--alerta)}
.esp li{grid-template-columns:12px minmax(0,1fr);gap:6px 10px}
.esp .titulo{font-size:13px;overflow-wrap:anywhere}.esp .titulo.erro{color:var(--erro)}.esp .titulo.aviso{color:var(--alerta)}
.esp .botoes{grid-column:2;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.esp button{font:600 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;background:transparent;color:var(--ciano);border:1px solid var(--linha);border-radius:8px;padding:5px 10px;cursor:pointer;min-height:30px}
.esp button:hover{border-color:var(--ciano);background:rgba(95,227,255,.08)}
.esp li.marcado{opacity:.45}.esp .marca-tela{font:11px var(--mono);color:var(--mut)}.esp button.link{border:0;padding:0;min-height:0;text-decoration:underline}
.aviso-rod{font-size:12px;color:var(--mut);border-top:1px solid var(--linha);margin:8px 0 0;padding-top:8px}
.nucleo{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:380px}
#cv{width:100%;max-width:520px;aspect-ratio:1/1;display:block}
.centro{position:absolute;inset:0;bottom:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center}
.centro .nomeia{font:800 clamp(20px,2.5vw,34px) var(--mono);letter-spacing:.34em;margin-right:-.34em;text-shadow:0 0 18px var(--ciano)}
.centro .status{margin-top:8px;font:12px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ciano);max-width:48%}
.contas{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;margin-top:6px;font:12px var(--mono);color:var(--mut)}
.contas b{color:var(--gelo);font-size:15px}.contas .al b{color:var(--alerta)}.contas .er b{color:var(--erro)}
footer{display:grid;gap:10px}
.resposta{min-height:3em;font:15px/1.5 var(--mono);border-left:2px solid var(--ciano);padding:4px 0 4px 12px;overflow-wrap:anywhere}
.resposta .cursor{display:inline-block;width:.55em;height:1.05em;background:var(--ciano);vertical-align:-2px;animation:pisca 1s infinite}
.barra{display:flex;gap:10px;flex-wrap:wrap;align-items:center;border:1px solid var(--linha);border-radius:12px;padding:8px;background:rgba(6,18,40,.7)}
.barra .pr{font:700 12px var(--mono);color:var(--ciano);padding:0 6px;letter-spacing:.2em}
.barra button{flex:1 1 140px;font:600 13px var(--sans);color:var(--gelo);background:rgba(95,227,255,.07);border:1px solid var(--linha);border-radius:10px;padding:11px 12px;cursor:pointer;min-height:44px}
.barra button:hover,.barra button.on{border-color:var(--ciano);background:rgba(95,227,255,.16);box-shadow:0 0 14px rgba(95,227,255,.25) inset}
.barra kbd{font:11px var(--mono);color:var(--mut);margin-left:6px}
body.foco .painel{opacity:.15}body.foco .painel:hover{opacity:.9}
#partida{position:fixed;inset:0;z-index:10;background:rgba(4,10,23,.35);display:flex;align-items:flex-end;justify-content:center;padding-bottom:14vh;transition:opacity .6s;pointer-events:none}
body.partindo .painel,body.partindo footer,body.partindo .contas,body.partindo header{opacity:0}
header,footer,.contas{transition:opacity .8s}
#partida.fim{opacity:0}
#partida pre{font:16px/1.9 var(--mono);text-shadow:0 0 12px #000;color:var(--ciano);margin:0;padding:0 20px;white-space:pre-wrap;max-width:100%}
.seg{display:inline-flex;border:1px solid var(--linha);border-radius:999px;overflow:hidden}
.seg button{font:600 11px var(--mono);letter-spacing:.14em;text-transform:uppercase;background:transparent;color:var(--mut);border:0;padding:6px 12px;cursor:pointer;min-height:32px}
.seg button[aria-pressed=true]{color:var(--bg);background:var(--ciano)}
.oculto{display:none!important}
.ics{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;padding:4px 2px 8px}
.ic{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 6px 10px;border:1px solid var(--linha);border-radius:14px;background:rgba(95,227,255,.05);color:var(--gelo);cursor:pointer;font:inherit;--c:var(--ciano)}
.ic:hover{background:rgba(95,227,255,.12)}
.ic.erro{--c:var(--erro)}.ic.aviso{--c:var(--alerta)}.ic.semdados{--c:var(--mut)}.ic.rodando{--c:#fff}
.ic .gl{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:22px;color:var(--c);border:2px solid var(--c);box-shadow:0 0 14px var(--c),inset 0 0 10px rgba(95,227,255,.15);margin-bottom:4px}
.ic.erro .gl{animation:pisca 1.2s infinite}
.ic b{font:700 18px var(--mono)}.ic small{font-size:11px;color:var(--mut)}.ic i{font:600 11px var(--mono);font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--c);margin-top:2px}
.gbox{margin:4px 0 14px}
.aneis{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.g-anel{position:relative;text-align:center}
.g-anel svg{width:84px;height:84px;transform:rotate(-90deg)}
.g-anel circle{fill:none;stroke-width:7}.g-anel .trilho{stroke:rgba(95,227,255,.12)}.g-anel .val{stroke-linecap:round;filter:drop-shadow(0 0 4px currentColor)}
.g-anel b{position:absolute;left:0;right:0;top:28px;font:700 16px var(--mono)}
.g-anel span{display:block;font-size:11px;color:var(--mut);margin-top:-2px}
.barras{display:grid;gap:5px}
.barras .bl{display:grid;grid-template-columns:72px minmax(0,1fr) 34px;gap:8px;align-items:center;font:12px var(--mono)}
.barras .bl span{color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.barras .tr{height:10px;border-radius:6px;background:rgba(95,227,255,.1);overflow:hidden}
.barras .tr i{display:block;height:100%;background:linear-gradient(90deg,var(--ciano2),var(--ciano));box-shadow:0 0 8px var(--ciano)}
.barras .hj{background:linear-gradient(90deg,#fff,var(--ciano))!important}
.vg{display:grid;grid-template-columns:62px minmax(0,1fr);gap:8px;align-items:center;font:12px var(--mono);margin-bottom:6px}
.vg span{color:var(--mut)}.vg .bl{display:flex;gap:4px;flex-wrap:wrap}
.vg .bl i{width:18px;height:18px;border-radius:4px;border:1px solid var(--linha)}
.vg .bl i.on{background:var(--ciano);box-shadow:0 0 8px var(--ciano)}.vg .bl i.esp{border-color:var(--alerta);border-style:dashed}
.tl{position:relative;height:46px;margin:6px 4px 0;border-bottom:1px solid var(--linha)}
.tl .tk{position:absolute;bottom:-16px;font:10px var(--mono);color:var(--mut);transform:translateX(-50%)}
.tl .tk::before{content:"";position:absolute;left:50%;bottom:16px;height:6px;border-left:1px solid var(--linha)}
.tl .mk{position:absolute;bottom:-5px;width:10px;height:10px;border-radius:50%;background:var(--ciano);box-shadow:0 0 8px var(--ciano);transform:translateX(-50%)}
.tl .mk.al{bottom:10px;background:#fff}.tl .mk.al2{bottom:25px}
.tlleg{margin-top:22px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 10px;font:11px var(--mono);color:var(--mut)}
.tlleg b{color:var(--gelo);font-weight:600}
.st{display:flex;gap:8px;flex-wrap:wrap}
.st i{width:16px;height:16px;border-radius:50%;background:var(--ciano);box-shadow:0 0 8px var(--ciano)}.st i.fora{background:var(--erro);box-shadow:0 0 10px var(--erro);animation:pisca 1.2s infinite}
.st small{font-size:11px;color:var(--mut);width:100%}
[data-det]{cursor:pointer}
.lista li[data-det]:hover{background:rgba(95,227,255,.06)}
.gbox[data-det]:hover,h3[data-det]:hover{filter:brightness(1.25)}
.folha{position:fixed;inset:0;z-index:20;background:rgba(2,6,15,.72);display:none;align-items:center;justify-content:center;padding:16px}
.folha.aberta{display:flex}
.folha .cx{width:min(760px,100%);max-height:88vh;overflow-y:auto;background:#06142c;border:1px solid var(--ciano);border-radius:14px;padding:18px 18px 14px;box-shadow:0 0 40px rgba(95,227,255,.25)}
.folha .cab{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.folha h2{margin:0;font:700 14px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:var(--ciano);flex:1}
.folha .fch{font:600 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;background:transparent;color:var(--gelo);border:1px solid var(--linha);border-radius:8px;padding:6px 12px;cursor:pointer;min-height:34px}
.folha .exp{margin:4px 0 12px;font-size:14px;color:var(--gelo);border-left:2px solid var(--ciano);padding-left:10px}
.folha h4{margin:14px 0 6px;font:700 11px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--mut)}
.folha .ln{display:grid;grid-template-columns:minmax(120px,38%) minmax(0,1fr);gap:10px;padding:5px 0;border-bottom:1px solid rgba(95,227,255,.08);font-size:13px}
.folha .ln span{color:var(--mut)}.folha .ln b{font-weight:500;overflow-wrap:anywhere}
.folha .ln b.erro{color:var(--erro)}.folha .ln b.aviso{color:var(--alerta)}
.folha a{color:var(--ciano)}
.folha .dica{font-size:13px;color:var(--mut);margin-top:12px}
.conv{max-height:52vh;overflow-y:auto;border:1px solid var(--linha);border-radius:10px;padding:8px 10px;background:rgba(2,8,20,.6);margin-top:8px}
.msg{padding:6px 0;border-bottom:1px solid rgba(95,227,255,.06)}
.msg span{font:600 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mut)}
.msg p{margin:2px 0 0;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.voce span{color:var(--alerta)}.msg.voce p{color:#fff}
.msg.claude span{color:var(--ciano)}
.msg.ferramenta p,.msg.resultado p{font:12px var(--mono);color:var(--mut)}
.msg.resultado p{opacity:.7}
.folha .fch:disabled{opacity:.6;cursor:default}
.acoes{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}
.folha .fch.quente{border-color:var(--alerta);color:var(--alerta)}
.tela{max-height:46vh;overflow:auto;background:#000;color:#d7e7f0;border:1px solid var(--linha);border-radius:10px;padding:10px;font:12px/1.35 var(--mono);white-space:pre;margin-top:8px}
.assumir textarea{width:100%;background:#020814;color:var(--gelo);border:1px solid var(--alerta);border-radius:10px;padding:10px;font:14px var(--sans);resize:vertical}
@media (max-width:980px){main{grid-template-columns:minmax(0,1fr)}.nucleo{order:-1;min-height:0}#cv{max-width:340px}.painel{max-height:none}.rolar{max-height:60vh}.relogio{font-size:18px}.app{padding:12px 16px 14px}
  footer{position:sticky;bottom:0;z-index:5;margin:0 -16px -14px;padding:10px 16px 12px;background:var(--bg);box-shadow:0 -18px 18px var(--bg)}
  .resposta{min-height:0;max-height:6.2em;overflow-y:auto;font-size:14px}.barra button{flex:1 1 40%;padding:9px 8px;font-size:13px}}
@media (prefers-reduced-motion:reduce){.ponto.erro,.ponto.rodando,.resposta .cursor{animation:none}}

[hidden]{display:none!important}
.ordem{display:flex;align-items:center;gap:.5rem;margin-bottom:.65rem;color:var(--mut);font-size:.85rem}
.ordem select,.chat select,.chat textarea{background:var(--bg);color:var(--gelo);border:1px solid var(--linha);border-radius:6px;padding:.35rem}
.chat{position:fixed;inset:12px 12px 12px auto;width:min(560px,calc(100vw - 24px));z-index:80;display:flex;flex-direction:column;gap:.5rem;padding:.8rem;background:var(--bg);border:1px solid var(--linha);border-radius:12px}
.chatcab,.chatin,.chatteclas{display:flex;gap:.45rem;flex-wrap:wrap;align-items:center}
.chatcab select,.chatin textarea{flex:1;min-width:0}
.chatmsgs{flex:1;overflow:auto;padding:.5rem;border:1px solid var(--linha)}
.chat .btn{background:var(--painel);color:var(--gelo);border:1px solid var(--linha);border-radius:6px;padding:.4rem .6rem;cursor:pointer}
.chattela{white-space:pre-wrap;overflow-wrap:anywhere}
.cb{border-bottom:1px solid var(--linha);padding:.35rem}
`;
