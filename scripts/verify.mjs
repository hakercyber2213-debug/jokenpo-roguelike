import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TARGET_DIRS = ['src', 'scripts'];
const ROOT_FILES = [
    'server.mjs',
    'next.config.mjs',
    'tailwind.config.ts',
    'postcss.config.mjs'
];
const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.html']);

function walk(dir, acc = []) {
    if (!fs.existsSync(dir)) return acc;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(full, acc);
        } else if (EXTENSIONS.has(path.extname(entry.name))) {
            acc.push(full);
        }
    }
    return acc;
}

function findCommentsInCode(content, ext) {
    const hits = [];
    if (ext === '.css') {
        if (content.includes('/*') || content.includes('*/')) {
            hits.push('CSS block comment found');
        }
        return hits;
    }
    if (ext === '.html') {
        if (content.includes('<!--')) {
            hits.push('HTML comment found');
        }
        return hits;
    }

    let i = 0;
    const len = content.length;
    let inSingle = false;
    let inDouble = false;
    let inTemplate = false;
    let line = 1;

    while (i < len) {
        const ch = content[i];
        const next = content[i + 1];

        if (ch === '\n') {
            line += 1;
            i += 1;
            continue;
        }

        if (inSingle) {
            if (ch === '\\') i += 2;
            else {
                if (ch === "'") inSingle = false;
                i += 1;
            }
            continue;
        }

        if (inDouble) {
            if (ch === '\\') i += 2;
            else {
                if (ch === '"') inDouble = false;
                i += 1;
            }
            continue;
        }

        if (inTemplate) {
            if (ch === '\\') i += 2;
            else {
                if (ch === '`') inTemplate = false;
                i += 1;
            }
            continue;
        }

        if (ch === "'") {
            inSingle = true;
            i += 1;
            continue;
        }
        if (ch === '"') {
            inDouble = true;
            i += 1;
            continue;
        }
        if (ch === '`') {
            inTemplate = true;
            i += 1;
            continue;
        }

        if (ch === '/' && next === '/') {
            const before = content.slice(Math.max(0, i - 10), i);
            if (!before.endsWith('http:') && !before.endsWith('https:')) {
                hits.push(`Line ${line}: // comment`);
                break;
            }
        }
        if (ch === '/' && next === '*') {
            hits.push(`Line ${line}: /* comment`);
            break;
        }
        if (ch === '<' && content.slice(i, i + 4) === '<!--') {
            hits.push(`Line ${line}: <!-- comment`);
            break;
        }

        i += 1;
    }

    return hits;
}

const files = [];
for (const d of TARGET_DIRS) {
    walk(path.join(ROOT, d), files);
}
for (const rf of ROOT_FILES) {
    const full = path.join(ROOT, rf);
    if (fs.existsSync(full)) files.push(full);
}

let errors = 0;

for (const file of files) {
    const rel = path.relative(ROOT, file);
    const ext = path.extname(file);
    const content = fs.readFileSync(file, 'utf8');
    const hits = findCommentsInCode(content, ext);
    if (hits.length > 0) {
        console.error(`[FAIL] ${rel}: ${hits.join(', ')}`);
        errors += 1;
    }
}

const versionFile = path.join(ROOT, 'src', 'config', 'version.ts');
if (!fs.existsSync(versionFile)) {
    console.error('[FAIL] src/config/version.ts not found');
    errors += 1;
} else {
    const vText = fs.readFileSync(versionFile, 'utf8');
    const match = vText.match(/GAME_VERSION\s*=\s*'(v\d+\.\d+)'/);
    if (!match) {
        console.error('[FAIL] Invalid GAME_VERSION format in src/config/version.ts');
        errors += 1;
    } else {
        console.log(`[OK] GAME_VERSION = ${match[1]}`);
    }
}

const requiredFiles = [
    'package.json',
    'server.mjs',
    'src/app/layout.tsx',
    'src/app/page.tsx',
    'src/app/api/health/route.ts',
    'src/app/globals.css',
    'firestore.rules',
    'firebase-applet-config.json'
];

for (const req of requiredFiles) {
    if (!fs.existsSync(path.join(ROOT, req))) {
        console.error(`[FAIL] Missing required file: ${req}`);
        errors += 1;
    }
}

if (errors > 0) {
    console.error(`Verification failed with ${errors} error(s).`);
    process.exit(1);
}

console.log(`[OK] Verified ${files.length} code files with zero comments and intact structure.`);
