# Paging and Segmentation Simulation System

A modern, highly interactive mini-project designed for 2nd-year Computer Engineering students to simulate Core Operating Systems memory management strategies: Paging and Segmentation.

## 🎯 Features

- **Paging Simulation**: Visually calculate page numbers, offsets, map Logical to Physical addresses, and handle Page Faults. Generates automated Page Tables.
- **Segmentation Simulation**: Dynamic base and limit logic. Handles valid physical address generation and visualizes Segmentation Faults.
- **Visualizer Engine**: An animated timeline of events outlining the exact calculation logic to find physical addresses, suitable for learning.
- **Comparison Table**: Clear, understandable comparison of Internal vs. External fragmentation.
- **Premium UI**: Implemented via Vanilla Web Tech (HTML, CSS, JS) boasting dark-mode themes, glass-morphism inputs, and dynamic CSS flex grid layouts.

## 💻 Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript, CSS3
- **Icons**: Phosphor Icons
- **Fonts**: Google Fonts (Outfit)

## 🚀 How to Run

Because this project uses vanilla architectures, absolutely no compilers, Node.js, or local servers are required!

1. Download or clone this directory.
2. Locate the `index.html` file in your root folder.
3. Double click `index.html` to open it in Google Chrome, Microsoft Edge, or Mozilla Firefox.

## 🧪 Sample Test Cases

**Test Case 1: Paging (Valid Hit)**
- Logical Mem: 16384, Physical Mem: 32768, Page Size: 1024
- Logical Address: 5000
- **Expected**: Extracts Page `4` and Offset `904`. Hits Page Table and finds valid Frame, generating successful Physical Address.

**Test Case 2: Paging (Page Fault)**
- Logical Address: Simulate randomly a few times until a Page hits an unloaded frame mapping (`-1`).
- **Expected**: Simulation halts at Step 3 displaying a `PAGE FAULT` alert. Page card is highlighted in red.

**Test Case 3: Segmentation (Segmentation Fault)**
- Load the Segmentation module. Add a segment starting at Base: 2000, Limit: 1000.
- Segment Number: `1`
- Offset: `1500`
- **Expected**: Validates limits. `1500 > 1000`. Generates a Segmentation limit violation fault. Highlighted in red.

## 📂 Project Structure

\`\`\`
OS-MINIPROJECT/
│
├── index.html            // Main entry dashboard
├── README.md             // Documentation and guide
│
├── css/
│   ├── styles.css        // Core flex and layout structures
│   └── theme.css         // CSS variables to support Dark/Light modes cleanly
│
└── js/
    ├── app.js            // Navigation and generic bindings
    ├── paging.js         // Logical math engine and page state
    └── segmentation.js   // Base/limit bounds checker and UI representation
\`\`\`
