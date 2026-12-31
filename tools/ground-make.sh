#!/bin/bash
# puts js/ground.js and art/bases.js into the test copy
cd "$(dirname "$0")/.."; bash tools/review.sh make; grep -q js/ground.js review.html || sed -i 's#^<script src="js/savemove.js[^>]*></script>#&\n<script src="art/bases.js"></script>\n<script src="js/ground.js"></script>#' review.html; grep -c ground.js review.html
