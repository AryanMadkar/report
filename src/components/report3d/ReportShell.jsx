'use client';

import dynamic from 'next/dynamic';

const Report3DExperience = dynamic(() => import('./Report3DExperience'), {
  ssr: false,
  loading: () => <div className="h-screen w-screen bg-[#020205]" />,
});

export default function ReportShell() {
  return <Report3DExperience />;
}
