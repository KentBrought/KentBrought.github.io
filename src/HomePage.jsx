import { useEffect, useRef, useState } from 'react';
import './home.css';
import ZenithArchive from './ZenithArchive';
import ArtifactFeature from './ArtifactFeature';

import KayBerArchive from './KayBerArchive';
import './portfolio-stories.css';

function ViewportVideo({ src, label }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const setPlayback = (shouldPlay) => {
      if (shouldPlay && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };

    if (!('IntersectionObserver' in window)) {
      setPlayback(true);
      return undefined;
    }

    let isNearViewport = false;
    const observer = new IntersectionObserver(([entry]) => {
      isNearViewport = entry.isIntersecting;
      setPlayback(isNearViewport);
    }, { rootMargin: '240px 0px', threshold: 0.01 });
    const handleVisibility = () => setPlayback(isNearViewport);

    observer.observe(video);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      video.pause();
    };
  }, []);

  return (
    <video ref={videoRef} src={src} aria-label={label} muted loop playsInline preload="none" />
  );
}

function TimelineMediaPair({ logo, logoAlt, screenshot, screenshotAlt, reverse = false, logoOutlined = false, logoLarge = false, logoIntense = false }) {
  const screenshotIsVideo = /\.(webm|mp4)$/i.test(screenshot);

  return (
    <div className={`item-media-pair${reverse ? ' item-media-pair--reverse' : ''}`}>
      <div className={`item-media-pair__logo${logoOutlined ? ' item-media-pair__logo--outlined' : ''}${logoLarge ? ' item-media-pair__logo--large' : ''}${logoIntense ? ' item-media-pair__logo--intense' : ''}`}>
        <img src={logo} alt={logoAlt} loading="lazy" decoding="async" />
      </div>
      <div className="item-media-pair__screenshot">
        {screenshotIsVideo ? (
          <ViewportVideo src={screenshot} label={screenshotAlt} />
        ) : (
          <img src={screenshot} alt={screenshotAlt} loading="lazy" decoding="async" />
        )}
      </div>
    </div>
  );
}

const headerName = 'KENT BROUGHT';
const surnameStart = headerName.indexOf(' ') + 1;
const nameEffects = ['silver', 'letters', 'words', 'amber'];

function drawNameEffect(remaining, previous) {
  const pool = remaining.length ? remaining : nameEffects;
  const choices = pool.filter(effect => effect !== previous);
  const effect = choices[Math.floor(Math.random() * choices.length)];
  return { effect, remaining: pool.filter(candidate => candidate !== effect) };
}

function HeaderNameHighlight() {
  const [{ effect, remaining }, setPass] = useState(() => drawNameEffect(nameEffects));
  const pauseTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(pauseTimer.current), []);

  function queueNextEffect(event) {
    // The sweep and pulse finish on the wordmark. Text highlights finish on its last letter.
    if (event.target !== event.currentTarget && event.target !== event.currentTarget.lastElementChild) return;

    const pauseMs = 4000 + Math.random() * 4000;
    pauseTimer.current = window.setTimeout(() => {
      setPass(drawNameEffect(remaining, effect));
    }, pauseMs);
  }

  return (
    <span className="site-header__wordmark" aria-hidden="true" data-name={headerName}
      data-effect={effect} onAnimationEnd={queueNextEffect}>
      {Array.from(headerName, (letter, index) => letter === ' ' ? ' ' : (
        <span key={index} className="site-header__letter"
          style={{ '--letter-index': index, '--word-index': index < surnameStart ? 0 : 1 }}>{letter}</span>
      ))}
    </span>
  );
}

export default function HomePage() {
  const [hasScrolled, setHasScrolled] = useState(false);
  const [nameReplay, setNameReplay] = useState(0);

  useEffect(() => {
    const updateHeader = () => setHasScrolled(window.scrollY > 16);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useEffect(() => {
    const revealTargets = document.querySelectorAll('.timeline-era, .experience-item, .project-item');
    const backdropTargets = document.querySelectorAll('.section-backdrop, .award-backdrop');
    const firstItems = new Set(
      [...revealTargets].filter((target) => target.previousElementSibling?.matches('.section-backdrop')),
    );

    const revealAssociatedBackdrop = (target) => {
      const previous = target.previousElementSibling;
      const next = target.nextElementSibling;

      if (previous?.matches('.section-backdrop, .award-backdrop')) {
        previous.classList.add('is-visible');
      }
      if (target.matches('.timeline-era') && next?.matches('.section-backdrop')) {
        next.classList.add('is-visible');
      }
    };

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((target) => target.classList.add('is-visible'));
      backdropTargets.forEach((target) => target.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealAssociatedBackdrop(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

    const firstItemObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealAssociatedBackdrop(entry.target);
        firstItemObserver.unobserve(entry.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -24% 0px' });

    revealTargets.forEach((target, index) => {
      let revealDelay = `${(index % 3) * 65}ms`;
      if (target.classList.contains('experience-item--samsara')) revealDelay = '200ms';
      else if (target.classList.contains('project-item--ruffcut')) revealDelay = '100ms';
      target.style.setProperty('--reveal-delay', revealDelay);
      if (firstItems.has(target)) firstItemObserver.observe(target);
      else observer.observe(target);
    });

    return () => {
      observer.disconnect();
      firstItemObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const previews = document.querySelectorAll('.item-image');
    const cleanups = [];

    previews.forEach((preview) => {
      const backImage = preview.querySelector('.hover-image');
      const ratioSource = backImage || preview.querySelector('img');

      if (backImage) preview.tabIndex = 0;
      if (!ratioSource) return;

      const setRatio = () => {
        if (!ratioSource.naturalWidth || !ratioSource.naturalHeight) return;
        preview.style.setProperty('--preview-ratio', `${ratioSource.naturalWidth} / ${ratioSource.naturalHeight}`);
      };

      if (ratioSource.complete) setRatio();
      else {
        ratioSource.addEventListener('load', setRatio, { once: true });
        cleanups.push(() => ratioSource.removeEventListener('load', setRatio));
      }
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return (
    <main>
      <header className={`site-header${hasScrolled ? ' site-header--scrolled' : ''}`}>
        <a href="#" className="site-header__name" aria-label="Kent Brought" onClick={() => setNameReplay(count => count + 1)}>
          <HeaderNameHighlight key={nameReplay} />
        </a>
      </header>

      <ArtifactFeature />

          {/* Experience and Projects Timeline */}
          <section className="timeline">
              <div className="container">
                  <div className="timeline-era timeline-era--future" aria-labelledby="timeline-era-0">
                      <span className="timeline-era__line" aria-hidden="true"></span>
                      <div className="timeline-era__heading">
                          <h2 id="timeline-era-0">The Future</h2>
                          <p>2026 - Now</p>
                      </div>
                      <span className="timeline-era__line" aria-hidden="true"></span>
                  </div>

                  <div className="section-backdrop section-backdrop--future" aria-hidden="true"></div>

                  <div className="experience-item experience-item--samsara">
                      <div className="item-image item-image--flat item-image--glow item-image--outlined">
                          <img src="/timeline/samsara-logo.webp" alt="Samsara logo" loading="lazy" decoding="async" />
                      </div>
                      <div className="item-content">
                          <h3>Software Engineer at Samsara</h3>
                          <div className="item-meta">2026 – Present</div>
                          <ul>
                              <li>Building software at Samsara.</li>
                          </ul>
                      </div>
                  </div>

                  <div className="project-item project-item--ruffcut">
                      <div className="item-image item-image--flat item-image--glow item-image--ruffcut item-image--outlined">
                          <img src="/ruffcut/ruffcut-logo.webp" alt="RuffCut logo" loading="lazy" decoding="async" />
                      </div>
                      <div className="item-content">
                          <h3>RuffCut</h3>
                          <div className="item-meta">2026</div>
                          <ul>
                              <li>Built an AI agent that understands media and edits directly on a professional video-editing timeline.</li>
                          </ul>
                          <div className="project-links">
                              <a href="https://useruffcut.com/?utm_content=kent" target="_blank" rel="noopener noreferrer">Use RuffCut</a>
                          </div>
                      </div>
                  </div>

                  <div className="timeline-era timeline-era--mit" aria-labelledby="timeline-era-1">
                      <span className="timeline-era__line" aria-hidden="true"></span>
                      <div className="timeline-era__heading">
                          <h2 id="timeline-era-1">Massachusetts Institute of Technology</h2>
                          <p>2022-2026</p>
                      </div>
                      <span className="timeline-era__line" aria-hidden="true"></span>
                  </div>

                  <div className="section-backdrop section-backdrop--mit" aria-hidden="true"></div>

<div className="experience-item experience-item--dragonfly">
                      <div className="item-image item-image--flat item-image--glow">
                          <img src="/timeline/titan-logo.webp" alt="Titan RT Teaching Tool logo" loading="lazy" decoding="async" />
                      </div>
                      <div className="item-content">
                          <h3>The Soderblom Lab<span className="mobile-hide"> / NASA Dragonfly</span></h3>
                          <div className="item-meta">Sep 2025 – May 2026</div>
                          <ul>
                              <li>Built the Titan RT Teaching Tool for interactively exploring Titan atmospheric radiative-transfer models, spectral data, and planetary imagery.</li>
                              <li>Implemented controls for haze and methane abundance, viewing geometry, composite imagery, and spectral comparisons across locations.</li>
                          </ul>
                          <div className="project-links">
                              <a href="https://github.com/KentBrought/titan-rt-teaching-tool" target="_blank" rel="noopener noreferrer">View Source Code</a>
                              <a href="https://titanrt.mit.edu/" target="_blank" rel="noopener noreferrer">Visit Tool</a>
                          </div>
                      </div>
                  </div>

<div className="experience-item experience-item--massgov">
                      <div className="item-image item-image--flat item-image--glow item-image--massgov">
                          <img src="massgov_logo.webp" alt="Commonwealth of Massachusetts seal" loading="lazy" decoding="async" />
                      </div>
                      <div className="item-content">
                          <h3>Commonwealth of Massachusetts</h3>
                          <ul>
                              <li>Worked across EOED IT, the Division of Banks, and the Division of Standards on internal government software</li>
                              <li>Integrated with and analyzed a Snowflake monitoring platform for Division of Banks data workflows</li>
                              <li>Prototyped new compliance-officer scheduling and licensing systems for the Division of Standards</li>
                              <li>Researched and scoped an AWS Bedrock chatbot for the Massachusetts Business Front Door</li>
                          </ul>
                      </div>
                  </div>

<div className="experience-item experience-item--outbounder">
                      <div className="item-image item-image--flat item-image--glow">
                          <img src="outbounder_logo.webp" alt="Outbounder AI logo" loading="lazy" decoding="async" />
                      </div>
                      <div className="item-content">
                          <h3>Outbounder AI</h3>
                          <div className="item-meta">Sep 2025 – Feb 2026</div>
                          <ul>
                              <li>Built internal and customer-facing outbounding software, AI enrichment agents, and multi-tenant data infrastructure.</li>
                          </ul>
                      </div>
                  </div>

<div className="experience-item experience-item--handshake">
                      <div className="item-image item-image--flat item-image--glow">
                          <img src="handshake_logo.webp" alt="Handshake AI logo" loading="lazy" decoding="async" />
                      </div>
                      <div className="item-content">
                          <h3>Handshake AI</h3>
                          <ul>
                              <li>Analyzed model outputs for factual correctness, clarity, depth, and overall response quality</li>
                              <li>Evaluated challenging prompts to assess LLM reasoning, accuracy, and instruction-following</li>
                          </ul>
                      </div>
                  </div>

                  <section className="timeline-group" aria-labelledby="projects-heading">
                      <h2 className="collection-label" id="projects-heading">Some cool projects I worked on…</h2>
                      <div className="project-triptych">
                          <article>
                              <ViewportVideo src="/timeline/block-code-draw-demo.webm" label="Block, Code, Draw! gameplay" />
                              <h3><img src="/timeline/block-code-draw-logo.svg" alt="" />Block, Code, Draw!</h3>
                              <p>A drawing game where learners build programs and get on-device AI feedback on their artwork.</p>
                              <p className="item-meta">Spring 2026</p>
                              <div className="project-links"><a href="https://kentbrought.github.io/block-code-comp/" target="_blank" rel="noreferrer">Play demo</a><a href="https://github.com/KentBrought/block-code-comp" target="_blank" rel="noreferrer">Source code</a></div>
                          </article>
                          <article>
                              <img src="/timeline/echo-of-the-dead-gameplay.webp" alt="A wizard casts a spell in a dark castle corridor" loading="lazy" />
                              <h3><img src="/timeline/echo-of-the-dead-logo.svg" alt="" />Echo of the Dead</h3>
                              <p>A survival game where sound and echolocation spells reveal enemies hidden in the dark.</p>
                              <div className="project-links"><a href="https://kbrought.itch.io/echo-of-the-dead" target="_blank" rel="noreferrer">Play on itch.io</a><a href="https://github.com/sabpdo/Echo-of-the-Dead" target="_blank" rel="noreferrer">Source code</a></div>
                          </article>
                          <article>
                              <img src="/mole_maker_screenshot.webp" alt="Mole Maker gameplay" loading="lazy" />
                              <h3><img src="/mole_maker_logo.webp" alt="" />Mole Maker</h3>
                              <p>A 2D chemistry game where players learn how molecules form by synthesizing them.</p>
                              <p className="item-meta">Mar – May 2025</p>
                              <div className="project-links"><a href="https://kbrought.itch.io/mole-maker" target="_blank" rel="noreferrer">Play on itch.io</a></div>
                          </article>
                      </div>
                  </section>

                  <KayBerArchive />

                  <section className="timeline-group portfolio-story" aria-labelledby="maclea-heading">
                      <div className="story-spread">
                          <div className="story-copy">
                              <h2 id="maclea-heading">
                                  <a className="maclea-wordmark" href="https://maclea.mit.edu/about" target="_blank" rel="noreferrer">
                                      <img src="/maclea_logo.webp" alt="MacLea" />
                                      <img src="/maclea-wordmark-hover.webp" alt="" />
                                  </a>
                              </h2>
                              <p className="item-meta">May 2023 – May 2024</p>
                              <p>I led development with Professor Vincent Monardo on a tool that teaches machine learning to elementary and middle school students. MacLea turned student input into visual blocks they could work with.</p>
                              <p>We built it with TensorFlow, React, Angular, Express, the OpenAI API, Pinecone, and LangChain. MIT’s student newspaper covered the project.</p>
                              <nav className="project-links" aria-label="MacLea links">
                                  <a href="https://maclea.mit.edu/about" target="_blank" rel="noreferrer">Visit MacLea</a>
                                  <a href="https://thetech.com/2024/05/09/ml-education-in-schools" target="_blank" rel="noreferrer">Read The Tech</a>
                              </nav>
                          </div>
                          <img className="story-screen" src="/maclea_screenshot1.webp" alt="MacLea learning interface" loading="lazy" />
                      </div>
                      <div className="research-origin">
                          <div className="award-backdrop award-backdrop--urop is-visible" aria-hidden="true" />
                          <div className="collection-label">Research behind MacLea</div>
                          <h3>Undergraduate Research in Computer Vision</h3>
                          <p className="item-meta">Oct 2022 – May 2023</p>
                          <p>Before MacLea, I worked with Professor Monardo on task-oriented image reconstruction. I built scripts in PyTorch, NumPy, and OpenCV to study how efficiently different algorithms could reconstruct images for computer vision tasks.</p>
                      </div>
                  </section>

                  <div className="experience-item paired-media-item hyades-item">
                      <TimelineMediaPair
                          logo="hyades_logo.webp"
                          logoAlt="Hyades"
                          screenshot="hyades_screenshot.webp"
                          screenshotAlt="Hyades screenshot"
                      />
                      <div className="item-content">
                          <h3>Hyades</h3>
                          <div className="item-meta">Jan 2023 – May 2023</div>
                          <p>I helped build a self-configuring Kubernetes cluster for distributed computing at MIT.</p>
                      </div>
                  </div>

                  <article className="portfolio-story robot-story" aria-labelledby="robot-team">
                      <div className="robot-heading">
                          <img className="story-mark" src="/robotics_logo.webp" alt="" loading="lazy" />
                          <div><h3 id="robot-team">MIT Robotics Team</h3><p className="item-meta">Sep 2022 – Mar 2024</p></div>
                      </div>
                      <p>For the Harvard Pacbot competition, I built OpenCV object recognition, foreground extraction, and compass-based localization. I also developed A*-style pathfinding and autonomous strategies, and wrote sensor documentation that later MIT teams adopted.</p>
                      <ViewportVideo src="/robotics_screenshot.webm" label="MIT Robotics Team Pacbot demonstration" />
                  </article>

                  <div className="timeline-era timeline-era--origins" aria-labelledby="timeline-era-2">
                      <span className="timeline-era__line" aria-hidden="true"></span>
                      <div className="timeline-era__heading">
                          <h2 id="timeline-era-2">Origins</h2>
                          <p>The Beginning - 2022</p>
                      </div>
                      <span className="timeline-era__line" aria-hidden="true"></span>
                  </div>

                  <div className="section-backdrop section-backdrop--origins" aria-hidden="true"></div>

                  <section className="timeline-group portfolio-story school-story" aria-labelledby="school-it-heading">
                      <div className="school-copy">
                          <header className="school-heading">
                              <img className="school-mark" src="/boe_logo.webp" alt="Camden County Schools" loading="lazy" />
                              <h2 id="school-it-heading">Technology Support Specialist</h2>
                          </header>
                          <p className="item-meta">Jun 2021 – Aug 2022</p>
                          <p>I started at the high school and was promoted to support every school in the county. I imaged and deployed computers, activated Chromebooks, tested equipment, and tracked repairs, orders, and returns.</p>
                          <section className="earlier-role" aria-labelledby="it-intern-heading">
                              <h3 className="branch-heading" id="it-intern-heading"><img src="/it_intern_logo.webp" alt="Camden County High School" loading="lazy" />IT Intern</h3>
                              <p className="item-meta">Jun – Dec 2020</p>
                              <p>I got my start repairing teachers’ laptops and students’ Chromebooks at the high school.</p>
                          </section>
                      </div>
                      <div className="school-photos">
                          <figure>
                              <img className="school-photo" src="/it_intern_screenshot.webp" alt="Repairing a laptop during my high school internship" loading="lazy" width="1440" height="1920" />
                              <figcaption>At CCHS</figcaption>
                          </figure>
                          <figure>
                              <img className="school-photo" src="/boe_screenshot1.webp" alt="Working at the district technology support bench" loading="lazy" width="1440" height="1920" />
                              <figcaption>At CCS</figcaption>
                          </figure>
                      </div>
                  </section>

<ZenithArchive />

                  <section className="timeline-group honors-story" aria-labelledby="honors-heading">
                      <h2 id="honors-heading" className="collection-label">Honors &amp; Certifications</h2>
                      <ul className="honors-list">
                          <li>
                              <img src="certificate-merit.webp" alt="" loading="lazy" />
                              <div>
                                  <h3>Georgia Certificate of Merit Award</h3>
                              </div>
                          </li>
                          <li>
                              <img src="nocti_logo.webp" alt="" loading="lazy" />
                              <div>
                                  <h3>NOCTI Certification in Computer Programming</h3>
                              </div>
                          </li>
                          <li>
                              <img src="ghp_logo.webp" alt="" loading="lazy" />
                              <div>
                                  <h3>Governor's Honors Program</h3>
                                  <p>Major in mathematics and minor in science.</p>
                              </div>
                          </li>
                          <li>
                              <img src="amc_logo.webp" alt="" loading="lazy" />
                              <div>
                                  <h3>#1 at CCHS in the AMC 10</h3>
                              </div>
                          </li>
                          <li>
                              <img src="microsoft-office.webp" alt="" loading="lazy" />
                              <div>
                                  <h3>Microsoft Office Master Specialist</h3>
                                  <p>Certified in Word, Excel, PowerPoint, Access, and Outlook.</p>
                              </div>
                          </li>
                      </ul>
                      <div className="honors-photos">
                          <figure><img src="/certificate-merit-bg.webp" width="1290" height="1692" alt="Georgia Certificate of Merit award photo" loading="lazy" /><figcaption>Certificate of Merit</figcaption></figure>
                          <figure><img src="/governors-honors-bg.webp" width="1440" height="1920" alt="Governor’s Honors Program presentation" loading="lazy" /><figcaption>Governor’s Honors Program</figcaption></figure>
                          <figure><img src="/microsoft-office-bg.webp" width="960" height="1280" alt="Kent holding his Microsoft Office certification" loading="lazy" /><figcaption>Microsoft Office</figcaption></figure>
                      </div>
                  </section>

<div className="project-item video1">      
                      <div className="item-image">      
                          {/* YouTube embed for Scissor Lift testing video */}      
                          <iframe       
                              width="100%"       
                              height="100%"       
                              src="https://www.youtube.com/embed/fcwOXB0jkIo"       
                              title="Scissor Lift Testing"       
                              frameBorder="0"       
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"       
                              allowFullScreen      
                              style={{ borderRadius: '10px' }}>      
                          </iframe>      
                      </div>      
                      <div className="item-content">      
                          <h3>Robotics Scissor Lift</h3>
                          <div className="item-meta">Jan 2020 – Mar 2020</div>
                          <ul>      
                              <li>Designed and created scissor lift compatible with pneumatics</li>      
                              <li>Built from fully recycled parts: steel auger guides and belt doctor blade</li>      
                              <li>Collaborated with robotics team members on design and testing</li>      
                          </ul>      
                          <div className="project-links">      
                              <a href="https://www.youtube.com/watch?v=fcwOXB0jkIo" target="_blank">      
                                  Watch on YouTube      
                                  <svg className="external-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">      
                                      <path d="M18 13v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" fill="none" stroke="currentColor" strokeWidth="2"/>      
                                      <polyline points="15 3 21 3 21 9" fill="none" stroke="currentColor" strokeWidth="2"/>      
                                      <line x1="10" y1="14" x2="21" y2="3" fill="none" stroke="currentColor" strokeWidth="2"/>      
                                  </svg>      
                              </a>      
                          </div>      
                      </div>      
                  </div>

<div className="project-item video2">      
                      <div className="item-image">      
                          {/* YouTube embed for FBLA Digital Video Production */}      
                          <iframe       
                              width="100%"       
                              height="100%"       
                              src="https://www.youtube.com/embed/Yk1BabtOIU8"       
                              title="FBLA Digital Video Production"       
                              frameBorder="0"       
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"       
                              allowFullScreen      
                              style={{ borderRadius: '10px' }}>      
                          </iframe>      
                      </div>      
                      <div className="item-content">      
                          <h3>FBLA Digital Video Production</h3>
                          <div className="item-meta">Aug 2018 – Oct 2019</div>
                          <ul>      
                              <li>Competed in Digital Video Production competition through national level</li>      
                              <li>Became Vice President after recruiting new members</li>      
                          </ul>      
                          <div className="project-links">      
                              <a href="https://www.youtube.com/watch?v=Yk1BabtOIU8" target="_blank">      
                                  Watch on YouTube      
                                  <svg className="external-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">      
                                      <path d="M18 13v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" fill="none" stroke="currentColor" strokeWidth="2"/>      
                                      <polyline points="15 3 21 3 21 9" fill="none" stroke="currentColor" strokeWidth="2"/>      
                                      <line x1="10" y1="14" x2="21" y2="3" fill="none" stroke="currentColor" strokeWidth="2"/>      
                                  </svg>      
                              </a>      
                          </div>      
                      </div>      
                  </div>
              </div>
          </section>

          {/* Footer */}      
          <footer>      
              <div className="container">      
                  <div className="footer-social-links" aria-label="Social media links">
                      <a href="https://www.linkedin.com/in/kent-brought/" target="_blank" rel="noopener noreferrer" className="social-link">LinkedIn</a>
                      <a href="https://github.com/KentBrought" target="_blank" rel="noopener noreferrer" className="social-link">GitHub</a>
                      <a href="https://www.instagram.com/kent.brought/" target="_blank" rel="noopener noreferrer" className="social-link">Instagram</a>
                  </div>
                  <p>&copy; 2025–2026 Kent Brought. <a href="https://github.com/KentBrought/KentBrought.github.io" target="_blank">View Source Code</a></p>      
              </div>      
          </footer>
    </main>
  );
}
