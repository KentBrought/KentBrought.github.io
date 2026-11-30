import ShortsGallery from './ShortsGallery';

const kayberClips = [
  { id: 'FD-8FkM10nE', title: 'Reading Funny KayBer Replies (Part 3)' },
  { id: 'hIzHM4TTSVQ', title: 'These Icebreakers Make New Friends Fast' },
  { id: 'TXSIQ2WkQCk', title: 'Funniest KayBer Posts' },
  { id: 'aDT5daF7EFk', title: 'Keeping KayBer Conversations Clean' },
  { id: 'g2l7gVKx7aM', title: 'Getting Started With KayBer' },
];

const links = [
  ['Website', 'https://kayber.com/'],
  ['App Store', 'https://apps.apple.com/us/app/kayber/id6670231752'],
  ['Google Play', 'https://play.google.com/store/apps/details?id=com.kaybermobile'],
];

export default function KayBerArchive() {
  return (
    <article className="project-item kayber-archive" id="kayber" aria-labelledby="kayber-heading">
      <div className="kayber-story">
        <header className="archive-heading">
          <img className="kayber-logo" src="/kayber_logo.webp" alt="" loading="lazy" />
          <div><div className="item-meta">May 2024 – Mar 2026</div><h3 id="kayber-heading">KayBer</h3></div>
        </header>
        <p className="kayber-description">I built a social board where anyone could open a thread and join the conversation anonymously. The web and mobile apps shared live replies through Supabase.</p>
        <nav className="project-links kayber-links" aria-label="KayBer links">
          {links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a>)}
        </nav>
      </div>
      <img className="kayber-screen" src="/kayber_screenshot.webp" alt="KayBer’s discussion feed on the web" loading="lazy" />
      <ShortsGallery heading="Promotional videos" project="kayber" clips={kayberClips} links={
        <nav className="project-links kayber-links" aria-label="KayBer channels">
          <a href="https://www.youtube.com/@KayBerOfficial" target="_blank" rel="noreferrer">YouTube</a>
          <a href="https://www.tiktok.com/@kayberofficial" target="_blank" rel="noreferrer">TikTok</a>
        </nav>
      } />
      <section className="kayber-offshoot" aria-labelledby="yapclap-title">
        <div>
          <p className="collection-label">KayBer spin-off</p>
          <h4 className="branch-heading" id="yapclap-title"><img src="/yapclap_logo.webp" alt="" loading="lazy" />YapClap</h4>
          <p className="item-meta">Jun 2025 – Dec 2025</p>
          <p>KayBer users wanted both the anonymous discussion board and a way to meet people face to face. We gave video chat its own home in YapClap so people could choose either experience.</p>
          <p>I built the matching and video calls with WebRTC, React, React Native, and Socket.IO, with TURN/STUN fallback. On-device moderation used YOLOv8 and a custom classifier to block explicit content before transmission.</p>
          <nav className="project-links" aria-label="YapClap links">
            <a href="https://web.archive.org/web/20251212051322/https://yapclap.com/" target="_blank" rel="noreferrer">View archive</a>
            <a href="https://www.youtube.com/@YapClapSocial" target="_blank" rel="noreferrer">YouTube</a>
          </nav>
        </div>
        <img className="yapclap-screen" width="1433" height="1098" src="/yapclap_screenshot.webp" alt="YapClap video-chat interface" loading="lazy" />
      </section>
    </article>
  );
}
