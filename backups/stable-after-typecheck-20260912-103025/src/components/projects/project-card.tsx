import { Card } from "../ui/card";

interface ProjectCardProps {
  name: string;
  description?: string | null;
}

export function ProjectCard({ name, description }: ProjectCardProps) {
  return (
    <Card>
      <h3 className="text-base font-semibold text-white">{name}</h3>
      {description && (
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      )}
      <button className="mt-3 text-sm font-semibold text-blue-400 hover:text-blue-300">
        Open project
      </button>
    </Card>
  );
}
