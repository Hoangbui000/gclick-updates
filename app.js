'use strict';

const manifest = new URL('versions.json', location.href);
const byId = id => document.getElementById(id);

async function loadRelease() {
  try {
    const response = await fetch(manifest, { cache: 'no-store' });
    if (!response.ok) throw Error();
    const [release] = await response.json();
    if (!/^\d+\.\d+\.\d+$/.test(release.version)) throw Error();
    const version = 'v' + release.version;
    byId('version').textContent = version;
    byId('date').textContent = release.releaseDate.split('-').reverse().join('/');
    byId('size').textContent = release.fileSize;
    byId('download').href = 'https://github.com/Hoangbui000/gclick-updates/releases/download/' + version + '/GClick-' + version + '.apk';
    byId('download').querySelector('span').textContent = 'Tải APK ' + version;
    byId('hash').textContent = release.sha256;
    for (const note of release.releaseNotes) {
      const item = document.createElement('li');
      item.textContent = note;
      byId('notes').append(item);
    }
    byId('android-info').hidden = false;
  } catch {
    byId('status').textContent = 'Chưa tải được thông tin phiên bản. Nút Tải Android sẽ mở trang phát hành trên GitHub.';
  }
}

byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(manifest.href);
    byId('status').textContent = 'Đã sao chép liên kết cập nhật.';
  } catch {
    byId('status').textContent = manifest.href;
  }
};
function selectPlatform() {
  const windows = location.hash === '#windows' ||
    (!location.hash && /Windows NT/i.test(navigator.userAgent));
  byId('mobile').hidden = windows;
  byId('pc').hidden = !windows;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === (windows ? '#windows' : '#android')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

async function loadWindows() {
  try {
    const response = await fetch('windows.json', {cache: 'no-store'});
    if (!response.ok) throw Error();
    const info = await response.json();
    if (!/^\d+\.\d+\.\d+$/.test(info.version)) throw Error();
    const base = 'https://github.com/Hoangbui000/gclick-updates/releases/download/desktop-v' +
      info.version + '/GClick-Desktop-' + info.version;
    if (info.url !== base + '-Setup-x64.exe' || info.portableUrl !== base + '-Portable-x64.zip' ||
        ![info.sha256, info.portableSha256].every(hash => /^[a-f0-9]{64}$/i.test(hash))) throw Error();
    byId('win-version').textContent = 'v' + info.version;
    byId('win-date').textContent = info.releaseDate.split('-').reverse().join('/');
    byId('setup').href = info.url;
    byId('portable').href = info.portableUrl;
    byId('setup-hash').textContent = info.sha256;
    byId('portable-hash').textContent = info.portableSha256;
    byId('win-notes').textContent = info.notes;
    byId('win-info').hidden = false;
  } catch {
    byId('win-status').textContent = 'Chưa lấy được danh mục Windows. Hai nút tải sẽ mở bản phát hành trên GitHub.';
  }
}

window.addEventListener('hashchange', selectPlatform);
selectPlatform();
loadWindows();
loadRelease();
