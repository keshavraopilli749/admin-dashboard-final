const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'app/src/Dashboard.jsx');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

// Line ranges based on manual inspection (1-indexed)
// Note: We'll include the comment headers if possible, but exact component ranges are safer.
const components = {
  'Sidebar': [130, 165],
  'MeProfile': [193, 263],
  'CalendarPage': [265, 1610],
  'TasksPage': [1612, 2222],
  'TeamPage': [2224, 3011],
  'NotificationsPage': [3013, 3269],
  'DocumentsPage': [3271, 4082],
  'NewsPage': [4084, 4206],
};

let dashboardImports = `import React, { useState, useEffect, useRef } from "react";
import Sidebar from "./Sidebar";
import MeProfile from "./MeProfile";
import CalendarPage from "./CalendarPage";
import TasksPage from "./TasksPage";
import TeamPage from "./TeamPage";
import NotificationsPage from "./NotificationsPage";
import DocumentsPage from "./DocumentsPage";
import NewsPage from "./NewsPage";
`;

for (const [name, [start, end]] of Object.entries(components)) {
  const compLines = lines.slice(start - 1, end);
  
  // Add React import at the top of each extracted file
  const fileContent = `import React, { useState, useEffect, useRef } from "react";\n\n` + compLines.join('\n') + `\n\nexport default ${name};\n`;
  
  fs.writeFileSync(path.join(__dirname, 'app/src', `${name}.jsx`), fileContent);
  console.log(`Extracted ${name}.jsx (${compLines.length} lines)`);
}

// Now generate the new Dashboard.jsx
// It should contain everything BEFORE Sidebar, then the imports, then everything from Dashboard onwards.
const beforeSidebar = lines.slice(0, 129).filter(line => !line.includes('import React')).join('\n');
const afterNews = lines.slice(4207).join('\n');

// Note: The top of the original file has:
// import React, { useState, useEffect, useRef } from "react";
// We replaced it with dashboardImports.

// But wait, the original file might have other imports! Let's check lines 1-130.
const newDashboardContent = dashboardImports + '\n' + beforeSidebar + '\n' + afterNews;

fs.writeFileSync(filePath, newDashboardContent);
console.log('Updated Dashboard.jsx');
