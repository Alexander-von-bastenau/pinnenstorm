#!/bin/bash
# The voice studio in an empty workspace:   bash sound-studio/voice/setup.sh
# Makes /home/claude/voice from what is kept in this folder and downloads the free models (about 4.2 GB, 10 to 20 minutes).
# KEEP=<folder> : an older /home/claude/voice: big files are taken from there instead of downloaded.
set -e
S=$(cd "$(dirname "$0")" && pwd); V=/home/claude/voice; mkdir -p $V/{lines,ref,raw,final,bin,m1,asr}; cd $V
cp $S/*.py $S/srv.sh $S/chosen.json $S/centres.json $V/; mv $V/lines.py $V/kids.py $V/lines/
[ -d venv ] || python3 -m venv --system-site-packages venv
venv/bin/pip install -q numpy scipy soundfile soxr pyloudnorm praat-parselmouth pedalboard onnxruntime librosa speechmos gguf sherpa-onnx
# polite download: when a site says "too many requests", wait as long as it asks
get(){ [ -s "$2" ] && return 0; [ -n "$KEEP" ] && [ -s "$KEEP/$2" ] && { cp "$KEEP/$2" "$2"; echo "kept $2"; return 0; }
  for i in $(seq 1 60); do curl -sL -f -C - -D .h -o "$2.part" "$1" && { mv "$2.part" "$2"; echo "$(date +%T) $2"; return 0; }
    r=$(grep -i '^retry-after' .h | tail -1 | tr -dc 0-9); echo "$(date +%T) $2: $(grep -i '^HTTP' .h | tail -1 | tr -d '\r'), wait ${r:-45}"; sleep ${r:-45}; done; return 1; }
G=https://github.com; H=https://huggingface.co/ggml-org/VoxCPM2-GGUF/resolve/main; A=$G/k2-fsa/sherpa-onnx/releases/download
# 1. the program that speaks
get $G/ggml-org/llama.cpp/releases/download/b13683/llama-b13683-bin-ubuntu-x64.tar.gz bin/ll.tgz; [ -d bin/llama-b13683 ] || tar xzf bin/ll.tgz -C bin
# 2. the voice model; its second half is made 8 bit here, which makes recording a lot faster on this computer
get $H/VoxCPM2-Q8_0.gguf m1/VoxCPM2-Q8_0.gguf
[ -n "$KEEP" ] && [ -s "$KEEP/m1/mmproj-VoxCPM2-Q8.gguf" ] && [ ! -s m1/mmproj-VoxCPM2-Q8.gguf ] && cp "$KEEP/m1/mmproj-VoxCPM2-Q8.gguf" m1/
[ -s m1/mmproj-VoxCPM2-Q8.gguf ] || { get $H/mmproj-VoxCPM2-BF16.gguf m1/mmproj-VoxCPM2-BF16.gguf; venv/bin/python quant.py m1/mmproj-VoxCPM2-BF16.gguf m1/mmproj-VoxCPM2-Q8.gguf; }
# 3. the ears: two speech recognisers and one that knows who is speaking
for m in sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 sherpa-onnx-whisper-base.en; do get $A/asr-models/$m.tar.bz2 asr/$m.tar.bz2; [ -d asr/$m ] || tar xjf asr/$m.tar.bz2 -C asr; done
get "$A/speaker-recongition-models/wespeaker_en_voxceleb_CAM%2B%2B.onnx" "asr/wespeaker_en_voxceleb_CAM++.onnx"
# 4. the references and all lines as they are in the game
venv/bin/python rebuild.py $S
echo "READY. Start the voice server:  bash $V/srv.sh > $V/srv.log 2>&1 &"
