import { WorkspaceShell } from "@/layouts/workspace-shell";

export const metadata = { title: "AI Workspace" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
