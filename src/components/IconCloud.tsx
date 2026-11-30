import React from 'react';
import { useReducedMotion } from 'framer-motion';
import { Cloud, renderSimpleIcon, fetchSimpleIcons, SimpleIcon } from 'react-icon-cloud';
import { siApachespark, siClaude, siDatabricks, siGooglegemini } from 'simple-icons';
import { skillToSlug } from '../constants/skills';

const dataAndAiIcons: SimpleIcon[] = [
  { ...siDatabricks, title: 'Databricks for Data Engineering' },
  { ...siApachespark, title: 'PySpark' },
  {
    slug: 'powerbi',
    title: 'Microsoft Power BI',
    hex: 'F2C811',
    path: 'M3 15h4v6H3zM10 10h4v11h-4zM17 4h4v17h-4z',
  },
  { ...siGooglegemini, title: 'Gemini Enterprise development' },
  { ...siClaude, title: 'Claude and generative AI' },
];

const skillSlugs = Object.values(skillToSlug);

const IconCloudComponent: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [existingIcons, setExistingIcons] = React.useState<Record<string, SimpleIcon>>({});

  React.useEffect(() => {
    fetchSimpleIcons({ slugs: skillSlugs }).then(({ simpleIcons }) => setExistingIcons(simpleIcons));
  }, []);

  const icons = [...Object.values(existingIcons), ...dataAndAiIcons].map((icon) =>
    renderSimpleIcon({
      icon,
      size: 42,
      aProps: { onClick: (event) => event.preventDefault() },
    })
  );

  return (
    <div className="flex items-center justify-center w-full h-full min-h-[300px] md:min-h-[500px]">
      {reducedMotion ? (
        <div className="flex max-w-md flex-wrap justify-center gap-5" role="group" aria-label="Skill icons">{icons}</div>
      ) : (
        <Cloud
          containerProps={{
            style: {
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%',
              paddingTop: 20,
            },
          }}
          options={{
            reverse: true,
            depth: 1,
            wheelZoom: false,
            imageScale: 2,
            activeCursor: 'default',
            tooltip: 'native',
            initial: [0.1, -0.1],
            clickToFront: 500,
            tooltipDelay: 0,
            outlineColour: '#0000',
            maxSpeed: 0.04,
            minSpeed: 0.02,
          }}
        >
          {icons}
        </Cloud>
      )}
    </div>
  );
};

export default IconCloudComponent;

