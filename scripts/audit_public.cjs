const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const generated = new Set(['.git', '.toolcache', 'build', 'dist', 'node_modules', '__pycache__']);
const privateNames = /^(?:signing|\.private|signing\.json|local\.properties|\.env(?:\..*)?|\.npmrc|\.netrc|id_(?:rsa|ed25519))$/i;
const privateExtensions = /\.(?:p12|pfx|jks|keystore|pem|key|apk|aab|apks|exe|log)$/i;
const credentialMarkers = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----|\b(?:github_pat_[\w]{20,}|gh[pousr]_[\w]{20,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[baprs]-[\w-]{20,})\b/;
const localIdentifiers = /\bde[./]jhack[./]cfoptrainer\b|chatgpt\.com\/library\?file_id=|(?:\/home\/|\/Users\/|[A-Z]:\\Users\\)[\w.-]+[/\\]/i;
const textExtensions = /\.(?:md|json|js|mjs|cjs|ts|java|py|ya?ml|txt|sh|xml|html|css|svg|properties)$/i;
const bad = [];
let files = 0;

function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        const relative = path.relative(root, file);
        if (entry.isSymbolicLink() || privateNames.test(entry.name) || privateExtensions.test(entry.name)) {
            bad.push(relative);
        } else if (entry.isDirectory() && !generated.has(entry.name)) {
            visit(file);
        } else if (entry.isFile()) {
            files++;
            if (file === __filename || !textExtensions.test(entry.name)) continue;
            const contents = fs.readFileSync(file, 'utf8');
            const historical = /^validation[/\\].*\.(?:json|txt)$/.test(relative);
            if (credentialMarkers.test(contents) || (!historical && localIdentifiers.test(contents))) {
                bad.push(relative);
            }
        }
    }
}

visit(root);
assert.deepEqual(bad, [], 'Unexpected private files, credentials or local identifiers');
for (const required of ['android/AndroidManifest.xml', 'build.py', 'setup_android_tools.py',
    'docs/assets/nyracube-banner.svg', 'LICENSE.txt', 'vendor-source', 'third-party', 'web/vendor']) {
    assert(fs.existsSync(path.join(root, required)), `Missing public build input: ${required}`);
}
console.log(`PASS public Android source audit (${files} files)`);
