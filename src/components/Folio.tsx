import { Landscape } from './Cinema';

type Still = [string, string, string, string, string, 'ivory' | 'ink', string];
// Each editorial plate pairs a scene, a composition, a line break and a short
// observation. Keep the technical detail in the neighbouring chapter text.
const stills: Record<string, Still> = {
  '/domains/land': [
    'land',
    'ridge',
    'Uneven ground',
    'changes the plan.',
    'A wheel can lose its grip in the length of a hand.',
    'ivory',
    '01 / Land',
  ],
  '/domains/sky': [
    'sky',
    'lift',
    'The wind',
    'has a say.',
    'From above, the same valley can look different in seconds.',
    'ivory',
    '02 / Sky',
  ],
  '/domains/water': [
    'water',
    'depth',
    'How far',
    'does light go?',
    'In a cloud of silt, the horizon can disappear.',
    'ink',
    '03 / Water',
  ],
  '/domains/space': [
    'space',
    'eclipse',
    'A reply takes',
    'time.',
    'Some decisions have to happen before an answer can arrive from Earth.',
    'ink',
    '04 / Space',
  ],
  '/domains/underground': [
    'underground',
    'rift',
    'Beyond',
    'daylight.',
    'At the next bend, the last patch of sky slips out of view.',
    'ink',
    '05 / Underground',
  ],
  '/technology/autonomy': [
    'sky',
    'fork',
    'When should',
    'a robot stop?',
    'A safe route can change while a machine is still moving.',
    'ivory',
    'Autonomy',
  ],
  '/technology/robotics': [
    'land',
    'drum',
    'Where rubber',
    'meets rock.',
    'A slope becomes a question of grip, weight and balance.',
    'ink',
    'Robotics',
  ],
  '/technology/intelligence': [
    'space',
    'iris',
    'What’s',
    'missing?',
    'A machine needs to recognise the limits of its own view.',
    'ivory',
    'Intelligence',
  ],
  '/technology/simulation': [
    'water',
    'echo',
    'Same path.',
    'Different rain.',
    'Change one condition and compare the two journeys.',
    'ink',
    'Simulation',
  ],
  '/applications/defence-and-security': [
    'land',
    'dawn',
    'Who takes',
    'the first step?',
    'We want people to be able to assess a crossing from safer ground.',
    'ink',
    'Defence and Security',
  ],
  '/applications/industrial-logistics': [
    'underground',
    'terrace',
    'Beyond the',
    'factory floor.',
    'A short journey can cross three different surfaces.',
    'ivory',
    'Industrial Logistics',
  ],
  '/applications/infrastructure': [
    'water',
    'arch',
    'Under',
    'the span.',
    'The hardest part of an inspection can be getting a clear view.',
    'ivory',
    'Infrastructure',
  ],
  '/applications/emergency-response': [
    'sky',
    'beacon',
    'Every minute',
    'matters.',
    'After a storm, even a familiar route can be uncertain.',
    'ink',
    'Emergency Response',
  ],
  '/technology': [
    'underground',
    'fold',
    'One step,',
    'four disciplines.',
    'A single movement brings perception, judgement, mechanics and testing together.',
    'ink',
    'Technology',
  ],
  '/research': [
    'land',
    'proof',
    'Change one',
    'condition.',
    'If the ground gets softer, where does the journey first change?',
    'ivory',
    'Research',
  ],
  '/applications': [
    'sky',
    'horizon',
    'Who could',
    'it help?',
    'Our first questions come from people who work in dangerous places.',
    'ink',
    'Applications',
  ],
  '/company': [
    'land',
    'distance',
    'Closer to',
    'home.',
    'Our first research questions start on the ground beneath our feet.',
    'ink',
    'Company',
  ],
  '/company/principles': [
    'water',
    'balance',
    'A person',
    'decides.',
    'The authority to stop must stay within reach.',
    'ink',
    'Principles',
  ],
  '/company/our-story': [
    'space',
    'flare',
    'What',
    'more?',
    'The question inside our name.',
    'ink',
    'Our Story',
  ],
};
export function Folio({ path }: { path: string }) {
  const entry = stills[path];
  if (!entry) return null;
  const [kind, design, opening, close, observation, tone, label] = entry;
  const artwork =
    path.startsWith('/technology') || path.startsWith('/applications')
      ? path.split('/').at(-1)!
      : kind;
  const surface = tone === 'ink' ? 'dark' : 'light';
  return (
    <section
      className={'folio folio-' + design}
      data-photo={kind}
      data-surface={surface}
      data-header-surface={surface}
    >
      <div className="folio-print" aria-hidden="true">
        <Landscape kind={artwork} />
        {design === 'flare' && (
          <img
            className="folio-flare"
            src="/brand/inkaa-icon-ivory.svg"
            width="240"
            height="240"
            loading="lazy"
            alt=""
          />
        )}
      </div>
      <div className="folio-type">
        <div className="folio-label">{label}</div>
        <h2 className="folio-title">
          <span>{opening}</span> <em>{close}</em>
        </h2>
        <p>{observation}</p>
      </div>
    </section>
  );
}
