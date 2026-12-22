import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const groups = [
  { title: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS'] },
  { title: 'Backend', items: ['Node.js', 'PHP', 'Laravel', 'Java'] },
  { title: 'Mobile', items: ['React Native', 'Expo'] },
  { title: 'Data & Cloud', items: ['MySQL', 'Supabase', 'Firebase'] },
  { title: 'Tools & Deployment', items: ['Git', 'GitHub', 'VS Code', 'Laravel Herd', 'cPanel'] },
];

export default function TechStack() {
  return (
    <section id="stack" className="py-24 md:py-32 border-t border-line scroll-mt-20">
      <SectionHeading
        eyebrow="Stack"
        title="Tools &amp; technologies"
        description="The languages, frameworks, and tools I use to build and ship projects."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group, i) => (
          <Reveal
            key={group.title}
            delay={(i % 3) * 0.08}
            className="border border-line rounded-2xl p-6 bg-panel/40 hover:border-accent/40 transition-colors"
          >
            <h3 className="text-sm font-semibold text-off mb-4">{group.title}</h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="px-3 py-1.5 border border-line rounded-full text-sm text-off bg-ink/40"
                >
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
