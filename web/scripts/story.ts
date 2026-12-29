/**
 * Command line of the story rules, for automation/stories.py and for hand edits:
 *   npm run story -- source <slug>         the summary as numbered plain text, for the writer
 *   npm run story -- check <slug> [file]   every fault of story.json, one a line; exit code 1 when there is one
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStory, sourceText, storyInput } from './data/story';

const root = resolve(fileURLToPath(import.meta.url), '../../..');
const [command, slug, file] = process.argv.slice(2);
if (!slug || (command !== 'source' && command !== 'check')) {
  console.error('usage: npm run story -- source|check <slug> [file]');
  process.exit(2);
}
const input = storyInput(root, slug);
if (command === 'source') process.stdout.write(sourceText(input));
else {
  let faults: string[];
  try {
    faults = checkStory(JSON.parse(readFileSync(file ?? join(root, 'summaries', slug, 'story.json'), 'utf8')), input);
  } catch (e) {
    faults = [`the file cannot be read as JSON: ${e instanceof Error ? e.message : String(e)}`];
  }
  if (faults.length) {
    console.log(faults.join('\n'));
    process.exitCode = 1;
  }
}
