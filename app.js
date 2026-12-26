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
    document.querySelector('details').hidden = false;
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
loadRelease();
