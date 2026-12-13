import { parse } from 'yaml';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import type { ZodType } from 'zod';
import * as schemas from '../content.config';

// Only approved collections enter the static renderer. No client content registry.
const entries = import.meta.glob('../content/{domains,technology,applications}/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
async function read<T extends { order: number; slug: string }>(
  section: string,
  schema: ZodType<T>
) {
  const group = Object.entries(entries).filter(([file]) => file.includes('/' + section + '/'));
  const items = await Promise.all(
    group.map(async ([file, text]) => {
      const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
      if (!match) throw new Error('Missing front matter in ' + file);
      const data = schema.parse(parse(match[1]));
      if (!/^[a-z0-9-]+$/.test(data.slug) || !file.endsWith('/' + data.slug + '.mdx'))
        throw new Error('Invalid slug in ' + file);
      const { default: Body } = await evaluate(match[2], runtime);
      return { ...data, Body, path: '/' + section + '/' + data.slug };
    })
  );
  return items.sort((a, b) => a.order - b.order);
}
export const [domains, technology, applications] = await Promise.all([
  read('domains', schemas.domains),
  read('technology', schemas.technology),
  read('applications', schemas.applications),
]);
