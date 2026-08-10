import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from '../useAuth';
import { apiRequest, setAuthToken } from '../../lib/api';

jest.mock('@react-native-async-storage/async-storage', () => ({
  multiGet: jest.fn(),
  multiSet: jest.fn(),
  multiRemove: jest.fn(),
  setItem: jest.fn(),
}));

jest.mock('../../lib/api', () => ({
  apiRequest: jest.fn(),
  setAuthToken: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.Mock;
const mockedSetAuthToken = setAuthToken as jest.Mock;
const mockedAsyncStorage = AsyncStorage as unknown as {
  multiGet: jest.Mock;
  multiSet: jest.Mock;
  multiRemove: jest.Mock;
  setItem: jest.Mock;
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('useAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedApiRequest.mockReset();
    mockedSetAuthToken.mockReset();
    mockedAsyncStorage.multiGet.mockReset();
    mockedAsyncStorage.multiSet.mockReset();
    mockedAsyncStorage.multiRemove.mockReset();
    mockedAsyncStorage.setItem.mockReset();

    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', null],
      ['@user_data', null],
    ]);
  });

  it('hidrata sem token e finaliza loading', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(mockedAsyncStorage.multiRemove).toHaveBeenCalledWith(['@auth_token', '@user_data']);
    expect(mockedSetAuthToken).toHaveBeenCalledWith(null);
    expect(result.current.user).toBeNull();
  });

  it('signIn persiste sessão e retorna usuário', async () => {
    mockedApiRequest
      .mockResolvedValueOnce({ user: { id: 1, nome: 'Hydrated', email: 'h@x.com', isAdmin: false } })
      .mockResolvedValueOnce({ token: 'abc-token', user: { id: 7, nome: 'Lucas', email: 'l@x.com', isAdmin: true } });

    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', 'old-token'],
      ['@user_data', JSON.stringify({ id: 1, nome: 'Hydrated', email: 'h@x.com', isAdmin: false })],
    ]);

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    let response: Awaited<ReturnType<typeof result.current.signIn>> | undefined;
    await act(async () => {
      response = await result.current.signIn('l@x.com', '123456');
    });

    expect(mockedApiRequest).toHaveBeenCalledWith('/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'l@x.com', senha: '123456' }),
    });
    expect(mockedAsyncStorage.multiSet).toHaveBeenCalled();
    expect(response?.error).toBeNull();
    expect(response?.user?.id).toBe(7);
    expect(result.current.user?.id).toBe(7);
    expect(result.current.canAccessAdmin).toBe(true);
    expect(result.current.isAdmin).toBe(true);
  });

  it('signOut limpa sessão local', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      user: { id: 2, nome: 'Ana', email: 'a@x.com', isAdmin: false },
    });
    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', 'token'],
      ['@user_data', JSON.stringify({ id: 2, nome: 'Ana', email: 'a@x.com', isAdmin: false })],
    ]);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signOut();
    });

    expect(mockedSetAuthToken).toHaveBeenCalledWith(null);
    expect(mockedAsyncStorage.multiRemove).toHaveBeenCalledWith(['@auth_token', '@user_data']);
    expect(result.current.user).toBeNull();
  });

  it('updateProfile atualiza usuário local e storage', async () => {
    mockedApiRequest
      .mockResolvedValueOnce({ user: { id: 9, nome: 'Maria', email: 'm@x.com', isAdmin: false } })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ token: 'new-token', user: { id: 9, nome: 'Maria', email: 'm@x.com', isAdmin: false } });

    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', 'token'],
      ['@user_data', JSON.stringify({ id: 9, nome: 'Maria', email: 'm@x.com', isAdmin: false })],
    ]);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.updateProfile({ nome: 'Maria Silva' });
    });

    expect(mockedApiRequest).toHaveBeenCalledWith('/users/me', {
      method: 'PUT',
      body: JSON.stringify({ nome: 'Maria Silva' }),
    });
    expect(mockedAsyncStorage.setItem).toHaveBeenCalled();
    expect(result.current.user?.nome).toBe('Maria Silva');
  });

  it('preserva avatar local ao hidratar usuário vindo da API sem avatar_url', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      user: { id: 3, nome: 'João', email: 'j@x.com', isAdmin: false },
    });

    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', 'token'],
      ['@user_data', JSON.stringify({ id: 3, nome: 'João', email: 'j@x.com', isAdmin: false, avatar_url: '/uploads/avatars/a.jpg' })],
    ]);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.user?.avatar_url).toBe('/uploads/avatars/a.jpg');
  });

  it('alterna entre modo admin e modo loja', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      user: { id: 10, nome: 'Admin', email: 'admin@x.com', isAdmin: true },
    });

    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', 'token'],
      ['@user_data', JSON.stringify({ id: 10, nome: 'Admin', email: 'admin@x.com', isAdmin: true })],
    ]);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await waitFor(() => expect(result.current.canAccessAdmin).toBe(true));

    expect(result.current.isAdmin).toBe(true);
    expect(result.current.isInStoreView).toBe(false);

    await act(async () => {
      result.current.returnToStore();
    });

    expect(result.current.canAccessAdmin).toBe(true);
    expect(result.current.isAdmin).toBe(false);
    expect(result.current.isInStoreView).toBe(true);

    await act(async () => {
      result.current.enterAdminView();
    });

    expect(result.current.isAdmin).toBe(true);
    expect(result.current.isInStoreView).toBe(false);
  });

  it('updateUser atualiza usuário local e storage sem chamada remota', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      user: { id: 15, nome: 'Clara', email: 'c@x.com', isAdmin: false },
    });

    mockedAsyncStorage.multiGet.mockResolvedValue([
      ['@auth_token', 'token'],
      ['@user_data', JSON.stringify({ id: 15, nome: 'Clara', email: 'c@x.com', isAdmin: false })],
    ]);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.updateUser({ avatar_url: '/uploads/avatars/clara.jpg' });
    });

    expect(result.current.user?.avatar_url).toBe('/uploads/avatars/clara.jpg');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@user_data',
      JSON.stringify({
        id: 15,
        nome: 'Clara',
        email: 'c@x.com',
        isAdmin: false,
        avatar_url: '/uploads/avatars/clara.jpg',
      }),
    );
  });
});
