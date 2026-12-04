import { BASE_PROD, BASE_PROD_SEC } from './build-vars.js';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

[
    'index.html',
    'script.js',
    'sitemap.txt',
    'appbar-script.js',
    ...readdirSync(source, { withFileTypes: true })
        .filter(dir => dir.isDirectory())
        .map(dir => [dir.name + '/index.html', dir.name + '/script.js'])
        .flat()
        .filter(path => fs.existsSync(path))
]
    .filter(path => fs.existsSync(path))
    .forEach(path => {
        fs.writeFileSync(
            path,
            fs
                .readFileSync(path, 'utf8')
                .replaceAll(BASE_PROD, BASE_PROD_SEC)
        );
    });