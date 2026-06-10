// Shared scroll state written by sections, read by the GL scene each frame.
// Single source of truth so the persistent canvas never races React mounts.
const glState = {
  heroProgress: 0, // 0 → 1 as the hero scrolls out
  story: -1, // continuous beat index 0..3 while the story is pinned, -1 before, 3 after
  footerProgress: 0, // 0 → 1 as the footer curtain rises
  reduced: false,
}

export default glState
