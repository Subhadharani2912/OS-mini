import React, { useState, useEffect, useRef } from 'react';
import { simulateFIFO, simulateLRU, simulateOptimal } from './algorithms';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import './App.css';

function App() {
  const [refString, setRefString] = useState('7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1');
  const [framesCount, setFramesCount] = useState(3);
  const [algorithm, setAlgorithm] = useState('FIFO');
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [comparisonStats, setComparisonStats] = useState(null);
  const playIntervalRef = useRef(null);

  // Generate steps whenever inputs change
  useEffect(() => {
    const pages = refString
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '')
      .map(Number)
      .filter((n) => !isNaN(n));

    let newSteps = [];
    if (pages.length > 0 && framesCount > 0) {
      if (algorithm === 'FIFO') newSteps = simulateFIFO(pages, framesCount);
      else if (algorithm === 'LRU') newSteps = simulateLRU(pages, framesCount);
      else if (algorithm === 'Optimal') newSteps = simulateOptimal(pages, framesCount);
      
      // Calculate comparison stats
      const fifoFaults = simulateFIFO(pages, framesCount).filter(s => !s.hit).length;
      const lruFaults = simulateLRU(pages, framesCount).filter(s => !s.hit).length;
      const optFaults = simulateOptimal(pages, framesCount).filter(s => !s.hit).length;
      const minFaults = Math.min(fifoFaults, lruFaults, optFaults);
      
      const best = [];
      if (fifoFaults === minFaults) best.push('FIFO');
      if (lruFaults === minFaults) best.push('LRU');
      if (optFaults === minFaults) best.push('Optimal');
      
      setComparisonStats({ FIFO: fifoFaults, LRU: lruFaults, Optimal: optFaults, best });
    } else {
      setComparisonStats(null);
    }

    setSteps(newSteps);
    // Reset playback
    setCurrentStepIndex(-1);
    pausePlayback();
  }, [refString, framesCount, algorithm]);

  useEffect(() => {
    return () => clearInterval(playIntervalRef.current);
  }, []);

  const playPlayback = () => {
    if (currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(-1); // Restart if at end
    }
    setIsPlaying(true);
    playIntervalRef.current = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          pausePlayback();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const pausePlayback = () => {
    setIsPlaying(false);
    clearInterval(playIntervalRef.current);
  };

  const togglePlayback = () => {
    if (isPlaying) pausePlayback();
    else playPlayback();
  };

  const stepForward = () => {
    pausePlayback();
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const stepBack = () => {
    pausePlayback();
    if (currentStepIndex > -1) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const resetSimulation = () => {
    pausePlayback();
    setCurrentStepIndex(-1);
  };

  // Stats calculation
  const totalSteps = steps.length;
  const currentStepsList = steps.slice(0, currentStepIndex + 1);
  const hits = currentStepsList.filter(s => s.hit).length;
  const faults = currentStepsList.length - hits;

  return (
    <div className="app-container">
      <header className="header">
        <h1>Page Replacement Simulator</h1>
        <p>Visually learn OS page replacement algorithms</p>
      </header>

      <main className="main-content">
        <section className="config-panel glass-panel">
          <div className="input-group">
            <label>Reference String (comma separated)</label>
            <input 
              type="text" 
              value={refString} 
              onChange={(e) => setRefString(e.target.value)} 
              placeholder="e.g. 7,0,1,2,0,3"
            />
          </div>
          <div className="input-row">
            <div className="input-group">
              <label>Frames</label>
              <input 
                type="number" 
                min="1" 
                max="10" 
                value={framesCount} 
                onChange={(e) => setFramesCount(parseInt(e.target.value) || 1)} 
              />
            </div>
            <div className="input-group">
              <label>Algorithm</label>
              <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
                <option value="FIFO">FIFO (First-In, First-Out)</option>
                <option value="LRU">LRU (Least Recently Used)</option>
                <option value="Optimal">Optimal</option>
              </select>
            </div>
          </div>
        </section>

        {comparisonStats && (
          <section className="comparison-panel glass-panel">
            <h2>Algorithm Comparison</h2>
            <div className="stats-grid">
              {['FIFO', 'LRU', 'Optimal'].map(alg => {
                const faults = comparisonStats[alg];
                const isBest = comparisonStats.best.includes(alg);
                return (
                  <div key={alg} className={`stat-card ${isBest ? 'best' : ''} ${algorithm === alg ? 'selected' : ''}`}>
                    <h3>{alg}</h3>
                    <div className="fault-count">{faults} Faults</div>
                    {isBest && <div className="badge-best">Optimized</div>}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="simulation-area">
          <div className="controls-bar glass-panel">
            <div className="playback-btns">
              <button className="icon-btn" onClick={resetSimulation} title="Restart"><RotateCcw size={20} /></button>
              <button className="icon-btn" onClick={stepBack} disabled={currentStepIndex <= -1}><SkipBack size={20} /></button>
              <button className="play-btn" onClick={togglePlayback}>
                {isPlaying ? <Pause size={24} /> : <Play size={24} />}
              </button>
              <button className="icon-btn" onClick={stepForward} disabled={currentStepIndex >= steps.length - 1}><SkipForward size={20} /></button>
            </div>
            <div className="simulation-stats">
              <div className="stat-badge hit">Hits: {hits}</div>
              <div className="stat-badge fault">Faults: {faults}</div>
              <div className="stat-badge">Step: {currentStepIndex + 1} / {totalSteps}</div>
            </div>
          </div>

          <div className="visualization-grid">
            {steps.map((step, idx) => {
              const isCurrent = idx === currentStepIndex;
              const isPast = idx <= currentStepIndex;
              
              return (
                <div key={idx} className={`step-column ${isPast ? 'active' : 'inactive'} ${isCurrent ? 'current' : ''}`}>
                  <div className="page-request">
                    {step.page}
                  </div>
                  
                  <div className="frames-container">
                    {step.frames.map((framePage, frameIdx) => {
                       // Find if this specific frame was just changed
                       const previousStep = idx > 0 ? steps[idx - 1] : { frames: new Array(framesCount).fill(null) };
                       const justChanged = isPast && framePage !== previousStep.frames[frameIdx];

                       return (
                        <div key={frameIdx} className={`frame-box ${justChanged ? 'highlight' : ''}`}>
                          {isPast ? (framePage !== null ? framePage : '-') : ''}
                        </div>
                       );
                    })}
                  </div>

                  <div className={`status-indicator ${isPast ? (step.hit ? 'hit-text' : 'fault-text') : ''}`}>
                    {isPast ? (step.hit ? 'HIT' : 'FAULT') : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
