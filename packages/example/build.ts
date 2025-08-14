import * as bun from 'bun';
import nodePath from 'node:path';

/* global process */
async function main() {
    bun.$.env({ FORCE_COLOR: '1' });

    const compilerOptions = await readTsconfigCompilerOptions('./tsconfig.json');
    const rootDir = toRelativePath(compilerOptions.rootDir ?? 'src');
    const outDir = toRelativePath(compilerOptions.outDir ?? 'dist');

    console.log('\n== Cleaning ==');
    await bun.$`rm -rf ${outDir}`;

    const fileMap = new Map<string, string>();
    const packageJsonExports = await readPackageJsonExports('package.json');

    for (const exp of packageJsonExports) {
        const exitPoint = toRelativePath(exp.entrypoint);
        if (!exitPoint.startsWith(outDir + '/')) {
            throw new Error(`Invalid export: ${exp.entrypoint}. Must be in ${outDir} directory.`);
        }

        const entryPoint = rootDir + exitPoint.slice(outDir.length).replace(/\.js$/, '.ts');
        fileMap.set(exitPoint, entryPoint);
    }

    console.log('\n== Transpiling ==');

    const buildOutput = await bun.build({
        entrypoints: Array.from(fileMap.values()),
        outdir: outDir,
    });

    for (const artifact of buildOutput.outputs) {
        const exitPoint = toRelativePath(artifact.path);
        const entryPoint = fileMap.get(exitPoint);
        if (!entryPoint) {
            throw new Error(`No entry point found for ${exitPoint}.`);
        }
        console.log(`${entryPoint} => ${exitPoint}`);
    }

    console.log('\n== Generating types ==');
    await bun.$`bun tsc`;
}

async function readPackageJsonExports(
    packageJsonFileName: string
): Promise<{ path: string; entrypoint: string }[]> {
    const text = await bun.file(packageJsonFileName).text();
    const json = JSON.parse(text);
    if (!json.exports || typeof json.exports !== 'object') {
        throw new Error(`Invalid package.json: ${packageJsonFileName}. Exports is missing.`);
    }

    const exports: { path: string; entrypoint: string }[] = [];
    for (const [path, entrypoint] of Object.entries(json.exports)) {
        if (typeof entrypoint !== 'string') {
            // TODO: handle other types of exports
            throw new Error(
                `Invalid export: '${path}' -> '${entrypoint}'. Right hand side must be a string.`
            );
        }

        exports.push({ path, entrypoint });
    }

    return exports;
}

async function readTsconfigCompilerOptions(tsConfigFileName: string): Promise<{
    rootDir?: string;
    outDir?: string;
}> {
    const textWithoutComments = (await bun.file(tsConfigFileName).text()).replace(
        /\/\/.*|\/\*[\s\S]*?\*\//g,
        ''
    );

    const json = JSON.parse(textWithoutComments) as Record<string, unknown>;
    if (!json.compilerOptions || typeof json.compilerOptions !== 'object') {
        throw new Error(
            `Invalid tsconfig: ${tsConfigFileName}. Must contain a compilerOptions object.`
        );
    }

    if ('rootDir' in json.compilerOptions && typeof json.compilerOptions.rootDir !== 'string') {
        throw new Error(
            `Invalid tsconfig: ${tsConfigFileName}. If rootDir is provided, it must be a string.`
        );
    }
    if ('outDir' in json.compilerOptions && typeof json.compilerOptions.outDir !== 'string') {
        throw new Error(
            `Invalid tsconfig: ${tsConfigFileName}. If outDir is provided, it must be a string.`
        );
    }

    return json.compilerOptions as never;
}

function toRelativePath(path: string): string {
    return nodePath.relative(process.cwd(), path);
}

main();
