import type { ReactNode } from 'react';

/** Re-mounts per navigation so only the form area animates when switching tabs. */
export default function Template({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="vs-rise">{children}</div>;
}
