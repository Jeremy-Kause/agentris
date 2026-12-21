import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const targetDirs = ['src', 'prisma', 'scripts', 'test']
const extensions = new Set(['.js', '.mjs'])

function collectFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectFiles(fullPath, out)
    } else if (entry.isFile() && extensions.has(path.extname(entry.name))) {
      out.push(fullPath)
    }
  }
  return out
}

const files = targetDirs.flatMap((dir) => collectFiles(path.join(serverRoot, dir))).sort()

for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', file], { cwd: serverRoot, stdio: 'inherit' })
  } catch {
    console.error(`Syntax check failed: ${path.relative(serverRoot, file)}`)
    process.exit(1)
  }
}

console.log(`Syntax check passed (${files.length} files).`)

const prismaBin = path.join(serverRoot, 'node_modules', 'prisma', 'build', 'index.js')
const prismaEnv = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://lint:lint@localhost:5432/lint',
}

const prismaResult = existsSync(prismaBin)
  ? spawnSync(process.execPath, [prismaBin, 'validate'], {
      cwd: serverRoot,
      stdio: 'inherit',
      env: prismaEnv,
    })
  : process.platform === 'win32'
    ? spawnSync('npx prisma validate', {
        cwd: serverRoot,
        stdio: 'inherit',
        shell: true,
        env: prismaEnv,
      })
    : spawnSync('npx', ['prisma', 'validate'], {
        cwd: serverRoot,
        stdio: 'inherit',
        env: prismaEnv,
      })

if (prismaResult.error) {
  console.error(`Failed to run prisma validate: ${prismaResult.error.message}`)
  process.exit(1)
}

if (prismaResult.status !== 0) {
  process.exit(prismaResult.status ?? 1)
}

console.log(`Lint passed: ${files.length} JS/MJS files valid, Prisma schema valid.`)
