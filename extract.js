const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const generator = require('@babel/generator').default;

const filePath = path.join(__dirname, 'app/src/Dashboard.jsx');
const code = fs.readFileSync(filePath, 'utf8');

const ast = parser.parse(code, {
  sourceType: 'module',
  plugins: ['jsx']
});

const componentsToExtract = [
  'Sidebar', 'MeProfile', 'SettingsPage', 'CalendarPage', 
  'TasksPage', 'TeamPage', 'NotificationsPage', 'DocumentsPage', 'NewsPage'
];

let remainingNodes = [];
let extractedComponents = {};

ast.program.body.forEach(node => {
  if (node.type === 'VariableDeclaration') {
    const decl = node.declarations[0];
    if (decl && decl.id && componentsToExtract.includes(decl.id.name)) {
      extractedComponents[decl.id.name] = node;
      return;
    }
  }
  remainingNodes.push(node);
});

// For each extracted component, write it to a file
for (const compName of componentsToExtract) {
  if (extractedComponents[compName]) {
    // Generate code for the component
    const compCode = generator(extractedComponents[compName], { retainLines: false }).code;
    const fileContent = `import React, { useState, useEffect, useRef } from "react";\n\n${compCode}\n\nexport default ${compName};\n`;
    fs.writeFileSync(path.join(__dirname, 'app/src', `${compName}.jsx`), fileContent);
    console.log(`Extracted ${compName}.jsx`);
  } else {
    console.log(`Warning: Could not find ${compName}`);
  }
}

// Generate the new Dashboard.jsx
// First, create AST nodes for the imports
const importCode = componentsToExtract.map(comp => `import ${comp} from "./${comp}";`).join('\n');
const importAst = parser.parse(importCode, { sourceType: 'module' });

// We want to insert the imports after the last existing import declaration
let lastImportIdx = -1;
for (let i = 0; i < remainingNodes.length; i++) {
  if (remainingNodes[i].type === 'ImportDeclaration') {
    lastImportIdx = i;
  }
}

const newBody = [
  ...remainingNodes.slice(0, lastImportIdx + 1),
  ...importAst.program.body,
  ...remainingNodes.slice(lastImportIdx + 1)
];

ast.program.body = newBody;

const newDashboardCode = generator(ast, { retainLines: false }).code;
fs.writeFileSync(filePath, newDashboardCode);
console.log('Successfully updated Dashboard.jsx');
