/**
 * Returns true only when an asset path resides under at least one directory
 * whose folder name contains "_godot".
 */
export function isInGodotFolder(assetPath: string): boolean {
  const clean = assetPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const lastSlash = clean.lastIndexOf('/');
  if (lastSlash <= 0) return false;
  const dirPart = clean.slice(0, lastSlash);
  return dirPart.split('/').some((seg) => seg.includes('_godot'));
}
