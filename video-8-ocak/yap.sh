#!/bin/bash
# bash yap.sh CIKTI.mp4 SFX_KLASORU MUZIK.wav PYTHON KONUSMA...   (konuşma: 8 dosya ya da tek kayıt)
set -e; cd "$(dirname "$0")"; O=$1 F=$2 M=$3 P=$4; shift 4; T=$(mktemp -d)
"$P" ses.py zaman "$@"; node hizli.js sayfa.html "$T/k"; "$P" ses.py miks olaylar.json "$F" "$M" "$T/m.wav"
ffmpeg -v error -y -framerate 30 -i "$T/k/%05d.png" -i "$T/m.wav" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$O"; rm -rf "$T"
