import { appendFileSync } from 'node:fs';

const payloadRaw = process.env.INPUT_PAYLOAD;
const outputPath = process.env.GITHUB_OUTPUT;

function fail(message) {
  throw new Error(message);
}

if (typeof payloadRaw !== 'string') fail('Invalid input');
if (typeof outputPath !== 'string' || outputPath.length === 0) fail('Invalid output');

let payload;
try {
  payload = JSON.parse(payloadRaw);
} catch {
  fail('Invalid JSON');
}

if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) fail('Invalid input object');

const records = payload.records;
const field = payload.field;

if (!Array.isArray(records)) fail('records must be an array');
if (typeof field !== 'string' || field.length === 0) fail('field must be a non-empty string');

let missing = 0;
let nulls = 0;
let present = 0;

for (let i = 0; i < records.length; i++) {
  const rec = records[i];
  if (rec === null || typeof rec !== 'object' || Array.isArray(rec)) fail('records must contain plain objects');
  if (Object.getPrototypeOf(rec) !== Object.prototype) fail('records must contain plain objects');

  if (Object.prototype.hasOwnProperty.call(rec, field)) {
    present++;
    if (rec[field] === null) nulls++;
  } else {
    missing++;
  }
}

const result = { missing, nulls, present, total: records.length };
appendFileSync(outputPath, `result=${JSON.stringify(result)}\n`);