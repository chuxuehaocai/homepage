import { copyFile, mkdir, readdir, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { imageBankUrl, warnings } from './site.mjs';

export async function collectFiles(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await collectFiles(fullPath, root));
      continue;
    }

    if (!entry.isFile()) continue;

    files.push({
      name: entry.name,
      path: fullPath,
      // 统一成 POSIX 风格，方便和 Markdown 里写的 URL 对比。
      relativePath: relative(root, fullPath).split(sep).join('/'),
      size: (await stat(fullPath)).size,
    });
  }

  return files;
}

export async function copyDirectory(source, destination) {
  await mkdir(destination, { recursive: true });

  const entries = await readdir(source, { withFileTypes: true });
  await Promise.all(entries.map(async (entry) => {
    const sourcePath = join(source, entry.name);
    const destinationPath = join(destination, entry.name);

    if (entry.isDirectory()) {
      await copyDirectory(sourcePath, destinationPath);
      return;
    }

    if (entry.isFile()) {
      await copyFile(sourcePath, destinationPath);
      return;
    }

    throw new Error('Unsupported entry in ' + source + ': ' + entry.name);
  }));
}

export function warnMissingImages(posts, images, publicFiles) {
  const available = new Set(images.map((image) => image.relativePath));
  const publicSet = new Set(publicFiles.map((file) => file.relativePath));
  const referenced = new Set();

  for (const post of posts) {
    for (const match of post.html.matchAll(/src="\/images\/([^"]+)"/g)) {
      referenced.add(match[1]);
    }
  }

  for (const reference of referenced) {
    if (available.has(reference) || publicSet.has('images/' + reference)) continue;
    warnings.add(
      '文章引用了不存在的图片：' + imageBankUrl + '/' + reference +
      '（把文件放到 content/posts/images/' + reference + '）',
    );
  }
}
