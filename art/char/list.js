// Illustrated characters, by name. A pose listed here is played from its picture sheet; a pose that is not listed keeps the code-drawn figure.
// name: { px: sheet pixels per game unit, foot: [x, y] of the floor point inside one cell, cell: [w, h], poses: { pose: { src, n: frames, by: 'q' | 't', fps } }, same: { otherPose: 'pose' } }
// by 'q': the frames follow the progress of the blow, so hits land exactly when they did. by 't': a loop at fps.
// Names: girl, angel, npc.wick ..., and every enemy and boss by its SPEC name. Written by tools/packfigures.js.
var SPRITES = {
  "part.scythe": {"px":4,"foot":[318,182],"cell":[730,602],"poses":{"idle":{"src":"part.scythe-idle.webp","n":1,"by":"t","fps":1}}},
  "part.halo": {"px":19.4,"foot":[420,327],"cell":[818,516],"poses":{"idle":{"src":"part.halo-idle.webp","n":1,"by":"t","fps":1}}},
  "part.wing": {"px":8.2,"foot":[442,27],"cell":[484,603],"poses":{"idle":{"src":"part.wing-idle.webp","n":1,"by":"t","fps":1}}},
  "part.wingopen": {"px":7.4,"foot":[760,469],"cell":[795,636],"poses":{"idle":{"src":"part.wingopen-idle.webp","n":1,"by":"t","fps":1}}},
  "girlbody": {"px":5,"foot":[296,745],"cell":[674,802],"poses":{"idle":{"src":"girlbody-idle.webp","n":1,"by":"t","fps":1}}},
  "part.body": {"px":5.4,"foot":[313.2,511],"cell":[448,527],"poses":{"idle":{"src":"part.body-idle.webp","n":1,"by":"t","fps":1}}},
  "part.sleeve": {"px":14,"foot":[50,90],"cell":[270,180],"poses":{"idle":{"src":"part.sleeve-idle.webp","n":1,"by":"t","fps":1}}},
  "part.fore": {"px":14,"foot":[42,84],"cell":[280,168],"poses":{"idle":{"src":"part.fore-idle.webp","n":1,"by":"t","fps":1}}},
  "part.leg": {"px":12,"foot":[107.5,70],"cell":[226,339],"poses":{"idle":{"src":"part.leg-idle.webp","n":1,"by":"t","fps":1}}},
  "part.bodybare": {"px":5.4,"foot":[313.2,511],"cell":[448,527],"poses":{"idle":{"src":"part.bodybare-idle.webp","n":1,"by":"t","fps":1}}},
  "part.angelwing": {"px":7.4,"foot":[804,737],"cell":[824,843],"poses":{"idle":{"src":"part.angelwing-idle.webp","n":1,"by":"t","fps":1}}},
};
