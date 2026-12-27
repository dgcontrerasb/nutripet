#!/bin/bash
# Uso: NUTRIPET=/ruta/al/repo bash correr.sh "rc cel" "sa vac" m1      (4 a la vez)
# "todo" corre la revisión completa (varios minutos).
cd "$(dirname "$0")"; mkdir -p entrega
[ "$1" = todo ] && set -- ft t w3 m1 m3 m4 y qr qf dt tq tj tp tg ov aud "gt kibble barf pegado" "gt mixta gato ingles" "rc cel gato" "rc oscuro marcas" "rc marcas2" "rc marcasen invitado" "rc barf ingles" "sa vac exp" "sa rut lnk" "sa aud" "sa tam" "sa largo" "fd f360 f768" "fd f390d f1366" "fd f1918d fen" "cal cal" "cal2 guest"
r(){ set -- $1; n=$(echo "$*" | tr ' ' '_'); f=$1; shift; timeout 110 node $f.cjs "$@" > "o_$n.txt" 2>&1; c=$?; echo "$n: salida $c, fallas $(grep -c FALLA "o_$n.txt")"; grep FALLA "o_$n.txt" | cut -c1-220; }
export -f r; printf '%s\n' "$@" | xargs -P4 -I{} bash -c 'r "{}"'
