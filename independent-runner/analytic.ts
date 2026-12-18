// Node 24+. Reads one aggregate request from stdin. No React, file writes, or HTTP.
import { MAX_BYTES } from '../src/features/toolbox/sample-sizer/scientific-core/contracts.ts';
import { parseRequest } from '../src/features/toolbox/sample-sizer/scientific-core/parseRequest.ts';
import { execute } from '../src/features/toolbox/sample-sizer/scientific-core/execute.ts';

async function readInput(): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return parseRequest(Buffer.concat(chunks));
}
const record = await execute(await readInput());
process.stdout.write(JSON.stringify(record) + '\n');
if (!record.specification) process.exitCode = 1;
