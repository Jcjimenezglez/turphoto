export function seoExampleImageAlts(example: {
  title: string;
  alt?: string;
  beforeAlt?: string;
  afterAlt?: string;
}): { beforeAlt: string; afterAlt: string } {
  const base = example.alt?.trim() || example.title;
  return {
    beforeAlt: example.beforeAlt?.trim() || `Before: ${base}`,
    afterAlt: example.afterAlt?.trim() || `After: ${base}`,
  };
}
