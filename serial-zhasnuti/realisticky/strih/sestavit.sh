#!/bin/bash
# Realistický díl 1 – střih. Dialogové klipy (Wan 2.7) už obsahují český dabing synchronizovaný s ústy.
set -e
cd "$(dirname "$0")"
V=../video; Z=../../dil1/zvuk
SHOTS=(01 02 03 04 05 06 07 08 09 10 11)
DUR=(5 3 3 7 5 5 8 4 8 5 5)          # = 58 s + 2 s černá
VOL=(0.4 1.6 1.6 0.4 1.6 0.4 0.4 1.6 0.3 0.4 1.6)   # dialogy hlasitě, ostatní ambient tišeji
rm -f seznam.txt
for i in "${!SHOTS[@]}"; do
  s=${SHOTS[$i]}
  ffmpeg -v error -y -i $V/$s.mp4 -t ${DUR[$i]} \
    -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30,setsar=1" \
    -af "volume=${VOL[$i]},aresample=48000,aformat=channel_layouts=stereo,apad" -t ${DUR[$i]} \
    -c:v libx264 -preset fast -crf 18 -c:a aac -ar 48000 -ac 2 k$s.mp4
  echo "file 'k$s.mp4'" >> seznam.txt
done
ffmpeg -v error -y -f concat -safe 0 -i seznam.txt -c copy obraz.mp4
ffmpeg -v error -y -i obraz.mp4 -i $Z/hudba.mp3 -filter_complex "\
[0:v]tpad=stop_mode=add:stop_duration=2:color=black,fade=t=out:st=57.4:d=0.6,subtitles=titulky.ass[v];\
[0:a]apad=pad_dur=2,asplit=2[clip][sc];\
[1:a]volume=0.45,afade=t=out:st=58.5:d=1.5[m];\
[m][sc]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[mduck];\
[clip][mduck]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]" \
  -map "[v]" -map "[a]" -t 60 -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ../ZHASNUTI-dil1-realisticky.mp4
rm -f k*.mp4 obraz.mp4 seznam.txt
echo hotovo
