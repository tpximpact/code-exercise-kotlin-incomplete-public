const request = require('supertest');

jest.mock('../src/services/apiClient', () => ({
  api: {
    shorten: jest.fn(),
    listAll: jest.fn(),
    delete: jest.fn(),
    resolve: jest.fn(),
  },
}));

const { api } = require('../src/services/apiClient');
const app = require('../app');

const created = { alias: 'my-alias', fullUrl: 'https://example.com/', shortUrl: 'http://localhost:3000/my-alias' };

describe('Shorten form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.listAll.mockResolvedValue([]);
    api.shorten.mockResolvedValue(created);
  });

  it('renders the URL input and submit button', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/<label[^>]*for="fullUrl"[^>]*>\s*Long URL/i);
    expect(res.text).toMatch(/<button[^>]*>\s*Shorten URL\s*<\/button>/i);
  });

  it('shows a validation error when submitted with empty URL', async () => {
    const res = await request(app).post('/shorten').type('form').send({ fullUrl: '' });
    expect(res.text).toMatch(/url is required/i);
    expect(api.shorten).not.toHaveBeenCalled();
  });

  it('shows a validation error for an invalid URL', async () => {
    const res = await request(app).post('/shorten').type('form').send({ fullUrl: 'not-a-url' });
    expect(res.text).toMatch(/valid url/i);
    expect(api.shorten).not.toHaveBeenCalled();
  });

  it('shows a validation error for an invalid alias', async () => {
    const res = await request(app)
      .post('/shorten')
      .type('form')
      .send({ fullUrl: 'https://example.com', customAlias: 'bad alias' });
    expect(res.text).toMatch(/letters, numbers, and hyphens/i);
    expect(api.shorten).not.toHaveBeenCalled();
  });

  it('calls the API with fullUrl and no alias when alias is empty', async () => {
    await request(app).post('/shorten').type('form').send({ fullUrl: 'https://example.com', customAlias: '' });
    expect(api.shorten).toHaveBeenCalledWith(
      { fullUrl: 'https://example.com', customAlias: undefined },
      expect.anything(),
    );
  });

  it('calls the API with customAlias when provided', async () => {
    await request(app)
      .post('/shorten')
      .type('form')
      .send({ fullUrl: 'https://example.com', customAlias: 'my-alias' });
    expect(api.shorten).toHaveBeenCalledWith(
      { fullUrl: 'https://example.com', customAlias: 'my-alias' },
      expect.anything(),
    );
  });

  it('shows the short URL and clears the form after successful submission', async () => {
    const res = await request(app).post('/shorten').type('form').send({ fullUrl: 'https://example.com' });
    expect(res.text).toContain('http://localhost:3000/my-alias');
    expect(res.text).not.toMatch(/id="fullUrl"[^>]*value="https:\/\/example.com"/);
  });

  it('shows the API error message when shortening fails', async () => {
    api.shorten.mockRejectedValue(new Error("The alias 'taken' is already taken."));
    const res = await request(app)
      .post('/shorten')
      .type('form')
      .send({ fullUrl: 'https://example.com', customAlias: 'taken' });
    expect(res.text).toContain('There is a problem');
    expect(res.text).toContain('is already taken');
  });
});
