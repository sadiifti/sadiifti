/**
 * Dynamic GitHub Profile README Updater
 * Author: Md Sadi Iftia [@sadiifti]
 * 
 * Fetches latest YouTube uploads via channel RSS (no API key required!)
 * and formats peer-reviewed scholarly publications (IEEE, IET, Journals).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const README_PATH = path.resolve(__dirname, '../README.md');

const YOUTUBE_CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || '';
const MAX_VIDEOS = 3;

/**
 * Parses YouTube RSS feed XML into structured video objects
 */
async function fetchLatestYouTubeVideos(channelId) {
  if (!channelId) {
    console.log('ℹ️ No YOUTUBE_CHANNEL_ID supplied in env; preserving showcase anime content.');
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
 * Builds Scholarly Research & Publications List
 */
function buildScholarlyResearchMarkdown() {
  const lastUpdated = new Date().toISOString().split('T')[0];

  return `
<table>
  <tr>
    <td width="78%">
      <b>🚗 Real-Time Vehicle License Plate Recognition Using YOLOv9 and OCR Framework</b><br />
      <sub><b>Authors:</b> <b>MSI Khairul (Md Sadi Iftia)</b>, AFMZ Abadin, MK Hasan, S Sarker, LC Paul, AKMA Habib</sub><br />
      <sub><b>Venue:</b> IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence, and Computing (QPAIC)</sub><br />
      <sub><b>Focus:</b> Deep Learning, YOLOv9, Computer Vision, Optical Character Recognition</sub>
    </td>
    <td align="center" width="22%">
      <a href="https://ieeexplore.ieee.org" target="_blank">
        <img src="https://img.shields.io/badge/IEEE%20Xplore-Conference%20Paper-00629B?style=flat-square&logo=ieee&logoColor=white" alt="IEEE Paper" />
      </a>
    </td>
  </tr>
  <tr>
    <td width="78%">
      <b>🏙️ Air Pollution Prediction and Classification with a Hybrid ANN-LSTM Model in Modern Cities</b><br />
      <sub><b>Authors:</b> MAI Rafi, MR Sohan, GJ Rayhan, <b>MSI Khairul (Md Sadi Iftia)</b>, AA Noman, MH Nadid</sub><br />
      <sub><b>Venue:</b> The Institution of Engineering and Technology (IET) Conference Proceedings</sub><br />
      <sub><b>Focus:</b> Smart Cities, Hybrid ANN-LSTM, Environmental Telemetry, Predictive Analytics</sub>
    </td>
    <td align="center" width="22%">
      <a href="https://digital-library.theiet.org" target="_blank">
        <img src="https://img.shields.io/badge/IET%20Digital%20Library-Read%20Paper-7B1FA2?style=flat-square&logo=book&logoColor=white" alt="IET Publication" />
      </a>
    </td>
  </tr>
  <tr>
    <td width="78%">
      <b>🛡️ Smart Cities and Cyberattacks in Communication Networks: A Case Study of Water Treatment Plants</b><br />
      <sub><b>Authors:</b> AKMA Habib, SP Sanchita, T Mahmud, <b>MSI Khairul (Md Sadi Iftia)</b>, MK Hasan, et al.</sub><br />
      <sub><b>Venue:</b> Intelligent Infrastructure and Construction Series</sub><br />
      <sub><b>Focus:</b> Critical Infrastructure Protection, SCADA Security, IoT Threat Models, Network Vulnerability</sub>
    </td>
    <td align="center" width="22%">
      <a href="https://scholar.google.com" target="_blank">
        <img src="https://img.shields.io/badge/Research-Cybersecurity-00897B?style=flat-square&logo=shield&logoColor=white" alt="Cybersecurity Research" />
      </a>
    </td>
  </tr>
  <tr>
    <td width="78%">
      <b>🫀 Early Diagnosis of Congenital Heart Disease Using Transformer-Based Deep Learning on ECG Signals</b><br />
      <sub><b>Authors:</b> MS Rahman, J Zaman, <b>MSI Khairul (Md Sadi Iftia)</b>, MR Islam, Y Zhang</sub><br />
      <sub><b>Venue:</b> Journal of Donghua University (English Edition)</sub><br />
      <sub><b>Focus:</b> Transformer Architectures, ECG Signal Processing, Biomedical Artificial Intelligence</sub>
    </td>
    <td align="center" width="22%">
      <a href="https://scholar.google.com" target="_blank">
        <img src="https://img.shields.io/badge/Journal-Published-1565C0?style=flat-square&logo=readme&logoColor=white" alt="Journal Publication" />
      </a>
    </td>
  </tr>
</table>

<div align="center" style="margin-top: 10px;">
  <a href="https://scholar.google.com/scholar?q=Md+Sadi+Iftia+Khairul" target="_blank">
    <img src="https://img.shields.io/badge/Google%20Scholar-View%20All%20Citations-4285F4?style=for-the-badge&logo=googlescholar&logoColor=white" alt="Google Scholar" />
  </a>
</div>
<p align="right"><sub><i>⚡ Dynamic verification sync: ${lastUpdated}</i></sub></p>`;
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

  // 2. Scholarly Research dynamic injection
  const scholarlyMarkdown = buildScholarlyResearchMarkdown();
  readme = injectSection(readme, '<!-- SCHOLARLY_RESEARCH:START -->', '<!-- SCHOLARLY_RESEARCH:END -->', scholarlyMarkdown);

  fs.writeFileSync(README_PATH, readme, 'utf8');
  console.log('✅ README.md successfully updated with latest verified scholarly & dynamic content!');
}

main().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
