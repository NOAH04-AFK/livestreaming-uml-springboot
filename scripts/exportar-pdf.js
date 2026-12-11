import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const htmlPath = path.join(ROOT_DIR, 'diagramas', 'documento_uml.html');
const pdfPath = path.join(ROOT_DIR, 'Documento_Modelado_UML_LiveStreaming.pdf');
const tmpProfile = path.join(ROOT_DIR, '.tmp-browser-profile');

fs.mkdirSync(tmpProfile, { recursive: true });

const browsers = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];

const browserExe = browsers.find((b) => fs.existsSync(b));
if (!browserExe) {
  console.error('No se encontró Chrome ni Edge.');
  process.exit(1);
}

const fileUrl = pathToFileURL(htmlPath).href;
console.log('Usando navegador:', browserExe);
console.log('Origen HTML:', fileUrl);
console.log('Destino PDF:', pdfPath);

const args = [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${tmpProfile}`,
  '--no-pdf-header-footer',
  `--print-to-pdf=${pdfPath}`,
  fileUrl
];

const res = spawnSync(browserExe, args, { encoding: 'utf8', timeout: 45000 });
console.log('Exit status:', res.status);
if (res.stdout) console.log('STDOUT:', res.stdout);
if (res.stderr) console.log('STDERR:', res.stderr);

try {
  fs.rmSync(tmpProfile, { recursive: true, force: true });
} catch {}

if (fs.existsSync(pdfPath)) {
  const stat = fs.statSync(pdfPath);
  console.log(`PDF generado exitosamente (${stat.size} bytes): ${pdfPath}`);
  process.exit(0);
} else {
  console.error('El archivo PDF no fue creado.');
  process.exit(2);
}
