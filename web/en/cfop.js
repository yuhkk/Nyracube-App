/* Beginner CFOP content. Algorithm references: https://jperm.net/algs/2lookoll and https://jperm.net/algs/2look/pll . German explanations and cross examples are original. */
(function(root){
'use strict';
const Cube=root.Cube;
const newCategories=[
  {
    "id": "cross_basics",
    "phase": "cross",
    "title": "Basics",
    "subtitle": "Find, align and insert edges",
    "cases": [
      {
        "id": "cross_align",
        "title": "Align on top",
        "algs": [
          [
            "U",
            "F2"
          ]
        ],
        "recognition": "A white edge is on the top layer. First align it above its matching side centre, then insert it on the bottom.",
        "goal": "White faces down; the side colour matches its centre."
      },
      {
        "id": "cross_middle",
        "title": "Insert from the middle",
        "camera": {"phi": -35},
        "algs": [
          [
            "F'"
          ]
        ],
        "recognition": "The white edge is between two side faces. One suitable quarter turn inserts it here.",
        "goal": "The edge fits correctly in the white cross."
      },
      {
        "id": "cross_flip",
        "title": "Reorient white",
        "algs": [
          [
            "F",
            "R",
            "U",
            "R'",
            "F2"
          ]
        ],
        "recognition": "The white sticker initially points the wrong way. Follow the edge through the setup and insertion.",
        "goal": "The white cross edges are correctly oriented."
      },
      {
        "id": "cross_space",
        "title": "Make room below",
        "algs": [
          [
            "D",
            "R",
            "D'"
          ]
        ],
        "recognition": "The bottom layer can move briefly out of the way. Insert an edge, then restore the cross pieces that were already aligned.",
        "goal": "All four cross edges match their side centres."
      }
    ]
  },
  {
    "id": "cross_examples",
    "phase": "cross",
    "title": "Plan the cross",
    "subtitle": "Consider several edges together",
    "cases": [
      {
        "id": "cross_chain",
        "title": "Connect the moves",
        "algs": [
          [
            "U",
            "F2",
            "R2"
          ]
        ],
        "recognition": "Plan the top-layer alignment and both insertions as one continuous sequence.",
        "goal": "The white cross matches all four side centres."
      },
      {
        "id": "cross_plan",
        "title": "Look ahead",
        "algs": [
          [
            "U",
            "F2",
            "U'",
            "R2",
            "D",
            "L2",
            "D'"
          ]
        ],
        "recognition": "Before the first move, watch how the other white edges will move. The D move is undone at the end.",
        "goal": "All four cross edges are in place."
      },
      {
        "id": "cross_full",
        "title": "A complete cross",
        "algs": [
          [
            "F2",
            "U",
            "R2",
            "D'",
            "L2",
            "B2",
            "D"
          ]
        ],
        "recognition": "This is an example of a complete cross. Go through it slowly first, then plan it mentally without the animation.",
        "goal": "White is on the bottom; all four side colours match their centres."
      }
    ]
  },
  {
    "id": "oll_edges",
    "phase": "oll",
    "title": "Orient edges",
    "subtitle": "Step 1 · the yellow cross",
    "cases": [
      {
        "id": "oll_line",
        "title": "Line",
        "algs": [
          [
            "F",
            "R",
            "U",
            "R'",
            "U'",
            "F'"
          ]
        ],
        "recognition": "Two yellow edges form a straight line. The corners do not matter in this step.",
        "goal": "All four yellow edges face up."
      },
      {
        "id": "oll_lshape",
        "title": "L-Form",
        "algs": [
          [
            "f",
            "R",
            "U",
            "R'",
            "U'",
            "f'"
          ]
        ],
        "recognition": "Two yellow edges form an L. Match its orientation to the top view.",
        "goal": "The yellow cross is oriented."
      },
      {
        "id": "oll_dot",
        "title": "Dot",
        "algs": [
          [
            "F",
            "R",
            "U",
            "R'",
            "U'",
            "F'",
            "f",
            "R",
            "U",
            "R'",
            "U'",
            "f'"
          ]
        ],
        "recognition": "None of the four yellow edges face up. The yellow centre alone is not a cross.",
        "goal": "The dot becomes the yellow cross."
      }
    ]
  },
  {
    "id": "oll_corners",
    "phase": "oll",
    "title": "Orient corners",
    "subtitle": "Step 2 · the yellow face",
    "cases": [
      {
        "id": "oll_sune",
        "title": "Sune",
        "algs": [
          [
            "R",
            "U",
            "R'",
            "U",
            "R",
            "U2",
            "R'"
          ]
        ],
        "recognition": "One yellow corner faces up. Check the yellow side stickers too; they distinguish Sune from Anti-Sune.",
        "goal": "The entire yellow face points up."
      },
      {
        "id": "oll_antisune",
        "title": "Anti-Sune",
        "algs": [
          [
            "R",
            "U2",
            "R'",
            "U'",
            "R",
            "U'",
            "R'"
          ]
        ],
        "recognition": "One yellow corner faces up. The yellow side stickers differ from Sune.",
        "goal": "The yellow face is oriented."
      },
      {
        "id": "oll_h",
        "title": "H-Form",
        "algs": [
          [
            "R",
            "U",
            "R'",
            "U",
            "R",
            "U'",
            "R'",
            "U",
            "R",
            "U2",
            "R'"
          ]
        ],
        "recognition": "No yellow corners face up. Compare the yellow side stickers with the top view.",
        "goal": "The yellow face is oriented."
      },
      {
        "id": "oll_pi",
        "title": "Pi shape",
        "algs": [
          [
            "R",
            "U2",
            "R2",
            "U'",
            "R2",
            "U'",
            "R2",
            "U2",
            "R"
          ]
        ],
        "recognition": "No yellow corners face up. The side-sticker pattern distinguishes this case from the H shape.",
        "goal": "The yellow face is oriented."
      },
      {
        "id": "oll_u",
        "title": "U-Form",
        "algs": [
          [
            "R2",
            "D",
            "R'",
            "U2",
            "R",
            "D'",
            "R'",
            "U2",
            "R'"
          ]
        ],
        "recognition": "Two yellow corners face up. Check the adjacent sides before you start.",
        "goal": "The yellow face is oriented."
      },
      {
        "id": "oll_t",
        "title": "T-Form",
        "algs": [
          [
            "r",
            "U",
            "R'",
            "U'",
            "r'",
            "F",
            "R",
            "F'"
          ]
        ],
        "recognition": "Two yellow corners face up. Their positions and yellow side stickers determine how to hold the cube.",
        "goal": "The yellow face is oriented."
      },
      {
        "id": "oll_l",
        "title": "L-Form",
        "algs": [
          [
            "F",
            "R'",
            "F'",
            "r",
            "U",
            "R",
            "U'",
            "r'"
          ]
        ],
        "recognition": "Two yellow corners face up. Match the top and side stickers to the pattern shown.",
        "goal": "The yellow face is oriented."
      }
    ]
  },
  {
    "id": "pll_corners",
    "phase": "pll",
    "title": "Permute corners",
    "subtitle": "Step 1 · put the corners in place",
    "cases": [
      {
        "id": "pll_t",
        "title": "T-Perm",
        "algs": [
          [
            "R",
            "U",
            "R'",
            "U'",
            "R'",
            "F",
            "R2",
            "U'",
            "R'",
            "U'",
            "R",
            "U",
            "R'",
            "F'"
          ]
        ],
        "recognition": "Two adjacent corners need to swap. Compare the corner colours with all four side strips; the grey edges are solved afterwards.",
        "goal": "The corners are in their correct positions."
      },
      {
        "id": "pll_y",
        "title": "Y-Perm",
        "algs": [
          [
            "F",
            "R",
            "U'",
            "R'",
            "U'",
            "R",
            "U",
            "R'",
            "F'",
            "R",
            "U",
            "R'",
            "U'",
            "R'",
            "F",
            "R",
            "F'"
          ]
        ],
        "recognition": "Two diagonally opposite corners need to swap. The grey edges do not matter in this step.",
        "goal": "The corners are in their correct positions."
      }
    ]
  },
  {
    "id": "pll_edges",
    "phase": "pll",
    "title": "Permute edges",
    "subtitle": "Step 2 · finish the cube",
    "cases": [
      {
        "id": "pll_ua",
        "title": "Ua-Perm",
        "algs": [
          [
            "R",
            "U'",
            "R",
            "U",
            "R",
            "U",
            "R",
            "U'",
            "R'",
            "U'",
            "R2"
          ]
        ],
        "recognition": "One side is already a solid colour. The other three upper edges form a three-cycle. Compare their colours to determine the direction.",
        "goal": "All pieces are in place."
      },
      {
        "id": "pll_ub",
        "title": "Ub-Perm",
        "algs": [
          [
            "R2",
            "U",
            "R",
            "U",
            "R'",
            "U'",
            "R'",
            "U'",
            "R'",
            "U",
            "R'"
          ]
        ],
        "recognition": "As with Ua, one side is already a solid colour; the other three edges cycle in the opposite direction.",
        "goal": "The cube is solved."
      },
      {
        "id": "pll_h",
        "title": "H-Perm",
        "algs": [
          [
            "M2",
            "U",
            "M2",
            "U2",
            "M2",
            "U",
            "M2"
          ]
        ],
        "recognition": "Opposite upper edges swap positions. The corners stay in place.",
        "goal": "The cube is solved."
      },
      {
        "id": "pll_z",
        "title": "Z-Perm",
        "algs": [
          [
            "M'",
            "U",
            "M2",
            "U",
            "M2",
            "U",
            "M'",
            "U2",
            "M2"
          ]
        ],
        "recognition": "Two adjacent pairs of edges swap positions. Compare all four side strips.",
        "goal": "The cube is solved."
      }
    ]
  }
];

function inverse(tokens){return tokens.slice().reverse().map(t=>t.includes('2')?t.replace("'",''):t.endsWith("'")?t.slice(0,-1):t+"'");}
function apply(initial,tokens){return tokens.reduce((s,t)=>Cube.turn(s,t),initial);}
function target(kind){return Cube.solved().map(st=>{
 const s=st.slice(),edge=Math.abs(s[0])+Math.abs(s[1])+Math.abs(s[2])===2,center=Math.abs(s[0])+Math.abs(s[1])+Math.abs(s[2])===1;
 if(kind==='cross'){if(!(center||(edge&&s[1]===-1)))s[6]='G';}
 if(kind==='oll_edges'){if(s[1]===1&&!(s[4]===1&&(edge||center)))s[6]='G';}
 if(kind==='oll_corners'){if(s[1]===1&&s[4]!==1)s[6]='G';}
 if(kind==='pll_corners'){if(s[1]===1&&edge&&s[4]!==1)s[6]='G';}
 return s;
 });}
for(const cat of newCategories){
 const kind=cat.phase==='cross'?'cross':cat.id;
 cat.cases=cat.cases.map((c,i)=>({...c,number:i+1,phase:cat.phase,mirror:false,view:cat.phase==='cross'?'cube':'top',camera:cat.phase==='cross'?{elev:-28,...c.camera}: {},initial:apply(target(kind),inverse(c.algs[0])),fullInitial:apply(Cube.solved(),inverse(c.algs[0])),
  holding:cat.phase==='cross'?"White stays on the bottom, green in front and orange on the right. These examples use a slightly lower camera angle so you can see the white cross.":cat.phase==='oll'?"Yellow is on top. In the preview, green is in front and orange on the right; “Front” appears below the top view. Align the yellow pattern as shown using U, U′ or U2. The yellow side stickers matter too, rather than the other colours.":"Keep yellow on top. In the preview, green is in front and orange on the right; “Front” appears below the top view. Compare the colour groups and positions to be swapped. Rotate the whole cube around its vertical axis to choose the correct front; use U, U′ or U2 to align the layer. Your side colours may differ from the example.",
  next:cat.phase==='cross'?"One possible solution for this exact starting state. Practise the idea, then find your own solutions.":cat.id==='oll_edges'?"Skip this step if the yellow cross is already formed. The corners come next.":cat.id==='oll_corners'?"After OLL, the last-layer side colours need not match yet. PLL takes care of that.":cat.id==='pll_corners'?"The edges come next. If the entire upper layer is offset, align it with U, U′ or U2.":"If only the entire upper layer is offset, align it with the side centres using U, U′ or U2 (AUF).",
  endLabel:cat.phase==='cross'?"Cross oriented":cat.id==='oll_edges'?"Yellow cross oriented":cat.id==='oll_corners'?"Yellow face oriented":cat.id==='pll_corners'?"Corners in place":"Cube solved"}));
}
const f2l=root.CFOP_DATA.map(c=>({...c,phase:'f2l'}));
const phases=[
 {id:'cross',title:'Cross',subtitle:"Plan & understand",summary:"Four white edges matching their side centres.",label:"7 animated examples",categories:newCategories.filter(c=>c.phase==='cross'),goal:target('cross'),camera:{elev:-28},intro:[["White on the bottom","The white cross edges belong on the bottom. The yellow centre stays on top."],["Side centres matter","White alone is not enough: the other colour on each edge must match its side centre."],["Plan several edges together","Watch which other edges move along with each turn. There is often more than one good solution."]]},
 {id:'f2l',title:'F2L',subtitle:"The first two layers",summary:"Connect a corner and edge, then insert them as a pair.",label:"41 cases · 6 categories",categories:f2l,goal:root.CFOP_DATA[0].cases[0].initial,intro:[["A corner and edge as a pair","Find a white corner and the edge with its other two colours. Together, they belong between the matching side centres."],["Prepare on top, then insert","Bring the pieces up if necessary, connect them and move the pair over its empty slot. Open, move across and close to insert them together."],["Four pairs, two complete layers","Solve all four slots in turn. After each complete insertion, the cross and any finished pairs should be restored."]]},
 {id:'oll',title:'OLL',subtitle:"Orient the last layer",summary:"First the yellow cross, then the yellow corners.",label:"2-look · 10 algorithms",categories:newCategories.filter(c=>c.phase==='oll'),goal:target('oll_corners'),intro:[["1 · Orient edges","Three cases orient all four yellow edges. If the cross is already formed, continue straight to the corners."],["2 · Orient corners","Seven cases orient the rest of the yellow face. The first two layers stay solved."]]},
 {id:'pll',title:'PLL',subtitle:"Permute the last layer",summary:"First put the corners in place, then the edges.",label:"2-look · 6 algorithms",categories:newCategories.filter(c=>c.phase==='pll'),goal:Cube.solved(),intro:[["1 · Permute corners","T-perm and Y-perm place the yellow corners in their correct positions."],["2 · Permute edges","Ua, Ub, H and Z solve the remaining edges. A final U turn aligns the layer with the centres if needed."]]}
];
root.CFOP_LIBRARY={phases,categories:phases.flatMap(p=>p.categories),inverse,apply,target};
})(typeof window!=='undefined'?window:globalThis);
