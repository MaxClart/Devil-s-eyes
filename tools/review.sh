#!/bin/bash
# The test copy (Max, 2026-12-24: "review the map before uploading it"). Map changes are made in js/cleanmap.next.js, art/map-next, art/bg-next; review.html shows them; the real game stays as it is.
#   tools/review.sh make    writes review.html        tools/review.sh live    after looking at the rooms: puts them into the game
cd "$(dirname "$0")/.."
if [ "$1" = live ]; then cp js/cleanmap.next.js js/cleanmap.js; [ -d art/map-next ] && cp art/map-next/* art/map/; [ -d art/bg-next ] && cp art/bg-next/* art/bg/; v=$(date +%s); sed -i -E "s#js/cleanmap.js\?v=[0-9]+#js/cleanmap.js?v=$v#; s#art/map/list.js[^\"]*#art/map/list.js?v=$v#; s#art/bg/list.js[^\"]*#art/bg/list.js?v=$v#" index.html; echo live
else mkdir -p art/map-next art/bg-next; [ -f art/map-next/list.js ] || cp art/map/* art/map-next/; [ -f art/bg-next/list.js ] || cp art/bg/* art/bg-next/
  sed -E 's#js/cleanmap.js[^"]*#js/cleanmap.next.js#; s#art/map/list.js[^"]*#art/map-next/list.js#; s#art/bg/list.js[^"]*#art/bg-next/list.js#; s#<script src="js/core.js#<script>window.NEXT = "-next";</script>\n&#' index.html > review.html; grep -c next review.html; fi
