import assert from 'assert';
import { awake } from './keep-awake.mjs';

assert(awake(200, []), 'an answer');
assert(awake(401, { code: '42501' }), 'refused by Postgres: the database is up');
assert(awake(403, { code: '42501' }));
assert(!awake(401, { message: 'Invalid API key' }), 'refused by the gateway: says nothing about the database');
assert(!awake(540, null), 'paused project');
assert(!awake(503, { code: 'PGRST002' }), 'database not reachable');
assert(!awake(404, { code: 'PGRST205' }), 'the table is gone');
console.log('keep-awake: all checks passed');
