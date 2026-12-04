import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { PAGE_CONTRACTS, USE_CONTRACTS } from './eslint-plugin-sunxu/index.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const pkg = JSON.parse(read('package.json'));
const plugin = JSON.parse(read('tooling/eslint-plugin-sunxu/package.json'));
const catalog = JSON.parse(read('tooling/eslint-plugin-sunxu/component-catalog.json'));
const tsconfig = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
assert.equal(tsconfig.error, undefined, 'Sunxu tsconfig must be readable.');
const config = ts.parseJsonConfigFileContent(tsconfig.config, ts.sys, root);
const paths = new Map(Object.entries(pkg.exports).map(([key, entry]) => [
  key === '.' ? pkg.name : `${pkg.name}${key.slice(1)}`,
  resolve(root, entry.types),
]));
const catalogApp = ts.createSourceFile('App.tsx', read('examples/catalog/App.tsx'), ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
const screenKey = catalogApp.statements.find((node) => ts.isTypeAliasDeclaration(node) && node.name.text === 'ScreenKey');
assert.ok(screenKey && ts.isUnionTypeNode(screenKey.type), 'Catalog examples must declare their routes.');
const routes = new Set(screenKey.type.types.flatMap((type) =>
  ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal) ? [type.literal.text] : [],
));
const program = ts.createProgram([...new Set(paths.values())], config.options);
const checker = program.getTypeChecker();
const componentExports = new Map();
const symbolExports = new Map();
const nonComponents = new Set(['Dayjs', 'BottomSheetInternalContext', 'ModalRequestCloseContext']);

for (const [source, file] of paths) {
  const module = program.getSourceFile(file);
  assert.ok(module, `${source} points to an unavailable entry module`);
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(module));
  const symbols = new Map(exports.map((entry) => [
    entry.name,
    entry.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(entry) : entry,
  ]));
  symbolExports.set(source, symbols);
  componentExports.set(source, new Set([...symbols].flatMap(([name, symbol]) => {
    if (!/^[A-Z]/.test(name) || nonComponents.has(name) || !(symbol.flags & ts.SymbolFlags.Value)) return [];
    const type = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? module);
    return type.getCallSignatures().length || type.getConstructSignatures().length ? [name] : [];
  })));
}

const layers = new Set(['atomic', 'composite']);
const names = new Set();
const schemaRegistries = new Set();
for (const entry of catalog) {
  const { name, source, layer, summary, schema, demo, pages = [], features = [] } = entry;
  assert.ok(!names.has(name), `${name} has duplicate catalog entries`);
  names.add(name);
  assert.ok(name && summary && layers.has(layer), `${name} must declare its layer and use`);
  assert.ok(source !== 'sunxu/core' && componentExports.get(source)?.has(name), `${source} does not provide a canonical export of ${name}`);
  if (demo) assert.ok(routes.has(demo), `${name} points to an unknown catalog screen: ${demo}`);
  if (schema) {
    const symbol = symbolExports.get(source)?.get(schema);
    assert.ok(symbol?.valueDeclaration && checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration).getProperties().length,
      `${name} points to an unavailable or empty ${schema} registry`);
    schemaRegistries.add(schema);
  }
  for (const role of pages) assert.ok(PAGE_CONTRACTS[role]?.includes(name), `${name} is missing from the ESLint page contract ${role}`);
  for (const role of features) assert.ok(USE_CONTRACTS[role]?.includes(name), `${name} is missing from the ESLint feature contract ${role}`);
}

assert.deepEqual(componentExports.get('sunxu/core'), componentExports.get('sunxu'), 'The core alias must expose the same components.');
for (const name of componentExports.get('sunxu/core')) {
  assert.equal(symbolExports.get('sunxu/core').get(name), symbolExports.get('sunxu').get(name),
    `The core and root exports of ${name} must share one implementation.`);
}
for (const [source, exports] of componentExports) {
  if (source === 'sunxu/core') continue;
  const registered = new Set(catalog.filter((entry) => entry.source === source).map((entry) => entry.name));
  assert.deepEqual(registered, exports, `Public component entries are out of sync for ${source}`);
}

assert.ok(plugin.files.includes('component-catalog.json'), 'The ESLint package must ship its catalog.');
assert.ok(catalogApp.getFullText().includes('<ComponentDirectory'), 'The Expo Catalog must expose the directory.');
assert.match(read('examples/catalog/ComponentDirectory.tsx'), /eslint-plugin-sunxu\/component-catalog\.json/);
assert.deepEqual(schemaRegistries, new Set(['formFieldComponents', 'filterFieldComponents']));
assert.ok(USE_CONTRACTS.search.includes('ListFilterToolbar'));
assert.ok(USE_CONTRACTS.filters.includes('ListFilterToolbar'));
assert.ok(USE_CONTRACTS['form-field'].includes('GroupedChipSelectField'));
assert.ok(USE_CONTRACTS['batch-actions'].includes('ListBulkActionBar'));

console.log(`Verified ${names.size} public Sunxu components, catalog routes, field registries and ESLint contracts.`);
