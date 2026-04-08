// paging.js - Logic for Paging Simulation

let pageTable = {};
let numPages = 0;
let numFrames = 0;
let pageSize = 0;

let pagingState = {
    step: 0,
    address: 0,
    pageNum: 0,
    offset: 0,
    frameNum: 0,
    physicalAddress: 0,
    isFault: false
};

document.addEventListener('DOMContentLoaded', () => {
    const simulateBtn = document.getElementById('simulate-paging-btn');
    const nextBtn = document.getElementById('paging-next-btn');
    const cancelBtn = document.getElementById('paging-cancel-btn');
    const randomBtn = document.getElementById('paging-random-btn');
    
    const stepControls = document.getElementById('paging-step-controls');
    const logPanel = document.getElementById('paging-log-panel');
    const currentStepDiv = document.getElementById('paging-current-step');
    const resultBox = document.getElementById('paging-result-box');

    randomBtn.addEventListener('click', () => {
        const memSize = parseInt(document.getElementById('logical-mem-size').value) || 8;
        document.getElementById('logical-address').value = Math.floor(Math.random() * memSize);
    });

    simulateBtn.addEventListener('click', () => {
        // Retrieve inputs
        pageSize = parseInt(document.getElementById('page-size').value);
        const logicalMem = parseInt(document.getElementById('logical-mem-size').value);
        const physicalMem = parseInt(document.getElementById('physical-mem-size').value);
        const address = parseInt(document.getElementById('logical-address').value);

        // Validations
        if (isNaN(logicalMem) || isNaN(physicalMem) || isNaN(address) || isNaN(pageSize)) {
            alert("Please provide valid inputs.");
            return;
        }

        if (address >= logicalMem || address < 0) {
            alert(`Error: Logical Address ${address} is out of bounds (0 - ${logicalMem - 1}).`);
            return;
        }

        // Setup Simulation State
        numPages = Math.ceil(logicalMem / pageSize);
        numFrames = Math.floor(physicalMem / pageSize);
        
        pagingState.address = address;
        pagingState.pageNum = Math.floor(address / pageSize);
        pagingState.offset = address % pageSize;
        pagingState.step = 1;
        pagingState.isFault = false;

        generatePageTable();
        renderPagingVisualization();

        // UI toggles
        simulateBtn.style.display = 'none';
        stepControls.style.display = 'flex';
        nextBtn.style.display = 'block';
        
        logPanel.style.display = 'block';
        resultBox.style.display = 'none';
        
        executePagingStep();
    });

    nextBtn.addEventListener('click', () => {
        pagingState.step++;
        executePagingStep();
    });

    cancelBtn.addEventListener('click', () => {
        window.resetPaging();
    });

    function executePagingStep() {
        // Reset highlights
        document.querySelectorAll('.mem-page.highlight, .mem-page.error-highlight').forEach(el => {
            el.classList.remove('highlight', 'error-highlight');
        });

        if (pagingState.step === 1) {
            updateStepLog('Step 1: Parse Logical Address', `Address <strong>${pagingState.address}</strong> is split into Page Number and Offset.<br>Page Number = floor(${pagingState.address} / ${pageSize}) = <strong>${pagingState.pageNum}</strong><br>Offset = ${pagingState.address} % ${pageSize} = <strong>${pagingState.offset}</strong>`);
            highlightBlock(`page-${pagingState.pageNum}`, 'highlight');
        } 
        else if (pagingState.step === 2) {
            updateStepLog('Step 2: Page Table Lookup', `Look up Page <strong>${pagingState.pageNum}</strong> in the Page Table to find its mapped physical Frame.`);
            highlightBlock(`page-${pagingState.pageNum}`, 'highlight');
            highlightBlock(`pt-${pagingState.pageNum}`, 'highlight');
            pagingState.frameNum = pageTable[pagingState.pageNum];
            
            if (pagingState.frameNum === undefined || pagingState.frameNum === -1) {
                pagingState.isFault = true;
            }
        }
        else if (pagingState.step === 3) {
            if (pagingState.isFault) {
                updateStepLog('Step 3: PAGE FAULT ❌', `Page <strong>${pagingState.pageNum}</strong> is NOT loaded in physical memory! The OS must load it from disk.`);
                highlightBlock(`pt-${pagingState.pageNum}`, 'error-highlight');
                showResult(resultBox, `PAGE FAULT: Page ${pagingState.pageNum} missing.`, false);
                nextBtn.style.display = 'none'; // End simulation
            } else {
                updateStepLog('Step 3: Frame Validation ✔️', `Page <strong>${pagingState.pageNum}</strong> maps to Frame <strong>${pagingState.frameNum}</strong> in physical memory.`);
                highlightBlock(`pt-${pagingState.pageNum}`, 'highlight');
                highlightBlock(`frame-${pagingState.frameNum}`, 'highlight');
                pagingState.physicalAddress = (pagingState.frameNum * pageSize) + pagingState.offset;
            }
        }
        else if (pagingState.step === 4) {
            updateStepLog('Step 4: Final Physical Address', `The physical address is calculated.<br>Physical Address = (Frame ${pagingState.frameNum} × Size ${pageSize}) + Offset ${pagingState.offset}<br><strong>Result: ${pagingState.physicalAddress}</strong>`);
            highlightBlock(`frame-${pagingState.frameNum}`, 'highlight');
            showResult(resultBox, `SUCCESS: Physical Address is ${pagingState.physicalAddress}`, true);
            nextBtn.style.display = 'none'; // End simulation
        }
    }

    function updateStepLog(title, content) {
        currentStepDiv.innerHTML = `
            <div class="step-header">${title}</div>
            <div class="step-details" style="margin-top: 0.5rem; line-height: 1.6;">${content}</div>
        `;
    }
});

function generatePageTable() {
    pageTable = {};
    let availableFrames = Array.from({length: numFrames}, (_, i) => i);
    availableFrames.sort(() => Math.random() - 0.5);

    for (let p = 0; p < numPages; p++) {
        if (availableFrames.length === 0) {
            // Page Fault (No more physical frames)
            pageTable[p] = -1;
        } else {
            pageTable[p] = availableFrames.pop();
        }
    }
}

function renderPagingVisualization() {
    const visualArea = document.getElementById('paging-visualization');
    const getHue = (i) => `hsl(${(i * 137.5) % 360}, 85%, 65%)`;

    visualArea.innerHTML = `
        <div class="memory-map-container">
            <!-- Logical Memory -->
            <div class="mem-block-col">
                <div class="mem-block-title">Logical Memory (Pages)</div>
                <div class="mem-blocks">
                    ${Array.from({length: Math.min(numPages, 16)}, (_, i) => 
                        `<div class="mem-page" id="page-${i}" style="--dynamic-color: ${getHue(i)}; border-left-color: ${getHue(i)}">Page ${i}</div>`
                    ).join('')}
                    ${numPages > 16 ? '<div class="mem-page" style="border:none">...</div>' : ''}
                </div>
            </div>

            <div class="mapping-arrow"><i class="ph ph-arrow-right"></i></div>

            <!-- Page Table -->
            <div class="mem-block-col">
                <div class="mem-block-title">Page Table</div>
                <div class="mem-blocks">
                    ${Array.from({length: Math.min(numPages, 16)}, (_, i) => 
                        `<div class="mem-page" id="pt-${i}" style="--dynamic-color: ${getHue(i)}; border-left-color: ${pageTable[i] === -1 ? 'var(--border-color)' : getHue(i)}">
                            P${i} ➔ ${pageTable[i] === -1 ? 'None' : `Frame ${pageTable[i]}`}
                        </div>`
                    ).join('')}
                    ${numPages > 16 ? '<div class="mem-page" style="border:none">...</div>' : ''}
                </div>
            </div>

            <div class="mapping-arrow"><i class="ph ph-arrow-right"></i></div>

            <!-- Physical Memory -->
            <div class="mem-block-col">
                <div class="mem-block-title">Physical Space (Frames)</div>
                <div class="mem-blocks">
                    ${Array.from({length: Math.min(numFrames, 16)}, (_, i) => {
                        // Find which page maps to this frame to assign the correct color!
                        const mappedPage = Object.keys(pageTable).find(key => pageTable[key] === i);
                        const frameColor = mappedPage !== undefined ? getHue(mappedPage) : 'var(--border-color)';
                        return `<div class="mem-page" id="frame-${i}" style="--dynamic-color: ${frameColor}; border-left-color: ${frameColor}">Frame ${i}</div>`;
                    }).join('')}
                    ${numFrames > 16 ? '<div class="mem-page" style="border:none">...</div>' : ''}
                </div>
            </div>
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
    if(el) {
        el.classList.add(className);
    }
}

window.resetPaging = function() {
    document.getElementById('logical-address').value = '';
    
    // UI Reset
    document.getElementById('simulate-paging-btn').style.display = 'block';
    document.getElementById('paging-step-controls').style.display = 'none';
    document.getElementById('paging-log-panel').style.display = 'none';
    document.getElementById('paging-result-box').style.display = 'none';
    
    // Clear Visuals
    const visualArea = document.getElementById('paging-visualization');
    visualArea.innerHTML = `
        <h3>Memory Map</h3>
        <div class="empty-state">
            <i class="ph ph-projector-screen-chart"></i>
            <p>Configure memory and simulate to render maps.</p>
        </div>
    `;
}
