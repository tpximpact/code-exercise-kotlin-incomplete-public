const { api, API_BASE } = require('../src/services/apiClient');

describe('api service', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shorten sends POST to /shorten with correct body', async () => {
    const mockResponse = { alias: 'abc', fullUrl: 'https://ex.com', shortUrl: 'http://host/abc' };
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => mockResponse,
    });

    const result = await api.shorten({ fullUrl: 'https://ex.com', customAlias: 'abc' });

    expect(fetch).toHaveBeenCalledWith(`${API_BASE}/shorten`, expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullUrl: 'https://ex.com', customAlias: 'abc' }),
    }));
    expect(result).toEqual(mockResponse);
  });

  it('shorten throws with error message from API on failure', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Alias already taken.' }),
    });

    await expect(api.shorten({ fullUrl: 'https://ex.com', customAlias: 'taken' }))
      .rejects.toThrow('Alias already taken.');
  });

  it('listAll sends GET to /urls', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });

    await api.listAll();

    expect(fetch).toHaveBeenCalledWith(`${API_BASE}/urls`, expect.anything());
  });

  it('delete sends DELETE to /{alias}', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 204,
      json: async () => undefined,
    });

    await api.delete('my-alias');

    expect(fetch).toHaveBeenCalledWith(`${API_BASE}/my-alias`, expect.objectContaining({ method: 'DELETE' }));
  });

  it('delete throws on 404', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: "No URL found for alias 'ghost'." }),
    });

    await expect(api.delete('ghost'))
      .rejects.toThrow("No URL found for alias 'ghost'.");
  });
});
