#!/bin/sh
# contact sheet of stills: sh sheet.sh out.jpg t1 t2 ...
out=$1; shift; args=""; n=0; for t in "$@"; do args="$args -i stills/t_$t.jpg"; n=$((n+1)); done
ffmpeg -y -loglevel error $args -filter_complex "$(i=0; s=""; while [ $i -lt $n ]; do s="$s[$i:v]scale=432:768[v$i];"; i=$((i+1)); done; i=0; while [ $i -lt $n ]; do s="$s[v$i]"; i=$((i+1)); done; echo "${s}xstack=inputs=$n:layout=$(i=0; l=""; while [ $i -lt $n ]; do l="$l$(( (i%5)*432 ))_$(( (i/5)*768 ))|"; i=$((i+1)); done; echo ${l%|})")" -frames:v 1 $out
