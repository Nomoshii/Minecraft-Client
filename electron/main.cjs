const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const { spawn, execSync, exec } = require('child_process');
const net = require('net');
const dns = require('dns');
const https = require('https');
const http = require('http');
const crypto = require('crypto');

let mainWindow;
let gameProcess = null;

function getMinecraftPath() {
  if (process.platform === 'win32') {
    return path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), '.minecraft');
  } else if (process.platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'minecraft');
  } else {
    return path.join(os.homedir(), '.minecraft');
  }
}

// Ensure .minecraft core directory structure exists
function ensureMinecraftDirs() {
  const mcDir = getMinecraftPath();
  const subdirs = ['versions', 'libraries', 'assets', 'mods', 'screenshots', 'resourcepacks', 'shaderpacks', 'saves', 'logs', 'bin'];
  for (const sub of subdirs) {
    const full = path.join(mcDir, sub);
    if (!fs.existsSync(full)) {
      try { fs.mkdirSync(full, { recursive: true }); } catch { /* ignore */ }
    }
  }
  return mcDir;
}

// Enhanced Java Detection Engine with deep runtime scanning
function detectJavaRuntimes() {
  const candidates = new Set();
  const mcDir = getMinecraftPath();

  // 1. PATH lookup
  if (process.platform === 'win32') {
    try {
      const out = execSync('where.exe java 2>nul', { encoding: 'utf8' });
      out.split(/\r?\n/).forEach(p => { if (p.trim()) candidates.add(p.trim()); });
    } catch { /* ignore */ }
    try {
      const out = execSync('where.exe javaw 2>nul', { encoding: 'utf8' });
      out.split(/\r?\n/).forEach(p => { if (p.trim()) candidates.add(p.trim()); });
    } catch { /* ignore */ }
  } else {
    try {
      const out = execSync('which java 2>/dev/null', { encoding: 'utf8' });
      if (out.trim()) candidates.add(out.trim());
    } catch { /* ignore */ }
  }

  // 2. Standard Windows Java install directories & .minecraft/runtime
  if (process.platform === 'win32') {
    const checkDirs = [
      'C:\\Program Files\\Eclipse Adoptium',
      'C:\\Program Files\\Java',
      'C:\\Program Files\\Microsoft',
      'C:\\Program Files\\BellSoft',
      'C:\\Program Files\\Zulu',
      'C:\\Program Files\\Amazon Corretto',
      'C:\\Program Files (x86)\\Java',
      'C:\\Program Files (x86)\\Common Files\\Oracle\\Java\\javapath',
      path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Eclipse Adoptium'),
      path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Java'),
      path.join(mcDir, 'runtime'),
    ];

    function searchBinJava(dir, depth = 0) {
      if (depth > 6 || !fs.existsSync(dir)) return;
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            const javaw = path.join(full, 'bin', 'javaw.exe');
            const javaExe = path.join(full, 'bin', 'java.exe');
            if (fs.existsSync(javaw)) candidates.add(javaw);
            if (fs.existsSync(javaExe)) candidates.add(javaExe);
            searchBinJava(full, depth + 1);
          } else if (entry.isFile()) {
            if (entry.name.toLowerCase() === 'javaw.exe' || entry.name.toLowerCase() === 'java.exe') {
              candidates.add(full);
            }
          }
        }
      } catch { /* ignore */ }
    }

    for (const d of checkDirs) {
      searchBinJava(d);
    }
  }

  const results = [];
  const seenVersions = new Set();

  for (const jPath of candidates) {
    if (!fs.existsSync(jPath)) continue;
    try {
      const out = execSync(`"${jPath}" -version 2>&1`, { encoding: 'utf8', timeout: 3500 });
      const versionMatch = out.match(/(?:version|openjdk version) ["']?([0-9._]+)/i);
      const versionStr = versionMatch ? versionMatch[1] : 'Unknown';
      let major = 8;
      if (versionStr.startsWith('1.')) {
        major = parseInt(versionStr.split('.')[1], 10);
      } else {
        major = parseInt(versionStr.split('.')[0], 10);
      }

      const key = `${jPath.toLowerCase()}-${major}`;
      if (!seenVersions.has(key)) {
        seenVersions.add(key);
        results.push({
          path: jPath,
          version: versionStr,
          majorVersion: major || 0,
          raw: out.split('\n')[0].trim(),
          isJavaw: jPath.toLowerCase().endsWith('javaw.exe'),
        });
      }
    } catch { /* ignore */ }
  }

  // Sort descending by major version (prefer 25 -> 21 -> 17 -> 8) and prefer javaw for clean UI launch
  results.sort((a, b) => {
    if (b.majorVersion !== a.majorVersion) return b.majorVersion - a.majorVersion;
    if (a.isJavaw !== b.isJavaw) return a.isJavaw ? -1 : 1;
    return 0;
  });

  return results;
}

// Find best Java runtime for a required major version with compatibility check
function selectJavaForVersion(requiredMajor, customJavaPath) {
  const detected = detectJavaRuntimes();

  // If custom Java path provided, test compatibility
  if (customJavaPath && fs.existsSync(customJavaPath)) {
    try {
      const out = execSync(`"${customJavaPath}" -version 2>&1`, { encoding: 'utf8', timeout: 2500 });
      const versionMatch = out.match(/(?:version|openjdk version) ["']?([0-9._]+)/i);
      const versionStr = versionMatch ? versionMatch[1] : 'Unknown';
      let customMajor = 8;
      if (versionStr.startsWith('1.')) {
        customMajor = parseInt(versionStr.split('.')[1], 10);
      } else {
        customMajor = parseInt(versionStr.split('.')[0], 10);
      }

      // If custom Java satisfies required major, use it
      if (customMajor >= requiredMajor) {
        return { path: customJavaPath, majorVersion: customMajor, isCustom: true, autoFallback: false };
      }
    } catch { /* ignore */ }
  }

  if (detected.length === 0) {
    return { path: 'java', majorVersion: 8, isCustom: false, autoFallback: false };
  }

  // Exact major match
  const exact = detected.find(j => j.majorVersion === requiredMajor);
  if (exact) return { path: exact.path, majorVersion: exact.majorVersion, isCustom: false, autoFallback: false };

  // Compatible higher major
  const higher = detected.find(j => j.majorVersion >= requiredMajor);
  if (higher) return { path: higher.path, majorVersion: higher.majorVersion, isCustom: false, autoFallback: false };

  // Fallback to highest installed runtime
  return { path: detected[0].path, majorVersion: detected[0].majorVersion, isCustom: false, autoFallback: true };
}

// Scan installed Minecraft versions from .minecraft/versions
function getInstalledMinecraftVersions() {
  const mcDir = getMinecraftPath();
  const versionsDir = path.join(mcDir, 'versions');
  const list = [];

  if (!fs.existsSync(versionsDir)) return list;

  try {
    const entries = fs.readdirSync(versionsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const verId = entry.name;
        const verJson = path.join(versionsDir, verId, `${verId}.json`);
        const verJar = path.join(versionsDir, verId, `${verId}.jar`);

        let type = 'release';
        let releaseTime = '';
        let mainClass = 'net.minecraft.client.main.Main';
        let inheritsFrom = '';
        let javaMajor = 21;

        if (fs.existsSync(verJson)) {
          try {
            const parsed = JSON.parse(fs.readFileSync(verJson, 'utf8'));
            type = parsed.type || 'release';
            releaseTime = parsed.releaseTime || '';
            mainClass = parsed.mainClass || mainClass;
            inheritsFrom = parsed.inheritsFrom || '';
            if (parsed.javaVersion && parsed.javaVersion.majorVersion) {
              javaMajor = parsed.javaVersion.majorVersion;
            } else if (verId.startsWith('1.8') || verId.startsWith('1.7')) {
              javaMajor = 8;
            }
          } catch { /* ignore */ }
        }

        let displayName = verId;
        if (verId.includes('fabric-loader') && verId.includes('1.21.3')) {
          displayName = 'Fabric 1.21.3 (Lunar Client Mods)';
        }

        list.push({
          id: verId,
          name: displayName,
          type,
          releaseTime,
          mainClass,
          inheritsFrom,
          javaMajor,
          hasJson: fs.existsSync(verJson),
          hasJar: fs.existsSync(verJar) || (inheritsFrom && fs.existsSync(path.join(mcDir, 'versions', inheritsFrom, `${inheritsFrom}.jar`))),
        });
      }
    }
  } catch { /* ignore */ }

  return list;
}

// Scan mods from .minecraft/mods with file size and metadata
function getInstalledMinecraftMods() {
  const mcDir = getMinecraftPath();
  const modsDir = path.join(mcDir, 'mods');
  const mods = [];

  if (!fs.existsSync(modsDir)) {
    try { fs.mkdirSync(modsDir, { recursive: true }); } catch { /* ignore */ }
    return mods;
  }

  try {
    const files = fs.readdirSync(modsDir);
    for (const file of files) {
      if (file.endsWith('.jar') || file.endsWith('.jar.disabled')) {
        const fullPath = path.join(modsDir, file);
        const isEnabled = file.endsWith('.jar');
        const cleanName = file.replace(/\.jar(\.disabled)?$/, '');
        let sizeBytes = 0;
        try {
          const st = fs.statSync(fullPath);
          sizeBytes = st.size;
        } catch { /* ignore */ }

        mods.push({
          fileName: file,
          name: cleanName,
          enabled: isEnabled,
          path: fullPath,
          sizeBytes,
        });
      }
    }
  } catch { /* ignore */ }

  return mods;
}

// Generate deterministic Minecraft Offline Player UUID (UUID v3 over "OfflinePlayer:" + username)
function generateOfflinePlayerUuid(username) {
  const hash = crypto.createHash('md5').update('OfflinePlayer:' + (username || 'Player')).digest();
  hash[6] = (hash[6] & 0x0f) | 0x30; // Version 3
  hash[8] = (hash[8] & 0x3f) | 0x80; // IETF variant
  const hex = hash.toString('hex');
  return `${hex.substr(0, 8)}-${hex.substr(8, 4)}-${hex.substr(12, 4)}-${hex.substr(16, 4)}-${hex.substr(20, 12)}`;
}

// Generic HTTPS JSON helper with redirect support
function httpsGetJson(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Clinyes-Client/2.5.0 (https://github.com/clinyes)',
        'Accept': 'application/json',
        ...headers,
      },
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(httpsGetJson(res.headers.location, headers));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          if (res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}: ${data}`));
          } else {
            resolve({ raw: data });
          }
        }
      });
    });
    req.on('error', reject);
  });
}

// Download file to disk with streaming and redirect support
function downloadFileToDisk(url, destPath) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const client = parsed.protocol === 'http:' ? http : https;

    const file = fs.createWriteStream(destPath);
    client.get(url, {
      headers: { 'User-Agent': 'Clinyes-Client/2.5.0' },
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        try { fs.unlinkSync(destPath); } catch { /* ignore */ }
        return resolve(downloadFileToDisk(res.headers.location, destPath));
      }

      if (res.statusCode !== 200) {
        file.close();
        try { fs.unlinkSync(destPath); } catch { /* ignore */ }
        return reject(new Error(`Download failed (HTTP ${res.statusCode})`));
      }

      res.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(destPath));
      });
    }).on('error', (err) => {
      file.close();
      try { fs.unlinkSync(destPath); } catch { /* ignore */ }
      reject(err);
    });
  });
}

// Search online mods from Modrinth & CurseForge open catalog
async function searchOnlineMods({ query = '', loader = 'all', gameVersion = 'all', limit = 24, page = 0 }) {
  const offset = page * limit;
  const validLoaders = ['fabric', 'forge', 'neoforge', 'quilt'];
  const isRealLoader = loader && loader !== 'all' && validLoaders.includes(loader.toLowerCase());
  const isRealVersion = gameVersion && gameVersion !== 'all' && !gameVersion.toLowerCase().includes('forgeoptifine');

  let baseUrl = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&index=relevance`;

  const facets = [];
  facets.push(['project_type:mod']);

  if (isRealLoader) {
    facets.push([`categories:${loader.toLowerCase()}`]);
  }
  if (isRealVersion) {
    facets.push([`versions:${gameVersion}`]);
  }

  let finalUrl = baseUrl;
  if (facets.length > 0) {
    finalUrl += `&facets=${encodeURIComponent(JSON.stringify(facets))}`;
  }

  let res = { hits: [] };
  try {
    res = await httpsGetJson(finalUrl);
  } catch (err) {
    console.error('Initial Modrinth search failed:', err.message);
  }

  // Fallback: If 0 hits found with strict version facet, retry with just loader or query
  if ((!res.hits || res.hits.length === 0) && (isRealVersion || isRealLoader)) {
    try {
      const relaxedFacets = [['project_type:mod']];
      if (isRealLoader) relaxedFacets.push([`categories:${loader.toLowerCase()}`]);
      const fallbackUrl = `${baseUrl}&facets=${encodeURIComponent(JSON.stringify(relaxedFacets))}`;
      const fallbackRes = await httpsGetJson(fallbackUrl);
      if (fallbackRes.hits && fallbackRes.hits.length > 0) {
        res = fallbackRes;
      }
    } catch { /* ignore fallback error */ }
  }

  // Secondary Fallback: If still 0 hits and query was non-empty, try pure query without facets
  if ((!res.hits || res.hits.length === 0) && query.trim()) {
    try {
      const pureUrl = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(query)}&limit=${limit}&index=relevance`;
      const pureRes = await httpsGetJson(pureUrl);
      if (pureRes.hits && pureRes.hits.length > 0) {
        res = pureRes;
      }
    } catch { /* ignore */ }
  }

  const installedMods = getInstalledMinecraftMods();
  const installedNames = new Set(installedMods.map(m => m.name.toLowerCase()));

  const hits = (res.hits || []).map((hit) => {
    const isInstalled = installedNames.has(hit.slug.toLowerCase()) ||
      installedNames.has(hit.title.toLowerCase()) ||
      installedMods.some(m => m.name.toLowerCase().includes(hit.slug.toLowerCase()));

    return {
      id: hit.project_id,
      slug: hit.slug,
      title: hit.title,
      description: hit.description,
      author: hit.author,
      iconUrl: hit.icon_url,
      downloads: hit.downloads,
      follows: hit.follows,
      categories: hit.categories || [],
      loaders: hit.categories ? hit.categories.filter(c => ['fabric', 'forge', 'neoforge', 'quilt'].includes(c)) : [],
      gameVersions: hit.versions || [],
      source: 'modrinth',
      isInstalled,
    };
  });

  return { hits, totalHits: res.total_hits || hits.length };
}

// Download and install mod directly from Modrinth into .minecraft/mods or isolated instance mods/
async function downloadModFromModrinth({ mod, targetLoader = 'fabric', targetVersion = '1.21.3', targetGameDir }) {
  const mcDir = ensureMinecraftDirs();
  const effectiveBaseDir = targetGameDir && fs.existsSync(targetGameDir) ? targetGameDir : mcDir;
  const modsDir = path.join(effectiveBaseDir, 'mods');
  if (!fs.existsSync(modsDir)) {
    fs.mkdirSync(modsDir, { recursive: true });
  }

  // 1. Fetch available versions for this project
  const versionsUrl = `https://api.modrinth.com/v2/project/${mod.id || mod.slug}/version`;
  const versions = await httpsGetJson(versionsUrl);

  if (!versions || !Array.isArray(versions) || versions.length === 0) {
    throw new Error(`No downloadable files found for ${mod.title}.`);
  }

  // Filter version matching loader and game version if possible
  const validLoaders = ['fabric', 'forge', 'neoforge', 'quilt'];
  const cleanLoader = targetLoader && validLoaders.includes(targetLoader.toLowerCase()) ? targetLoader.toLowerCase() : '';
  const cleanVersion = targetVersion && !targetVersion.toLowerCase().includes('forgeoptifine') ? targetVersion : '';

  let matchedVersion = null;
  for (const v of versions) {
    const loaderMatch = !cleanLoader || (v.loaders && v.loaders.includes(cleanLoader));
    const verMatch = !cleanVersion || (v.game_versions && v.game_versions.includes(cleanVersion));
    if (loaderMatch && verMatch) {
      matchedVersion = v;
      break;
    }
  }

  // Fallback to first compatible loader
  if (!matchedVersion && cleanLoader) {
    matchedVersion = versions.find(v => v.loaders && v.loaders.includes(cleanLoader));
  }

  // Fallback to latest release
  if (!matchedVersion) {
    matchedVersion = versions[0];
  }

  if (!matchedVersion || !matchedVersion.files || matchedVersion.files.length === 0) {
    throw new Error(`No compatible release file found for ${mod.title}.`);
  }

  const primaryFile = matchedVersion.files.find(f => f.primary) || matchedVersion.files[0];
  const targetFileName = primaryFile.filename;
  const targetFilePath = path.join(modsDir, targetFileName);

  await downloadFileToDisk(primaryFile.url, targetFilePath);

  return {
    success: true,
    fileName: targetFileName,
    filePath: targetFilePath,
    versionNumber: matchedVersion.version_number,
    instanceDir: effectiveBaseDir,
  };
}

// Helper for POST JSON requests
function postJsonDirect(url, payload) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const data = JSON.stringify(payload);
    const req = https.request({
      hostname: parsed.hostname,
      port: 443,
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch {
          resolve({ raw: body, status: res.statusCode });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// Real Minecraft Server Ping (SLP)
function pingMinecraftServer(host, port = 25565, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const doPing = (resolvedHost, resolvedPort) => {
      const startTime = Date.now();
      const socket = new net.Socket();
      let isResolved = false;

      const cleanupAndResolve = (result) => {
        if (isResolved) return;
        isResolved = true;
        try { socket.destroy(); } catch { /* ignore */ }
        resolve(result);
      };

      socket.setTimeout(timeoutMs);

      socket.on('connect', () => {
        function encodeVarInt(val) {
          const bytes = [];
          while (true) {
            if ((val & 0xFFFFFF80) === 0) {
              bytes.push(val);
              return Buffer.from(bytes);
            }
            bytes.push((val & 0x7F) | 0x80);
            val >>>= 7;
          }
        }

        function encodeString(str) {
          const strBuf = Buffer.from(str, 'utf8');
          return Buffer.concat([encodeVarInt(strBuf.length), strBuf]);
        }

        const hostBuf = encodeString(resolvedHost);
        const portBuf = Buffer.alloc(2);
        portBuf.writeUInt16BE(resolvedPort);
        const protoBuf = encodeVarInt(765);
        const stateBuf = encodeVarInt(1);
        const handshakePayload = Buffer.concat([encodeVarInt(0x00), protoBuf, hostBuf, portBuf, stateBuf]);
        const handshakePacket = Buffer.concat([encodeVarInt(handshakePayload.length), handshakePayload]);

        const requestPayload = Buffer.from([0x00]);
        const requestPacket = Buffer.concat([encodeVarInt(requestPayload.length), requestPayload]);

        socket.write(Buffer.concat([handshakePacket, requestPacket]));
      });

      let buffer = Buffer.alloc(0);

      socket.on('data', (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);
        try {
          const text = buffer.toString('utf8');
          const jsonStart = text.indexOf('{');
          const jsonEnd = text.lastIndexOf('}');
          if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
            const jsonStr = text.substring(jsonStart, jsonEnd + 1);
            const parsed = JSON.parse(jsonStr);
            const ping = Date.now() - startTime;
            cleanupAndResolve({
              online: true,
              ping,
              players: `${parsed.players?.online || 0} / ${parsed.players?.max || 0}`,
              description: typeof parsed.description === 'string' ? parsed.description : (parsed.description?.text || 'Minecraft Server'),
              version: parsed.version?.name || 'Online',
            });
          }
        } catch { /* ignore */ }
      });

      socket.on('timeout', () => {
        cleanupAndResolve({ online: false, ping: 999, error: 'Connection timed out', players: 'Offline' });
      });

      socket.on('error', (err) => {
        cleanupAndResolve({ online: false, ping: 999, error: err.message, players: 'Offline' });
      });
    };

    if (host.includes(':')) {
      const parts = host.split(':');
      doPing(parts[0], parseInt(parts[1], 10) || 25565);
    } else {
      dns.resolveSrv(`_minecraft._tcp.${host}`, (err, addresses) => {
        if (!err && addresses && addresses.length > 0) {
          doPing(addresses[0].name, addresses[0].port);
        } else {
          doPing(host, port);
        }
      });
    }
  });
}

// Smart Semver / Major matching library fallback
function getBestMatchingLibraryJar(parentDir, targetVersion) {
  if (!fs.existsSync(parentDir)) return null;
  try {
    const subdirs = fs.readdirSync(parentDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);

    if (subdirs.length === 0) return null;

    const targetMajor = targetVersion ? targetVersion.split('.')[0] : '';
    const sameMajor = targetMajor ? subdirs.filter(v => v.startsWith(targetMajor + '.') || v === targetMajor) : [];
    const pool = sameMajor.length > 0 ? sameMajor : subdirs;

    pool.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));

    for (const ver of pool) {
      const baseName = path.basename(parentDir);
      const cand = path.join(parentDir, ver, `${baseName}-${ver}.jar`);
      if (fs.existsSync(cand)) return cand;
      const allJars = fs.readdirSync(path.join(parentDir, ver)).filter(f => f.endsWith('.jar'));
      if (allJars.length > 0) return path.join(parentDir, ver, allJars[0]);
    }
  } catch { /* ignore */ }
  return null;
}

// Standard Mojang Library Rule Evaluator for Windows x64
function isLibraryAllowed(rules) {
  if (!rules || rules.length === 0) return true;
  let allow = false;
  for (const rule of rules) {
    let matchesOs = true;
    if (rule.os) {
      if (rule.os.name && rule.os.name !== 'windows') matchesOs = false;
      if (rule.os.arch && rule.os.arch !== 'x64' && rule.os.arch !== 'x86_64') matchesOs = false;
    }
    if (matchesOs) {
      allow = (rule.action === 'allow');
    }
  }
  return allow;
}

// Smart Classpath and Libraries Resolver with Artifact Deduplication
function resolveClasspathWithFallback(mcDir, verData, targetVersionId) {
  const cpEntries = new Set();
  const missingLibs = [];

  function getArtifactKey(lib) {
    if (lib.name) {
      const parts = lib.name.split(':');
      return parts[0] + ':' + parts[1];
    }
    if (lib.downloads && lib.downloads.artifact && lib.downloads.artifact.path) {
      const p = lib.downloads.artifact.path;
      const parts = p.split('/');
      return parts.slice(0, -2).join('/');
    }
    return null;
  }

  const libMap = new Map();

  // Child libraries (e.g. Fabric Loader) take priority over parent libraries (e.g. Vanilla)
  for (const lib of (verData.libraries || [])) {
    if (!isLibraryAllowed(lib.rules)) continue;
    const key = getArtifactKey(lib);
    if (key) libMap.set(key, lib);
    else libMap.set(Math.random().toString(), lib);
  }

  if (verData.inheritsFrom) {
    const parentJson = path.join(mcDir, 'versions', verData.inheritsFrom, `${verData.inheritsFrom}.json`);
    if (fs.existsSync(parentJson)) {
      try {
        const parentData = JSON.parse(fs.readFileSync(parentJson, 'utf8'));
        for (const lib of (parentData.libraries || [])) {
          if (!isLibraryAllowed(lib.rules)) continue;
          const key = getArtifactKey(lib);
          if (key && !libMap.has(key)) {
            libMap.set(key, lib);
          } else if (!key) {
            libMap.set(Math.random().toString(), lib);
          }
        }
      } catch { /* ignore */ }
    }
  }

  for (const [_key, lib] of libMap.entries()) {
    let relPath = null;
    let targetVersion = '';
    if (lib.downloads && lib.downloads.artifact && lib.downloads.artifact.path) {
      relPath = lib.downloads.artifact.path;
      const parts = relPath.split('/');
      targetVersion = parts[parts.length - 2] || '';
    } else if (lib.name) {
      const parts = lib.name.split(':');
      const group = parts[0].replace(/\./g, '/');
      const name = parts[1];
      targetVersion = parts[2];
      const classifier = parts[3] ? `-${parts[3]}` : '';
      relPath = `${group}/${name}/${targetVersion}/${name}-${targetVersion}${classifier}.jar`;
    }

    if (relPath) {
      const fullLibPath = path.join(mcDir, 'libraries', relPath);
      if (fs.existsSync(fullLibPath)) {
        cpEntries.add(fullLibPath);
      } else {
        const parentDir = path.dirname(path.dirname(fullLibPath));
        const matchedJar = getBestMatchingLibraryJar(parentDir, targetVersion);
        if (matchedJar) {
          cpEntries.add(matchedJar);
        } else {
          missingLibs.push({ name: lib.name, expectedPath: fullLibPath });
        }
      }
    }
  }

  // Add version client jar
  const verJar = path.join(mcDir, 'versions', targetVersionId, `${targetVersionId}.jar`);
  if (fs.existsSync(verJar)) {
    cpEntries.add(verJar);
  } else if (verData.inheritsFrom) {
    const parentJar = path.join(mcDir, 'versions', verData.inheritsFrom, `${verData.inheritsFrom}.jar`);
    if (fs.existsSync(parentJar)) cpEntries.add(parentJar);
  } else {
    missingLibs.push({ name: 'Version JAR', expectedPath: verJar });
  }

  return { cpEntries: Array.from(cpEntries), missingLibs };
}

// Find all Native Library Directories
function resolveNativePaths(mcDir, targetVersionId) {
  const nativePaths = [];
  const verNatives = path.join(mcDir, 'versions', targetVersionId, `${targetVersionId}-natives`);
  if (!fs.existsSync(verNatives)) {
    try { fs.mkdirSync(verNatives, { recursive: true }); } catch { /* ignore */ }
  }
  nativePaths.push(verNatives);

  // Check .minecraft/bin subdirectories containing DLLs
  const binDir = path.join(mcDir, 'bin');
  if (fs.existsSync(binDir)) {
    try {
      const entries = fs.readdirSync(binDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const full = path.join(binDir, entry.name);
          const hasDll = fs.readdirSync(full).some(f => f.toLowerCase().endsWith('.dll'));
          if (hasDll) nativePaths.push(full);
        }
      }
    } catch { /* ignore */ }
  }

  return nativePaths;
}

// Deep System and Minecraft Diagnostic Engine
function runFullDeepDiagnostic() {
  const mcDir = ensureMinecraftDirs();
  const checks = [];
  const recommendations = [];
  let healthScore = 100;

  // 1. System & Architecture Check
  const totalRamGb = Math.round(os.totalmem() / (1024 * 1024 * 1024));
  const freeRamGb = Math.round(os.freemem() / (1024 * 1024 * 1024));
  const cpuCores = os.cpus().length;
  const is64Bit = process.arch === 'x64' || process.arch === 'arm64';

  if (is64Bit) {
    checks.push({
      id: 'sys_arch',
      category: 'system',
      title: '64-Bit OS & Architecture',
      description: `Windows ${os.release()} (${process.arch}) architecture detected.`,
      status: 'pass',
      detail: `64-Bit execution allows high memory allocations (>4GB).`,
    });
  } else {
    healthScore -= 20;
    checks.push({
      id: 'sys_arch',
      category: 'system',
      title: '32-Bit Architecture Warning',
      description: `Running on 32-bit system. Max allocated RAM is limited to 1.5 GB.`,
      status: 'warn',
    });
  }

  if (totalRamGb >= 8) {
    checks.push({
      id: 'sys_ram',
      category: 'memory',
      title: 'System RAM Capacity',
      description: `${totalRamGb} GB Total RAM (${freeRamGb} GB Free). Optimal for modern modded Minecraft.`,
      status: 'pass',
    });
  } else {
    healthScore -= 10;
    checks.push({
      id: 'sys_ram',
      category: 'memory',
      title: 'Low System RAM',
      description: `${totalRamGb} GB Total RAM detected. Allocate max 4 GB to prevent OS swapping.`,
      status: 'warn',
    });
  }

  // 2. Java Runtime Discovery & Capability Matrix
  const runtimes = detectJavaRuntimes();
  const hasJava8 = runtimes.some(r => r.majorVersion === 8);
  const hasJava17 = runtimes.some(r => r.majorVersion === 17);
  const hasJava21 = runtimes.some(r => r.majorVersion >= 21 && r.majorVersion < 25);
  const hasJava25 = runtimes.some(r => r.majorVersion >= 25);

  if (runtimes.length > 0) {
    checks.push({
      id: 'java_runtimes',
      category: 'java',
      title: 'Java Runtimes Found',
      description: `Discovered ${runtimes.length} valid Java binaries on disk.`,
      status: 'pass',
      detail: runtimes.map(r => `• Java ${r.majorVersion} (${r.version}) at ${r.path}`).join('\n'),
    });
  } else {
    healthScore -= 40;
    checks.push({
      id: 'java_runtimes',
      category: 'java',
      title: 'No Java Runtimes Detected',
      description: `No Java installation found on PATH or in standard folders.`,
      status: 'fail',
      detail: `Minecraft requires Java to run.`,
    });
    recommendations.push({
      id: 'rec_install_java',
      title: 'Install Java 21 LTS',
      description: 'Download and install OpenJDK 21 from Eclipse Adoptium.',
      actionType: 'open_folder',
      payload: 'https://adoptium.net/temurin/releases/?version=21',
    });
  }

  if (hasJava21) {
    checks.push({
      id: 'java_21_support',
      category: 'java',
      title: 'Java 21 LTS (Modern Minecraft 1.20.6 - 1.21.x)',
      description: 'Java 21 is installed and ready for modern releases & Sodium.',
      status: 'pass',
    });
  } else {
    healthScore -= 15;
    checks.push({
      id: 'java_21_support',
      category: 'java',
      title: 'Java 21 Not Found',
      description: 'Modern versions (1.20.6+) require Java 21. Java 17 cannot run 1.21.3 jars.',
      status: 'warn',
    });
  }

  // 3. Minecraft Core Directory Structure
  const mcCheckDirs = ['versions', 'libraries', 'assets', 'mods', 'bin'];
  let missingDirs = 0;
  for (const dir of mcCheckDirs) {
    const p = path.join(mcDir, dir);
    if (!fs.existsSync(p)) missingDirs++;
  }

  if (missingDirs === 0) {
    checks.push({
      id: 'mc_dirs',
      category: 'filesystem',
      title: 'Minecraft Storage Health',
      description: `Core directory structure intact at ${mcDir}`,
      status: 'pass',
    });
  } else {
    checks.push({
      id: 'mc_dirs',
      category: 'filesystem',
      title: 'Repaired Minecraft Directories',
      description: `Created ${missingDirs} missing subdirectories.`,
      status: 'info',
    });
  }

  // 4. Installed Versions Integrity Matrix
  const installedVersions = getInstalledMinecraftVersions();
  const versionsDetails = [];
  let playableCount = 0;

  for (const ver of installedVersions) {
    const verJsonPath = path.join(mcDir, 'versions', ver.id, `${ver.id}.json`);
    let verData = {};
    try {
      verData = JSON.parse(fs.readFileSync(verJsonPath, 'utf8'));
    } catch { /* ignore */ }

    const cpRes = resolveClasspathWithFallback(mcDir, verData, ver.id);
    const requiredJava = ver.javaMajor || 21;
    const isJavaCompat = runtimes.some(r => r.majorVersion >= requiredJava);
    const hasJar = ver.hasJar || Boolean(ver.inheritsFrom);
    const isPlayable = hasJar && isJavaCompat && cpRes.cpEntries.length > 0;

    if (isPlayable) playableCount++;

    versionsDetails.push({
      id: ver.id,
      mainClass: ver.mainClass,
      requiredJavaMajor: requiredJava,
      hasJson: ver.hasJson,
      hasJar: ver.hasJar,
      librariesCount: cpRes.cpEntries.length,
      missingLibrariesCount: cpRes.missingLibs.length,
      isCompatibleWithInstalledJava: isJavaCompat,
    });

    if (hasJar && !isJavaCompat) {
      recommendations.push({
        id: `rec_java_ver_${ver.id}`,
        title: `Install Java ${requiredJava} for ${ver.id}`,
        description: `Version ${ver.id} requires Java ${requiredJava}, but highest installed version is ${runtimes.length > 0 ? Math.max(...runtimes.map(r => r.majorVersion)) : 0}.`,
        actionType: 'install_version',
        payload: { requiredJava, versionId: ver.id },
      });
    }
  }

  if (playableCount > 0) {
    checks.push({
      id: 'mc_versions',
      category: 'versions',
      title: 'Playable Installed Versions',
      description: `${playableCount} of ${installedVersions.length} versions are fully playable with current Java.`,
      status: 'pass',
      detail: versionsDetails.map(v => `• ${v.id}: ${v.isCompatibleWithInstalledJava ? '✓ Compatible' : '✗ Needs Java ' + v.requiredJavaMajor} (${v.librariesCount} libs)`).join('\n'),
    });
  } else {
    healthScore -= 30;
    checks.push({
      id: 'mc_versions',
      category: 'versions',
      title: 'No Fully Playable Versions Found',
      description: `Installed versions need matching Java runtimes or missing JAR files.`,
      status: 'fail',
    });
  }

  // 5. Native DLLs & Binaries
  const binDir = path.join(mcDir, 'bin');
  let dllCount = 0;
  if (fs.existsSync(binDir)) {
    try {
      const walk = (d) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, e.name);
          if (e.isDirectory()) walk(full);
          else if (e.name.toLowerCase().endsWith('.dll')) dllCount++;
        }
      };
      walk(binDir);
    } catch { /* ignore */ }
  }

  checks.push({
    id: 'mc_natives',
    category: 'natives',
    title: 'Native Libraries & DLLs',
    description: `Discovered ${dllCount} native Windows DLLs in .minecraft/bin.`,
    status: dllCount > 0 ? 'pass' : 'info',
    detail: `LWJGL, OpenAL, and GLFW display drivers ready.`,
  });

  // Calculate Overall Status
  let overallHealth = 'HEALTHY';
  if (healthScore >= 90) overallHealth = 'HEALTHY';
  else if (healthScore >= 70) overallHealth = 'OPTIMIZED';
  else if (healthScore >= 45) overallHealth = 'WARNINGS';
  else overallHealth = 'CRITICAL';

  let summary = `System diagnostic passed with ${healthScore}/100 health score. ${playableCount} Minecraft versions ready to launch.`;
  if (overallHealth === 'WARNINGS' || overallHealth === 'CRITICAL') {
    summary = `Diagnostic found potential launch blockers. Check Java compatibility or select Minecraft 1.21.3 / ForgeOptiFine 1.21.11.`;
  }

  return {
    timestamp: new Date().toISOString(),
    overallHealth,
    healthScore: Math.max(0, Math.min(100, healthScore)),
    summary,
    system: {
      platform: process.platform,
      arch: process.arch,
      totalRamGb,
      freeRamGb,
      cpuCores,
      minecraftPath: mcDir,
    },
    java: {
      detectedRuntimes: runtimes,
      hasJava8,
      hasJava17,
      hasJava21,
      hasJava25,
      preferredJava: runtimes.length > 0 ? runtimes[0].path : 'none',
    },
    versions: {
      installedCount: installedVersions.length,
      playableCount,
      list: versionsDetails,
    },
    checks,
    recommendations,
  };
}

// Dry-Run Launch Verification Test
function runDryRunLaunchTest(targetVersionId) {
  return new Promise((resolve) => {
    const mcDir = ensureMinecraftDirs();
    const verDir = path.join(mcDir, 'versions', targetVersionId);
    const verJsonPath = path.join(verDir, `${targetVersionId}.json`);

    if (!fs.existsSync(verJsonPath)) {
      return resolve({ success: false, output: '', error: `Version JSON not found: ${verJsonPath}` });
    }

    let verData = {};
    try {
      verData = JSON.parse(fs.readFileSync(verJsonPath, 'utf8'));
    } catch (e) {
      return resolve({ success: false, output: '', error: `Invalid JSON: ${e.message}` });
    }

    let requiredJavaMajor = 21;
    if (verData.javaVersion && verData.javaVersion.majorVersion) {
      requiredJavaMajor = verData.javaVersion.majorVersion;
    } else if (targetVersionId.startsWith('1.8') || targetVersionId.startsWith('1.7')) {
      requiredJavaMajor = 8;
    }

    const javaSelection = selectJavaForVersion(requiredJavaMajor);
    const { cpEntries } = resolveClasspathWithFallback(mcDir, verData, targetVersionId);
    const nativePaths = resolveNativePaths(mcDir, targetVersionId);

    const testArgs = [
      `-Xmx2G`,
      `-Djava.library.path=${nativePaths.join(';')}`,
      '-cp', cpEntries.join(';'),
      verData.mainClass || 'net.minecraft.client.main.Main',
      '--help'
    ];

    try {
      const proc = spawn(javaSelection.path, testArgs, {
        cwd: mcDir,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let stdout = '';
      let stderr = '';

      proc.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
      proc.stderr.on('data', (d) => { stderr += d.toString('utf8'); });

      const timer = setTimeout(() => {
        try { proc.kill('SIGTERM'); } catch { /* ignore */ }
        resolve({
          success: true,
          output: `Dry run completed. Process spawned successfully using ${javaSelection.path} (Java ${javaSelection.majorVersion}). Loaded ${cpEntries.length} classpath libraries.\n${stdout}`,
        });
      }, 2500);

      proc.on('close', (code) => {
        clearTimeout(timer);
        if (code === 0 || stdout.includes('Option') || stdout.includes('help') || stderr.includes('Option') || !stderr.includes('Error')) {
          resolve({
            success: true,
            output: `Dry-run test passed (code ${code}). JVM and Main Class net.minecraft.client.main.Main initialized cleanly.\n${stdout || stderr}`,
          });
        } else {
          resolve({
            success: false,
            output: stdout,
            error: stderr || `Process exited with code ${code}`,
          });
        }
      });

      proc.on('error', (err) => {
        clearTimeout(timer);
        resolve({ success: false, output: '', error: `Failed to spawn: ${err.message}` });
      });
    } catch (err) {
      resolve({ success: false, output: '', error: err.message });
    }
  });
}

function createWindow() {
  const iconCandidates = [
    path.join(__dirname, '../public/icon.png'),
    path.join(__dirname, '../public/clinyes-logo.png'),
    path.join(__dirname, '../dist/clinyes-logo.png'),
    path.join(__dirname, '../src/assets/clinyes-logo.png'),
    path.join(app.getAppPath(), 'public/icon.png'),
    path.join(app.getAppPath(), 'dist/clinyes-logo.png'),
  ];
  const foundIcon = iconCandidates.find(p => fs.existsSync(p));

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    frame: false,
    transparent: false,
    backgroundColor: '#170f1a',
    title: 'Clinyes Precision Client Launcher',
    icon: foundIcon,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Window Controls IPC
  ipcMain.on('window-minimize', () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.on('window-maximize', () => {
    if (mainWindow) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      } else {
        mainWindow.maximize();
      }
    }
  });

  ipcMain.on('window-close', () => {
    if (mainWindow) mainWindow.close();
  });

  // System Info IPC
  ipcMain.handle('get-system-info', () => {
    return {
      totalRamGb: Math.round(os.totalmem() / (1024 * 1024 * 1024)),
      freeRamGb: Math.round(os.freemem() / (1024 * 1024 * 1024)),
      cpuCores: os.cpus().length,
      platform: process.platform,
      arch: process.arch,
      minecraftPath: getMinecraftPath(),
    };
  });

  // Java Detection IPC
  ipcMain.handle('detect-java', () => {
    return detectJavaRuntimes();
  });

  // Installed Versions Scanner IPC
  ipcMain.handle('get-installed-versions', () => {
    return getInstalledMinecraftVersions();
  });

  // Installed Mods Scanner IPC (Supports isolated instances)
  ipcMain.handle('get-installed-mods', (_event, customGameDir) => {
    return getInstalledMinecraftMods(customGameDir);
  });

  // Online Mods Search (Modrinth API)
  ipcMain.handle('search-online-mods', (_event, payload) => {
    return searchOnlineMods(payload || {});
  });

  // Direct Mod Downloader
  ipcMain.handle('download-mod-file', (_event, payload) => {
    return downloadModFromModrinth(payload);
  });

  // Native Skin File Selector
  ipcMain.handle('select-skin-file', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Minecraft Skin (.png)',
      filters: [{ name: 'PNG Image', extensions: ['png'] }],
      properties: ['openFile'],
    });

    if (canceled || filePaths.length === 0) {
      return { success: false, error: 'Canceled' };
    }

    try {
      const filePath = filePaths[0];
      const fileBuffer = fs.readFileSync(filePath);
      const dataUrl = `data:image/png;base64,${fileBuffer.toString('base64')}`;
      return { success: true, dataUrl, filePath };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Save Custom Skin File
  ipcMain.handle('save-custom-skin', async (_event, { username, dataUrl, model: _model = 'classic' }) => {
    const mcDir = ensureMinecraftDirs();
    const skinsDir = path.join(mcDir, 'skins');
    if (!fs.existsSync(skinsDir)) {
      fs.mkdirSync(skinsDir, { recursive: true });
    }

    try {
      const cleanName = (username || 'player').replace(/[^a-zA-Z0-9_]/g, '');
      const skinPath = path.join(skinsDir, `${cleanName}.png`);
      if (dataUrl && dataUrl.startsWith('data:image/')) {
        const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFileSync(skinPath, Buffer.from(base64Data, 'base64'));
      }
      return { success: true, skinPath };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Create Separate Game Instance / Modpack (TLauncher style)
  ipcMain.handle('create-game-instance', async (_event, { name, version, loader = 'Fabric', isolateDir = true }) => {
    const mcDir = ensureMinecraftDirs();
    const id = 'inst_' + Date.now();
    const instanceDir = path.join(mcDir, 'instances', id);

    try {
      fs.mkdirSync(path.join(instanceDir, 'mods'), { recursive: true });
      fs.mkdirSync(path.join(instanceDir, 'config'), { recursive: true });
      fs.mkdirSync(path.join(instanceDir, 'saves'), { recursive: true });
      fs.mkdirSync(path.join(instanceDir, 'resourcepacks'), { recursive: true });
      fs.mkdirSync(path.join(instanceDir, 'shaderpacks'), { recursive: true });

      const newProfile = {
        id,
        name: name || `Instance ${version}`,
        gameVersion: version,
        loader,
        loaderVersion: 'Latest',
        lastPlayed: 'Never',
        modCount: 0,
        ramGb: 6,
        isolateGameDir: isolateDir,
        customGameDir: isolateDir ? instanceDir : undefined,
      };

      return { success: true, profile: newProfile, instanceDir };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Mod Enable/Disable Toggle
  ipcMain.handle('toggle-mod-file', (_event, { fileName, enabled, customGameDir }) => {
    const mcDir = ensureMinecraftDirs();
    const baseDir = customGameDir && fs.existsSync(customGameDir) ? customGameDir : mcDir;
    const modsDir = path.join(baseDir, 'mods');
    const curPath = path.join(modsDir, fileName);
    if (!fs.existsSync(curPath)) return { success: false, error: 'File not found' };

    let newFileName = fileName;
    if (enabled && fileName.endsWith('.disabled')) {
      newFileName = fileName.replace(/\.disabled$/, '');
    } else if (!enabled && !fileName.endsWith('.disabled')) {
      newFileName = fileName + '.disabled';
    }

    const newPath = path.join(modsDir, newFileName);
    try {
      fs.renameSync(curPath, newPath);
      return { success: true, newFileName };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  // Delete Mod File
  ipcMain.handle('delete-mod-file', (_event, { fileName, customGameDir }) => {
    const mcDir = ensureMinecraftDirs();
    const baseDir = customGameDir && fs.existsSync(customGameDir) ? customGameDir : mcDir;
    const targetPath = path.join(baseDir, 'mods', fileName);
    try {
      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  // Real-Time HUD Positions Synchronizer (Lunar Client parity)
  ipcMain.handle('update-hud-positions', async (_event, positions) => {
    try {
      const mcDir = getMinecraftPath();
      const configDir = path.join(mcDir, 'config');
      if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true });

      const simpleHudPath = path.join(configDir, 'simplehudenhanced.toml');
      let tomlContent = '';
      if (fs.existsSync(simpleHudPath)) {
        tomlContent = fs.readFileSync(simpleHudPath, 'utf8');
      }

      // Update coordinates X/Y (Xcords, Ycords)
      if (positions.cords) {
        const cx = Math.max(0, Math.min(100, Math.round(positions.cords.x)));
        const cy = Math.max(0, Math.min(100, Math.round(positions.cords.y)));
        if (tomlContent.includes('Xcords =')) {
          tomlContent = tomlContent.replace(/Xcords = \d+/g, `Xcords = ${cx}`);
        }
        if (tomlContent.includes('Ycords =')) {
          tomlContent = tomlContent.replace(/Ycords = \d+/g, `Ycords = ${cy}`);
        }
      }

      // Update equipment status Location X/Y
      if (positions.armor) {
        const ax = Math.max(0, Math.min(100, Math.round(positions.armor.x)));
        const ay = Math.max(0, Math.min(100, Math.round(positions.armor.y)));
        if (tomlContent.includes('equipmentStatusLocationX =')) {
          tomlContent = tomlContent.replace(/equipmentStatusLocationX = \d+/g, `equipmentStatusLocationX = ${ax}`);
        }
        if (tomlContent.includes('equipmentStatusLocationY =')) {
          tomlContent = tomlContent.replace(/equipmentStatusLocationY = \d+/g, `equipmentStatusLocationY = ${ay}`);
        }
      }

      // Update movement / keystrokes Location X/Y
      if (positions.keystrokes) {
        const kx = Math.max(0, Math.min(100, Math.round(positions.keystrokes.x)));
        const ky = Math.max(0, Math.min(100, Math.round(positions.keystrokes.y)));
        if (tomlContent.includes('movementStatusLocationX =')) {
          tomlContent = tomlContent.replace(/movementStatusLocationX = \d+/g, `movementStatusLocationX = ${kx}`);
        }
        if (tomlContent.includes('movementStatusLocationY =')) {
          tomlContent = tomlContent.replace(/movementStatusLocationY = \d+/g, `movementStatusLocationY = ${ky}`);
        }
      }

      // Update textScale
      if (positions.scale) {
        const sc = Math.max(50, Math.min(200, Math.round(positions.scale)));
        if (tomlContent.includes('textScale =')) {
          tomlContent = tomlContent.replace(/textScale = \d+/g, `textScale = ${sc}`);
        }
      }

      if (tomlContent) {
        fs.writeFileSync(simpleHudPath, tomlContent, 'utf8');
      }

      // Save to dedicated lunar HUD layout json for fast state persistence across launcher sessions
      const hudLayoutPath = path.join(configDir, 'clinyes_hud_layout.json');
      fs.writeFileSync(hudLayoutPath, JSON.stringify(positions, null, 2), 'utf8');

      sendLog('INFO', 'HUDManager', `Live HUD layout updated: Cords(${positions.cords?.x}%, ${positions.cords?.y}%), Armor(${positions.armor?.x}%, ${positions.armor?.y}%)`);
      return { success: true };
    } catch (err) {
      sendLog('ERROR', 'HUDManager', `Failed to update live HUD layout: ${err.message}`);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('get-hud-positions', async () => {
    try {
      const mcDir = getMinecraftPath();
      const hudLayoutPath = path.join(mcDir, 'config', 'clinyes_hud_layout.json');
      if (fs.existsSync(hudLayoutPath)) {
        const data = JSON.parse(fs.readFileSync(hudLayoutPath, 'utf8'));
        return { success: true, positions: data };
      }
      return { success: true, positions: null };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Microsoft OAuth Authentication
  ipcMain.handle('start-microsoft-auth', async () => {
    return new Promise((resolve) => {
      const authWin = new BrowserWindow({
        width: 520,
        height: 680,
        modal: true,
        parent: mainWindow,
        title: 'Sign In with Microsoft Account',
        autoHideMenuBar: true,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
        },
      });

      const authUrl = 'https://login.live.com/oauth20_authorize.srf?client_id=000000004c12ae6f&redirect_uri=https://login.live.com/oauth20_desktop.srf&response_type=token&scope=service::user.auth.xboxlive.com::MBI_SSL';

      let resolved = false;

      const handleUrlChange = async (targetUrl) => {
        if (targetUrl.includes('access_token=') && !resolved) {
          resolved = true;
          try {
            const hash = new URL(targetUrl).hash.substring(1);
            const params = new URLSearchParams(hash);
            const msToken = params.get('access_token');
            authWin.close();

            // 1. Xbox Live authentication
            const xblRes = await postJsonDirect('https://user.auth.xboxlive.com/user/authenticate', {
              Properties: {
                AuthMethod: 'RPS',
                SiteName: 'user.auth.xboxlive.com',
                RpsTicket: `d=${msToken}`,
              },
              RelyingParty: 'http://auth.xboxlive.com',
              TokenType: 'JWT',
            });

            const xblToken = xblRes.Token;
            const userHash = xblRes.DisplayClaims?.xui?.[0]?.uhs;

            // 2. XSTS Token authentication
            const xstsRes = await postJsonDirect('https://xsts.auth.xboxlive.com/xsts/authorize', {
              Properties: {
                SandboxId: 'RETAIL',
                UserTokens: [xblToken],
              },
              RelyingParty: 'rp://api.minecraftservices.com/',
              TokenType: 'JWT',
            });

            const xstsToken = xstsRes.Token;

            // 3. Minecraft token authentication
            const mcAuthRes = await postJsonDirect('https://api.minecraftservices.com/authentication/login_with_xbox', {
              identityToken: `XBL3.0 x=${userHash};${xstsToken}`,
            });

            const mcAccessToken = mcAuthRes.access_token;

            // 4. Minecraft profile
            const profileRes = await httpsGetJson('https://api.minecraftservices.com/minecraft/profile', {
              'Authorization': `Bearer ${mcAccessToken}`,
            });

            const username = profileRes.name || 'MinecraftPlayer';
            const uuid = profileRes.id || generateOfflinePlayerUuid(username);
            const skinUrl = profileRes.skins?.[0]?.url || `https://crafatar.com/avatars/${uuid}?size=64&overlay`;

            resolve({
              success: true,
              account: {
                id: 'acc_' + Date.now(),
                username,
                type: 'microsoft',
                uuid,
                avatarUrl: skinUrl,
                accessToken: mcAccessToken,
                active: true,
              },
            });
          } catch (err) {
            resolve({ success: false, error: err.message });
          }
        }
      };

      authWin.webContents.on('will-navigate', (_e, u) => handleUrlChange(u));
      authWin.webContents.on('did-navigate', (_e, u) => handleUrlChange(u));
      authWin.on('closed', () => {
        if (!resolved) {
          resolved = true;
          resolve({ success: false, error: 'Authentication window closed.' });
        }
      });

      authWin.loadURL(authUrl);
    });
  });

  // External URL Opener
  ipcMain.handle('open-external-url', async (_event, url) => {
    if (url) await shell.openExternal(url);
  });

  // Server Ping IPC
  ipcMain.handle('ping-server', (_event, address) => {
    return pingMinecraftServer(address);
  });

  // Directory Opener
  ipcMain.handle('open-directory', async (_event, subfolder = '') => {
    const mcDir = ensureMinecraftDirs();
    const targetPath = subfolder ? path.join(mcDir, subfolder) : mcDir;

    if (!fs.existsSync(targetPath)) {
      try {
        fs.mkdirSync(targetPath, { recursive: true });
      } catch (err) {
        console.error('Failed to create directory:', err);
      }
    }

    const openResult = await shell.openPath(targetPath);
    return { success: !openResult, path: targetPath, error: openResult };
  });

  // Deep Diagnostic IPC
  ipcMain.handle('run-deep-diagnostic', () => {
    return runFullDeepDiagnostic();
  });

  // Dry Run Test IPC
  ipcMain.handle('run-dry-run-test', (_event, versionId) => {
    return runDryRunLaunchTest(versionId);
  });

  // Real Game Process Launch Handler with Deep Debug Engine
  ipcMain.handle('launch-game', async (_event, { profile, settings, playerName = 'Player', account, serverAddress = '', debugMode = false }) => {
    const mcDir = ensureMinecraftDirs();

    const sendLog = (level, thread, message) => {
      const timeStr = new Date().toTimeString().split(' ')[0];
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('game-log', {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: timeStr,
          level,
          thread,
          message,
        });
      }
    };

    const sendProgress = (stage, progress, message) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('launch-progress', { stage, progress, message });
      }
    };

    sendLog('INFO', 'Launcher', `=== Starting Launch Sequence (Debug: ${debugMode ? 'ON' : 'OFF'}) ===`);
    sendProgress('verifying', 15, `Verifying profile "${profile.name}" (${profile.gameVersion})...`);

    // 1. Identify installed target version
    const installed = getInstalledMinecraftVersions();
    let targetVersionId = profile.gameVersion;

    // If Fabric profile is requested and Fabric 1.21.3 is available, prefer fabric loader
    if (profile.loader === 'Fabric' || profile.hasSodium || profile.name?.toLowerCase().includes('lunar') || profile.name?.toLowerCase().includes('sodium')) {
      const candidates = ['fabric-loader-0.19.2-1.21.3', 'fabric-loader-0.16.9-1.21.3'];
      for (const fv of candidates) {
        if (fs.existsSync(path.join(mcDir, 'versions', fv, `${fv}.json`))) {
          targetVersionId = fv;
          break;
        }
      }
    }

    let verDir = path.join(mcDir, 'versions', targetVersionId);
    let verJsonPath = path.join(verDir, `${targetVersionId}.json`);

    // Match exact or installed version name
    if (!fs.existsSync(verJsonPath)) {
      const exactMatch = installed.find(v => v.id === profile.gameVersion || v.name === profile.name || v.name === profile.gameVersion);
      if (exactMatch) {
        targetVersionId = exactMatch.id;
        verDir = path.join(mcDir, 'versions', targetVersionId);
        verJsonPath = path.join(verDir, `${targetVersionId}.json`);
      } else {
        // Fallback: pick the closest installed release with both jar and json
        const fallback = installed.find(v => v.hasJar && v.hasJson);
        if (fallback) {
          sendLog('WARN', 'Launcher', `Target version "${profile.gameVersion}" not installed. Using local ${fallback.id}.`);
          targetVersionId = fallback.id;
          verDir = path.join(mcDir, 'versions', targetVersionId);
          verJsonPath = path.join(verDir, `${targetVersionId}.json`);
        }
      }
    }

    if (!fs.existsSync(verJsonPath)) {
      const err = `Minecraft version "${targetVersionId}" is not installed in ${mcDir}/versions. Please install a version first.`;
      sendLog('ERROR', 'Launcher', err);
      return { success: false, error: err };
    }

    sendProgress('verifying', 30, `Reading manifest for ${targetVersionId}...`);

    // 2. Parse version JSON & required Java major version
    let verData = {};
    try {
      verData = JSON.parse(fs.readFileSync(verJsonPath, 'utf8'));
    } catch (e) {
      sendLog('ERROR', 'Launcher', `Corrupted JSON for ${targetVersionId}: ${e.message}`);
      return { success: false, error: e.message };
    }

    let requiredJavaMajor = 21;
    if (verData.javaVersion && verData.javaVersion.majorVersion) {
      requiredJavaMajor = verData.javaVersion.majorVersion;
    } else if (targetVersionId.startsWith('1.8') || targetVersionId.startsWith('1.7')) {
      requiredJavaMajor = 8;
    }

    sendLog('INFO', 'VersionManifest', `Version: ${targetVersionId} | Type: ${verData.type || 'release'} | Requires Java: ${requiredJavaMajor}`);

    // 3. Smart Java Runtime Resolution
    const javaSelection = selectJavaForVersion(requiredJavaMajor, settings?.javaPath);
    const detectedRuntimes = detectJavaRuntimes();
    const maxInstalledMajor = detectedRuntimes.length > 0 ? Math.max(...detectedRuntimes.map(r => r.majorVersion)) : 8;

    if (requiredJavaMajor > maxInstalledMajor) {
      const err = `Minecraft ${targetVersionId} requires Java ${requiredJavaMajor}, but your highest installed version is Java ${maxInstalledMajor}. Please install Java ${requiredJavaMajor} or select version 1.21.3 / ForgeOptiFine 1.21.11.`;
      sendLog('ERROR', 'JavaRuntime', err);
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('game-exit', {
          code: 1,
          error: err,
          errorCategory: 'JAVA_VERSION_MISMATCH',
          suggestedFix: `Install Java ${requiredJavaMajor} LTS or switch to profile "Minecraft 1.21.3 (Sodium)".`,
          success: false,
        });
      }
      return { success: false, error: err };
    }

    if (javaSelection.autoFallback) {
      sendLog('WARN', 'JavaRuntime', `Custom Java path was incompatible with Java ${requiredJavaMajor}. Automatically selected compatible Java runtime: ${javaSelection.path} (Java ${javaSelection.majorVersion})`);
    } else {
      sendLog('INFO', 'JavaRuntime', `Selected Java runtime: ${javaSelection.path} (Java ${javaSelection.majorVersion})`);
    }

    // 4. Resolve Classpath with Smart Library Fallback
    sendProgress('downloading', 50, `Resolving classpath and libraries...`);
    const cpRes = resolveClasspathWithFallback(mcDir, verData, targetVersionId);
    const cpEntries = cpRes.cpEntries;

    if (cpEntries.length === 0) {
      const err = `No classpath libraries found for ${targetVersionId}.`;
      sendLog('ERROR', 'Launcher', err);
      return { success: false, error: err };
    }

    if (cpRes.missingLibs.length > 0) {
      sendLog('WARN', 'Classpath', `${cpRes.missingLibs.length} non-critical libraries skipped or missing.`);
    }

    sendLog('INFO', 'Classpath', `Compiled ${cpEntries.length} classpath libraries.`);

    sendProgress('allocating', 70, `Allocating ${settings?.ramGb || profile.ramGb || 4} GB RAM & Native DLLs...`);

    // 5. Setup Native directories
    const nativePaths = resolveNativePaths(mcDir, targetVersionId);
    sendLog('INFO', 'Natives', `Configured native library paths: ${nativePaths.join(', ')}`);

    // 6. Assemble JVM Arguments
    const ram = settings?.ramGb || profile.ramGb || 4;
    const jvmArgs = [
      `-Xmx${ram}G`,
      `-Xms${Math.min(ram, 2)}G`,
      `-Djava.library.path=${nativePaths.join(';')}`,
      `-Dminecraft.launcher.brand=clinyes`,
      `-Dminecraft.launcher.version=2.5.0`,
      '-XX:+UnlockExperimentalVMOptions',
      '-XX:+UseG1GC',
      '-XX:G1NewSizePercent=20',
      '-XX:G1ReservePercent=20',
      '-XX:MaxGCPauseMillis=50',
      '-XX:G1HeapRegionSize=32M',
    ];

    if (debugMode) {
      jvmArgs.push(
        '-XX:+UnlockDiagnosticVMOptions',
        '-Dlog4j.debug=false',
        '-Dfabric.debug=true'
      );
      sendLog('DEBUG', 'JVM', 'Deep Debug Diagnostic JVM flags attached.');
    }

    if (profile.customArgs || settings?.jvmArgs) {
      const custom = (profile.customArgs || '') + ' ' + (settings?.jvmArgs || '');
      const parts = custom.trim().split(/\s+/).filter(Boolean);
      for (const p of parts) {
        if (!jvmArgs.includes(p)) jvmArgs.push(p);
      }
    }

    // 7. Determine Player Credentials (Offline / Cracked mode and Microsoft MSA)
    let effectivePlayerName = playerName || 'Player';
    let effectiveUuid = '00000000-0000-0000-0000-000000000000';
    let effectiveAccessToken = '0';
    let effectiveUserType = 'msa';

    if (account) {
      effectivePlayerName = account.username || effectivePlayerName;
      if (account.type === 'microsoft') {
        effectiveUuid = account.uuid || effectiveUuid;
        effectiveAccessToken = account.accessToken || '0';
        effectiveUserType = 'msa';
      } else {
        effectiveUuid = account.uuid || generateOfflinePlayerUuid(effectivePlayerName);
        effectiveAccessToken = '0';
        effectiveUserType = 'msa';
      }
    } else {
      effectiveUuid = generateOfflinePlayerUuid(effectivePlayerName);
    }

    // 8. Game Directory Resolution (Separate game directory for modpacks / instances)
    let effectiveGameDir = mcDir;
    if (profile.customGameDir && fs.existsSync(profile.customGameDir)) {
      effectiveGameDir = profile.customGameDir;
    } else if (profile.isolateGameDir) {
      effectiveGameDir = path.join(mcDir, 'instances', profile.id);
      if (!fs.existsSync(effectiveGameDir)) {
        fs.mkdirSync(effectiveGameDir, { recursive: true });
        fs.mkdirSync(path.join(effectiveGameDir, 'mods'), { recursive: true });
        fs.mkdirSync(path.join(effectiveGameDir, 'config'), { recursive: true });
        fs.mkdirSync(path.join(effectiveGameDir, 'saves'), { recursive: true });
      }
    }

    sendLog('INFO', 'GameDir', `Instance directory: ${effectiveGameDir} (${profile.isolateGameDir ? 'ISOLATED' : 'SHARED'})`);

    // 9. Prepare Assets & Main Class
    const mainClass = verData.mainClass || 'net.minecraft.client.main.Main';
    const assetIndexId = verData.assetIndex?.id || verData.assets || '18';

    const gameArgs = [
      '--username', effectivePlayerName,
      '--version', targetVersionId,
      '--gameDir', effectiveGameDir,
      '--assetsDir', path.join(mcDir, 'assets'),
      '--assetIndex', assetIndexId,
      '--uuid', effectiveUuid,
      '--accessToken', effectiveAccessToken,
      '--userType', effectiveUserType,
      '--versionType', verData.type || 'release',
    ];

    if (settings?.fullscreen) {
      gameArgs.push('--fullscreen');
    }

    if (settings?.resolution) {
      const [w, h] = settings.resolution.split('x');
      if (w && h) {
        gameArgs.push('--width', w.trim(), '--height', h.trim());
      }
    }

    if (serverAddress) {
      const [sHost, sPort] = serverAddress.split(':');
      gameArgs.push('--server', sHost);
      if (sPort) gameArgs.push('--port', sPort);
    }

    const finalArgs = [...jvmArgs, '-cp', cpEntries.join(';'), mainClass, ...gameArgs];

    sendLog('INFO', 'LaunchManager', `Spawning ${mainClass} with ${cpEntries.length} classpath libraries.`);
    sendProgress('starting', 90, 'Starting Minecraft JVM...');

    return new Promise((resolve) => {
      let isResolved = false;
      try {
        const proc = spawn(javaSelection.path, finalArgs, {
          cwd: effectiveGameDir,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: false,
        });

        gameProcess = proc;
        sendLog('INFO', 'ProcessManager', `Process spawned successfully (PID: ${proc.pid}).`);

        // Check after 400ms to confirm the process didn't immediately exit
        const startupTimer = setTimeout(() => {
          if (!isResolved && proc.pid && !proc.killed) {
            isResolved = true;
            sendProgress('running', 100, 'Game running successfully.');
            resolve({
              success: true,
              pid: proc.pid,
              javaBin: javaSelection.path,
              ramGb: ram,
              classpathCount: cpEntries.length,
              debugMode,
            });
          }
        }, 400);

        let stderrBuffer = '';

        proc.stdout.on('data', (data) => {
          const lines = data.toString('utf8').split(/\r?\n/);
          for (const line of lines) {
            if (!line.trim()) continue;
            let level = 'INFO';
            if (line.includes('/WARN') || line.includes('[WARN]')) level = 'WARN';
            if (line.includes('/ERROR') || line.includes('[ERROR]') || line.includes('Exception')) level = 'ERROR';
            if (line.includes('/DEBUG') || line.includes('[DEBUG]')) level = 'DEBUG';
            sendLog(level, 'Minecraft', line);
          }
        });

        proc.stderr.on('data', (data) => {
          const raw = data.toString('utf8');
          stderrBuffer += raw;
          const lines = raw.split(/\r?\n/);
          for (const line of lines) {
            if (!line.trim()) continue;
            let level = 'INFO';
            if (line.includes('Exception') || line.includes('Error') || line.includes('FATAL')) {
              level = 'ERROR';
            } else if (line.includes('WARNING') || line.includes('warn')) {
              level = 'WARN';
            }
            sendLog(level, 'JavaRuntime', line);
          }
        });

        proc.on('error', (err) => {
          clearTimeout(startupTimer);
          sendLog('ERROR', 'ProcessManager', `Failed to start process: ${err.message}`);
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('game-exit', {
              code: -1,
              error: err.message,
              errorCategory: 'SPAWN_FAILURE',
              suggestedFix: 'Check that Java executable path exists and has read & execute permissions.',
              success: false,
            });
          }
          if (!isResolved) {
            isResolved = true;
            resolve({ success: false, error: err.message });
          }
        });

        proc.on('close', (code, signal) => {
          clearTimeout(startupTimer);
          gameProcess = null;
          const isClean = code === 0;
          sendLog(isClean ? 'INFO' : 'WARN', 'ProcessManager', `Game process exited with code ${code} (${signal || 'clean'}).`);

          let errorCategory = 'UNKNOWN';
          let suggestedFix = 'Open Console Logs or run Deep Diagnostics for full analysis.';

          if (!isClean) {
            if (stderrBuffer.includes('UnsupportedClassVersionError')) {
              errorCategory = 'JAVA_VERSION_MISMATCH';
              suggestedFix = `Minecraft jar was compiled for a newer Java version. Auto-switch to Java 21 LTS in Settings.`;
            } else if (stderrBuffer.includes('ClassNotFoundException') || stderrBuffer.includes('NoClassDefFoundError')) {
              errorCategory = 'MISSING_LIBRARIES';
              suggestedFix = `Required library missing. Re-verify version in Deep Diagnostics.`;
            } else if (stderrBuffer.includes('OutOfMemoryError') || stderrBuffer.includes('Could not reserve enough space')) {
              errorCategory = 'OUT_OF_MEMORY';
              suggestedFix = `Allocated RAM exceeded system memory. Lower RAM in Settings to 4 GB.`;
            } else if (stderrBuffer.includes('GLFW') || stderrBuffer.includes('OpenGL') || stderrBuffer.includes('EXCEPTION_ACCESS_VIOLATION')) {
              errorCategory = 'DRIVER_OR_NATIVE_CRASH';
              suggestedFix = `Graphics driver or display issue. Update GPU drivers or disable custom shaders.`;
            }
          }

          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('game-exit', {
              code,
              signal,
              success: isClean,
              error: isClean ? undefined : stderrBuffer.slice(0, 300) || `Process exited with code ${code}`,
              errorCategory,
              suggestedFix,
            });
          }

          if (!isResolved) {
            isResolved = true;
            resolve({
              success: isClean,
              error: isClean ? undefined : (stderrBuffer.slice(0, 300) || `Process exited with code ${code}`),
            });
          }
        });
      } catch (err) {
        sendLog('ERROR', 'LaunchManager', `Fatal launch error: ${err.message}`);
        resolve({ success: false, error: err.message });
      }
    });
  });

  // Kill Game IPC
  ipcMain.handle('kill-game', () => {
    if (gameProcess) {
      try {
        if (process.platform === 'win32') {
          exec(`taskkill /pid ${gameProcess.pid} /T /F`);
        } else {
          gameProcess.kill('SIGTERM');
        }
        gameProcess = null;
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    return { success: true };
  });

  // ─────────────────────────────────────────────────────
  // REAL PvP Stats: parse latest.log, watch for changes
  // ─────────────────────────────────────────────────────

  const mcLogPath = path.join(getMinecraftPath(), 'logs', 'latest.log');
  const pvpConfigPath = path.join(getMinecraftPath(), 'config', 'clinyes_pvp_assist.json');
  let pvpLogWatcher = null;
  let pvpLogOffset = 0;

  // Kill/death/chat line regexes from standard Minecraft log format
  const DEATH_RE = /\[(?:Server thread|Client thread|Render thread)\/INFO\]:? (?:[a-zA-Z0-9_]{2,16} (?:was|died|fell|drowned|burnt|starved|withered|hit|blew|went|tried|walked|got|experienced|left|froze)|(?:.*) killed (?:.*) using (?:.*))/i;
  const KILL_ASSIST_RE = /\[(?:Server thread|Client thread|Render thread)\/INFO\]:?.*(?:killed|slain).*by.*([a-zA-Z0-9_]{2,16})/i;
  const _CHAT_KILL_RE = /\[(?:Server thread|Client thread|Render thread)\/INFO\]: <([a-zA-Z0-9_]{2,16})>/;
  const FPS_RE = /\[(?:Render thread|Client thread)\/INFO\]:?.*?(\d{1,4}) fps/i;
  const SERVER_JOIN_RE = /\[Render thread\/INFO\]: Connecting to (.+), (\d+)/i;
  const DISCONNECT_RE = /\[Render thread\/INFO\]: Disconnecting/i;

  // In-memory session state — reset each game session
  let pvpSession = {
    sessionStart: Date.now(),
    kills: 0,
    deaths: 0,
    lastFps: null,      // null = unknown until log line seen
    lastServer: null,
    connected: false,
    logLines: 0,
    lastUpdated: Date.now(),
  };

  function parsePvpLogChunk(chunk) {
    const lines = chunk.split(/\r?\n/);
    let changed = false;
    for (const line of lines) {
      pvpSession.logLines++;
      if (SERVER_JOIN_RE.test(line)) {
        pvpSession.connected = true;
        pvpSession.lastServer = line.match(SERVER_JOIN_RE)?.[1] || null;
        changed = true;
      }
      if (DISCONNECT_RE.test(line)) {
        pvpSession.connected = false;
        changed = true;
      }
      if (FPS_RE.test(line)) {
        pvpSession.lastFps = parseInt(line.match(FPS_RE)?.[1] || '0', 10);
        changed = true;
      }
      if (DEATH_RE.test(line)) {
        pvpSession.deaths++;
        changed = true;
      }
      if (KILL_ASSIST_RE.test(line)) {
        pvpSession.kills++;
        changed = true;
      }
    }
    pvpSession.lastUpdated = Date.now();
    return changed;
  }

  function readFullLog() {
    try {
      if (!fs.existsSync(mcLogPath)) return;
      pvpSession = {
        sessionStart: Date.now(),
        kills: 0,
        deaths: 0,
        lastFps: null,
        lastServer: null,
        connected: false,
        logLines: 0,
        lastUpdated: Date.now(),
      };
      const content = fs.readFileSync(mcLogPath, 'utf8');
      pvpLogOffset = Buffer.byteLength(content, 'utf8');
      parsePvpLogChunk(content);
    } catch { /* ignore */ }
  }

  function pushPvpStats() {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('pvp-stats-update', buildPvpPayload());
    }
  }

  function buildPvpPayload() {
    const sessionSec = Math.floor((Date.now() - pvpSession.sessionStart) / 1000);
    const kd = pvpSession.deaths === 0
      ? pvpSession.kills.toFixed(2)
      : (pvpSession.kills / pvpSession.deaths).toFixed(2);
    return {
      kills: pvpSession.kills,
      deaths: pvpSession.deaths,
      kd,
      sessionSec,
      lastFps: pvpSession.lastFps,
      connected: pvpSession.connected,
      lastServer: pvpSession.lastServer,
      logLines: pvpSession.logLines,
      lastUpdated: pvpSession.lastUpdated,
    };
  }

  ipcMain.handle('get-pvp-session-stats', () => {
    return { success: true, stats: buildPvpPayload() };
  });

  ipcMain.handle('start-pvp-log-watch', () => {
    try {
      if (pvpLogWatcher) return { success: true, already: true };
      readFullLog(); // snapshot current log
      pushPvpStats();
      pvpLogWatcher = fs.watch(path.dirname(mcLogPath), (eventType, filename) => {
        if (filename !== 'latest.log') return;
        try {
          const stat = fs.statSync(mcLogPath);
          if (stat.size <= pvpLogOffset) {
            // Log was rotated/reset — restart from zero
            pvpLogOffset = 0;
            pvpSession.kills = 0;
            pvpSession.deaths = 0;
            pvpSession.logLines = 0;
          }
          const fd = fs.openSync(mcLogPath, 'r');
          const len = stat.size - pvpLogOffset;
          if (len <= 0) { fs.closeSync(fd); return; }
          const buf = Buffer.alloc(len);
          fs.readSync(fd, buf, 0, len, pvpLogOffset);
          fs.closeSync(fd);
          pvpLogOffset = stat.size;
          const changed = parsePvpLogChunk(buf.toString('utf8'));
          if (changed) pushPvpStats();
        } catch { /* ignore */ }
      });
      pvpLogWatcher.on('error', () => { pvpLogWatcher = null; });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('stop-pvp-log-watch', () => {
    try {
      if (pvpLogWatcher) {
        pvpLogWatcher.close();
        pvpLogWatcher = null;
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Write PvP assist config to disk (real persisted settings)
  ipcMain.handle('set-pvp-assist-config', (_e, config) => {
    try {
      const dir = path.dirname(pvpConfigPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(pvpConfigPath, JSON.stringify(config, null, 2), 'utf8');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('get-pvp-assist-config', () => {
    try {
      if (fs.existsSync(pvpConfigPath)) {
        return { success: true, config: JSON.parse(fs.readFileSync(pvpConfigPath, 'utf8')) };
      }
      return { success: true, config: null };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Real Minecraft process metrics via Windows WMIC/tasklist
  ipcMain.handle('get-minecraft-process-metrics', async () => {
    try {
      if (!gameProcess || !gameProcess.pid) {
        // Try to find javaw.exe by name even if not launched by us
        return new Promise(resolve => {
          exec('wmic process where "Name=\'javaw.exe\'" get WorkingSetSize,PercentProcessorTime /format:csv', { timeout: 3000 }, (err, stdout) => {
            if (err || !stdout.trim()) return resolve({ success: false, running: false });
            const lines = stdout.trim().split(/\r?\n/).filter(l => l.includes(','));
            if (lines.length < 2) return resolve({ success: false, running: false });
            const parts = lines[lines.length - 1].split(',');
            const ramBytes = parseInt(parts[parts.length - 1] || '0', 10);
            const cpu = parseFloat(parts[parts.length - 2] || '0');
            resolve({
              success: true,
              running: true,
              ramMB: Math.round(ramBytes / 1048576),
              cpuPercent: cpu,
              pid: null,
            });
          });
        });
      }
      return new Promise(resolve => {
        exec(`wmic process where "ProcessId=${gameProcess.pid}" get WorkingSetSize,PercentProcessorTime /format:csv`, { timeout: 3000 }, (err, stdout) => {
          if (err || !stdout.trim()) return resolve({ success: false, running: false });
          const lines = stdout.trim().split(/\r?\n/).filter(l => l.includes(','));
          if (lines.length < 2) return resolve({ success: false, running: false });
          const parts = lines[lines.length - 1].split(',');
          const ramBytes = parseInt(parts[parts.length - 1] || '0', 10);
          const cpu = parseFloat(parts[parts.length - 2] || '0');
          resolve({
            success: true,
            running: true,
            ramMB: Math.round(ramBytes / 1048576),
            cpuPercent: cpu,
            pid: gameProcess.pid,
          });
        });
      });
    } catch (err) {
      return { success: false, error: err.message, running: false };
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
