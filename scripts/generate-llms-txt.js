import { readFileSync, writeFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const siteUrl = 'https://quranmasteronline.com';
const outputPath = path.join(__dirname, '..', 'public', 'llms.txt');

const siteInfo = {
  name: 'Learn Quran Online',
  url: siteUrl,
  description: 'Learn Quran online with certified tutors. Tajweed, reading, and memorization for all ages.',
  tagline: 'Online Quran Learning Platform',
};

const content = `# ${siteInfo.name}
> ${siteInfo.tagline}

${siteInfo.description}

## Pages

- ${siteUrl}/ — Home
- ${siteUrl}/about — About Us
- ${siteUrl}/blogs — Blog
- ${siteUrl}/contact — Contact
- ${siteUrl}/privacy — Privacy Policy
- ${siteUrl}/terms — Terms of Use
`;

writeFileSync(outputPath, content, 'utf8');
console.log('llms.txt generated successfully');
