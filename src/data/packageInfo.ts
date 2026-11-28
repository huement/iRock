import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type PackageJson = {
  version: string;
  dependencies: Record<string, string>;
};

const pkg = JSON.parse(
  readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')
) as PackageJson;

export const appVersion = pkg.version;
export const reactVersion = pkg.dependencies.react.replace(/^[^\d]*/, '');
export const astroVersion = pkg.dependencies['astro'].replace(/^[^\d]*/, '');
