#!/bin/bash
# two at a time
cd /home/claude/studio
printf '%s\n' "$@" | xargs -P 2 -I{} sh -c 'python3 t_{}.py > {}.log 2>&1; echo "{} done" >> build.log'
echo ALL >> build.log
