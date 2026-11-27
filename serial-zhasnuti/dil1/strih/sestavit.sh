#!/bin/bash
# Sestaví díl 1: klipy -> střih, dabing, hudba, titulky
set -e
cd "$(dirname "$0")"
V=../video; Z=../zvuk
# délky záběrů (s): 1:5 2:8 3:7 4:6 5:5 6:10 7:9 8:10 = 60 s
DUR=(0 5 8 7 6 5 10 9 10)
# hlasitost původního zvuku klipů (2,4,7 ztlumit – mohou obsahovat nesrozumitelnou řeč)
VOL=(0 0.5 0 0.45 0 0.5 0.45 0 0.5)
rm -f seznam.txt
for i in 1 2 3 4 5 6 7 8; do
  ffmpeg -v error -y -i $V/$i.mp4 -t ${DUR[$i]} \
    -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30,setsar=1" \
    -af "volume=${VOL[$i]},aresample=48000,apad" -t ${DUR[$i]} \
    -c:v libx264 -preset fast -crf 18 -c:a aac -ar 48000 -ac 2 k$i.mp4
  echo "file 'k$i.mp4'" >> seznam.txt
done
ffmpeg -v error -y -f concat -safe 0 -i seznam.txt -c copy obraz.mp4
# poslední 2 s ztmavit do černa pro "DÍL 2 ZÍTRA"
ffmpeg -v error -y -i obraz.mp4 -i $Z/hudba.mp3 \
  -i $Z/rita1.mp3 -i $Z/eskju1.mp3 -i $Z/rita2.mp3 -i $Z/rita3.mp3 -i $Z/rita4.mp3 \
  -filter_complex "\
[0:v]fade=t=out:st=57.6:d=0.6,subtitles=titulky.ass[v];\
[1:a]volume=0.5,afade=t=out:st=58.5:d=1.5[m];\
[2:a]adelay=6000|6000,volume=1.6[d1];[3:a]adelay=9000|9000,volume=1.6[d2];\
[4:a]adelay=21000|21000,volume=1.6[d3];[5:a]adelay=36000|36000,volume=1.6[d4];\
[6:a]adelay=53000|53000,volume=1.6[d5];\
[d1][d2][d3][d4][d5]amix=inputs=5:normalize=0,aformat=channel_layouts=stereo,asplit=2[dlg][dsc];\
[m][dsc]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[mduck];\
[0:a][mduck][dlg]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]" \
  -map "[v]" -map "[a]" -t 60 -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ../ZHASNUTI-dil1.mp4
echo hotovo
