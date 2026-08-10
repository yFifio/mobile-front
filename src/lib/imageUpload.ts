import * as ImagePicker from 'expo-image-picker';
import { apiRequest } from './api';

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

type PickImageOptions = {
  maxSizeMB?: number;
};

type UploadImageOptions = {
  uri: string;
  endpoint: string;
  filePrefix: string;
  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
  maxSizeMB?: number;
};

const formatAllowedExtensions = () => '.jpg, .jpeg, .png ou .webp';

const getExtensionFromSource = (uri: string, fileName?: string | null) => {
  const source = fileName || uri;
  return source.split('.').pop()?.split('?')[0]?.toLowerCase() || '';
};

const inferExtension = (uri: string, fileName?: string | null) => {
  const extension = getExtensionFromSource(uri, fileName);
  return ALLOWED_EXTENSIONS.has(extension) ? extension : null;
};

const inferMimeType = (extension: string, mimeType?: string | null) => {
  if (mimeType && mimeType.startsWith('image/')) return mimeType;
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  return 'image/jpeg';
};

const buildUniqueUploadName = (filePrefix: string, extension: string) => {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  return `${filePrefix}-${Date.now()}-${randomSuffix}.${extension}`;
};

const validateImageExtension = (uri: string, fileName?: string | null) => {
  const extension = inferExtension(uri, fileName);
  if (!extension) {
    const rawExtension = getExtensionFromSource(uri, fileName);
    throw new Error(
      `Extensão inválida${rawExtension ? `: .${rawExtension}` : ''}. Use ${formatAllowedExtensions()}.`,
    );
  }
  return extension;
};

const validateImageSize = (fileSize?: number | null, maxSizeMB = 5) => {
  if (!fileSize || fileSize <= 0) return;

  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (fileSize > maxSizeBytes) {
    throw new Error(`Arquivo muito grande. O tamanho máximo permitido é ${maxSizeMB} MB.`);
  }
};

export const validatePickedImage = ({
  uri,
  fileName,
  fileSize,
  maxSizeMB = 5,
}: {
  uri: string;
  fileName?: string | null;
  fileSize?: number | null;
  maxSizeMB?: number;
}) => {
  const extension = validateImageExtension(uri, fileName);
  validateImageSize(fileSize, maxSizeMB);
  return extension;
};

export const toRelativeUploadPath = (value: string | null): string | null => {
  if (!value) return null;

  const marker = '/uploads/';
  const markerIndex = value.indexOf(marker);
  if (markerIndex >= 0) {
    return value.slice(markerIndex);
  }

  return value;
};

export const pickImageFromLibrary = async ({ maxSizeMB = 5 }: PickImageOptions = {}) => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Permita o acesso à galeria para enviar a imagem.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    allowsEditing: true,
  });

  if (result.canceled) return null;

  const asset = result.assets[0] ?? null;
  if (!asset?.uri) return null;

  validatePickedImage({
    uri: asset.uri,
    fileName: asset.fileName,
    fileSize: asset.fileSize,
    maxSizeMB,
  });

  return asset;
};

export const uploadImageUri = async ({
  uri,
  endpoint,
  filePrefix,
  fileName,
  mimeType,
  fileSize,
  maxSizeMB = 5,
}: UploadImageOptions) => {
  const extension = validatePickedImage({ uri, fileName, fileSize, maxSizeMB });
  const resolvedMimeType = inferMimeType(extension, mimeType);
  const resolvedFileName = buildUniqueUploadName(filePrefix, extension);

  const formData = new FormData();
  formData.append('image', {
    uri,
    name: resolvedFileName,
    type: resolvedMimeType,
  } as any);

  const uploadRes = await apiRequest<{ image_url: string }>(endpoint, {
    method: 'POST',
    body: formData,
  });

  return uploadRes.image_url;
};
