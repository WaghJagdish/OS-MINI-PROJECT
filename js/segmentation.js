// segmentation.js - Logic for Segmentation Simulation

let segmentsConfig = [];
let segState = {
    step: 0,
    targetSeg: 0,
    offset: 0,
    base: 0,
    limit: 0,
    isFault: false,
    faultReason: '',
    physicalAddress: 0
};

document.addEventListener('DOMContentLoaded', () => {
    const addSegmentBtn = document.getElementById('add-segment-btn');
    const segmentInputsRef = document.getElementById('segment-inputs');
    const simulateBtn = document.getElementById('simulate-seg-btn');
    const nextBtn = document.getElementById('seg-next-btn');
    const cancelBtn = document.getElementById('seg-cancel-btn');
    const randomBtn = document.getElementById('seg-random-btn');
    
    const stepControls = document.getElementById('seg-step-controls');
    const logPanel = document.getElementById('seg-log-panel');
    const currentStepDiv = document.getElementById('seg-current-step');
    const resultBox = document.getElementById('seg-result-box');
    
    // Initial segment setup
    renderSegmentInputs(segmentInputsRef, 0);
    renderSegmentInputs(segmentInputsRef, 1);

    addSegmentBtn.addEventListener('click', () => {
        const count = segmentInputsRef.querySelectorAll('.seg-row').length;
        if(count >= 5) { alert("Max 5 segments allowed for this simulation."); return; }
        renderSegmentInputs(segmentInputsRef, count);
    });

    randomBtn.addEventListener('click', () => {
        const rows = document.querySelectorAll('.seg-row');
        if(rows.length === 0) return;
        
        const randomSegNum = Math.floor(Math.random() * rows.length);
        document.getElementById('seg-number').value = randomSegNum;
        
        const limit = parseInt(document.getElementById(`seg-limit-${randomSegNum}`).value) || 100;
        
        if (Math.random() > 0.3) {
            document.getElementById('seg-offset').value = Math.floor(Math.random() * limit); // Hit
        } else {
            document.getElementById('seg-offset').value = limit + Math.floor(Math.random() * 50) + 1; // Fault
        }
    });

    simulateBtn.addEventListener('click', () => {
        // Read configuration
        segmentsConfig = [];
        const rows = document.querySelectorAll('.seg-row');
        rows.forEach((row, i) => {
            const base = parseInt(document.getElementById(`seg-base-${i}`).value);
            const limit = parseInt(document.getElementById(`seg-limit-${i}`).value);
            segmentsConfig.push({ base: isNaN(base) ? 0 : base, limit: isNaN(limit) ? 0 : limit });
        });

        const targetSeg = parseInt(document.getElementById('seg-number').value);
        const offset = parseInt(document.getElementById('seg-offset').value);

        if (isNaN(targetSeg) || isNaN(offset)) {
            alert("Please provide valid inputs for Segment Number and Offset.");
            return;
        }
        
        // Setup State
        segState.targetSeg = targetSeg;
        segState.offset = offset;
        segState.step = 1;
        segState.isFault = false;

        renderSegmentationVisualization();

        simulateBtn.style.display = 'none';
        stepControls.style.display = 'flex';
        nextBtn.style.display = 'block';
        
        logPanel.style.display = 'block';
        resultBox.style.display = 'none';

        executeSegStep();
    });

    nextBtn.addEventListener('click', () => {
        segState.step++;
        executeSegStep();
    });

    cancelBtn.addEventListener('click', () => {
        window.resetSegmentation();
    });

    function executeSegStep() {
        // Reset highlights
        document.querySelectorAll('.mem-page.highlight, .mem-page.error-highlight').forEach(el => {
            el.classList.remove('highlight', 'error-highlight');
        });

        if (segState.step === 1) {
            updateStepLog('Step 1: Segment Table Lookup', `Look up Segment <strong>${segState.targetSeg}</strong> in the Segment Table.`);
            
            if (segState.targetSeg < 0 || segState.targetSeg >= segmentsConfig.length) {
                segState.isFault = true;
                segState.faultReason = `Segment ${segState.targetSeg} does not exist.`;
            } else {
                highlightBlock(`seg-tab-${segState.targetSeg}`, 'highlight');
                segState.base = segmentsConfig[segState.targetSeg].base;
                segState.limit = segmentsConfig[segState.targetSeg].limit;
            }
        }
        else if (segState.step === 2) {
            if (segState.isFault) {
                updateStepLog('Step 2: Invalid Segment ❌', segState.faultReason);
                showResult(resultBox, `SEGMENTATION FAULT: ${segState.faultReason}`, false);
                nextBtn.style.display = 'none';
                return;
            }

            updateStepLog('Step 2: Limit Verification', `Check if the Offset is within the Segment bounds.<br>Is Offset (<strong>${segState.offset}</strong>) < Limit (<strong>${segState.limit}</strong>)?`);
            highlightBlock(`seg-tab-${segState.targetSeg}`, 'highlight');

            if (segState.offset >= segState.limit || segState.offset < 0) {
                segState.isFault = true;
                segState.faultReason = `Offset ${segState.offset} exceeds limit ${segState.limit}.`;
            }
        }
        else if (segState.step === 3) {
            if (segState.isFault) {
                updateStepLog('Step 3: BOUNDS LIMIT ERROR ❌', segState.faultReason);
                highlightBlock(`seg-tab-${segState.targetSeg}`, 'error-highlight');
                showResult(resultBox, `SEGMENTATION FAULT: Out of Bounds`, false);
                nextBtn.style.display = 'none';
            } else {
                segState.physicalAddress = segState.base + segState.offset;
                updateStepLog('Step 3: Compute Physical Address ✔️', `The access is valid! Add the Segment Base to the Offset.<br>Physical Address = Base ${segState.base} + Offset ${segState.offset} = <strong>${segState.physicalAddress}</strong>.`);
                highlightBlock(`seg-tab-${segState.targetSeg}`, 'highlight');
                highlightBlock(`seg-block-${segState.targetSeg}`, 'highlight');
                
                showResult(resultBox, `SUCCESS: Physical Address is ${segState.physicalAddress}`, true);
                nextBtn.style.display = 'none';
            }
        }
    }

    function updateStepLog(title, content) {
        currentStepDiv.innerHTML = `
            <div class="step-header">${title}</div>
            <div class="step-details" style="margin-top: 0.5rem; line-height: 1.6;">${content}</div>
        `;
    }
});

function renderSegmentInputs(container, index) {
    const defaultBase = index * 2000;
    const defaultLimit = 1000;
    const div = document.createElement('div');
    div.className = 'seg-row';
    div.innerHTML = `
        <div style="display:flex; gap: 1rem; align-items:flex-end;">
            <div class="form-group" style="margin-bottom: 0;">
                <label>Seg ${index} Base</label>
                <input type="number" id="seg-base-${index}" value="${defaultBase}" placeholder="Base">
            </div>
            <div class="form-group" style="margin-bottom: 0;">
                <label>Limit</label>
                <input type="number" id="seg-limit-${index}" value="${defaultLimit}" placeholder="Limit">
            </div>
        </div>
    `;
    div.style.marginBottom = "1rem";
    container.appendChild(div);
}

function renderSegmentationVisualization() {
    const visualArea = document.getElementById('seg-visualization');
    const sortedSegments = [...segmentsConfig].map((s, i) => ({...s, id: i})).sort((a,b) => a.base - b.base);
    const getHue = (i) => `hsl(${(i * 137.5) % 360}, 85%, 65%)`;

    visualArea.innerHTML = `
        <div class="memory-map-container" style="flex-wrap: wrap;">
            <!-- Segment Table -->
            <div class="mem-block-col">
                <div class="mem-block-title">Segment Table</div>
                <div class="mem-blocks">
                    ${segmentsConfig.map((s, i) => `
                        <div class="mem-page" id="seg-tab-${i}" style="--dynamic-color: ${getHue(i)}; border-left-color: ${getHue(i)};">
                            <strong>Seg ${i}</strong><br>
                            Limit: ${s.limit}<br>Base: ${s.base}
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="mapping-arrow" style="align-items: center;"><i class="ph ph-arrow-right"></i></div>

            <!-- Memory Representation -->
            <div class="mem-block-col" style="width: 250px;">
                <div class="mem-block-title">Physical Space</div>
                <div class="mem-blocks" style="height: 300px; display:flex; flex-direction:column; justify-content: flex-start; position: relative;">
                    ${sortedSegments.map(s => {
                        return `
                        <div class="mem-page" id="seg-block-${s.id}" style="--dynamic-color: ${getHue(s.id)}; border-left-width: 6px; border-left-color: ${getHue(s.id)}; height: ${Math.max(40, s.limit / 10)}px;">
                            <strong>Segment ${s.id}</strong><br>
                            <small>${s.base} - ${s.base + s.limit - 1}</small>
                        </div>
                        `
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

window.resetSegmentation = function() {
    document.getElementById('seg-number').value = '';
    document.getElementById('seg-offset').value = '';
    
    // UI Reset
    document.getElementById('simulate-seg-btn').style.display = 'block';
    document.getElementById('seg-step-controls').style.display = 'none';
    document.getElementById('seg-log-panel').style.display = 'none';
    document.getElementById('seg-result-box').style.display = 'none';

    const visualArea = document.getElementById('seg-visualization');
    visualArea.innerHTML = `
        <h3>Physical Memory (Segments)</h3>
        <div class="empty-state">
            <i class="ph ph-projector-screen-chart"></i>
            <p>Provide details and simulate.</p>
        </div>
    `;
}

function showResult(element, text, isSuccess) {
    element.innerHTML = text;
    element.className = `result-box ${isSuccess ? 'result-success' : 'result-error'}`;
    element.style.display = 'block';
}

function highlightBlock(id, className) {
    const el = document.getElementById(id);
    if(el) { el.classList.add(className); }
}
