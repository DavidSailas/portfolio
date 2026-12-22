import Reveal from './Reveal';

const items = [
  { value: 'Developer & IT Support', label: 'JMS One IT' },
  { value: '2 systems', label: 'Ticketing platforms deployed' },
  { value: '526 hours', label: 'On-the-job training completed' },
  { value: 'BS Information Technology', label: 'St. Cecilia’s College, 2026' },
];

/** A quick, factual summary right under the hero. */
export default function Highlights() {
  return (
    <section aria-label="Highlights" className="border-t border-line bg-panel/40">
      <div className="mx-auto grid max-w-6xl grid-cols-2 px-6 md:px-8 lg:grid-cols-4">
        {items.map((item, i) => (
          <Reveal
            key={item.value}
            delay={i * 0.07}
            y={14}
            className={`py-8 pr-4 lg:px-8 lg:first:pl-0 lg:last:pr-0 ${i > 0 ? 'lg:border-l lg:border-line' : ''} ${
              i % 2 === 1 ? 'pl-4 border-l border-line lg:pl-8' : ''
            } ${i >= 2 ? 'border-t border-line lg:border-t-0' : ''}`}
          >
            <p className="font-display text-lg font-semibold leading-snug tracking-tight text-off md:text-xl">{item.value}</p>
            <p className="mt-1.5 text-sm text-muted">{item.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
