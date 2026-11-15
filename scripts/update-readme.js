/**
 * Dynamic GitHub Profile README Updater
 * Author: Md Sadi (Ifte) [@sadiifti]
 * 
 * Fetches latest YouTube uploads via channel RSS (no API key required!)
 * and formats IEEE Research highlights to keep the profile dynamically up-to-date.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const README_PATH = path.resolve(__dirname, '../README.md');

// YouTube Channel ID (passed from GitHub Actions secret/env or default fallback)
// To get your channel ID: Open your channel -> View Page Source -> Search for "channel_id"
const YOUTUBE_CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || '';
const MAX_VIDEOS = 3;

/**
 * Parses YouTube RSS feed XML into structured video objects
 */
async function fetchLatestYouTubeVideos(channelId) {
  if (!channelId) {
    console.log('ℹ️ No YOUTUBE_CHANNEL_ID supplied in env; preserving showcase/default anime content.');
    return null;
  }

  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  console.log(`🌐 Fetching YouTube RSS feed from: ${feedUrl}`);

  try {
    const res = await fetch(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) GitHub-Action-Profile-Updater'
      }
    });

    if (!res.ok) {
      console.warn(`⚠️ YouTube feed returned HTTP ${res.status}: ${res.statusText}`);
      return null;
    }

    const xml = await res.text();
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    const entries = [];
    let match;

    while ((match = entryRegex.exec(xml)) !== null && entries.length < MAX_VIDEOS) {
      const entryBlock = match[1];
      const titleMatch = entryBlock.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = entryBlock.match(/<link rel=["']alternate["'] href=["'](.*?)["']/);
      const publishedMatch = entryBlock.match(/<published>(.*?)<\/published>/);
      const videoIdMatch = entryBlock.match(/<yt:videoId>(.*?)<\/yt:videoId>/);

      if (titleMatch && linkMatch) {
        const title = titleMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim();
        const link = linkMatch[1].trim();
        const videoId = videoIdMatch ? videoIdMatch[1].trim() : '';
        const published = publishedMatch ? new Date(publishedMatch[1]).toISOString().split('T')[0] : '';
        const thumbnail = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '';

        entries.push({ title, link, published, thumbnail });
      }
    }

    return entries;
  } catch (error) {
    console.error('❌ Error fetching YouTube feed:', error.message);
    return null;
  }
}

/**
 * Builds YouTube Markdown Table
 */
function buildYouTubeMarkdown(videos) {
  if (!videos || videos.length === 0) {
    return `
<table>
  <tr>
    <td align="center" width="50%">
      <a href="https://youtube.com/@sadiifti" target="_blank">
        <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80" width="100%" style="border-radius:8px;" alt="AI Anime Production" />
        <br />
        <b>🎬 AI-Powered Anime Chronicles</b>
      </a>
      <p><i>Produced via Google AI Studio &amp; Gemini Pro multimodal prompt synthesis</i></p>
    </td>
    <td align="center" width="50%">
      <a href="https://youtube.com/@sadiifti" target="_blank">
        <img src="https://images.unsplash.com/photo-1578632767115-351597cf2477?w=500&auto=format&fit=crop&q=80" width="100%" style="border-radius:8px;" alt="2D Animation Workflows" />
        <br />
        <b>⚡ Procedural 2D Cinematic Storyboarding</b>
      </a>
      <p><i>Deep dive into automated keyframing &amp; dynamic audio-sync workflows</i></p>
    </td>
  </tr>
</table>
<div align="center">
  <a href="https://youtube.com/@sadiifti">
    <img src="https://img.shields.io/badge/YouTube-Watch%20Latest%20Episodes-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube Channel" />
  </a>
</div>`;
  }

  const cells = videos.map(v => `
    <td align="center" width="${Math.floor(100 / videos.length)}%">
      <a href="${v.link}" target="_blank">
        <img src="${v.thumbnail}" width="100%" style="border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);" alt="${v.title}" />
        <br />
        <sub><b>${v.title.length > 55 ? v.title.slice(0, 52) + '...' : v.title}</b></sub>
      </a>
      <br />
      <sub>📅 ${v.published}</sub>
    </td>`).join('');

  return `
<table>
  <tr>
    ${cells}
  </tr>
</table>
<div align="center">
  <a href="https://youtube.com/@sadiifti">
    <img src="https://img.shields.io/badge/YouTube-Subscribe%20&%20Watch%20More-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube Channel" />
  </a>
</div>`;
}

/**
 * Builds IEEE Research publication block
 */
function buildIEEEResearchMarkdown() {
  const lastUpdated = new Date().toISOString().split('T')[0];

  return `
<div align="left">
  <table width="100%">
    <tr>
      <td width="75%">
        <b>🛡️ A Comprehensive Survey on Cyberattack Resiliency in Smart City IoT Infrastructures</b>
        <br />
        <sub><b>Authors:</b> Md Sadi (Ifte), et al. • <b>Published in:</b> IEEE Conference / Journal Series</sub>
        <br />
        <sub><b>Core Domains:</b> Smart Cities, Edge Computing, IoT Threat Models, Intrusion Detection Systems</sub>
      </td>
      <td align="center" width="25%">
        <a href="https://ieeexplore.ieee.org" target="_blank">
          <img src="https://img.shields.io/badge/IEEE%20Xplore-Read%20Paper-00629B?style=for-the-badge&logo=ieee&logoColor=white" alt="IEEE Publication" />
        </a>
      </td>
    </tr>
  </table>
  <p align="right"><sub><i>⚡ Dynamic verification sync: ${lastUpdated}</i></sub></p>
</div>`;
}

/**
 * Inject content between comment markers in README.md
 */
function injectSection(content, startMarker, endMarker, replacement) {
  const startIndex = content.indexOf(startMarker);
  const endIndex = content.indexOf(endMarker);

  if (startIndex === -1 || endIndex === -1) {
    console.warn(`⚠️ Warning: Markers ${startMarker} and ${endMarker} not found in README.md`);
    return content;
  }

  return (
    content.slice(0, startIndex + startMarker.length) +
    '\n' + replacement.trim() + '\n' +
    content.slice(endIndex)
  );
}

/**
 * Main execution
 */
async function main() {
  if (!fs.existsSync(README_PATH)) {
    console.error(`❌ README.md not found at ${README_PATH}`);
    process.exit(1);
  }

  let readme = fs.readFileSync(README_PATH, 'utf8');

  console.log('🔄 Running profile dynamic sync...');

  // 1. YouTube dynamic injection
  const videos = await fetchLatestYouTubeVideos(YOUTUBE_CHANNEL_ID);
  const ytMarkdown = buildYouTubeMarkdown(videos);
  readme = injectSection(readme, '<!-- YOUTUBE_FEED:START -->', '<!-- YOUTUBE_FEED:END -->', ytMarkdown);

  // 2. IEEE Research dynamic injection
  const ieeeMarkdown = buildIEEEResearchMarkdown();
  readme = injectSection(readme, '<!-- IEEE_RESEARCH:START -->', '<!-- IEEE_RESEARCH:END -->', ieeeMarkdown);

  fs.writeFileSync(README_PATH, readme, 'utf8');
  console.log('✅ README.md successfully updated with latest dynamic content!');
}

main().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
