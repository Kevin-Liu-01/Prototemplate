'use client';

import type { ReactNode } from 'react';

import Plate from '../Plate';

import '../demos.css';

/**
 * A blog figure on its docs plate: the stage takes the figure's height on
 * an ink ground, since every figure keeps the article graphics' dark palette
 * in both themes, and the corner names the element a post writes.
 */
export default function FigurePlate({ tag, label, children }: { tag: string; label: string; children: ReactNode }) {
  return (
    <Plate fit night moves stageClassName='dmo-post-figure' tag={tag} label={label}>
      {children}
    </Plate>
  );
}
