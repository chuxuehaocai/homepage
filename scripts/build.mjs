import { rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { collectFiles, copyDirectory, warnMissingImages } from './lib/assets.mjs';
import { resolveGiscusCategory } from './lib/comments.mjs';
import { readPosts } from './lib/posts.mjs';
import { imageBankDirectory, outputDirectory, sourceDirectory, warnings } from './lib/site.mjs';
import { writeBlog, writeHome } from './pages/blog.mjs';
import { writeFeed } from './pages/feed.mjs';
import { writeImageBankPage } from './pages/gallery.mjs';
import { writeRetro } from './pages/retro.mjs';

const sourceStats = await stat(sourceDirectory).catch(() => null);

if (!sourceStats?.isDirectory()) {
  throw new Error('Static source directory not found: ' + sourceDirectory);
}

const images = await collectFiles(imageBankDirectory);
const publicFiles = await collectFiles(sourceDirectory);

await rm(outputDirectory, { recursive: true, force: true });
await copyDirectory(sourceDirectory, outputDirectory);

if (images.length) {
  await copyDirectory(imageBankDirectory, join(outputDirectory, 'images'));
}

const posts = await readPosts();

await resolveGiscusCategory();
warnMissingImages(posts, images, publicFiles);
await Promise.all([writeHome(posts), writeBlog(posts), writeImageBankPage(images), writeFeed(posts), writeRetro()]);

console.log('Copied ' + sourceDirectory + ' to ' + outputDirectory);
console.log('Built ' + posts.length + ' posts and ' + images.length + ' image-bank files');

for (const warning of warnings) {
  console.warn('warning: ' + warning);
}
