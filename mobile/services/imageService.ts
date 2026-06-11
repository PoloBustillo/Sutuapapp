import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';

export interface CaptureResult { uri: string; width: number; height: number; fileSize: number; }

export const imageService = {
  captureFromCamera: async (): Promise<CaptureResult | null> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') throw new Error('Permiso de cámara denegado');
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeImages, quality: 0.8 });
    if (result.canceled) return null;
    const a = result.assets[0];
    return { uri: a.uri, width: a.width, height: a.height, fileSize: a.fileSize ?? 0 };
  },

  pickFromGallery: async (): Promise<CaptureResult | null> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') throw new Error('Permiso de galería denegado');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeImages, quality: 0.8 });
    if (result.canceled) return null;
    const a = result.assets[0];
    return { uri: a.uri, width: a.width, height: a.height, fileSize: a.fileSize ?? 0 };
  },

  preprocessImage: async (uri: string): Promise<string> => {
    const r = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 2000 } }], { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG });
    return r.uri;
  },
};
