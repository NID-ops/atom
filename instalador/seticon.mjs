// Coloca o ícone, o nome e a versão do Atom no programa do Windows
// uso: node seticon.mjs entrada.exe atom.ico saida.exe 3.16.0
import * as ResEdit from 'resedit';
import * as PELibrary from 'pe-library';
import fs from 'fs';
const [,, exePath, icoPath, outPath, version] = process.argv;
const nums = version.split('.').map(Number);
const exe = PELibrary.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
const res = PELibrary.NtExecutableResource.from(exe);
const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(icoPath));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const gid = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, gid, lang, iconFile.icons.map(i => i.data));
const vis = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
const vi = vis.length ? vis[0] : ResEdit.Resource.VersionInfo.createEmpty();
vi.setFileVersion(...nums, 0); vi.setProductVersion(...nums, 0);
vi.getAllLanguagesForStringValues().forEach(l => vi.removeAllStringValues(l));
vi.setStringValues({ lang: 1046, codepage: 1200 }, { FileDescription: 'Atom', ProductName: 'Atom', CompanyName: 'Atom', OriginalFilename: 'Atom.exe', InternalName: 'Atom', FileVersion: version, ProductVersion: version, LegalCopyright: 'Uso pessoal' });
vi.outputToResourceEntries(res.entries);
res.outputResource(exe);
fs.writeFileSync(outPath, Buffer.from(exe.generate()));
console.log('ok', groups.length, 'icon groups; id', gid);
