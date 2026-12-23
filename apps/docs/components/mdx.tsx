import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Preview } from './Preview';
import { PropsTable } from './PropsTable';
import { CodeBlock } from './CodeBlock';
import { IconGallery } from './IconGallery';
import { ComponentGallery } from './ComponentGallery';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Preview,
    PropsTable,
    CodeBlock,
    IconGallery,
    ComponentGallery,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
