import { apiRequest, setAuthToken } from '../api';

jest.mock('../../config/env', () => ({
  apiBaseCandidates: ['http://localhost:3001/api'],
}));

describe('apiRequest auth header', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setAuthToken(null);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ ok: true }),
      text: async () => '',
    } as unknown as Response);
  });

  it('injeta Authorization quando token é definido', async () => {
    setAuthToken('Bearer my-token');

    await apiRequest('/users/me');

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/users/me',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer my-token',
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  it('não injeta Authorization quando token é nulo', async () => {
    await apiRequest('/health');

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/health',
      expect.objectContaining({
        headers: expect.not.objectContaining({
          Authorization: expect.anything(),
        }),
      }),
    );
  });
});
