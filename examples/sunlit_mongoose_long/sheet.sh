#!/bin/sh
# contact sheets of stills: sh sheet.sh <out prefix> <files...>, 9 per sheet
out=$1; shift; i=0; n=0; set -- "$@"
while [ $# -gt 0 ]; do b=""; c=0; while [ $# -gt 0 ] && [ $c -lt 9 ]; do b="$b -i $1"; shift; c=$((c+1)); done
  ffmpeg -y -loglevel error $b -filter_complex "$(j=0; s=""; while [ $j -lt $c ]; do printf "[%d:v]scale=640:360[v%d];" $j $j; s="$s[v$j]"; j=$((j+1)); done; printf "%sxstack=inputs=%d:layout=%s" "$s" $c "$(j=0; l=""; while [ $j -lt $c ]; do l="$l$([ $j -gt 0 ] && echo '|')$((j%3*640))_$((j/3*360))"; j=$((j+1)); done; echo $l)")" -frames:v 1 ${out}_$n.jpg; n=$((n+1)); done
