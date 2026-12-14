export const labAnchors = {
 noctyrax:'soc-lab',
 evinexus:'evidence-lab',
 scanchain:'scan-lab',
 worksync:'worksync-lab',
 fras:'fras-lab',
 'aws-investigation':'cloud-lab',
 'insider-threat':'forensic-lab',
} as const;

export type ProjectSlug=keyof typeof labAnchors;

export function demonstrationPath(slug:ProjectSlug){
 return `/projects/${slug}#${labAnchors[slug]}`;
}
