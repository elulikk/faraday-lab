// Compila y sube dist/ a la rama gh-pages (GitHub Pages: https://elulikk.github.io/faraday-lab/).
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const sh = (c, o = {}) => execSync(c, { stdio: 'inherit', ...o });

sh('npm run build');
const dist = path.join(__dirname, '..', 'dist');
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
const remoto = execSync('git remote get-url origin').toString().trim();
const ver = require('../package.json').version;
const opt = { cwd: dist };
fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
sh('git init -q -b gh-pages', opt);
sh('git add -A', opt);
sh(`git commit -q -m "Publicar v${ver}"`, opt);
sh(`git push -f ${remoto} gh-pages`, opt);
fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
console.log('\nPublicado: https://elulikk.github.io/faraday-lab/');
