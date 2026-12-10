/* DOMINIO · selección de preguntas a partir de los ajustes. */
(function(P){'use strict';
const byTipo=(cfg,l)=>cfg.tipo==='all'||!cfg.tipo?l:l.filter(q=>q.tipo===cfg.tipo);
const base=(cfg,fail)=>byTipo(cfg,cfg.fallas?P.stats.failedItems(fail):P.bank.inUnits(cfg.units));
const available=(cfg,fail)=>base(cfg,fail).length;
const isIA=cfg=>cfg.nivel==='ia';
/* Escalamiento de aprendizaje con IA: la cantidad y la dificultad las decide el motor a partir del historial (rec) y de las respuestas de la sesión. */
const plan=(cfg,fail,rec)=>P.ailearn.plan({rec:rec||[],fail,all:P.bank.items,pool:base(cfg,fail)});
function launch(cfg,fail,rec){const items=base(cfg,fail),pl=plan(cfg,fail,rec);
 return{pool:P.ailearn.initial(pl,items,fail),plan:pl,opts:{mode:cfg.mode,desc:describe(cfg)+' · IA adaptativa',factor:cfg.factor,ia:P.ailearn.init(pl,items)}}}
function pool(cfg,fail,rec){if(isIA(cfg))return launch(cfg,fail,rec).pool;let c=P.u.shuffle(base(cfg,fail));
 if(cfg.nivel!=='mix')c.sort((a,b)=>Math.abs(P.diff.eff(a,fail[a.k])-cfg.nivel)-Math.abs(P.diff.eff(b,fail[b.k])-cfg.nivel));
 return cfg.n?c.slice(0,cfg.n):c}
function describe(cfg){return cfg.fallas?'Más falladas':cfg.units.size===P.bank.units.length?'Todas las unidades':cfg.units.size+' unidades'}
const options=(cfg,fail,rec)=>isIA(cfg)?launch(cfg,fail,rec).opts:({mode:cfg.mode,desc:describe(cfg),factor:cfg.factor});
P.selection={available,pool,describe,options,isIA,plan,launch};
})(window.VED=window.VED||{});
