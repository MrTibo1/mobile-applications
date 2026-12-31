import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, PermissionStatus, useCameraPermissions, type BarcodeType } from 'expo-camera';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { MutedText } from '../common/MutedText';
import { StyledButton } from '../common/StyledButton';
import { hasTorch } from '../../utils/torch';
import { TorchButton } from './TorchButton';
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

type PermissionRequestState = 'idle' | 'waiting' | 'unanswered';

interface PermissionExplanationProps {
  requestState: PermissionRequestState;
  isRefused: boolean;
}

/** Says what the member can do to get the camera working. */
function PermissionExplanation({ requestState, isRefused }: PermissionExplanationProps) {
  if (requestState === 'waiting') {
    return (
      <MutedText>
        Choose Allow when you are asked for the camera. No question? Allow the camera in your browser's settings for this
        site, then reload the page.
      </MutedText>
    );
  }
  if (isRefused) {
    return <FeedbackMessage message="No camera access. Allow the camera in your browser or phone settings, or type the number instead." />;
  }
  if (requestState === 'unanswered') {
    return <FeedbackMessage message="The camera was not allowed yet. Try again and choose Allow, or type the number instead." />;
  }
  return <MutedText>Use the camera to scan the barcode on a product.</MutedText>;
}

/**
 * Reads product barcodes with the camera (Story_009). Asks for permission only when the member
 * chooses to scan, and explains why scanning is not possible when there is no usable camera.
 */
export function BarcodeCamera({ isPaused, onScanned }: BarcodeCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [requestState, setRequestState] = useState<PermissionRequestState>('idle');
  const [cameraError, setCameraError] = useState('');
  const [isTorchAvailable, setIsTorchAvailable] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);

  const askPermission = async () => {
    setRequestState('waiting');
    try {
      const { status } = await requestPermission();
      // Browsers leave the permission undecided when the question was closed or never shown.
      setRequestState(status === PermissionStatus.UNDETERMINED ? 'unanswered' : 'idle');
    } catch {
      setCameraError('This device cannot use a camera here. Type the number instead.');
    }
  };

  if (cameraError) return <FeedbackMessage message={cameraError} />;

  if (!permission?.granted) {
    const isRefused = permission?.status === PermissionStatus.DENIED;
    return (
      <View style={styles.permission}>
        <PermissionExplanation requestState={requestState} isRefused={isRefused} />
        {permission?.canAskAgain !== false ? (
          <StyledButton
            label={isRefused || requestState === 'unanswered' ? 'Try again' : 'Turn on camera'}
            icon="camera-outline"
            isLoading={requestState === 'waiting'}
            onPress={() => { void askPermission(); }}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.frame}>
      <CameraView
        style={styles.camera}
        facing="back"
        enableTorch={isTorchOn}
        onCameraReady={() => setIsTorchAvailable(hasTorch())}
        barcodeScannerSettings={SCANNER_SETTINGS}
        onBarcodeScanned={isPaused ? undefined : ({ data }) => onScanned(data)}
        onMountError={() => setCameraError('The camera could not be started. Type the number instead.')}
      />
      {isTorchAvailable ? (
        <TorchButton isOn={isTorchOn} onToggle={() => setIsTorchOn((current) => !current)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  permission: { gap: 10 },
  frame: { height: 300, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.text },
  camera: { flex: 1 },
});
