import { ImageResponse } from 'next/og';
import { getProjectSummary } from '@/data/projectSummaries';
import { site } from '@/lib/seo';

export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url);
  const projectId = searchParams.get('project');
  const project = projectId ? getProjectSummary(projectId) : undefined;
  if (projectId && !project) return new Response('Project not found', { status: 404 });

  const [bold, medium] = await Promise.all(['bold', 'medium'].map((name) =>
    fetch(`${origin}/fonts/archivo-${name}.ttf`).then((response) => response.arrayBuffer())));

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#d9ddde', color: '#14171a', fontFamily: 'Archivo', fontWeight: 500 }}>
      {/* Satori needs PNG or JPEG, not WebP. */}
      <img src={`${origin}/robot/social.png`} alt="" width={720} height={720} style={{ position: 'absolute', right: -60, top: -20, opacity: project && project.id !== 'remote-ball' ? 0.25 : 1 }} />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: project ? 860 : 700, height: '100%', padding: '64px 0 56px 72px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: project ? 74 : 80, lineHeight: 1, fontWeight: 700, letterSpacing: -3 }}>{project?.shortTitle ?? site.name}</div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 32, color: '#454c51' }}>{project ? `A project by ${site.name}` : 'Electrical engineering at ETH Zürich'}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 26, color: '#b8290f' }}>samuelbaumgartner.ch</div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Archivo', data: bold, weight: 700 },
        { name: 'Archivo', data: medium, weight: 500 },
      ], 
      headers: { 'Cache-Control': 'public, max-age=86400' },
    },
  );
}
