#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p ../.build
clang++ -isystem "$(xcrun --show-sdk-path)/usr/include/c++/v1" -std=c++17 -O3 render.cpp -o ../.build/paint
i=0
for scene in land sky water space underground; do
  ../.build/paint "$i" 960 | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 960x540 -i - -c:v libwebp -lossless 1 -compression_level 5 "$scene-sm.webp"
  ../.build/paint "$i" 1920 | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -i - -c:v libwebp -lossless 1 -compression_level 5 "$scene.webp"
  i=$((i+1))
done
