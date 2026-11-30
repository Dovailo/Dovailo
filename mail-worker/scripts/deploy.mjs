#!/usr/bin/env node
/**
 * Dovailo 一键自动部署脚本：
 * 自动检测并创建缺失的 Cloudflare KV / D1 / R2 资源，写回 wrangler.toml 绑定后执行部署并自动初始化数据库。
 * 用法：pnpm --prefix mail-worker run deploy:auto
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerDir = path.resolve(__dirname, '..');
const configPath = path.join(workerDir, 'wrangler.toml');

function runWrangler(args, { allowFail = false } = {}) {
	const res = spawnSync('pnpm', ['exec', 'wrangler', ...args], {
		cwd: workerDir,
		encoding: 'utf8',
		stdio: ['inherit', 'pipe', 'pipe']
	});
	if (res.status !== 0 && !allowFail) {
		console.error(res.stdout || '');
		console.error(res.stderr || '');
		process.exit(res.status || 1);
	}
	return { ok: res.status === 0, stdout: res.stdout || '', stderr: res.stderr || '' };
}

function readToml() {
	return fs.readFileSync(configPath, 'utf8');
}

function parseName(toml) {
	const match = toml.match(/^\s*name\s*=\s*"([^"]+)"/m);
	return match ? match[1] : 'dovailo';
}

function parseJwtSecret(toml) {
	const match = toml.match(/^\s*jwt_secret\s*=\s*"([^"]+)"/m);
	return match ? match[1] : '';
}

function hasActiveBinding(toml, section, bindingName, idField) {
	const regex = new RegExp(`^\\[\\[${section}\\]\\][^\\[]*?^binding\\s*=\\s*"${bindingName}"[^\\[]*?^${idField}\\s*=\\s*"[^"]+"`, 'm');
	return regex.test(toml);
}

function ensureD1(toml, workerName) {
	if (hasActiveBinding(toml, 'd1_databases', 'db', 'database_id')) {
		console.log('✅ D1 binding "db" is already configured in wrangler.toml');
		return toml;
	}

	console.log(`🔍 Checking D1 database "${workerName}"...`);
	const listRes = runWrangler(['d1', 'list', '--json']);
	const list = JSON.parse(listRes.stdout || '[]');
	let db = list.find((item) => item.name === workerName);

	if (!db) {
		console.log(`⚠️ Creating D1 database "${workerName}"...`);
		runWrangler(['d1', 'create', workerName]);
		const refreshed = JSON.parse(runWrangler(['d1', 'list', '--json']).stdout || '[]');
		db = refreshed.find((item) => item.name === workerName);
	}

	if (!db?.uuid) {
		throw new Error(`Failed to resolve D1 database UUID for "${workerName}"`);
	}

	console.log(`✅ Binding D1 "${workerName}" (${db.uuid})`);
	const block = `[[d1_databases]]\nbinding = "db"\ndatabase_name = "${workerName}"\ndatabase_id = "${db.uuid}"`;
	if (/^\[\[d1_databases\]\]/m.test(toml)) {
		return toml.replace(/^\[\[d1_databases\]\][^\[]*?(?=\n\n|\n\[|$)/m, block);
	}
	if (/#\[\[d1_databases\]\]/.test(toml)) {
		return toml.replace(/#\[\[d1_databases\]\][\s\S]*?#database_id\s*=\s*"".*/m, block);
	}
	return `${toml}\n${block}\n`;
}

function ensureKV(toml, workerName) {
	if (hasActiveBinding(toml, 'kv_namespaces', 'kv', 'id')) {
		console.log('✅ KV binding "kv" is already configured in wrangler.toml');
		return toml;
	}

	console.log(`🔍 Checking KV namespace "${workerName}"...`);
	const listRes = runWrangler(['kv', 'namespace', 'list']);
	const list = JSON.parse(listRes.stdout || '[]');
	let ns = list.find((item) => item.title === workerName);

	if (!ns) {
		console.log(`⚠️ Creating KV namespace "${workerName}"...`);
		runWrangler(['kv', 'namespace', 'create', workerName]);
		const refreshed = JSON.parse(runWrangler(['kv', 'namespace', 'list']).stdout || '[]');
		ns = refreshed.find((item) => item.title === workerName);
	}

	if (!ns?.id) {
		throw new Error(`Failed to resolve KV namespace ID for "${workerName}"`);
	}

	console.log(`✅ Binding KV "${workerName}" (${ns.id})`);
	const block = `[[kv_namespaces]]\nbinding = "kv"\nid = "${ns.id}"`;
	if (/^\[\[kv_namespaces\]\]/m.test(toml)) {
		return toml.replace(/^\[\[kv_namespaces\]\][^\[]*?(?=\n\n|\n\[|$)/m, block);
	}
	if (/#\[\[kv_namespaces\]\]/.test(toml)) {
		return toml.replace(/#\[\[kv_namespaces\]\][\s\S]*?#id\s*=\s*"".*/m, block);
	}
	return `${toml}\n${block}\n`;
}

function ensureR2(toml, workerName) {
	if (process.env.DISABLE_R2 === 'true') {
		console.log('ℹ️ DISABLE_R2=true, skipping R2 binding');
		return toml;
	}
	if (hasActiveBinding(toml, 'r2_buckets', 'r2', 'bucket_name')) {
		console.log('✅ R2 binding "r2" is already configured in wrangler.toml');
		return toml;
	}

	const bucketName = workerName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');
	console.log(`🔍 Checking R2 bucket "${bucketName}"...`);
	const listRes = runWrangler(['r2', 'bucket', 'list'], { allowFail: true });
	if (!listRes.ok) {
		console.warn('⚠️ R2 is not enabled on this Cloudflare account; continuing without R2 (KV fallback).');
		return toml;
	}

	const exists = new RegExp(`(^|\\s)${bucketName}(\\s|$)`, 'm').test(listRes.stdout);
	if (!exists) {
		console.log(`⚠️ Creating R2 bucket "${bucketName}"...`);
		const createRes = runWrangler(['r2', 'bucket', 'create', bucketName], { allowFail: true });
		if (!createRes.ok) {
			console.warn(`⚠️ Failed to create R2 bucket "${bucketName}"; continuing without R2.`);
			return toml;
		}
	}

	console.log(`✅ Binding R2 "${bucketName}"`);
	const block = `[[r2_buckets]]\nbinding = "r2"\nbucket_name = "${bucketName}"\n`;
	if (/#\[\[r2_buckets\]\]/.test(toml)) {
		return toml.replace(/#\[\[r2_buckets\]\][\s\S]*?#bucket_name\s*=\s*"".*/m, block.trimEnd());
	}
	return `${toml}\n${block}`;
}

async function main() {
	let toml = readToml();
	const workerName = parseName(toml);
	console.log(`🚀 Starting automatic deployment for "${workerName}"...`);

	toml = ensureD1(toml, workerName);
	toml = ensureKV(toml, workerName);
	toml = ensureR2(toml, workerName);

	fs.writeFileSync(configPath, toml, 'utf8');
	console.log('📝 Updated wrangler.toml with resolved bindings.');

	console.log('🏗️ Deploying Worker via Wrangler...');
	const deployOutput = execFileSync('pnpm', ['exec', 'wrangler', 'deploy'], {
		cwd: workerDir,
		encoding: 'utf8',
		stdio: ['inherit', 'pipe', 'inherit']
	});
	process.stdout.write(deployOutput);

	const urlMatch = deployOutput.match(/https:\/\/[^\s]+\.workers\.dev/);
	const jwtSecret = parseJwtSecret(toml);
	if (urlMatch && jwtSecret) {
		const initUrl = `${urlMatch[0]}/api/init/${jwtSecret}`;
		console.log('♻️ Running database initialization / migration...');
		await new Promise((r) => setTimeout(r, 5000));
		try {
			const res = await fetch(initUrl);
			const text = await res.text();
			console.log(`✅ Init response (${res.status}): ${text}`);
		} catch (e) {
			console.warn('⚠️ Auto-init request failed; please visit /api/init/<jwt_secret> manually:', e.message);
		}
	}
}

main().catch((err) => {
	console.error('❌ Auto deploy failed:', err.message);
	process.exit(1);
});
