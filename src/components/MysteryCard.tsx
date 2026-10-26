import { Mystery, MysteryGroup } from '../data/mysteries';

interface MysteryCardProps {
  mystery: Mystery;
  group: MysteryGroup;
  mysteryNumber: number;
  dark: boolean;
}

export default function MysteryCard({ mystery, group, mysteryNumber, dark }: MysteryCardProps) {
  const accentColor = group.color;

  return (
    <div
      className="rounded-3xl p-6 text-center mx-auto w-full max-w-md"
      style={{
        background: dark
          ? `linear-gradient(135deg, rgba(30,20,70,0.9) 0%, rgba(50,30,90,0.9) 100%)`
          : `linear-gradient(135deg, rgba(255,248,220,0.95) 0%, rgba(240,230,200,0.95) 100%)`,
        border: `2px solid ${accentColor}40`,
        boxShadow: `0 4px 32px ${accentColor}20`,
      }}
    >
      <div
        className="inline-flex items-center justify-center w-12 h-12 rounded-full text-white font-bold text-xl mb-4"
        style={{ backgroundColor: accentColor }}
      >
        {mysteryNumber}
      </div>

      <p
        className="text-sm font-semibold tracking-widest uppercase mb-2"
        style={{ color: accentColor }}
      >
        {group.title}
      </p>

      <h2
        className="text-2xl font-bold mb-4 leading-tight"
        style={{ color: dark ? '#f5f0e8' : '#2d1a4a' }}
      >
        {mystery.name}
      </h2>

      <div
        className="h-px w-16 mx-auto mb-4 rounded"
        style={{ backgroundColor: accentColor }}
      />

      <p
        className="text-lg leading-relaxed italic"
        style={{ color: dark ? '#c9b8e8' : '#5a3a7a' }}
      >
        {mystery.reflection}
      </p>
    </div>
  );
}
