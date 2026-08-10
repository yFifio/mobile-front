import * as ImagePicker from 'expo-image-picker';
import { apiRequest } from '../api';
import {
  pickImageFromLibrary,
  toRelativeUploadPath,
  uploadImageUri,
  validatePickedImage,
} from '../imageUpload';

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('../api', () => ({
  apiRequest: jest.fn(),
}));

const mockedImagePicker = ImagePicker as jest.Mocked<typeof ImagePicker>;
const mockedApiRequest = apiRequest as jest.Mock;

class MockFormData {
  entries: Array<{ key: string; value: unknown }> = [];

  append(key: string, value: unknown) {
    this.entries.push({ key, value });
  }
}

describe('imageUpload helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global as unknown as { FormData: typeof MockFormData }).FormData = MockFormData as never;
  });

  it('valida extensão permitida e retorna a extensão normalizada', () => {
    expect(
      validatePickedImage({
        uri: 'file:///tmp/foto.png',
        fileName: 'foto.png',
        fileSize: 1024,
        maxSizeMB: 5,
      }),
    ).toBe('png');
  });

  it('rejeita extensões inválidas', () => {
    expect(() =>
      validatePickedImage({
        uri: 'file:///tmp/foto.gif',
        fileName: 'foto.gif',
        fileSize: 1024,
        maxSizeMB: 5,
      }),
    ).toThrow('Extensão inválida');
  });

  it('rejeita arquivo acima do tamanho máximo', () => {
    expect(() =>
      validatePickedImage({
        uri: 'file:///tmp/foto.jpg',
        fileName: 'foto.jpg',
        fileSize: 3 * 1024 * 1024,
        maxSizeMB: 2,
      }),
    ).toThrow('Arquivo muito grande. O tamanho máximo permitido é 2 MB.');
  });

  it('converte URL absoluta de upload para caminho relativo', () => {
    expect(toRelativeUploadPath('http://localhost:3001/uploads/products/a.png')).toBe('/uploads/products/a.png');
    expect(toRelativeUploadPath('/uploads/products/a.png')).toBe('/uploads/products/a.png');
    expect(toRelativeUploadPath(null)).toBeNull();
  });

  it('bloqueia seleção quando não há permissão da galeria', async () => {
    mockedImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false } as never);

    await expect(pickImageFromLibrary()).rejects.toThrow('Permita o acesso à galeria para enviar a imagem.');
  });

  it('retorna null quando o usuário cancela a seleção', async () => {
    mockedImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true } as never);
    mockedImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: [] } as never);

    await expect(pickImageFromLibrary()).resolves.toBeNull();
  });

  it('retorna o asset selecionado quando a imagem é válida', async () => {
    mockedImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true } as never);
    mockedImagePicker.launchImageLibraryAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/avatar.webp', fileName: 'avatar.webp', fileSize: 2000 }],
    } as never);

    await expect(pickImageFromLibrary({ maxSizeMB: 2 })).resolves.toMatchObject({
      uri: 'file:///tmp/avatar.webp',
      fileName: 'avatar.webp',
    });
  });

  it('envia multipart com nome único e retorna a URL da API', async () => {
    mockedApiRequest.mockResolvedValue({ image_url: '/uploads/products/arquivo.png' });

    const result = await uploadImageUri({
      uri: 'file:///tmp/produto.png',
      endpoint: '/uploads/products',
      filePrefix: 'product',
      fileName: 'produto.png',
      fileSize: 1024,
      maxSizeMB: 5,
    });

    expect(result).toBe('/uploads/products/arquivo.png');
    expect(mockedApiRequest).toHaveBeenCalledWith('/uploads/products', {
      method: 'POST',
      body: expect.any(MockFormData),
    });

    const formData = mockedApiRequest.mock.calls[0][1].body as MockFormData;
    expect(formData.entries).toHaveLength(1);
    expect(formData.entries[0].key).toBe('image');
    expect(formData.entries[0].value).toMatchObject({
      uri: 'file:///tmp/produto.png',
      type: 'image/png',
    });
    expect((formData.entries[0].value as { name: string }).name).toMatch(/^product-\d+-[a-z0-9]+\.png$/);
  });
});
