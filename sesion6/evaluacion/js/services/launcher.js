/* SERVICIO · orquesta "crear sesión → guardarla → ir a la página del simulacro". */
(function(P){'use strict';
P.launcher={begin(pool,opts){if(!pool.length)return false;const R=P.records.state,s=P.session.start(pool,{...opts,lastPos:R.pos});
 s.qs.forEach(q=>{R.pos[q.k]=q.c});P.records.save();P.runstore.save(s);P.routes.go('run');return true}};
})(window.VED=window.VED||{});
