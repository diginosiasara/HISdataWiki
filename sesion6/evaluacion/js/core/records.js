/* NÚCLEO · repositorio de historial (simulacros hechos) y de aciertos/fallos por pregunta. */
(function(P){'use strict';
const MAX=500,L=P.storage.local;
const state={rec:L.get('rec',[]),fail:L.get('fail',{}),pos:L.get('pos',{})};
const save=()=>{L.set('rec',state.rec.slice(-MAX));L.set('fail',state.fail);L.set('pos',state.pos)};
const add=r=>{state.rec.push(r);save()};
const replace=(rec,fail)=>{state.rec=rec;state.fail=fail;save()};
const reset=()=>{state.pos={};replace([],{})};
P.records={state,save,add,replace,reset};
})(window.VED=window.VED||{});
