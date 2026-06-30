#!/usr/bin/env node

/**
 * pick-car — npx installer
 *
 * Auto-detects the active AI CLI tool and installs the pick-car skill
 * to the correct directory.
 *
 * Usage:  npx pick-car
 *         npx pick-car --claude   (force Claude Code)
 *         npx pick-car --codex    (force Codex)
 *         npx pick-car --openclaw (force OpenClaw)
 */

import { existsSync, mkdirSync, symlinkSync, unlinkSync, readlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { platform, homedir } from 'node:os';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');
const SKILL_SRC = PROJECT_ROOT;
const SKILL_NAME = 'pick-car';

const TARGETS = [
  {
    id: 'claude',
    label: 'Claude Code',
    dir: join(homedir(), '.claude', 'skills'),
    check: () => existsSync(join(homedir(), '.claude')),
    hint: 'mkdir -p ~/.claude/skills',
  },
  {
    id: 'codex',
    label: 'Codex',
    dir: join(homedir(), '.agents', 'skills'),
    check: () => existsSync(join(homedir(), '.agents')),
    hint: 'mkdir -p ~/.agents/skills',
  },
  {
    id: 'codex-alt',
    label: 'Codex (alt)',
    dir: join(homedir(), '.codex', 'skills'),
    check: () => existsSync(join(homedir(), '.codex')),
    hint: 'mkdir -p ~/.codex/skills',
  },
  {
    id: 'openclaw',
    label: 'OpenClaw',
    // OpenClaw manages its own directory, we delegate to its CLI
    cli: true,
    installCmd: `openclaw skill add "${SKILL_SRC}"`,
    check: () => {
      try { execSync('which openclaw', { stdio: 'ignore' }); return true; }
      catch { return false; }
    },
    hint: 'npm install -g openclaw',
  },
];

function printBanner() {
  console.log('');
  console.log('  ╭──────────────────────────╮');
  console.log('  │        pick-car          │');
  console.log('  │   AI car buying skill    │');
  console.log('  ╰──────────────────────────╯');
  console.log('');
}

function printDone(targetLabel, dir) {
  console.log(`  ✅  Installed to ${targetLabel}`);
  if (dir) console.log(`     ${dir}/${SKILL_NAME}`);
  console.log('');
  console.log('  Now open your AI CLI and try:');
  console.log('    "帮我选辆车，预算15万，纯电SUV"');
  console.log('    "对比海狮06EV和宋PLUS EV"');
  console.log('');
}

function printAlreadyInstalled(targetLabel, dir) {
  console.log(`  ℹ️   ${SKILL_NAME} already linked in ${targetLabel}`);
  console.log(`     ${dir}/${SKILL_NAME}`);
  console.log('  Use --force to reinstall.');
  console.log('');
}

function printSkipped(targetLabel, reason) {
  console.log(`  ⏭️   ${targetLabel}: ${reason}`);
}

function installSymlink(targetDir) {
  const linkPath = join(targetDir, SKILL_NAME);

  // Check if already installed
  if (existsSync(linkPath)) {
    try {
      const currentTarget = readlinkSync(linkPath);
      if (currentTarget === SKILL_SRC) {
        return { status: 'already' };
      }
    } catch {
      // not a symlink or can't read
    }
  }

  // Ensure parent dir exists
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  // Remove existing file/dir/symlink if any
  if (existsSync(linkPath)) {
    unlinkSync(linkPath);
  }

  symlinkSync(SKILL_SRC, linkPath);
  return { status: 'installed' };
}

function installViaOpenClaw() {
  try {
    execSync(`openclaw skill add "${SKILL_SRC}"`, { stdio: 'inherit' });
    return { status: 'installed' };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function validateSkillFiles() {
  const required = [
    join(SKILL_SRC, 'SKILL.md'),
    join(SKILL_SRC, 'sub-skills'),
    join(SKILL_SRC, 'knowledge'),
  ];
  const missing = required.filter(p => !existsSync(p));
  if (missing.length > 0) {
    console.error(`  ❌  Missing required files in skill:`);
    missing.forEach(p => console.error(`      ${p}`));
    return false;
  }
  return true;
}

async function main() {
  printBanner();

  // Validate skill files
  if (!validateSkillFiles()) {
    console.error('  Skill files are incomplete. Reinstall from npm or check the source.');
    process.exit(1);
  }

  const args = process.argv.slice(2);
  const forceFlag = args.includes('--force');
  const forceTarget = args.find(a => a.startsWith('--'));
  const forcedIds = {
    '--claude': 'claude',
    '--codex': 'codex',
    '--openclaw': 'openclaw',
  };

  let targetsToTry;

  if (forceTarget && forcedIds[forceTarget]) {
    // Install to specific target only
    targetsToTry = TARGETS.filter(t => t.id === forcedIds[forceTarget]);
    if (targetsToTry.length === 0) {
      console.error(`  ❌  Unknown target: ${forceTarget}`);
      console.error('      Available: --claude, --codex, --openclaw');
      process.exit(1);
    }
  } else {
    // Auto-detect: try all targets in order
    targetsToTry = TARGETS;
  }

  let installed = false;

  for (const target of targetsToTry) {
    if (target.cli) {
      // OpenClaw-style
      if (target.check()) {
        if (forceFlag) {
          try { execSync(`openclaw skill remove "${SKILL_NAME}" 2>/dev/null`, { stdio: 'ignore' }); } catch {}
        }
        console.log(`  📦  Installing via ${target.label}...`);
        const result = installViaOpenClaw();
        if (result.status === 'installed') {
          printDone(target.label);
          installed = true;
        } else {
          printSkipped(target.label, `install failed: ${result.message}`);
        }
      } else {
        printSkipped(target.label, `${target.label} CLI not found. ${target.hint}`);
      }
    } else {
      // Symlink targets
      if (target.check() || forceFlag) {
        console.log(`  📦  Installing to ${target.label}...`);
        const result = installSymlink(target.dir);
        if (result.status === 'already') {
          printAlreadyInstalled(target.label, target.dir);
          if (!forceFlag) {
            installed = true;
            continue;
          }
          // force reinstall
          installSymlink(target.dir);
          printDone(target.label, target.dir);
          installed = true;
        } else {
          printDone(target.label, target.dir);
          installed = true;
        }
      } else {
        printSkipped(target.label, `not found. ${target.hint}`);
      }
    }
  }

  if (!installed) {
    console.log('');
    console.log('  ⚠️   No supported AI CLI tool detected.');
    console.log('  You can manually install:');
    console.log('');
    console.log(`    # Claude Code`);
    console.log(`    mkdir -p ~/.claude/skills`);
    console.log(`    ln -sf "${SKILL_SRC}" ~/.claude/skills/${SKILL_NAME}`);
    console.log('');
    console.log(`    # Codex`);
    console.log(`    mkdir -p ~/.agents/skills`);
    console.log(`    ln -sf "${SKILL_SRC}" ~/.agents/skills/${SKILL_NAME}`);
    console.log('');
    console.log(`    # OpenClaw`);
    console.log(`    openclaw skill add "${SKILL_SRC}"`);
    console.log('');
    process.exit(1);
  }
}

main().catch(e => {
  console.error('  ❌  Installation failed:', e.message);
  process.exit(1);
});
