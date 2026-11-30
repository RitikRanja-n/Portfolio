import React from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

type DetailsDisclosureProps = React.PropsWithChildren<{ title: string }>;

const DetailsDisclosure: React.FC<DetailsDisclosureProps> = ({ title, children }) => (
  <details className="relative z-10 group/disclosure">
    <summary className="flex w-fit list-none cursor-pointer items-center gap-2 rounded-lg border border-secondary/20 bg-secondary/10 px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-secondary/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary [&::-webkit-details-marker]:hidden">
      <span className="group-open/disclosure:hidden">Show details</span>
      <span className="hidden group-open/disclosure:inline">Hide details</span>
      <span className="sr-only"> for {title}</span>
      <ChevronDownIcon aria-hidden="true" className="h-4 w-4 transition-transform group-open/disclosure:rotate-180 motion-reduce:transition-none" />
    </summary>
    <div className="mt-4 border-t border-white/10 pt-4">
      {children}
    </div>
  </details>
);

export default DetailsDisclosure;
