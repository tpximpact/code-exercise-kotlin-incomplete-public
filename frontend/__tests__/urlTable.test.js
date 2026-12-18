const path = require('path');
const nunjucks = require('nunjucks');

const env = new nunjucks.Environment(
  new nunjucks.FileSystemLoader([
    path.join(__dirname, '../views'),
    path.join(__dirname, '../node_modules/govuk-frontend/dist'),
  ]),
  { autoescape: true },
);

function renderUrlTable(urls) {
  return env.renderString(
    '{% from "partials/url-table.njk" import urlTable %}{{ urlTable(urls) }}',
    { urls },
  );
}

const mockUrls = [
  { alias: 'abc', fullUrl: 'https://example.com', shortUrl: 'http://localhost:8080/abc' },
  { alias: 'def', fullUrl: 'https://another.com/path', shortUrl: 'http://localhost:8080/def' },
];

describe('urlTable', () => {
  it('shows empty state when there are no URLs', () => {
    expect(renderUrlTable([])).toMatch(/no shortened urls yet/i);
  });

  it('renders a row for each URL', () => {
    const html = renderUrlTable(mockUrls);
    expect(html).toContain('http://localhost:8080/abc');
    expect(html).toContain('http://localhost:8080/def');
  });

  it('renders a delete action that posts the alias to /delete/:alias', () => {
    const html = renderUrlTable(mockUrls);
    expect(html).toMatch(/<form[^>]*action="\/delete\/abc"[^>]*method="post"/i);
    expect(html).toMatch(/<button[^>]*>[\s\S]*?Delete[\s\S]*?<\/button>/i);
  });
});
