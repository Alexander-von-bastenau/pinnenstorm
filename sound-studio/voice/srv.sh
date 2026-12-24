#!/bin/bash
# speech server: keeps the voice model in memory
B=/home/claude/voice/bin/llama-b13683
exec $B/llama-server -m /home/claude/voice/m1/VoxCPM2-Q8_0.gguf -mm /home/claude/voice/m1/mmproj-VoxCPM2-Q8.gguf -t 2 --host 127.0.0.1 --port 9931 -np 1 -c 2048
