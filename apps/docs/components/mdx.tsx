import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Preview } from './Preview';
import { Compare } from './Compare';
import { PropsTable } from './PropsTable';
import { CodeBlock } from './CodeBlock';
import { IconGallery } from './IconGallery';
import { ComponentGallery } from './ComponentGallery';
import { Since } from './Since';
import { PictureCard, PictureCards } from './PictureCards';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Preview,
    Compare,
    PropsTable,
    CodeBlock,
    IconGallery,
    ComponentGallery,
    PictureCard,
    PictureCards,
    Since,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
