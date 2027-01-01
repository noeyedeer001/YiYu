import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { NtExecutable, NtExecutableResource, Resource, Data } from 'resedit';

// Brand the actual application process in addition to the outer portable launcher.
function brandWindows(context) {
  const { productFilename, productName, version } = context.packager.appInfo;
  const filename = productFilename + '.exe';
  const target = path.join(context.appOutDir, filename);
  const exe = NtExecutable.from(fs.readFileSync(target));
  const resources = NtExecutableResource.from(exe);
  const icons = Data.IconFile.from(fs.readFileSync('build/icon.ico')).icons.map(i => i.data);
  for (const group of Resource.IconGroupEntry.fromEntries(resources.entries)) {
    Resource.IconGroupEntry.replaceIconsForResource(resources.entries, group.id, group.lang, icons);
  }
  for (const info of Resource.VersionInfo.fromEntries(resources.entries)) {
    for (const lang of info.getAllLanguagesForStringValues()) {
      info.setFileVersion(version, lang.lang);
      info.setProductVersion(version, lang.lang);
      info.setStringValues(lang, {
        CompanyName: productName, ProductName: productName, FileDescription: productName,
        OriginalFilename: filename, InternalName: filename,
        LegalCopyright: 'DeskSill Contributors · MIT License',
      });
    }
    info.outputToResourceEntries(resources.entries);
  }
  resources.outputResource(exe);
  fs.writeFileSync(target, Buffer.from(exe.generate()));
}

/**
 * electron-builder afterPack hook:
 * On macOS unsigned open-source builds (no paid Apple Developer certificate),
 * applies Apple's native ad-hoc signature (`codesign --force --deep --sign -`)
 * BEFORE creating DMG/ZIP so Apple Silicon (M1/M2/M3/M4) Macs never crash with
 * `Code Signature Invalid` once Gatekeeper quarantine is cleared.
 */
export default async function afterPack(context) {
  // Fail closed if a local Electron distribution contains private media.
  if (context.electronPlatformName === 'win32') {
    const media = path.join(context.appOutDir,'resources','media');
    for (const name of fs.readdirSync(media,{ recursive: true })) {
      const item = path.join(media,name);
      if (!fs.statSync(item).isFile()) continue;
      const label = name.split(path.sep).join('/');
      if (!/^(wallpapers\/study-[a-z-]+\.jpg|(sounds|music)\/[a-z-]+\.wav)$/.test(label) ||
          !fs.readFileSync(item).equals(fs.readFileSync(path.join('resources/media',name)))) {
        throw Error('Unexpected media in the public build: '+label);
      }
    }
  }
  if (context.electronPlatformName === 'win32') return brandWindows(context);
  if (context.electronPlatformName !== 'darwin' || process.platform !== 'darwin') {
    return;
  }
  const appName = context.packager.appInfo.productFilename;
  const appPath = path.join(context.appOutDir, `${appName}.app`);
  console.log(`[afterPack] Ad-hoc signing macOS bundle: ${appPath}`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', appPath], {
    stdio: 'inherit',
  });
}
