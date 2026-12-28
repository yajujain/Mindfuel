#!/bin/sh
# sheet.sh name t1 t2 ... : renders stills and tiles them 2 across at 960 wide each
n=$1; shift; node render.mjs stills "$@" 2>&1 | grep -i "error" ; in=""; for t in "$@"; do in="$in -i stills/t_$t.jpg"; done
c=$#; rows=$(( (c + 3) / 4 ))
ffmpeg -y -loglevel error $in -filter_complex "concat=n=$c:v=1:a=0,scale=432:-1,tile=4x$rows" -frames:v 1 -q:v 4 stills/sheet_$n.jpg
