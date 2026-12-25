/* Complete Dataset for Algorithmic Puzzles #1–#30
   Reference: Anany Levitin & Maria Levitin, "Algorithmic Puzzles" (Oxford University Press, 2011) */

window.PuzzleHub = window.PuzzleHub || {};
window.PuzzleHub.visualizers = window.PuzzleHub.visualizers || {};

window.PuzzleHub.STRATEGIES = [
  { id: "all", label: "All Strategies", cls: "tag-other" },
  { id: "Invariant", label: "Invariant", cls: "tag-invariant", desc: "A property preserved after every allowed step. Used to prove impossibility, count exact moves, or force a valid strategy (e.g., parity, checkerboard coloring, row/column sets)." },
  { id: "Decrease-and-Conquer", label: "Decrease & Conquer", cls: "tag-decrease", desc: "Reduces a problem of size n to one smaller instance of size n−1, n−2, n/2, n/3, or a variable amount, either top-down (recursively) or bottom-up (incrementally)." },
  { id: "Divide-and-Conquer", label: "Divide & Conquer", cls: "tag-divide", desc: "Partitions a problem into multiple smaller subproblems of similar structure, solves each, and combines the results into the complete solution." },
  { id: "Dynamic Programming", label: "Dynamic Programming", cls: "tag-dp", desc: "Solves overlapping subproblems once and stores their answers in a table (bottom-up), using optimal substructure to build the final result." },
  { id: "Transform-and-Conquer", label: "Transform & Conquer", cls: "tag-transform", desc: "First transforms a problem via instance simplification (e.g., odd→even), representation change (e.g., pairing, weighting, intervals), or problem reduction." },
  { id: "Greedy", label: "Greedy Approach", cls: "tag-greedy", desc: "Builds a solution piece by piece by picking the best local choice available at each step—often paired with a proof that it achieves global optimality." },
  { id: "Backtracking", label: "Backtracking", cls: "tag-backtrack", desc: "Constructs solutions one component at a time and prunes dead-end partial candidates in a state-space tree before exploring deeper." },
  { id: "Output Analysis", label: "Output / Step Analysis", cls: "tag-analysis", desc: "Analyzes a given procedure to predict its output, count its exact steps, or characterize worst-case behavior using math formulas and modular arithmetic." },
  { id: "Other", label: "Proof & Other", cls: "tag-other", desc: "Includes state-space exploration, contradiction proofs, non-greedy optimization insights, and clever structural arguments." }
];

window.PuzzleHub.PUZZLES = [
  {
    id: 1,
    title: "A Wolf, a Goat, and a Cabbage",
    icon: "🛶",
    pages: "p. 32 · Hint p. 72 · Sol p. 82",
    strategies: ["Other", "Transform-and-Conquer"],
    primaryStrategy: "Other",
    teaser: "Ferry three incompatible passengers across a river one at a time without leaving predator with prey.",
    vizSubtitle: "Play manually or step through both optimal 7-trip solutions",
    statement: `<p>A man finds himself on a riverbank with a wolf, a goat, and a head of cabbage. He needs to transport all three to the other side of the river in his boat.</p><p>However, the boat has room for only the man himself and one other item (either the wolf, the goat, or the cabbage). In his absence, the wolf would eat the goat, and the goat would eat the cabbage. Show how the man can get all these “passengers” to the other side.</p>`,
    hint: "With one insignificant exception, the puzzle can be solved by making a sequence of the only moves available in each situation.",
    answer: "7 river crossings (two symmetric optimal solutions).",
    logic: [
      { title: "Forced opening move", text: "On trip 1, the man <strong>must</strong> take the goat (g). Leaving wolf + goat or goat + cabbage together would be fatal." },
      { title: "Return alone", text: "On trip 2, the man returns alone. The right bank safely holds just the goat." },
      { title: "The only branch (trip 3)", text: "He can take either the <strong>wolf (w)</strong> or the <strong>cabbage (c)</strong> across—both choices are symmetric." },
      { title: "Bring the goat back (trip 4)", text: "He cannot leave the goat with the wolf (or cabbage), so he must bring the goat back to the left bank." },
      { title: "Take the remaining item (trip 5)", text: "He carries the cabbage (or wolf) across, leaving the wolf and cabbage safely together on the right bank." },
      { title: "Finish the crossing (trips 6–7)", text: "He returns alone, then carries the goat across for the final time. Representing states as vertices of a cube (state-space graph) proves 7 trips is strictly minimal." }
    ],
    formulaLabel: "State-Space Shortest Path",
    formula: "Mwg c ──Mg──▶ wc | Mg ──M──▶ Mwc | g ──Mw──▶ c | Mgw ──Mg──▶ Mgc | w ──Mc──▶ g | Mwc ──M──▶ Mg | wc ──Mg──▶ | Mwgc",
    pseudocode: `// BFS on the state-space graph of safe configurations
start = (Left: {M, W, G, C}, Right: {})
goal  = (Left: {}, Right: {M, W, G, C})

function isSafe(bank):
    if M in bank: return true
    if (W in bank and G in bank): return false
    if (G in bank and C in bank): return false
    return true

queue ← [ [start] ]
visited ← { start }
while queue is not empty:
    path ← queue.dequeue()
    curr ← path.last()
    if curr == goal: return path   // length 7 trips
    for each nextState reachable by M + {0 or 1 item}:
        if isSafe(nextState.L) and isSafe(nextState.R) and nextState ∉ visited:
            visited.add(nextState)
            queue.enqueue(path + [nextState])`,
    timeCx: "O(V + E) · V ≤ 10 safe states",
    spaceCx: "O(V) visited states",
    comments: "Most puzzles don’t admit such simple greedy-forced paths; here the man has only one meaningful choice on every trip except trip 3. The puzzle can also be modeled as vertices of a 3D cube or solved via BFS on a state-space graph.",
    source: "Alcuin of York’s medieval Latin collection Propositiones ad Acuendos Juvenes (c. 735–804), the earliest known collection of mathematical puzzles."
  },
  {
    id: 2,
    title: "Glove Selection",
    icon: "🧤",
    pages: "p. 32 · Hint p. 72 · Sol p. 83",
    strategies: ["Output Analysis"],
    primaryStrategy: "Output Analysis",
    teaser: "Draw gloves in the dark to guarantee a matching pair—and one matching pair of every color.",
    vizSubtitle: "Adversarial worst-case drawer for Parts (a) & (b)",
    statement: `<p>There are 20 gloves in a drawer: 5 pairs of black gloves, 3 pairs of brown, and 2 pairs of gray. You select the gloves in the dark and can check them only after a selection has been made.</p><p>What is the smallest number of gloves you need to select to guarantee getting the following?</p><ol type="a"><li>At least one matching pair</li><li>At least one matching pair of each color</li></ol>`,
    hint: "Imagine a malevolent adversary who wants you to draw as many gloves as possible before getting what you need. Note that gloves are not socks: they can be right-handed and left-handed.",
    answer: "(a) 11 gloves · (b) 19 gloves.",
    logic: [
      { title: "Gloves are handed (L ≠ R)", text: "Unlike socks, a matching pair requires one <strong>left-hand</strong> and one <strong>right-hand</strong> glove of the same color." },
      { title: "Part (a): At least one matching pair", text: "In the worst case, an adversary hands you all <strong>5 black + 3 brown + 2 gray = 10 gloves</strong> all for the <em>same</em> hand (say, all Left). None match." },
      { title: "Force the match", text: "The <strong>11th glove</strong> must be for the opposite hand (Right) of one of the three colors, guaranteeing a matching pair. Thus <strong>10 + 1 = 11</strong>." },
      { title: "Part (b): One pair of each color", text: "An adversary delays completing the <em>last</em> color (the rarest one, gray). They give you all <strong>10 black</strong>, all <strong>6 brown</strong>, and <strong>2 same-hand gray</strong> gloves = <strong>18 gloves</strong>." },
      { title: "Force the final gray pair", text: "Only the 2 opposite-hand gray gloves remain in the drawer, so the <strong>19th glove</strong> guarantees a matching pair of all three colors: <strong>18 + 1 = 19</strong>." }
    ],
    formulaLabel: "Worst-Case Guarantee Formulas",
    formula: "Part (a): (5 + 3 + 2) + 1 = 11\nPart (b): (10 + 6 + 2) + 1 = 19   [general: total − min_pair_count + 1]",
    pseudocode: `// Given pairs = [p_1, p_2, ..., p_k] (2*p_i gloves per color)
function minForOnePair(pairs):
    // Worst case: every left-hand glove first
    return sum(pairs) + 1

function minForAllColors(pairs):
    // Worst case: all gloves of larger colors + one hand of smallest
    total ← 2 * sum(pairs)
    smallest ← min(pairs)
    return (total - smallest) + 1`,
    timeCx: "O(k) over k colors",
    spaceCx: "O(1)",
    comments: "This is a clean introductory example of worst-case analysis for algorithm efficiency, using the Pigeonhole Principle and an adversary argument.",
    source: "Classic sock-drawing variants appear in Martin Gardner’s aha! Insight (1978); the handed-glove twist appears in I. Moscovich’s 1000 Play Thinks (2001, Problem 18)."
  },
  {
    id: 3,
    title: "Rectangle Dissection",
    icon: "📐",
    pages: "p. 32 · Hint p. 72 · Sol p. 83",
    strategies: ["Decrease-and-Conquer", "Transform-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "Find every n > 1 for which a rectangle can be sliced into n right triangles, and construct it.",
    vizSubtitle: "Slide n and compare incremental vs odd→even methods",
    statement: `<p>Find all values of <em>n</em> &gt; 1 for which one can dissect a rectangle into <em>n</em> right triangles, and outline an algorithm for doing such a dissection.</p>`,
    hint: "Triangles in question need not be of the same size.",
    answer: "Possible for every integer n > 1.",
    logic: [
      { title: "Base case (n = 2)", text: "Slice the rectangle along one diagonal to produce <strong>2</strong> right triangles." },
      { title: "Key primitive (+1 triangle)", text: "Any right triangle can be split into <strong>2</strong> right triangles by drawing its <strong>altitude to the hypotenuse</strong>. Each such cut increases the total triangle count by exactly 1." },
      { title: "Method 1 — Incremental (Bottom-Up)", text: "Make 1 diagonal cut (2 triangles), then repeat the altitude cut <strong>n − 2 times</strong> on any available right triangle to reach n triangles." },
      { title: "Method 2 — Transform Odd → Even", text: "If n is even, cut the rectangle into <strong>n/2</strong> parallel strips and slice each strip diagonally. If n is odd, first dissect into <strong>n − 1</strong> right triangles, then split one triangle along its altitude." }
    ],
    formulaLabel: "Count Progression",
    formula: "Method 1: 1 diag cut → 2 right △; +(n−2) altitude cuts → n right △\nMethod 2: n=2k → k strips × 2;  n=2k+1 → (n−1) + 1 altitude cut",
    pseudocode: `// Method 1: Incremental (bottom-up decrease-by-1)
procedure dissectIncremental(rect, n):
    triangles ← splitByDiagonal(rect)   // 2 right triangles
    repeat n - 2 times:
        T ← pick any triangle in triangles
        (T1, T2) ← splitByAltitudeToHypotenuse(T)
        replace T with T1, T2 in triangles
    return triangles

// Method 2: Transform odd to even
procedure dissectStrips(rect, n):
    evenN ← (n is even) ? n : n - 1
    strips ← sliceParallel(rect, evenN / 2)
    triangles ← [splitByDiagonal(s) for s in strips].flatten()
    if n is odd:
        split triangles[0] along altitude to hypotenuse
    return triangles`,
    timeCx: "O(n) cuts",
    spaceCx: "O(n) triangles",
    comments: "The first solution illustrates the bottom-up incremental (decrease-by-1) strategy. The second illustrates transform-and-conquer by reducing the odd case to the simpler even case.",
    source: "Algorithmic Puzzles, Section 2 (#3), p. 32 & p. 83–84."
  },
  {
    id: 4,
    title: "Ferrying Soldiers",
    icon: "🪖",
    pages: "p. 32 · Hint p. 72 · Sol p. 84",
    strategies: ["Decrease-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "Two boys share a tiny rowboat that holds either 2 boys or 1 soldier. Ferry all 25 soldiers across.",
    vizSubtitle: "Watch each 4-trip cycle reduce remaining soldiers by 1",
    statement: `<p>A detachment of 25 soldiers must cross a wide and deep river with no bridge in sight. They notice two 12-year-old boys playing in a rowboat by the shore. The boat is so tiny, however, that it can only hold two boys or one soldier.</p><p>How can the soldiers get across the river and leave the boys in joint possession of the boat? How many times does the boat pass from shore to shore in your algorithm?</p>`,
    hint: "Solve the problem of ferrying one soldier first.",
    answer: "100 trips for 25 soldiers (4n trips for n soldiers).",
    logic: [
      { title: "Solve for n = 1 soldier first", text: "The boat must be returned to the starting bank with both boys on it so the problem repeats identically." },
      { title: "The 4-trip cycle", text: "<strong>Trip 1:</strong> Both boys cross (L → R). <strong>Trip 2:</strong> One boy returns (R → L). <strong>Trip 3:</strong> One soldier crosses (L → R). <strong>Trip 4:</strong> The other boy returns (R → L)." },
      { title: "Invariant restored!", text: "After 4 trips, 1 soldier is safely on the right bank and <em>both boys and the boat</em> are back on the left bank." },
      { title: "Decrease by 1 repeatedly", text: "Repeating this 4-trip macro reduces the number of soldiers left from <code>n</code> to <code>n − 1</code>. For 25 soldiers: <strong>25 × 4 = 100</strong> crossings." }
    ],
    formulaLabel: "Recurrence Relation",
    formula: "T(n) = T(n − 1) + 4,   T(0) = 0   ⟹   T(n) = 4n   ⟹   T(25) = 100",
    pseudocode: `procedure ferrySoldiers(n):
    trips ← 0
    for i from 1 to n:
        cross(Boy1, Boy2,  L → R)   // trip +1
        cross(Boy1,        R → L)   // trip +2
        cross(Soldier_i,   L → R)   // trip +3
        cross(Boy2,        R → L)   // trip +4
        trips ← trips + 4
    // Both boys are left on L with the boat
    return trips`,
    timeCx: "O(n) crossings (4n)",
    spaceCx: "O(1)",
    comments: "A textbook example of decrease-by-one-and-conquer: solving one soldier while restoring the boys to their original side directly yields the full algorithm.",
    source: "Published by Henry E. Dudeney in The Strand Magazine (1913; 536 Puzzles & Curious Problems, Problem 450), and earlier in E. I. Ignat’ev’s 1908 Russian collection."
  },
  {
    id: 5,
    title: "Row and Column Exchanges",
    icon: "🔀",
    pages: "p. 33 · Hint p. 72 · Sol p. 85",
    strategies: ["Invariant"],
    primaryStrategy: "Invariant",
    teaser: "Can swapping entire rows and columns transform the left 4×4 table into the right 4×4 table?",
    vizSubtitle: "Swap rows/columns yourself or reveal the broken invariant",
    statement: `<p>Can one transform the left table into the right table by exchanging its rows and columns?</p><p style="font-family:var(--font-mono);font-size:12.5px">Left: [1,2,3,4], [5,6,7,8], [9,10,11,12], [13,14,15,16]<br/>Right: [12,10,11,9], [16,14,5,13], [8,6,7,15], [4,2,3,1]</p>`,
    hint: "The answer is “no”; determine why.",
    answer: "No — the transformation is impossible.",
    logic: [
      { title: "What do row swaps preserve?", text: "Exchanging two rows permutes the rows but keeps the <strong>exact set of elements inside every row</strong> unchanged (and keeps elements that share a column in the same column)." },
      { title: "What do column swaps preserve?", text: "Exchanging two columns permutes the columns but keeps every pair of elements that started in the <strong>same row</strong> inside the <strong>same row</strong>." },
      { title: "Combined invariant", text: "Under <em>any</em> sequence of row and column exchanges, two numbers that start in the same row must <strong>always remain in the same row</strong>." },
      { title: "Immediate contradiction", text: "In the initial table, <strong>5</strong> and <strong>6</strong> are in the same row (row 2). In the target table, <strong>5</strong> is in row 2 while <strong>6</strong> is in row 3! (Similarly, <strong>15</strong> jumped from row 4 to row 3, and <strong>1</strong> from row 1 to row 4.) Therefore it is impossible." }
    ],
    formulaLabel: "Preserved Set Invariant",
    formula: "∀ sequence of row/col swaps:  row(a) = row(b)  ⟺  row′(a) = row′(b)\nCounterexample: row(5) = row(6) = 2,  but row′(5) = 2 ≠ row′(6) = 3",
    pseudocode: `function canTransform(A, B):
    // Normalize each table as a multiset of unordered row-sets
    rowsA ← sorted( sorted(row) for row in A )
    rowsB ← sorted( sorted(row) for row in B )
    colsA ← sorted( sorted(col) for col in transpose(A) )
    colsB ← sorted( sorted(col) for col in transpose(B) )
    return (rowsA == rowsB) and (colsA == colsB)   // returns false`,
    timeCx: "O(n² log n)",
    spaceCx: "O(n²)",
    comments: "An elegant invariant that does NOT involve parity or coloring—instead, it uses set membership across rows and columns.",
    source: "Similar to Problem 713 in A. Spivak’s collection One Thousand and One Mathematical Problems (2002)."
  },
  {
    id: 6,
    title: "Predicting a Finger Count",
    icon: "✋",
    pages: "p. 33 · Hint p. 72 · Sol p. 85",
    strategies: ["Output Analysis"],
    primaryStrategy: "Output Analysis",
    teaser: "Count back and forth from 1 to 1000 across the 5 fingers of one hand. Where do you land?",
    vizSubtitle: "Interactive SVG hand with modular cycle analyzer",
    statement: `<p>A little girl counts from 1 to 1000 using the fingers of her left hand as follows. She starts by calling her thumb 1, the first finger 2, middle finger 3, ring finger 4, and little finger 5.</p><p>Then she reverses direction, calling the ring finger 6, middle finger 7, the first finger 8, and her thumb 9, after which she calls her first finger 10, and so on. If she continues to count in this manner, on which finger will she stop?</p>`,
    hint: "Reenact the girl’s count long enough to see a pattern that makes the answer obvious.",
    answer: "Her first (index) finger (since 1000 mod 8 = 0).",
    logic: [
      { title: "List the first few counts", text: "1: Thumb, 2: First, 3: Middle, 4: Ring, 5: Little, 6: Ring, 7: Middle, 8: First, 9: Thumb, 10: First…" },
      { title: "Find the exact period", text: "The pattern repeats strictly every <strong>8 counts</strong> (not 9 or 10!), because the endpoints (thumb and little finger) are counted once per turnaround while the middle 3 fingers are counted twice." },
      { title: "Apply modulo 8", text: "Compute the remainder of dividing the target number by 8: <strong>1000 = 125 × 8 + 0</strong>, so <code>1000 mod 8 = 0</code>." },
      { title: "Map remainder to finger", text: "Remainder 1 → Thumb, 2 → First, 3 → Middle, 4 → Ring, 5 → Little, 6 → Ring, 7 → Middle, <strong>0 → First (index) finger</strong> (moving back toward the thumb)." }
    ],
    formulaLabel: "Period-8 Modular Mapping",
    formula: "cycle = [First(0), Thumb(1), First(2), Middle(3), Ring(4), Little(5), Ring(6), Middle(7)]\n1000 mod 8 = 0  ⟹  First (index) finger",
    pseudocode: `function predictFinger(N):
    // Index corresponds to (N mod 8)
    cycle ← ["First (←)", "Thumb", "First (→)", "Middle (→)",
             "Ring (→)", "Little", "Ring (←)", "Middle (←)"]
    return cycle[N mod 8]   // N = 1000 → "First (←)"`,
    timeCx: "O(1)",
    spaceCx: "O(1)",
    comments: "A rare type of algorithmic puzzle where the algorithm itself is given, and the goal is to predict its output efficiently for a large input (N = 1000) without executing all 1000 steps.",
    source: "Martin Gardner’s Colossal Book of Short Puzzles and Problems (2006, Problem 3.11); similar to Dudeney’s Problem 164 (1967)."
  },
  {
    id: 7,
    title: "Bridge Crossing at Night",
    icon: "🔦",
    pages: "p. 33 · Hint p. 72 · Sol p. 86",
    strategies: ["Other"],
    primaryStrategy: "Other",
    teaser: "Four people (1, 2, 5, 10 min) cross a bridge with one flashlight. Can they beat the 19-min greedy plan?",
    vizSubtitle: "Compare Greedy (19 min) vs Optimal (17 min) side by side",
    statement: `<p>Four people need to cross a rickety footbridge; they all begin on the same side. It is dark, and they have one flashlight. A maximum of two people can cross at one time, and any party crossing must have the flashlight.</p><p>Person 1 takes <strong>1 minute</strong>, person 2 takes <strong>2 minutes</strong>, person 3 takes <strong>5 minutes</strong>, and person 4 takes <strong>10 minutes</strong>. A pair walks at the slower person’s pace. Can they cross the bridge in 17 minutes?</p>`,
    hint: "The answer is “yes,” and the solution does not involve any tricks.",
    answer: "Yes — 17 minutes (optimal).",
    logic: [
      { title: "Why the greedy strategy fails (19 min)", text: "Sending the fastest runner (1) to escort everyone takes <code>(1,2)=2 → (1)=1 → (1,5)=5 → (1)=1 → (1,10)=10</code> = <strong>19 min</strong>. The problem: <strong>5 and 10 cross separately</strong>, wasting 5 minutes!" },
      { title: "Key insight: hide 5 inside 10", text: "Pair the two slowest people (<strong>5 &amp; 10</strong>) together so the 5-minute crossing is absorbed into the 10-minute trip." },
      { title: "Stage a fast returner across the bridge", text: "First send <strong>1 &amp; 2</strong> (2 min) and send <strong>1</strong> back (1 min). Now <strong>2</strong> waits on the far side!" },
      { title: "Send 5 &amp; 10 together", text: "<strong>5 &amp; 10</strong> cross together (10 min). Then <strong>2</strong> returns with the flashlight (2 min), and finally <strong>1 &amp; 2</strong> cross (2 min)." },
      { title: "Optimality proof (lower bound 17)", text: "At least 3 forward pairs and 2 returns are needed. If 1 makes both returns, total ≥ 19. Otherwise returns ≥ 1+2 = 3 and forward pairs ≥ 10+2+2 = 14, giving total ≥ <strong>17 min</strong>." }
    ],
    formulaLabel: "Optimal Crossing Schedule",
    formula: "(1,2) → [2]  |  1 ← [1]  |  (5,10) → [10]  |  2 ← [2]  |  (1,2) → [2]\nTotal = 2 + 1 + 10 + 2 + 2 = 17 minutes",
    pseudocode: `// General optimal rule for sorted times t1 ≤ t2 ≤ ... ≤ tn
// For the two slowest (t_{n-1}, t_n), compare two options:
optionA = t2 + t1 + tn + t2       // send t_{n-1}, t_n together
optionB = tn + t1 + t_{n-1} + t1  // escort each with t1
cost(n) = min(optionA, optionB) + cost(n - 2)
// For [1, 2, 5, 10]: optionA = 2+1+10+2 = 15, plus final (1,2)=2 → 17`,
    timeCx: "O(n log n) general (sort)",
    spaceCx: "O(1) extra",
    comments: "Also known as the Bridge and Torch Problem, this became famous as a Microsoft interview question. It is a classic demonstration that a natural greedy choice does not always yield the global optimum.",
    source: "Earliest known reference: Levmore & Cook, Super Strategies for Puzzles and Games (1981). Optimality proof for arbitrary n published by Günter Rote (2002)."
  },
  {
    id: 8,
    title: "Jigsaw Puzzle Assembly",
    icon: "🧩",
    pages: "p. 33 · Hint p. 72 · Sol p. 87",
    strategies: ["Invariant"],
    primaryStrategy: "Invariant",
    teaser: "Each move connects two sections of a 500-piece jigsaw puzzle. What is the minimum number of moves?",
    vizSubtitle: "Connect pieces in ANY order and watch the invariant hold",
    statement: `<p>A jigsaw puzzle contains 500 pieces. A “section” of the puzzle is a set of one or more pieces that have been connected to each other. A “move” consists of connecting two sections.</p><p>What is the minimum number of moves in which the puzzle can be completed?</p>`,
    hint: "A similar problem is discussed in the book’s tutorial on algorithm analysis techniques.",
    answer: "499 moves (always n − 1 regardless of order).",
    logic: [
      { title: "Start and end counts", text: "Initially there are <strong>500 separate sections</strong> (each single piece is a section). At completion there is <strong>1 section</strong>." },
      { title: "Effect of every move", text: "Whether you join two tiny 1-piece sections or two huge 250-piece halves, merging 2 sections into 1 <strong>always reduces the number of sections by exactly 1</strong>." },
      { title: "Exact invariant", text: "<code>(remaining sections) + (moves made) = 500</code> stays strictly constant after every single move." },
      { title: "Conclude", text: "After <em>k</em> moves there are <code>500 − k</code> sections left. To reach 1 section, we need <code>500 − k = 1 ⟹ k = 499</code> moves. No strategy can do better or worse!" }
    ],
    formulaLabel: "Invariant Equation",
    formula: "sections(k) = n − k   ⟹   sections(k) = 1  ⟺  k = n − 1 = 499",
    pseudocode: `// Exact same invariant as Breaking a Chocolate Bar:
procedure minMoves(n):
    return n - 1   // invariant: #sections drops by 1 per move`,
    timeCx: "O(1) formula · O(n) moves",
    spaceCx: "O(1)",
    comments: "Identical invariant to Breaking a Chocolate Bar from the Chapter 1 tutorial: every operation merges/splits by 1, so the total number of moves is independent of the chosen order.",
    source: "Submitted by Leo Moser to Mathematics Magazine (January 1953, p. 169)."
  },
  {
    id: 9,
    title: "Mental Arithmetic",
    icon: "∑",
    pages: "p. 34 · Hint p. 72 · Sol p. 87",
    strategies: ["Transform-and-Conquer", "Output Analysis"],
    primaryStrategy: "Transform-and-Conquer",
    teaser: "Sum all 100 entries of a 10×10 addition-style table filled with repeating diagonal numbers in your head.",
    vizSubtitle: "Hover any cell to see Gauss anti-diagonal pairing or row sums",
    statement: `<p>A 10 × 10 table is filled with repeating numbers on its diagonals: row 1 is <code>1, 2, …, 10</code>, row 2 is <code>2, 3, …, 11</code>, down to row 10 which is <code>10, 11, …, 19</code>. Calculate the total sum of the table’s numbers in your head.</p>`,
    hint: "There are at least two different ways to compute this sum. Both use the methods discussed in the tutorial on algorithm analysis techniques.",
    answer: "1000.",
    logic: [
      { title: "Method 1: Gauss Symmetric Pairing", text: "Every entry on the lower-left to upper-right anti-diagonal equals <strong>10</strong> (there are 10 of them, summing to <strong>100</strong>)." },
      { title: "Pair symmetric cells", text: "Any two cells symmetric across that diagonal sum to <strong>20</strong> (<code>1+19</code>, <code>2+18</code>, …, <code>9+11</code>). There are <code>(100 − 10)/2 = 45</code> pairs → <code>45 × 20 = 900</code>." },
      { title: "Combine", text: "Total = <code>900 + 100 = 1000</code>! (In general for an <em>n×n</em> table, the sum is simply <strong>n³</strong>!)" },
      { title: "Method 2: Row-by-row Sum", text: "Row 1 sums to <code>10×11/2 = 55</code>. Each next row adds <code>+10</code>: <code>55 + (55+10) + … + (55+90) = 55×10 + 10×(1+…+9) = 550 + 450 = 1000</code>." }
    ],
    formulaLabel: "General Formula for n × n Table",
    formula: "Sum(n) = n² · (n) = n³   (since average cell value is n)\nFor n = 10:  45 × 20 + 10 × 10 = 900 + 100 = 1000",
    pseudocode: `// Method 1 (Gauss pairing across anti-diagonal)
pairs ← (n * n - n) / 2
pairSum ← 2 * n          // (i + j - 1) + ((n+1-i) + (n+1-j) - 1) = 2n
diagSum ← n * n          // n entries each equal to n
return pairs * pairSum + diagSum   // simplifies to n³

// Method 2 (Row-by-row)
row1 ← n * (n + 1) / 2
return n * row1 + n * (n - 1) * n / 2`,
    timeCx: "O(1) closed form",
    spaceCx: "O(1)",
    comments: "Uses the famous Gauss summation trick from the Chapter 1 analysis tutorial—twice in the second method—illustrating addend rearrangement (transform-and-conquer).",
    source: "Similar to Question 1.33 in Timothy Falcon Crack’s Wall Street interview book Heard on the Street (2007)."
  },
  {
    id: 10,
    title: "A Fake Among Eight Coins",
    icon: "⚖️",
    pages: "p. 34 · Hint p. 73 · Sol p. 88",
    strategies: ["Decrease-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "Find 1 lighter counterfeit coin among 8 identical-looking coins using a two-pan balance scale.",
    vizSubtitle: "Pick a fake coin and run 3-way adaptive, non-adaptive, or manual weighings",
    statement: `<p>There are eight identical-looking coins; one of these coins is counterfeit and is known to be lighter than the genuine coins. What is the minimum number of weighings needed to identify the fake coin with a two-pan balance scale without weights?</p>`,
    hint: "“Three” is not the correct answer to the puzzle.",
    answer: "2 weighings (divide into thirds: 3 vs 3, leaving 2).",
    logic: [
      { title: "Why 3 weighings is suboptimal", text: "Because <code>8 = 2³</code>, people instinctively halve the coins (4 vs 4 → 2 vs 2 → 1 vs 1 = 3 weighings). That wastes the <strong>third outcome</strong> of a balance scale: <em>equal</em>!" },
      { title: "3-way split (Weighing 1)", text: "Weigh <strong>3 coins vs 3 coins</strong>, setting 2 aside. A balance scale gives 3 equally informative branches: <code>&lt;</code>, <code>=</code>, or <code>&gt;</code>." },
      { title: "Branch A: Balanced (=)", text: "All 6 weighed coins are genuine. Weighing 2 compares the 2 set-aside coins—the lighter one is fake." },
      { title: "Branch B: Unbalanced (&lt; or &gt;)", text: "The fake is in the lighter group of 3. Weighing 2 compares any 2 of those 3: if one is lighter, it’s fake; if equal, the 3rd unweighed coin is fake." },
      { title: "Lower bound proof", text: "One weighing has only 3 outcomes, which cannot distinguish 8 coins. Two weighings have <code>3² = 9 ≥ 8</code> outcomes, so <strong>2 weighings</strong> is optimal." }
    ],
    formulaLabel: "Ternary Decision-Tree Bound",
    formula: "min weighings = ⌈log₃ n⌉   ⟹   ⌈log₃ 8⌉ = 2  (since 3¹ = 3 < 8 ≤ 9 = 3²)",
    pseudocode: `function findLighterFake(coins[1..8]):
    // Weighing 1: 3 vs 3
    res1 ← compare([1,2,3], [4,5,6])
    if res1 == EQUAL:
        return lighterOf(7, 8)            // Weighing 2
    suspects ← (res1 == LEFT_LIGHTER) ? [1,2,3] : [4,5,6]
    // Weighing 2: 1 vs 1 among 3 suspects
    res2 ← compare([suspects[0]], [suspects[1]])
    if res2 == EQUAL: return suspects[2]
    return (res2 == LEFT_LIGHTER) ? suspects[0] : suspects[1]`,
    timeCx: "O(log₃ n) weighings · 2 for n=8",
    spaceCx: "O(1)",
    comments: "Also has a clever non-adaptive 2-weighing solution: weigh ABC vs FGH, then ADF vs CEH! A famous example where decrease-by-3 beats decrease-by-2.",
    source: "Dates from World War I according to T. H. O’Beirne (Puzzles & Paradoxes, 1965); now a classic tech interview question. See also #142 (Twelve Coins)."
  },
  {
    id: 11,
    title: "A Stack of Fake Coins",
    icon: "🪙",
    pages: "p. 34 · Hint p. 73 · Sol p. 89",
    strategies: ["Transform-and-Conquer"],
    primaryStrategy: "Transform-and-Conquer",
    teaser: "10 stacks of 10 coins; one stack holds 11g fakes instead of 10g genuine coins. Find it with an exact scale.",
    vizSubtitle: "Choose the fake stack and weigh triangular sample 1+2+…+10 = 55 coins",
    statement: `<p>There are 10 stacks of 10 identical-looking coins. All of the coins in one of these stacks are counterfeit, and all the coins in the other stacks are genuine. Every genuine coin weighs 10 grams, and every fake weighs 11 grams.</p><p>You have an analytical scale that can determine the exact weight of any number of coins. What is the minimum number of weighings needed to identify the stack with the fake coins?</p>`,
    hint: "The answer is “one.” Take advantage of the fact that the scale gives the exact weight.",
    answer: "1 weighing.",
    logic: [
      { title: "Encode the stack index as quantity", text: "Number the stacks 1 through 10. Take <strong>1 coin</strong> from stack 1, <strong>2 coins</strong> from stack 2, …, and <strong>10 coins</strong> from stack 10." },
      { title: "Compute expected genuine weight", text: "The total number of sampled coins is <code>1 + 2 + … + 10 = 55</code>. If all were genuine (10g each), the scale would read <strong>550 g</strong>." },
      { title: "Read the excess weight", text: "Each fake coin adds exactly <strong>+1 g</strong> above 10 g. So if stack <em>k</em> is counterfeit, it contributed <em>k</em> fake coins and the reading is <strong>550 + k</strong> grams." },
      { title: "Identify in one shot", text: "Subtract 550 from the measured weight: <code>fakeStack = W − 550</code>. For example, 553 g immediately identifies stack 3!" }
    ],
    formulaLabel: "Exact Recovery Formula",
    formula: "W_expected = 10 × (1 + 2 + … + 10) = 10 × 55 = 550 g\nfakeStack  = W_measured − 550",
    pseudocode: `function findFakeStack(stacks[1..10]):
    sample ← []
    for k from 1 to 10:
        sample.add(take k coins from stacks[k])
    W ← exactWeight(sample)       // 1 weighing!
    expected ← 10 * (10 * 11 / 2) // 550 g
    return W - expected           // exact index k ∈ [1..10]`,
    timeCx: "O(1) weighings · O(n²) coins sampled",
    spaceCx: "O(1)",
    comments: "An iconic example of representation change (transform-and-conquer): distinguishing stacks by the number of coins taken from each. Works in 1 weighing for ANY number of stacks n!",
    source: "Included in Martin Gardner’s Scientific American collection (Hexaflexagons, 1988, p. 26) and Averbach & Chein (2000, Problem 9.11)."
  },
  {
    id: 12,
    title: "Questionable Tiling",
    icon: "🧱",
    pages: "p. 34 · Hint p. 73 · Sol p. 90",
    strategies: ["Other"],
    primaryStrategy: "Other",
    teaser: "Can you tile an 8×8 board with 2×1 dominoes so no two dominoes ever form a 2×2 square?",
    vizSubtitle: "Step through forced dominoes #1 to #13 until contradiction",
    statement: `<p>Is it possible to tile an 8 × 8 board with dominoes (2 × 1 tiles) so that no two dominoes form a 2 × 2 square?</p>`,
    hint: "The answer is “no.”",
    answer: "No — impossible (proof by contradiction).",
    logic: [
      { title: "Assume a valid tiling exists", text: "We aim for a contradiction. By rotational symmetry of the 8×8 board, assume the top-left corner (0,0) is covered by a <strong>horizontal domino #1</strong>." },
      { title: "Forced vertical domino #2", text: "Look at cell (1,0) directly below #1. It cannot be covered by a horizontal domino, because that would form a forbidden 2×2 square with #1! So cell (1,0) <strong>must</strong> be covered by a <strong>vertical domino #2</strong>." },
      { title: "Forced diagonal cascade", text: "Now look at cell (1,1). It cannot be vertical (would form a 2×2 square with #2), so it <strong>must</strong> be horizontal (#3). This alternates H → V → H → V all the way down the main diagonal!" },
      { title: "Contradiction at domino #13", text: "Domino #13 lands horizontally at (6,6)–(6,7). That isolates the two bottom-right cells (7,6) and (7,7), forcing a horizontal domino directly beneath #13—creating a <strong>forbidden 2×2 square</strong>!" }
    ],
    formulaLabel: "Forced Alternating Rule",
    formula: "1(H) ⇒ 2(V) ⇒ 3(H) ⇒ … ⇒ 12(V) ⇒ 13(H) at (6,6–7) ⇒ 14(H) at (7,6–7) ⊥",
    pseudocode: `// Proof by forced propagation (constraint propagation)
place horizontal domino #1 at (0,0)-(0,1)   // WLOG by symmetry
for k from 1 to 6:
    place vertical domino #(2k)   at (k, k-1)-(k+1, k-1)   // forced!
    place horizontal domino #(2k+1) at (k, k)-(k, k+1)     // forced!
// At k=6, #13 covers (6,6)-(6,7).
// Cells (7,6)-(7,7) are trapped → must place horizontal #14!
// #13 + #14 form a 2×2 square → CONTRADICTION.`,
    timeCx: "O(n) forced steps for n×n",
    spaceCx: "O(n²)",
    comments: "A relatively rare nonexistence proof in this book that does NOT rely on an invariant (like parity or coloring), instead using direct proof by contradiction via forced moves.",
    source: "Problem 102 in Fomin, Genkin, & Itenberg, Mathematical Circles (Russian Experience) (1996, p. 74)."
  },
  {
    id: 13,
    title: "Blocked Paths",
    icon: "🗺️",
    pages: "p. 34 · Hint p. 73 · Sol p. 90",
    strategies: ["Dynamic Programming"],
    primaryStrategy: "Dynamic Programming",
    teaser: "Count shortest paths from A to B in a 4×5 city grid avoiding a fenced-off central square.",
    vizSubtitle: "Step through DP table P[i,j] = P[i−1,j] + P[i,j−1] and inspect dependencies",
    statement: `<p>Find the number of different shortest paths from point A (upper-left intersection) to point B (lower-right intersection) in a 4 × 5 city grid of horizontal streets and vertical avenues. No path can cross the fenced-off gray area centered at intersection (3, 3).</p>`,
    hint: "Use dynamic programming as explained in the tutorial on algorithm design strategies.",
    answer: "17 shortest paths.",
    logic: [
      { title: "Define the DP state", text: "Let <code>P[i, j]</code> be the number of shortest paths (moving only <strong>Right</strong> or <strong>Down</strong>) from A=(1,1) to intersection (i, j)." },
      { title: "Recurrence relation", text: "Any shortest path reaches (i, j) either from above <code>(i−1, j)</code> or from the left <code>(i, j−1)</code>. So <code>P[i, j] = P[i−1, j] + P[i, j−1]</code> (missing or blocked neighbors contribute 0)." },
      { title: "Handle the fenced-off area", text: "Set <code>P[3, 3] = 0</code> because intersection (3, 3) is inside the fenced block and unreachable." },
      { title: "Fill row by row", text: "Row 1: <code>1, 1, 1, 1, 1</code>. Row 2: <code>1, 2, 3, 4, 5</code>. Row 3: <code>1, 3, [X], 4, 9</code>. Row 4: <code>1, 4, 4, 8, 17</code>. Therefore <strong>B = 17</strong>." }
    ],
    formulaLabel: "Dynamic Programming Recurrence",
    formula: "P[1,1] = 1,   P[3,3] = 0 (blocked)\nP[i,j] = P[i−1,j] + P[i,j−1]   ⟹   P[4,5] = 9 + 8 = 17",
    pseudocode: `function countPaths(rows, cols, blocked):
    P ← zeros(rows, cols)
    P[1][1] ← 1
    for i from 1 to rows:
        for j from 1 to cols:
            if (i, j) == (1, 1) or (i, j) in blocked: continue
            fromUp   ← (i > 1) ? P[i-1][j] : 0
            fromLeft ← (j > 1) ? P[i][j-1] : 0
            P[i][j]  ← fromUp + fromLeft
    return P[rows][cols]   // returns 17`,
    timeCx: "O(rows × cols)",
    spaceCx: "O(rows × cols) or O(cols)",
    comments: "On an unblocked grid, combinatorics gives C(7,3) = 35 directly. As soon as obstacles make the grid irregular, dynamic programming shines—generalizing effortlessly to arbitrary blocked intersections.",
    source: "Follows the Shortest Path Counting tutorial (p. 20–22); also in Martin Gardner’s aha! Insight (1978, pp. 9–11)."
  },
  {
    id: 14,
    title: "Chessboard Reassembly",
    icon: "♟️",
    pages: "p. 35 · Hint p. 73 · Sol p. 91",
    strategies: ["Other"],
    primaryStrategy: "Other",
    teaser: "An 8×8 board is mistakenly painted in 2×2 blocks. Cut it into the fewest pieces to reassemble a valid chessboard.",
    vizSubtitle: "Animate cuts (25 pieces) → rotate border 1×2s & center 2×2s → standard board",
    statement: `<p>The squares of an 8 × 8 chessboard are mistakenly colored in blocks of two colors (alternating 2 × 2 white and gray blocks). You need to cut this board along some lines separating its rows and columns so that the standard 8 × 8 chessboard can be reassembled from the pieces obtained.</p><p>What is the minimum number of pieces into which the board needs to be cut and how should they be reassembled?</p>`,
    hint: "What parts of the board do you have to cut to solve the puzzle?",
    answer: "25 pieces (4 horizontal + 4 vertical cuts).",
    logic: [
      { title: "Identify mandatory cuts", text: "A standard chessboard has <strong>no 2×1 or 1×2 monochromatic region</strong>. Therefore, every 2×2 solid-color block must be sliced <em>both</em> horizontally and vertically through its center!" },
      { title: "Count the cuts", text: "The 4 columns of 2×2 blocks require <strong>4 vertical cuts</strong> (between cols 1|2, 3|4, 5|6, 7|8). The 4 rows require <strong>4 horizontal cuts</strong>. That creates a 5 × 5 grid = <strong>25 pieces</strong>." },
      { title: "Inspect the 25 pieces", text: "<strong>Four 1×1</strong> corners, <strong>twelve 1×2 / 2×1</strong> border dominoes (each already 1 white + 1 gray!), and <strong>nine 2×2</strong> interior squares (each already a mini standard chessboard!)." },
      { title: "Reassemble in place!", text: "Rotate <strong>8 border 1×2 rectangles by 180°</strong> and <strong>4 interior 2×2 squares by 90°</strong> (checkered positions) to produce a flawless standard 8×8 chessboard—no pieces even need to move slots!" }
    ],
    formulaLabel: "Piece Breakdown (5 × 5 Cuts)",
    formula: "Pieces = (4 + 1) × (4 + 1) = 25\n  = 4 × (1×1 corners) + 12 × (1×2 border) + 9 × (2×2 interior)",
    pseudocode: `// Minimum cuts at odd grid boundaries: {1, 3, 5, 7}
cutsX ← [1, 3, 5, 7]   // strips of widths [1, 2, 2, 2, 1]
cutsY ← [1, 3, 5, 7]   // strips of heights [1, 2, 2, 2, 1]
pieces ← gridPartition(board, cutsX, cutsY)  // 25 pieces
for each piece (gr, gc) in pieces:
    if piece is 2×2 and piece needs color flip:
        rotate90(piece)
    else if piece is 1×2 or 2×1 and piece needs color flip:
        rotate180(piece)
return reassemble(pieces)   // valid alternating chessboard`,
    timeCx: "O(n²) for n×n board",
    spaceCx: "O(n²)",
    comments: "A crisp structural lower-bound proof: showing every 2×2 solid block forces a horizontal and vertical cut immediately proves 25 cannot be beaten.",
    source: "From Serhiy Grabarchuk’s The New Puzzle Classics (2005, p. 31)."
  },
  {
    id: 15,
    title: "Tromino Tilings",
    icon: "┗",
    pages: "p. 35 · Hint p. 73 · Sol p. 92",
    strategies: ["Invariant", "Divide-and-Conquer", "Exhaustive Search"],
    primaryStrategy: "Divide-and-Conquer",
    teaser: "Prove or disprove whether right (L-shaped) trominoes tile every 3ⁿ×3ⁿ, 5ⁿ×5ⁿ, and 6ⁿ×6ⁿ board.",
    vizSubtitle: "Inspect proofs for (a) 3×3 failure, (b) 5ⁿ mod 3, and (c) 6×6 tiling",
    statement: `<p>For each of the three cases, prove or disprove that for every <em>n</em> &gt; 0 all the boards of the following dimensions can be tiled by right trominoes (L-shaped 3-square tiles):</p><ol type="a"><li>3<sup>n</sup> × 3<sup>n</sup></li><li>5<sup>n</sup> × 5<sup>n</sup></li><li>6<sup>n</sup> × 6<sup>n</sup></li></ol>`,
    hint: "Only one of the three questions has a “yes” answer.",
    answer: "(a) No (3×3 fails) · (b) No (area not divisible by 3) · (c) Yes.",
    logic: [
      { title: "(a) 3ⁿ × 3ⁿ — FALSE (counterexample n = 1)", text: "Test all 3 ways to place a right tromino covering the lower-left corner of a <strong>3×3</strong> board. Each leaves room for only <strong>one more</strong> right tromino—stranding 3 non-L-shaped squares! (Fun fact: 3ⁿ×3ⁿ <em>can</em> be tiled for all n &gt; 1.)" },
      { title: "(b) 5ⁿ × 5ⁿ — FALSE (mod-3 invariant)", text: "Every right tromino covers 3 squares, so any tileable board must have area divisible by 3. But <code>5ⁿ × 5ⁿ = 25ⁿ ≡ 1ⁿ ≡ 1 (mod 3)</code>—<strong>never</strong> divisible by 3 for any n!" },
      { title: "(c) 6ⁿ × 6ⁿ — TRUE (divide-and-conquer)", text: "Since 6ⁿ is divisible by both 2 and 3, partition the entire <code>6ⁿ × 6ⁿ</code> board into disjoint <strong>2 × 3 rectangles</strong>. Each 2 × 3 rectangle is trivially tiled by <strong>2 interlocking right trominoes</strong>!" }
    ],
    formulaLabel: "Area Divisibility & Block Decomposition",
    formula: "(a) n=1: 3×3 impossible (3 corner orientations all fail)\n(b) (5ⁿ)² = 25ⁿ ≡ 1 (mod 3) ≠ 0   ∀n > 0\n(c) 6ⁿ × 6ⁿ = (6ⁿ/2) × (6ⁿ/3) blocks of size 2×3  (2 trominoes each)",
    pseudocode: `// Part (c): Tile 6^n × 6^n with 2×3 pairs of L-trominoes
procedure tile6PowerN(n):
    size ← 6^n
    for r from 0 to size - 1 step 2:
        for c from 0 to size - 1 step 3:
            placeTromino( (r,c), (r+1,c), (r+1,c+1) )
            placeTromino( (r,c+1), (r,c+2), (r+1,c+2) )`,
    timeCx: "O(area) to output tiles",
    spaceCx: "O(area)",
    comments: "Each part showcases a different technique: (a) exhaustive inspection of the smallest instance, (b) a mod-3 invariant, and (c) divide-and-conquer decomposition into 2×3 blocks.",
    source: "Similar to Problem 50 in Ian Parberry’s Problems on Algorithms (1995)."
  },
  {
    id: 16,
    title: "Making Pancakes",
    icon: "🥞",
    pages: "p. 36 · Hint p. 73 · Sol p. 93",
    strategies: ["Decrease-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "Cook n pancakes on both sides (1 min/side) in a skillet that fits only 2 pancakes at a time.",
    vizSubtitle: "Animated 2-slot skillet showing the famous 3-pancake 3-min trick",
    statement: `<p>You have to make <em>n</em> ≥ 1 pancakes using a skillet that can hold only two pancakes at a time. Each pancake has to be fried on both sides; frying one side of a pancake takes 1 minute, regardless of whether one or two pancakes are fried at the same time.</p><p>Design an algorithm to do this job in the minimum amount of time. What is the minimum amount of time as a function of <em>n</em>?</p>`,
    hint: "What is the fastest way to make three pancakes? Also note that n = 1 is, in fact, a special case here.",
    answer: "2 minutes for n = 1 · n minutes for every n > 1.",
    logic: [
      { title: "Lower bound argument", text: "Each pancake has 2 sides → <strong>2n sides total</strong>. The skillet fries at most 2 sides per minute, so you need at least <code>2n / 2 = n</code> minutes (and at least 2 minutes for 1 pancake, since its two sides can’t fry simultaneously)." },
      { title: "Even n: pair them up", text: "Cook 2 pancakes on Side A (1 min), then flip both to Side B (1 min). Total: 2 minutes per pair → <strong>n minutes</strong>." },
      { title: "The 3-pancake trick (3 min, not 4!)", text: "<strong>Min 1:</strong> Fry P1(A) &amp; P2(A). <strong>Min 2:</strong> Flip P1(B) &amp; add P3(A). <strong>Min 3:</strong> Fry P2(B) &amp; P3(B). Zero wasted skillet space!" },
      { title: "General odd n > 3 (decrease-by-2)", text: "Cook the first 3 pancakes in 3 minutes using the trick, then pair up the remaining <strong>even (n − 3)</strong> pancakes in <code>n − 3</code> minutes. Total = <code>3 + (n − 3) = n</code> minutes." }
    ],
    formulaLabel: "Minimum Cooking Time",
    formula: "T(1) = 2 min\nT(n) = n min   for all n ≥ 2   (lower bound: 2n sides ÷ 2 slots/min)",
    pseudocode: `procedure fryPancakes(n):
    if n == 1:
        fry(P1.A);  fry(P1.B)       // 2 min
        return 2
    if n is odd:                    // n ≥ 3
        fry(P1.A, P2.A)             // 1 min
        fry(P1.B, P3.A)             // 1 min
        fry(P2.B, P3.B)             // 1 min
        remaining ← [P4..Pn]
    else:
        remaining ← [P1..Pn]
    for each pair (Pa, Pb) in remaining:
        fry(Pa.A, Pb.A);  fry(Pa.B, Pb.B)
    return n`,
    timeCx: "O(n) minutes",
    spaceCx: "O(1)",
    comments: "An instance of decrease-by-2 algorithm design, where the true insight is keeping the skillet 100% full when handling 3 pancakes.",
    source: "Earliest citation in David Singmaster’s bibliography dates to 1943; featured in Martin Gardner (1961) and Bosova et al. (2007)."
  },
  {
    id: 17,
    title: "A King’s Reach",
    icon: "♚",
    pages: "p. 36 · Hint p. 73 · Sol p. 93",
    strategies: ["Output Analysis"],
    primaryStrategy: "Output Analysis",
    teaser: "On an infinite chessboard, how many squares can a king occupy after exactly n moves?",
    vizSubtitle: "Switch between standard king and orthogonal-only moves for n = 1..5",
    statement: `<ol type="a"><li>The king in chess can move to any neighboring square horizontally, vertically, or diagonally. Assuming that the king starts on some square of an infinite chessboard, in how many different squares can it be after <em>n</em> moves?</li><li>Answer the same question if the king makes no diagonal moves.</li></ol>`,
    hint: "The puzzle statement does not forbid the king to visit the same square more than once. Also, make sure that your answer is correct for every value of n ≥ 1.",
    answer: "(a) (2n + 1)² for n > 1, and 8 for n = 1 · (b) (n + 1)².",
    logic: [
      { title: "Part (a): n = 1 is a special case!", text: "After 1 move, the king <strong>cannot remain on its starting square</strong>, so it can only reach the <strong>8</strong> adjacent squares." },
      { title: "Part (a): n > 1 fills the whole square", text: "In 2 moves the king can step out and step back onto the center square, AND reach every square within Chebyshev distance 2. By induction, after <em>n &gt; 1</em> moves it reaches every square in the <strong>(2n + 1) × (2n + 1)</strong> square centered at the start: <strong>(2n + 1)²</strong> squares." },
      { title: "Part (b): Parity checkerboard diamond", text: "With only horizontal/vertical steps, every move flips the square’s color. After <em>n</em> moves, the king is on a square within Manhattan distance <em>n</em> of the <strong>same color</strong> (if n is even) or <strong>opposite color</strong> (if n is odd)." },
      { title: "Count the diamond", text: "Summing the reachable squares across rows of the diamond gives <code>1 + 2 + … + (n+1) + n + … + 1 = (n + 1)²</code>!" }
    ],
    formulaLabel: "Reachable Square Counts",
    formula: "(a) Standard King:   R(1) = 8,   R(n) = (2n + 1)²  for n ≥ 2\n(b) Orthogonal Only: R(n) = (n + 1)²               for all n ≥ 1",
    pseudocode: `function kingReach(n, allowDiagonal):
    if allowDiagonal:
        return (n == 1) ? 8 : (2 * n + 1) ** 2
    else:
        return (n + 1) ** 2`,
    timeCx: "O(1)",
    spaceCx: "O(1)",
    comments: "Correctness is proved cleanly by mathematical induction. Watch out for the subtle edge case n = 1 in part (a)! Compare with #100 (A Knight’s Reach).",
    source: "Algorithmic Puzzles, Section 2 (#17), p. 36 & p. 93–94."
  },
  {
    id: 18,
    title: "A Corner-to-Corner Journey",
    icon: "♞",
    pages: "p. 36 · Hint p. 73 · Sol p. 94",
    strategies: ["Invariant"],
    primaryStrategy: "Invariant",
    teaser: "Can a knight start at a1, visit every square of an 8×8 chessboard once, and finish at h8?",
    vizSubtitle: "Make knight jumps and watch the alternating color invariant lock move #63",
    statement: `<p>Is there a way for a chess knight to start at the lower left corner of a standard 8 × 8 chessboard, visit all the squares of the board exactly once, and end at the upper right corner?</p><p>(The knight’s moves are L-shaped jumps: two squares horizontally or vertically followed by one square in the perpendicular direction.)</p>`,
    hint: "Observe the colors of the squares the knight jumps through.",
    answer: "No — impossible (coloring invariant).",
    logic: [
      { title: "Knight moves always flip square color", text: "A knight moves <code>±2</code> along one axis and <code>±1</code> along the other. The sum of coordinates changes by <code>±3</code> or <code>±1</code>—always <strong>odd</strong>! So every jump changes <code>Dark ↔ Light</code>." },
      { title: "Count total moves required", text: "There are 64 squares. Starting on square #1, visiting all 64 squares exactly once requires exactly <strong>63 moves</strong>." },
      { title: "Parity of the 63rd move", text: "Start at a1 (<strong>Dark</strong>). After an odd number of moves (63), the knight <strong>must</strong> land on a <strong>Light</strong> square." },
      { title: "Contradiction with h8", text: "The diagonally opposite corner h8 is also <strong>Dark</strong>! Since Dark ≠ Light, no such journey exists." }
    ],
    formulaLabel: "Color Parity Invariant",
    formula: "a1 = (1,1): 1+1 = 2 (Dark)   →   after 63 moves (odd): MUST be Light\nh8 = (8,8): 8+8 = 16 (Dark)  ≠  Light   ⟹   IMPOSSIBLE",
    pseudocode: `// A knight path visiting all cells of an n×n board from corner to opposite corner
// fails whenever n is even (since n²-1 is odd while corners share color).
function canCornerToCorner(n):
    moves ← n * n - 1
    sameColor ← ((n - 1) + (n - 1)) mod 2 == 0   // always true!
    return (moves mod 2 == 0) == sameColor       // false for 8×8`,
    timeCx: "O(1)",
    spaceCx: "O(1)",
    comments: "The quintessential checkerboard-coloring invariant puzzle. Contrast with #127 (The Knight’s Tour), where tours DO exist when you don’t insist on starting and ending at diagonally opposite corners.",
    source: "Classic chessboard parity problem; Algorithmic Puzzles, p. 36 & p. 94."
  },
  {
    id: 19,
    title: "Page Numbering",
    icon: "📖",
    pages: "p. 36 · Hint p. 73 · Sol p. 94",
    strategies: ["Output Analysis", "Transform-and-Conquer"],
    primaryStrategy: "Output Analysis",
    teaser: "Sequential book pages starting from 1 use exactly 1578 decimal digits. How many pages are there?",
    vizSubtitle: "Interactive piecewise digit-count solver with custom input",
    statement: `<p>Pages of a book are numbered sequentially starting with 1. If the total number of decimal digits used is equal to 1578, how many pages are there in the book?</p>`,
    hint: "Derive a formula expressing the total number of digits as a function of the number of pages.",
    answer: "562 pages.",
    logic: [
      { title: "1-digit pages (1 to 9)", text: "9 pages × 1 digit = <strong>9 digits</strong>. Cumulative: <code>D(9) = 9</code>." },
      { title: "2-digit pages (10 to 99)", text: "90 pages × 2 digits = <strong>180 digits</strong>. Cumulative: <code>D(99) = 9 + 180 = 189</code>." },
      { title: "3-digit pages (100 to 999)", text: "Since <code>189 &lt; 1578 ≤ 189 + 900×3 = 2889</code>, the book ends on a <strong>3-digit page</strong>. Thus <code>D(n) = 189 + 3(n − 99)</code>." },
      { title: "Solve for n", text: "<code>189 + 3(n − 99) = 1578</code> → <code>3(n − 99) = 1389</code> → <code>n − 99 = 463</code> → <strong>n = 562 pages</strong>." }
    ],
    formulaLabel: "Piecewise Digit Function D(n)",
    formula: "D(n) = n                 (1 ≤ n ≤ 9)\nD(n) = 9 + 2(n − 9)      (10 ≤ n ≤ 99)\nD(n) = 189 + 3(n − 99)   (100 ≤ n ≤ 999)  ⟹  189 + 3(n − 99) = 1578  ⟹  n = 562",
    pseudocode: `function pagesFromDigits(totalDigits):
    rem ← totalDigits
    digitsPerPage ← 1
    countInBand ← 9
    pages ← 0
    while rem > countInBand * digitsPerPage:
        rem ← rem - countInBand * digitsPerPage
        pages ← pages + countInBand
        digitsPerPage ← digitsPerPage + 1
        countInBand ← countInBand * 10
    if rem mod digitsPerPage != 0: return "invalid digit count"
    return pages + rem / digitsPerPage`,
    timeCx: "O(log₁₀ D)",
    spaceCx: "O(1)",
    comments: "An exercise in setting up and inverting a piecewise-linear counting function—simple algorithm analysis in action.",
    source: "Standard recreational mathematics problem; Algorithmic Puzzles, p. 36 & p. 94–95."
  },
  {
    id: 20,
    title: "Maximum Sum Descent",
    icon: "🔺",
    pages: "p. 36 · Hint p. 73 · Sol p. 95",
    strategies: ["Dynamic Programming"],
    primaryStrategy: "Dynamic Programming",
    teaser: "Find the largest sum along a path from the apex to the base of a number triangle.",
    vizSubtitle: "Step through top-down DP fill and backtrack optimal path 2→4→7→9",
    statement: `<p>Some positive integers are arranged in a triangle: <code>[2]</code>, <code>[5, 4]</code>, <code>[3, 4, 7]</code>, <code>[1, 6, 9, 6]</code>. Design an algorithm (more efficient than an exhaustive search, of course) to find the largest sum in a descent from its apex to the base through a sequence of adjacent numbers, one number per each level.</p>`,
    hint: "Use the dynamic programming strategy.",
    answer: "22 (along path 2 → 4 → 7 → 9).",
    logic: [
      { title: "Why not exhaustive search or greedy?", text: "An <em>n</em>-row triangle has <strong>2ⁿ⁻¹</strong> paths (exponential). Greedy fails too: picking 5 over 4 at row 2 misses the optimal path through 4 → 7 → 9!" },
      { title: "Define DP subproblems", text: "Let <code>M[r][c]</code> be the maximum sum of any descending path from the apex ending at row <em>r</em>, column <em>c</em>." },
      { title: "Top-down DP transition", text: "Left edge: <code>M[r][0] = M[r−1][0] + T[r][0]</code>. Right edge: <code>M[r][r] = M[r−1][r−1] + T[r][r]</code>. Interior: <code>M[r][c] = max(M[r−1][c−1], M[r−1][c]) + T[r][c]</code>." },
      { title: "Read the maximum at the base", text: "Row 0: <code>2</code>. Row 1: <code>7, 6</code>. Row 2: <code>10, 11, 13</code>. Row 3: <code>11, 17, 22, 19</code>. The max is <strong>22</strong> along <code>2 → 4 → 7 → 9</code>." }
    ],
    formulaLabel: "Dynamic Programming Recurrence",
    formula: "M[0][0] = T[0][0]\nM[r][c] = T[r][c] + max(M[r−1][c−1], M[r−1][c])\nAnswer  = max over c of M[n−1][c]   (22 for sample)",
    pseudocode: `function maxSumDescent(T):
    n ← length(T)
    M ← copy(T)
    for r from 1 to n - 1:
        M[r][0] += M[r-1][0]                  // left edge
        for c from 1 to r - 1:
            M[r][c] += max(M[r-1][c-1], M[r-1][c])
        M[r][r] += M[r-1][r-1]                // right edge
    return max(M[n-1])   // 22; backtrack parents for path`,
    timeCx: "O(n²) · vs O(2ⁿ) brute force",
    spaceCx: "O(n²) (O(n) rolling)",
    comments: "A classic textbook dynamic programming problem showcasing overlapping subproblems and optimal substructure.",
    source: "From the Project Euler website (Problems #18 / #67)."
  },
  {
    id: 21,
    title: "Square Dissection",
    icon: "⊞",
    pages: "p. 37 · Hint p. 73 · Sol p. 96",
    strategies: ["Transform-and-Conquer"],
    primaryStrategy: "Transform-and-Conquer",
    teaser: "For which values of n can a square be cut into n smaller squares (not necessarily equal in size)?",
    vizSubtitle: "Explore impossible cases (2, 3, 5), even L-borders, and odd +3 splits",
    statement: `<p>Find all values of <em>n</em> for which one can dissect a square into <em>n</em> smaller squares and outline an algorithm for doing such a dissection.</p>`,
    hint: "There are just a few values of n for which no such dissection exists. Also note that smaller squares need not be of the same size.",
    answer: "All n > 1 except n = 2, 3, and 5 (note n = 1 is trivial if allowed).",
    logic: [
      { title: "Why 2, 3, and 5 are impossible", text: "The 4 right-angle corners of the big square must belong to 4 distinct smaller squares (since any smaller square touches at most 2 corners only if it’s the whole square). That eliminates 2 and 3; trying to add just 1 more square creates an L-shape requiring at least 2 more—so 5 fails too!" },
      { title: "Any even n = 2k (k ≥ 2)", text: "Draw an L-shaped border of <strong>2k − 1 equal squares</strong> of side <code>1/k</code> along two adjacent sides, leaving <strong>1 large square</strong> of side <code>(k−1)/k</code>. Total: <code>(2k−1) + 1 = 2k = n</code>!" },
      { title: "Primitive: +3 squares anytime", text: "Splitting <em>any</em> existing square into 4 equal quarters replaces 1 square with 4—increasing the total count by exactly <strong>+3</strong>." },
      { title: "Any odd n ≥ 7", text: "Write odd <code>n = 2k + 1 = 2(k−1) + 3</code>. First dissect into even <strong>n − 3</strong> squares (which is ≥ 4), then subdivide one corner square into 4 quarters!" }
    ],
    formulaLabel: "Even & Odd Constructions",
    formula: "Impossible: n ∈ {2, 3, 5}\nEven n = 2k (k ≥ 2):  (2k−1) squares of side 1/k + 1 square of side (k−1)/k\nOdd  n ≥ 7:           dissect into (n−3) even, then split 1 square → 4 (+3)",
    pseudocode: `procedure dissectSquare(n):
    if n in {2, 3, 5}: return "impossible"
    if n is even:
        k ← n / 2
        place (2k − 1) squares of side 1/k along top & left
        place 1 square of side (k−1)/k in bottom-right
    else:    // odd n ≥ 7
        dissectSquare(n − 3)             // even ≥ 4
        split any 1 existing square into 4 equal quarters`,
    timeCx: "O(n) squares",
    spaceCx: "O(n)",
    comments: "Transform-and-conquer again: reducing the harder odd case to the simpler even case via a +3 subdivision.",
    source: "Featured in P. D. Schumer’s Mathematical Journeys (2004, pp. 9–11). The harder variant requiring ALL distinct square sizes ('squaring the square') is covered in Ian Stewart’s Math Hysteria."
  },
  {
    id: 22,
    title: "Team Ordering",
    icon: "🏆",
    pages: "p. 37 · Hint p. 73 · Sol p. 97",
    strategies: ["Decrease-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "In any completed round-robin tournament without ties, can you always line up teams so each beat the next?",
    vizSubtitle: "Generate random tournaments and watch incremental insertion place each team",
    statement: `<p>Suppose you have the results of a completed round-robin tournament in which <em>n</em> teams played each other once. Assuming there were no ties, is it always possible to list the teams in a sequence so that every team won the game with the team listed immediately after it?</p>`,
    hint: "A required ordering can be easily obtained by one of the algorithm design strategies outlined in the first tutorial.",
    answer: "Yes — always possible (a Hamiltonian path always exists in a tournament).",
    logic: [
      { title: "Decrease-by-1 hypothesis", text: "Suppose <code>n − 1</code> teams are already validly ordered as <code>T₁ → T₂ → … → T_{n−1}</code> (each beat the next)." },
      { title: "Insert the new team X", text: "Scan the list from left to right looking for the <strong>first team Tᵢ that lost to X</strong>." },
      { title: "Case 1: Found Tᵢ (i = 1)", text: "X beat T₁, so prepend X at the very front: <code>X → T₁ → T₂ → …</code>." },
      { title: "Case 2: Found Tᵢ (i > 1)", text: "Because Tᵢ was the <em>first</em> team that lost to X, <strong>T_{i−1} must have beaten X</strong>! Inserting X between them yields <code>… → T_{i−1} → X → Tᵢ → …</code> — both adjacent links hold!" },
      { title: "Case 3: No such Tᵢ exists", text: "X lost to everyone on the list, including T_{n−1}, so append X at the end: <code>… → T_{n−1} → X</code>." }
    ],
    formulaLabel: "Insertion Rule (Proof by Induction)",
    formula: "Find min i such that X beat Tᵢ.\n  • If i = 1:   [X, T₁, …]\n  • If i > 1:   […, T_{i−1} beats X, X beats Tᵢ, …]\n  • If none:    […, T_{n−1} beats X]",
    pseudocode: `function orderTeams(teams, beats):
    list ← [teams[0]]
    for each X in teams[1..n-1]:
        pos ← index of first T in list where beats(X, T)
        if pos exists:
            insert X into list right before pos
        else:
            append X to end of list
    return list`,
    timeCx: "O(n²) worst-case (O(n log n) via binary search or merge)",
    spaceCx: "O(n)",
    comments: "Known in graph theory as Rédei’s theorem: every tournament (complete directed graph) contains a Hamiltonian path. Can be run recursively top-down or iteratively bottom-up.",
    source: "Chess tournament version (with draws) appeared in E. Gik’s Mathematics on a Chessboard (1976, p. 179)."
  },
  {
    id: 23,
    title: "Polish National Flag Problem",
    icon: "🇵🇱",
    pages: "p. 37 · Hint p. 73 · Sol p. 97",
    strategies: ["Decrease-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "Rearrange red and white checkers in a row so all reds precede all whites using minimal swaps.",
    vizSubtitle: "Click checkers to customize, then step through two-pointer partitioning",
    statement: `<p>There is a row of <em>n</em> &gt; 1 checkers on the table, some of them are red and some are white. (Red and white are the colors of the Polish national flag.) Design an algorithm to rearrange the checkers so that all the red checkers precede all the white ones.</p><p>The only operations allowed are the examination of a checker’s color and the swapping of two checkers. Try to minimize the number of swaps made by your algorithm.</p>`,
    hint: "Advance toward the goal two checkers at a time.",
    answer: "Use two pointers (L from left, R from right) to swap leftmost white with rightmost red until L ≥ R.",
    logic: [
      { title: "Maintain two invariants", text: "Pointer <code>L</code> starts at index 0 (left end): everything left of <code>L</code> is <strong>Red</strong>. Pointer <code>R</code> starts at <code>n − 1</code> (right end): everything right of <code>R</code> is <strong>White</strong>." },
      { title: "Advance inward", text: "Move <code>L</code> right while <code>arr[L]</code> is Red. Move <code>R</code> left while <code>arr[R]</code> is White." },
      { title: "Swap out-of-place pair", text: "If <code>L &lt; R</code>, then <code>arr[L]</code> is White and <code>arr[R]</code> is Red—<strong>swap them</strong>! Both now move to their final sides simultaneously, decreasing the unknown middle by at least 2." },
      { title: "Termination &amp; optimality", text: "Stop when <code>L ≥ R</code>. Every swap puts <em>two</em> misplaced checkers into their correct partition, achieving the <strong>absolute minimum number of swaps</strong> (at most <code>⌊n/2⌋</code>)." }
    ],
    formulaLabel: "Minimum Swaps Bound",
    formula: "swaps = (# of White checkers in left R positions)  ≤  ⌊n/2⌋\nexaminations = n  (single pass!)",
    pseudocode: `procedure polishFlag(A[0..n-1]):
    L ← 0;  R ← n - 1
    while L < R:
        while L < R and A[L] == RED:   L ← L + 1
        while L < R and A[R] == WHITE: R ← R - 1
        if L < R:
            swap(A[L], A[R])
            L ← L + 1;  R ← R - 1`,
    timeCx: "O(n) · 1 pass, ≤ n/2 swaps",
    spaceCx: "O(1) in-place",
    comments: "This is the exact partitioning engine behind Hoare’s Quicksort! It is also the warm-up to Dijkstra’s 3-color Dutch National Flag Problem (#123).",
    source: "Algorithmic Puzzles, Section 2 (#23), p. 37 & p. 97–98."
  },
  {
    id: 24,
    title: "Chessboard Colorings",
    icon: "🎨",
    pages: "p. 37 · Hint p. 73 · Sol p. 98",
    strategies: ["Greedy"],
    primaryStrategy: "Greedy",
    teaser: "Find the fewest colors needed on an n×n board so no two same-colored squares are attacked by a piece.",
    vizSubtitle: "Switch pieces (Knight/Bishop/King/Rook) & click any square to view attacks",
    statement: `<p>For each of the following chess pieces, find the minimum number of colors needed to color an <em>n</em> × <em>n</em> chessboard (<em>n</em> &gt; 1) so that no two pieces placed on two squares of the same color can threaten each other:</p><ol type="a"><li>The knight</li><li>The bishop</li><li>The king</li><li>The rook</li></ol>`,
    hint: "For each of the pieces except the rook, the solution can be found by a straightforward application of the greedy strategy. A simple solution for the rook is not hard to find either.",
    answer: "(a) Knight: 2 (1 if n=2) · (b) Bishop: n · (c) King: 4 · (d) Rook: n.",
    logic: [
      { title: "(a) Knight → 2 colors (1 if n = 2)", text: "On a 2×2 board, no knights attack each other (<strong>1 color</strong>). For <code>n &gt; 2</code>, a knight always jumps from Dark to Light, so standard 2-color chessboard coloring prevents all attacks!" },
      { title: "(b) Bishop → n colors", text: "Squares on the main diagonal mutually attack each other, so <strong>≥ n colors</strong> are required. Copying each diagonal square’s color down its entire column ensures no two same-color squares share any diagonal!" },
      { title: "(c) King → 4 colors", text: "Every 2×2 sub-board is a clique (all 4 squares touch), requiring <strong>≥ 4 colors</strong>. Repeating a 4-color 2×2 tile <code>[1,2; 3,4]</code> across the whole board keeps identical colors at distance ≥ 2." },
      { title: "(d) Rook → n colors (Latin Square)", text: "Every row has <em>n</em> mutually attacking squares, needing <strong>≥ n colors</strong>. Shift row 1 cyclically by 1 each row: <code>color(r,c) = ((r + c) mod n) + 1</code> — a classic <strong>Latin square</strong>!" }
    ],
    formulaLabel: "Chromatic Numbers (n > 1)",
    formula: "Knight: 1 (n=2), 2 (n>2)   |   Bishop: n   |   King: 4   |   Rook: n",
    pseudocode: `function colorBoard(n, piece):
    for r from 0 to n-1:
        for c from 0 to n-1:
            Knight: color = (n == 2) ? 0 : (r + c) mod 2
            Bishop: color = c                  // column index
            King:   color = (r mod 2)*2 + (c mod 2)
            Rook:   color = (r + c) mod n      // cyclic Latin square`,
    timeCx: "O(n²) to color",
    spaceCx: "O(n²)",
    comments: "The knight, bishop, and king solutions are greedy; the rook yields a Latin square of order n. By contrast, finding the minimal coloring number for the queen is dramatically harder!",
    source: "Algorithmic Puzzles, p. 37–38 & p. 98–99 (queen coloring reference: Iyer & Menon, 1966)."
  },
  {
    id: 25,
    title: "The Best Time to Be Alive",
    icon: "⏳",
    pages: "p. 37 · Hint p. 73 · Sol p. 99",
    strategies: ["Transform-and-Conquer"],
    primaryStrategy: "Transform-and-Conquer",
    teaser: "Given scientists’ birth and death years, find the interval when the most scientists were alive simultaneously.",
    vizSubtitle: "Drag or step the sweep line across sorted '(' birth and ')' death events",
    statement: `<p>An editor of <em>The History of the World Science</em> wants to find out the time when the largest number of prominent scientists were alive. Devise an algorithm that takes the book’s index (sorted alphabetically with birth and death years) as input.</p><p>If person A died the same year person B was born, assume that the former event happened before the latter one.</p>`,
    hint: "You may manipulate the index given in alphabetical order.",
    answer: "Sort all births '(' and deaths ')' as events on a timeline (deaths before births on ties) and sweep left-to-right tracking running count.",
    logic: [
      { title: "Represent as open intervals on the real line", text: "Each scientist becomes an interval <code>(bᵢ, dᵢ)</code>. Finding the best time reduces to finding the point covered by the <strong>maximum number of overlapping intervals</strong>." },
      { title: "Flatten into sorted events", text: "Separate every interval into two events: <code>(bᵢ, +1)</code> (opening parenthesis) and <code>(dᵢ, −1)</code> (closing parenthesis). Sort all <code>2n</code> events chronologically." },
      { title: "Handle ties accurately", text: "When a death year equals a birth year (<code>dᵢ = bⱼ</code>), place the closing parenthesis <code>−1</code> <strong>before</strong> the opening <code>+1</code> so the departed scientist isn’t double-counted." },
      { title: "Single sweep-line scan", text: "Initialize <code>count = 0, best = 0</code>. Scan left to right: add <code>+1</code> on birth, <code>−1</code> on death. Whenever <code>count &gt; best</code>, record the peak interval between this birth and the very next event!" }
    ],
    formulaLabel: "Sweep-Line Count Update",
    formula: "count(e) = count_prev + { +1 if birth '(',  −1 if death ')' }\ntie-break: death ')' processed strictly BEFORE birth '('",
    pseudocode: `function bestTimeToBeAlive(scientists):
    events ← []
    for each (name, birth, death) in scientists:
        events.add( (birth, +1) )
        events.add( (death, -1) )
    // Sort by year asc; on tie, -1 (death) BEFORE +1 (birth)
    sort(events)
    count ← 0;  maxCount ← 0;  bestRange ← null
    for i from 0 to len(events) - 2:
        count ← count + events[i].delta
        if count > maxCount:
            maxCount ← count
            bestRange ← (events[i].year, events[i+1].year)
    return (maxCount, bestRange)`,
    timeCx: "O(n log n) sorting + O(n) sweep",
    spaceCx: "O(n) events",
    comments: "A foundational CS technique (the sweep-line algorithm) framed via representation change: converting biographical entries into balanced parenthesis events on the real line.",
    source: "Algorithmic Puzzles, Section 2 (#25), p. 37 & p. 99."
  },
  {
    id: 26,
    title: "Find the Rank",
    icon: "🔤",
    pages: "p. 37 · Hint p. 73 · Sol p. 100",
    strategies: ["Output Analysis"],
    primaryStrategy: "Output Analysis",
    teaser: "In the alphabetically ordered list of all 6-letter words made of G, I, N, R, T, U, what position is TURING?",
    vizSubtitle: "Inspect TURING (598/720) or type any permutation of G,I,N,R,T,U",
    statement: `<p>If we generate a list of all “words” made of letters <strong>G, I, N, R, T,</strong> and <strong>U</strong> in lexicographic order starting with <code>GINRTU</code> and ending with <code>UTRNIG</code>, what position in the list will be occupied by <code>TURING</code>?</p>`,
    hint: "It might be easier to find the number of “words” following TURING.",
    answer: "Position 598 (out of 6! = 720).",
    logic: [
      { title: "Total permutations", text: "Six distinct letters produce <code>6! = 6 × 5 × 4 × 3 × 2 × 1 = 720</code> ordered words (positions 1 to 720)." },
      { title: "Count words AFTER TURING (faster!)", text: "Alphabetical order of letters is <code>G &lt; I &lt; N &lt; R &lt; T &lt; U</code>. Any word after <code>TURING</code> must either:" },
      { title: "Case 1: Start with U", text: "Words of form <code>U * * * * *</code>: the remaining 5 letters can be arranged in <code>5! = 120</code> ways." },
      { title: "Case 2: Start with TURN", text: "After <code>T</code> comes <code>U</code> (already largest). After <code>TU</code> comes <code>R</code> (next largest is <code>N</code>—smaller!). After <code>TUR</code> comes <code>I</code> (only <code>N</code> is larger!). Words of form <code>T U R N * *</code>: <code>2! = 2</code> ways (<code>TURNGI</code>, <code>TURNIG</code>)." },
      { title: "Subtract from 720", text: "Words following <code>TURING</code> = <code>120 + 2 = 122</code>. Position = <strong>720 − 122 = 598</strong>!" }
    ],
    formulaLabel: "Permutation Ranking (Backward Count)",
    formula: "rank(TURING) = 6! − (5! + 2!) = 720 − (120 + 2) = 598",
    pseudocode: `// 1-indexed lexicographic rank of permutation W
function rankPermutation(W):
    letters ← sorted(W)
    rank ← 1
    for i from 0 to len(W) - 1:
        idx ← letters.indexOf(W[i])      // # unused letters < W[i]
        rank ← rank + idx * factorial(len(letters) - 1)
        letters.remove(W[i])
    return rank   // rank("TURING") = 1 + 4·120 + 4·24 + 3·6 + 1·2 + 0·1 + 0 = 598`,
    timeCx: "O(n²) naive · O(n log n) Fenwick",
    spaceCx: "O(n)",
    comments: "Alan Turing (1912–1954) was the English mathematician and father of theoretical computer science. Counting backwards from the end gives the answer in literally two additions!",
    source: "Algorithmic Puzzles, p. 37–38 & p. 100 (also Kreher & Stinson, 1999)."
  },
  {
    id: 27,
    title: "The Icosian Game",
    icon: "⬟",
    pages: "p. 38 · Hint p. 73 · Sol p. 100",
    strategies: ["Backtracking", "Other"],
    primaryStrategy: "Backtracking",
    teaser: "Find a circular route visiting all 20 cities (vertices) of Sir William Hamilton’s dodecahedron graph exactly once.",
    vizSubtitle: "Click adjacent cities to trace your own 20-vertex circuit or animate a solution",
    statement: `<p>This is a 19th-century puzzle invented by the renowned Irish mathematician Sir William Hamilton (1805–1865). The game was played on a wooden board with 20 holes representing major world cities and grooves representing connections between them (the planar graph of a dodecahedron).</p><p>The object of the game was to find a circular route that would pass through all the cities exactly once before returning to the starting point. Can you find such a route?</p>`,
    hint: "Keep in mind that your path does not need to traverse every edge; it just needs to visit all the vertices. You may use backtracking here, but prepare to be lucky or very patient.",
    answer: "Yes — there are 30 distinct Hamilton circuits.",
    logic: [
      { title: "What defines a Hamilton circuit?", text: "A closed loop of edges that visits <strong>every vertex exactly once</strong> and returns to the starting vertex (it does <em>not</em> need to use every edge—in fact, it uses 20 of the 30 edges)." },
      { title: "Structure of the dodecahedron graph", text: "It has <strong>20 vertices</strong> arranged in 3 concentric pentagonal rings (Outer: 5, Middle: 10, Inner: 5), every vertex having degree <strong>3</strong>." },
      { title: "Backtracking / symmetry search", text: "Because the graph is symmetric, start on any outer vertex and walk around the outer pentagon, dip through the middle zig-zag ring to cover all inner vertices, and climb back out to close the loop." },
      { title: "Computational significance", text: "Unlike Euler circuits (easy degree test), no polynomial-time algorithm is known for finding a Hamilton circuit in an arbitrary graph—it is one of the famous <strong>NP-complete</strong> problems tied to the $1M P vs. NP problem." }
    ],
    formulaLabel: "Graph Properties",
    formula: "|V| = 20,  |E| = 30,  deg(v) = 3 ∀v\nHamilton circuit uses 20 edges  ·  30 distinct solutions exist",
    pseudocode: `function findHamiltonCircuit(G, path):
    if len(path) == |V(G)|:
        if edgeExists(path.last(), path[0]):
            return path + [path[0]]      // closed circuit!
        return null
    for each neighbor u of path.last():
        if u not in path:
            sol ← findHamiltonCircuit(G, path + [u])
            if sol != null: return sol
    return null   // backtrack`,
    timeCx: "O(V!) worst-case general graph",
    spaceCx: "O(V) recursion stack",
    comments: "Notice the crucial distinction from #28 (Figure Tracing): Hamilton circuits visit every VERTEX once (hard / NP-complete), whereas Euler circuits traverse every EDGE once (easy degree check).",
    source: "Invented by Sir William Rowan Hamilton in 1857 and marketed commercially as the Icosian Game."
  },
  {
    id: 28,
    title: "Figure Tracing",
    icon: "✍️",
    pages: "p. 38 · Hint p. 74 · Sol p. 101",
    strategies: ["Invariant", "Decrease-and-Conquer"],
    primaryStrategy: "Invariant",
    teaser: "Trace three geometric figures without lifting your pen or retracing an edge—or prove it’s impossible.",
    vizSubtitle: "Switch Figures (a), (b), (c) to inspect vertex degrees & animate Euler pen traces",
    statement: `<p>For each of the three figures (a: three overlapping squares, b: diamond + square + circle with diameter, c: sailboat), either trace the figure without lifting your pen off the paper or going back over any line in it, or prove that it is impossible to do so.</p>`,
    hint: "The Königsberg Bridges Problem discussed in the tutorial on analysis techniques is based on the insight that is the key to this puzzle as well.",
    answer: "(a) Yes — Euler circuit (all degrees even) · (b) Yes — Euler path (2 odd vertices) · (c) No (4 odd vertices).",
    logic: [
      { title: "Euler’s Theorem (1736)", text: "A connected multigraph can be drawn in one continuous stroke without retracing edges <strong>if and only if</strong> it has <strong>0 odd-degree vertices</strong> (Euler circuit: start anywhere, end at start) or <strong>exactly 2 odd-degree vertices</strong> (Euler path: start at one odd vertex, end at the other)." },
      { title: "Figure (a): Three overlapping squares", text: "15 vertices, 20 edges. <strong>Every vertex has even degree</strong> (2 or 4). Traceable as a closed <strong>Euler circuit</strong> by splicing a second sub-circuit into the outer loop!" },
      { title: "Figure (b): Diamond + square + circle", text: "12 vertices, 21 edges. All vertices have even degree <strong>except exactly 2</strong>: the top and bottom circle-square tangent points (3 and 10, both degree 5). Traceable as an <strong>Euler path</strong> starting at 3 and ending at 10!" },
      { title: "Figure (c): Sailboat", text: "8 vertices, 10 edges. Has <strong>4 odd-degree vertices</strong> (mast top, sail-mast junction, mast base, and deck-left corner—each degree 3). Since 4 &gt; 2, it is <strong>IMPOSSIBLE</strong> to trace!" }
    ],
    formulaLabel: "Euler Traceability Criterion",
    formula: "odd(G) = 0  ⟹  Euler Circuit   [Figure (a): 0 odd ✓]\nodd(G) = 2  ⟹  Euler Path      [Figure (b): 2 odd ✓]\nodd(G) > 2  ⟹  Impossible      [Figure (c): 4 odd ✗]",
    pseudocode: `// Hierholzer's circuit-splicing algorithm (decrease-by-variable-number)
function findEulerTrace(G):
    odd ← [v in V(G) if deg(v) mod 2 == 1]
    if len(odd) not in {0, 2}: return "IMPOSSIBLE"
    start ← (len(odd) == 2) ? odd[0] : any vertex
    return traceAndSplice(G, start)   // walk until stuck, splice unused loops`,
    timeCx: "O(V + E)",
    spaceCx: "O(V + E)",
    comments: "The classic splicing algorithm creates sub-circuits of unpredictable length, making it a decrease-by-variable-number algorithm. Applied here directly from Euler’s Königsberg Bridges tutorial.",
    source: "Application of Euler’s theorem credited to Peter G. Tait (1831–1901); see Petković (2009, p. 232)."
  },
  {
    id: 29,
    title: "Magic Square Revisited",
    icon: "🔢",
    pages: "p. 39 · Hint p. 74 · Sol p. 103",
    strategies: ["Backtracking", "Invariant"],
    primaryStrategy: "Backtracking",
    teaser: "Find ALL 3×3 magic squares using distinct integers 1 through 9—without brute-forcing all 362,880 layouts!",
    vizSubtitle: "Step through the algebraic proof and browse all 8 symmetric Lo Shu squares",
    statement: `<p>A magic square of order 3 is a 3 × 3 table filled with nine distinct integers from 1 to 9 so that the sum of the numbers in each row, column, and two corner-to-corner diagonals is the same. Find <strong>all</strong> the magic squares of order 3.</p>`,
    hint: "See the discussion of magic square construction in the tutorial on algorithm design strategies.",
    answer: "Exactly 8 magic squares (all rotations & reflections of the Lo Shu square).",
    logic: [
      { title: "Step 1: Find the magic sum", text: "The 3 rows partition {1..9}, whose sum is <code>9×10/2 = 45</code>. Dividing equally across 3 rows gives <strong>magic sum = 45 / 3 = 15</strong>." },
      { title: "Step 2: Prove the center must be 5", text: "Sum the 4 lines passing through center <em>e</em> (mid-row, mid-col, both diagonals): <code>4 × 15 = 60 = 3e + (a+…+i) = 3e + 45</code>. Therefore <code>3e = 15 ⟹ e = 5</code>!" },
      { title: "Step 3: Eliminate corners for 1", text: "Place 1 and 9 opposite each other through 5. If 1 goes in a <strong>corner</strong>, the two remaining numbers in its row (and column) must sum to <code>14</code>—impossible to build two distinct pairs summing to 14 from {2,3,4,6,7,8}!" },
      { title: "Step 4: Place 1 on an edge (4 choices)", text: "There are <strong>4 edge slots</strong> for 1 (with 9 opposite). Its row/column must contain <strong>6 and 8</strong> (2 orders), uniquely locking the other 4 cells! Total = <code>4 × 2 = 8</code> magic squares." }
    ],
    formulaLabel: "Magic Sum & Center Proof",
    formula: "M = (1 + 2 + … + 9) / 3 = 45 / 3 = 15\n3e + 45 = 4 × 15 = 60   ⟹   e = 5\nTotal solutions = 4 edges for '1' × 2 swaps of (6,8) = 8",
    pseudocode: `// Exact algebraic generation (vs 9! = 362,880 exhaustive search!)
base ← [[8, 1, 6],
        [3, 5, 7],
        [4, 9, 2]]
all8 ← { rotate(base, 90°·k) for k in 0..3 }
     ∪ { reflect(rotate(base, 90°·k)) for k in 0..3 }`,
    timeCx: "O(1) · vs 9! = 362,880 brute force",
    spaceCx: "O(1)",
    comments: "Remember from the Chapter 1 tutorial: brute-forcing even a 5×5 magic square takes ~49,000 years at 10 trillion ops/sec. Structural math collapses 362,880 candidates down to 8 symmetric solutions instantly!",
    source: "Ancient Chinese Lo Shu square (~2200 BCE); Algorithmic Puzzles, p. 39 & p. 103–104."
  },
  {
    id: 30,
    title: "Cutting a Stick",
    icon: "✂️",
    pages: "p. 39 · Hint p. 74 · Sol p. 105",
    strategies: ["Decrease-and-Conquer"],
    primaryStrategy: "Decrease-and-Conquer",
    teaser: "Cut a 100-unit stick into 100 unit pieces with the fewest cuts when pieces may be stacked and cut together.",
    vizSubtitle: "Slide stick length n = 2..128 (default 100) and watch parallel halving",
    statement: `<p>A stick 100 units long needs to be cut into 100 unit pieces. What is the minimum number of cuts required if you are allowed to cut several stick pieces at the same time?</p><p>Also outline an algorithm that performs this task with the minimum number of cuts for a stick of <em>n</em> units long.</p>`,
    hint: "Concentrate on the longest piece remaining.",
    answer: "7 cuts for a 100-unit stick (⌈log₂ n⌉ cuts in general).",
    logic: [
      { title: "Track only the longest piece", text: "Because you can cut <em>all</em> existing pieces simultaneously in one stroke, the total number of pieces doesn’t limit you—only the length <strong>L</strong> of the <strong>longest remaining piece</strong> matters!" },
      { title: "Halving is optimal", text: "One cut splits any piece of length <em>l</em> into at best <code>⌈l/2⌉</code> and <code>⌊l/2⌋</code>. So cutting every piece with length &gt; 1 right in half shrinks the maximum piece length by a factor of 2 every round." },
      { title: "Trace n = 100", text: "Max length: <code>100 → 50 → 25 → 13 → 7 → 4 → 2 → 1</code>. That takes exactly <strong>7 cuts</strong>!" },
      { title: "Power-of-2 proof", text: "After <em>k</em> cuts, a piece of length 1 can be reached iff <code>2ᵏ ≥ n</code>. Since <code>2⁶ = 64 &lt; 100 ≤ 128 = 2⁷</code>, the exact minimum is <strong>⌈log₂ 100⌉ = 7</strong>." }
    ],
    formulaLabel: "Logarithmic Halving Formula",
    formula: "L_after(k) = ⌈L_prev / 2⌉\nmin cuts = ⌈log₂ n⌉   ⟹   ⌈log₂ 100⌉ = 7   (64 < 100 ≤ 128)",
    pseudocode: `procedure cutStick(n):
    pieces ← [n]
    cuts ← 0
    while max(pieces) > 1:
        nextPieces ← []
        for each l in pieces:
            if l == 1: nextPieces.add(1)
            else:      nextPieces.add(ceil(l/2), floor(l/2))
        pieces ← nextPieces
        cuts ← cuts + 1
    return cuts   // equals ceil(log2(n)) = 7 for n = 100`,
    timeCx: "O(log₂ n) cuts",
    spaceCx: "O(n) pieces tracked",
    comments: "A crisp illustration of decrease-by-half optimality—the same logarithmic speedup behind binary search and Number Guessing! See #54 (Cutting a Rectangular Board) for the 2D generalization.",
    source: "Algorithmic Puzzles, Section 2 (#30), p. 39 & p. 105."
  }
];
