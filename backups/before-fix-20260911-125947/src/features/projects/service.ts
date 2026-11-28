import { createProject } from "../../db/repositories/projects";
import { slugify } from "../../lib/slug";
import { generateId, nowIso } from "../../lib/utils";
import type { CreateProjectInput } from "./types";
import type { Db } from "../../db/client";
import type { Project } from "../../types/database";

export async function createProjectService(db: Db, input: CreateProjectInput): Promise<{ projectId: string }> {
  const projectId = generateId("prj");
  const slug = `${slugify(input.name)}-${generateId()}`;

  const project = await createProject(db, {
    id: projectId,
    workspaceId: input.workspaceId,
    name: input.name.trim(),
    slug,
    description: input.description?.trim() ?? null,
    createdAt: nowIso(),
    updatedAt: nowIso()
  } as Project);

  return { projectId: project.id };
}
