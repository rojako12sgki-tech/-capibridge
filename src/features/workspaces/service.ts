import { createWorkspace, createWorkspaceMember } from "../../db/repositories/workspaces";
import { slugify } from "../../lib/slug";
import { generateId, nowIso } from "../../lib/utils";
import type { CreateWorkspaceInput } from "./types";
import type { Db } from "../../db/client";
import type { Workspace, WorkspaceMember } from "../../types/database";

export async function createWorkspaceService(db: Db, input: CreateWorkspaceInput): Promise<{ workspaceId: string }> {
  const workspaceId = generateId("ws");
  const slug = `${slugify(input.name)}-${generateId()}`;

  const workspace = await createWorkspace(db, {
    id: workspaceId,
    name: input.name.trim(),
    slug,
    ownerId: input.ownerId,
    createdAt: nowIso(),
    updatedAt: nowIso()
  } as Workspace);

  await createWorkspaceMember(db, {
    workspaceId: workspace.id,
    userId: input.ownerId,
    role: "owner",
    createdAt: nowIso(),
    updatedAt: nowIso()
  } as WorkspaceMember);

  return { workspaceId: workspace.id };
}
