// FIFO Algorithm
export function simulateFIFO(pages, framesCount) {
  const steps = [];
  const frames = new Array(framesCount).fill(null);
  let currentIndex = 0;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const hit = frames.includes(page);
    let replaced = null;

    if (!hit) {
      if (frames[currentIndex] !== null) {
        replaced = frames[currentIndex];
      }
      frames[currentIndex] = page;
      currentIndex = (currentIndex + 1) % framesCount;
    }

    steps.push({
      page,
      frames: [...frames],
      hit,
      replaced,
    });
  }

  return steps;
}

// LRU Algorithm
export function simulateLRU(pages, framesCount) {
  const steps = [];
  const frames = new Array(framesCount).fill(null);
  let leastRecentlyUsed = []; // Stores pages in order of use. The first element is the least recently used.

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const hit = frames.includes(page);
    let replaced = null;

    if (hit) {
      // Update LRU: move to end
      leastRecentlyUsed = leastRecentlyUsed.filter((p) => p !== page);
      leastRecentlyUsed.push(page);
    } else {
      // Page fault
      if (frames.includes(null)) {
        // Frames not full
        const emptyIndex = frames.indexOf(null);
        frames[emptyIndex] = page;
        leastRecentlyUsed.push(page);
      } else {
        // Replace least recently used
        const lruPage = leastRecentlyUsed[0];
        replaced = lruPage;
        const replaceIndex = frames.indexOf(lruPage);
        frames[replaceIndex] = page;
        
        // Update LRU
        leastRecentlyUsed.shift(); // Remove oldest
        leastRecentlyUsed.push(page); // Add new
      }
    }

    steps.push({
      page,
      frames: [...frames],
      hit,
      replaced,
    });
  }

  return steps;
}

// Optimal Algorithm
export function simulateOptimal(pages, framesCount) {
  const steps = [];
  const frames = new Array(framesCount).fill(null);

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    let hit = frames.includes(page);
    let replaced = null;

    if (!hit) {
      if (frames.includes(null)) {
        const emptyIndex = frames.indexOf(null);
        frames[emptyIndex] = page;
      } else {
        // Need to replace. Find the page in frames that is needed furthest in the future.
        let furthestTime = -1;
        let pageToReplaceIndex = -1;

        for (let j = 0; j < frames.length; j++) {
          const currentFramePage = frames[j];
          // Find next occurrence
          let nextOccurrence = pages.slice(i + 1).indexOf(currentFramePage);
          
          if (nextOccurrence === -1) {
            // Not used again, replace this immediately
            pageToReplaceIndex = j;
            break;
          } else {
            if (nextOccurrence > furthestTime) {
              furthestTime = nextOccurrence;
              pageToReplaceIndex = j;
            }
          }
        }

        replaced = frames[pageToReplaceIndex];
        frames[pageToReplaceIndex] = page;
      }
    }

    steps.push({
      page,
      frames: [...frames],
      hit,
      replaced,
    });
  }

  return steps;
}
