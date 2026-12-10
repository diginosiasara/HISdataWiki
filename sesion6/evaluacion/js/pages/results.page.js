/* PÁGINA · resultados.html — controlador: muestra el último resultado y relanza simulacros. */
(function(P){'use strict';
const main=P.layout.mount('results',{title:'Resultados'}),s=P.runstore.loadResult();
if(!s){P.routes.go('config');return}
const R=P.records.state,prev=R.rec.filter(r=>r.key===s.rec.key&&r.ts!==s.rec.ts).map(r=>r.g);
const next=s.ia?P.selection.plan(P.settings.load(),R.fail,R.rec):null;
main.innerHTML=P.views.results.html({s,prev,next});P.a11y.focusHeading(main);
main.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a,cfg=P.settings.load();
 if(a==='again'){if(P.selection.isIA(cfg)){const l=P.selection.launch(cfg,R.fail,R.rec);P.launcher.begin(l.pool,l.opts)}else P.launcher.begin(P.selection.pool(cfg,R.fail),P.selection.options(cfg))}
 else if(a==='wrong')P.launcher.begin(P.u.shuffle(s.qs.filter(q=>!P.scoring.correct(q)).map(q=>P.bank.byKey[q.k])),{mode:s.mode,desc:'Repetir falladas',factor:cfg.factor})};
})(window.VED=window.VED||{});
