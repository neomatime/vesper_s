import type { ReactNode } from 'react';

/** Re-mounts per navigation: a short, restrained entrance for page content. */
export default function Template({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="vs-rise">{children}</div>;
}
