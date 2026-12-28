import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeType } from 'expo-camera';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { MutedText } from '../common/MutedText';
import { StyledButton } from '../common/StyledButton';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface BarcodeCameraProps {
  /** While paused the camera stays visible, but barcodes are ignored. */
  isPaused: boolean;
  onScanned: (barcode: string) => void;
}

/** Product barcodes only, so QR codes are ignored (ADR004). */
const SCANNER_SETTINGS: { barcodeTypes: BarcodeType[] } = {
  barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
};

/**
 * Reads product barcodes with the camera (Story_009). Asks for permission only when the member
 * chooses to scan, and explains why scanning is not possible when there is no usable camera.
 */
export function BarcodeCamera({ isPaused, onScanned }: BarcodeCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraError, setCameraError] = useState('');

  const askPermission = () => {
    requestPermission().catch(() => {
      setCameraError('This device cannot use a camera here. Type the number instead.');
    });
  };

  if (cameraError) return <FeedbackMessage message={cameraError} />;

  if (!permission?.granted) {
    const isRefused = permission?.status === 'denied';
    return (
      <View style={styles.permission}>
        {isRefused ? (
          <FeedbackMessage message="No camera access. Allow the camera in your browser or phone settings, or type the number instead." />
        ) : (
          <MutedText>Use the camera to scan the barcode on a product.</MutedText>
        )}
        {permission?.canAskAgain !== false ? (
          <StyledButton label={isRefused ? 'Try again' : 'Turn on camera'} onPress={askPermission} />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.frame}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={SCANNER_SETTINGS}
        onBarcodeScanned={isPaused ? undefined : ({ data }) => onScanned(data)}
        onMountError={() => setCameraError('The camera could not be started. Type the number instead.')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  permission: { gap: 10 },
  frame: { height: 300, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.text },
  camera: { flex: 1 },
});
