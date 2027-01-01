import { parseSince } from './since.js';

export function changed(files, flag) {
  const since = parseSince(flag); // ISO string
  return files.filter((file) => file.mtime > since); // mtime is a Date
}
