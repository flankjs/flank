import * as bun from 'bun';
import nodePath from 'node:path';
import nodeFs from 'node:fs/promises';

/* global process */
async function main(args: string[]) {
    const packageDirName = args.shift();
    if (!packageDirName) {
        console.error('Usage: bun buildPackage.ts <package-name>');
        process.exit(1);
    }

    const packageRoot = nodePath.resolve('packages', packageDirName);
    const srcDir = 'src';
    const distDir = 'dist';

    const srcFileNames = await nodeFs.readdir(nodePath.join(packageRoot, srcDir), {
        recursive: true,
    });

    const entrypoints = srcFileNames
        .filter(f => nodePath.basename(f) === 'index.ts')
        .map(f => nodePath.join(packageRoot, srcDir, f));

    const packageJson = await getPackageJson(packageRoot);

    console.log(`\n==== Building package ====\n`);

    console.log(`${packageJson.name} (${packageJson.version})`);

    console.log();
    console.log(`Entrypoints:`);
    for (const entrypoint of entrypoints) {
        console.log(`  ${nodePath.relative(packageRoot, entrypoint)}`);
    }

    await bun.$`rm -rf ${distDir}`.cwd(packageRoot);

    await bun.build({
        entrypoints: entrypoints,
        outdir: nodePath.join(packageRoot, distDir),
    });

    await bun.$`bun tsc --declaration --emitDeclarationOnly --outDir dist ${entrypoints.map(e => nodePath.relative(packageRoot, e))}`.cwd(
        packageRoot
    );

    console.log();
    console.log('Contents:');
    const files = await nodeFs.readdir(nodePath.join(packageRoot, distDir), {
        recursive: true,
    });

    for (const file of files) {
        console.log(`  ${nodePath.join(distDir, file)}`);
    }

    console.log('\n==========================\n');
}

async function getPackageJson(packageRoot: string): Promise<{ name: string; version: string }> {
    const packageJson = await bun.$`bun pm pkg get name version exports`.cwd(packageRoot).json();
    if (typeof packageJson !== 'object' || Object.keys(packageJson).length === 0) {
        throw new Error(`Invalid package.json. Must be an object.`);
    }
    const name = packageJson.name;
    if (typeof name !== 'string') {
        throw new Error(`Invalid package.json. Name is missing or invalid.`);
    }
    const version = packageJson.version;
    if (typeof version !== 'string') {
        throw new Error(`Invalid package.json. Version is missing or invalid.`);
    }

    return { name, version };
}

main(process.argv.slice(2));
