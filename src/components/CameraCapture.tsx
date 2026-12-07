import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface CameraCaptureProps {
    onCapture: (dataUri: string) => void;
    onCancel: () => void;
}

interface CapturedPhoto {
    uri: string;
    dataUri: string;
}

export default function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
    const insets = useSafeAreaInsets();
    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState<CameraType>('back');
    const [cameraReady, setCameraReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [photo, setPhoto] = useState<CapturedPhoto | null>(null);
    const cameraRef = useRef<CameraView>(null);

    if (!permission) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#16a34a" />
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View style={styles.permissionContainer}>
                <View style={styles.permissionIcon}>
                    <Ionicons name="camera-outline" size={44} color="#16a34a" />
                </View>
                <Text style={styles.permissionTitle}>Camera Permission</Text>
                <Text style={styles.permissionText}>
                    Food Saver needs access to your camera to take a photo of the food item.
                </Text>

                {permission.canAskAgain ? (
                    <TouchableOpacity style={styles.primaryButton} onPress={requestPermission}>
                        <Text style={styles.primaryText}>Allow Camera</Text>
                    </TouchableOpacity>
                ) : (
                    // User "don't ask again" kala nam Settings walin on karanna one
                    <TouchableOpacity style={styles.primaryButton} onPress={() => Linking.openSettings()}>
                        <Text style={styles.primaryText}>Open Settings</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.secondaryButton} onPress={onCancel}>
                    <Text style={styles.secondaryText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        );
    }

    async function handleTakePicture() {
        if (!cameraRef.current || !cameraReady || busy) return;

        try {
            setBusy(true);
            const picture = await cameraRef.current.takePictureAsync({ quality: 0.7 });

            // DB ekata save karanna photo eka podi karanawa (width 800px, JPEG). Nathnam MB gana wenawa
            const context = ImageManipulator.manipulate(picture.uri, { maxWidth: 1600 });
            context.resize({ width: 800, height: null });
            const image = await context.renderAsync();
            const result = await image.saveAsync({
                format: SaveFormat.JPEG,
                compress: 0.6,
                base64: true,
            });

            if (!result.base64) {
                throw new Error('No image data');
            }

            setPhoto({
                uri: result.uri,
                dataUri: `data:image/jpeg;base64,${result.base64}`,
            });
        } catch (error) {
            Alert.alert('Error', 'Could not take the photo. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    if (photo) {
        return (
            <View style={styles.cameraContainer}>
                <Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="contain" />

                <View style={[styles.previewActions, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}>
                    <TouchableOpacity
                        style={styles.retakeButton}
                        onPress={() => {
                            setPhoto(null);
                            setCameraReady(false);
                        }}
                    >
                        <Ionicons name="refresh" size={20} color="#fff" />
                        <Text style={styles.retakeText}>Retake</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.useButton} onPress={() => onCapture(photo.dataUri)}>
                        <Ionicons name="checkmark" size={20} color="#fff" />
                        <Text style={styles.useText}>Use Photo</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.cameraContainer}>
            <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing={facing}
                onCameraReady={() => setCameraReady(true)}
            />

            {/* Close button */}
            <TouchableOpacity
                style={[styles.closeButton, { top: insets.top + 12 }]}
                onPress={onCancel}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>

            {/* Shutter + flip */}
            <View style={[styles.controls, { paddingBottom: Math.max(insets.bottom, 12) + 24 }]}>
                <View style={styles.sideSlot} />

                <TouchableOpacity
                    style={[styles.shutterOuter, (!cameraReady || busy) && styles.shutterDisabled]}
                    onPress={handleTakePicture}
                    disabled={!cameraReady || busy}
                >
                    {busy ? <ActivityIndicator color="#16a34a" /> : <View style={styles.shutterInner} />}
                </TouchableOpacity>

                <View style={styles.sideSlot}>
                    <TouchableOpacity
                        onPress={() => {
                            setCameraReady(false);
                            setFacing(facing === 'back' ? 'front' : 'back');
                        }}
                        disabled={busy}
                    >
                        <Ionicons name="camera-reverse-outline" size={34} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0fdf4',
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 28,
        backgroundColor: '#f0fdf4',
    },
    permissionIcon: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
    },
    permissionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    permissionText: {
        fontSize: 15,
        color: '#64748b',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 24,
    },
    primaryButton: {
        alignSelf: 'stretch',
        backgroundColor: '#16a34a',
        paddingVertical: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    primaryText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        paddingVertical: 16,
    },
    secondaryText: {
        color: '#64748b',
        fontSize: 15,
        fontWeight: '600',
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    camera: {
        flex: 1,
    },
    preview: {
        flex: 1,
    },
    closeButton: {
        position: 'absolute',
        left: 18,
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    controls: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
    },
    sideSlot: {
        width: 60,
        alignItems: 'center',
    },
    shutterOuter: {
        width: 78,
        height: 78,
        borderRadius: 39,
        borderWidth: 4,
        borderColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterDisabled: {
        opacity: 0.5,
    },
    shutterInner: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: '#fff',
    },
    previewActions: {
        flexDirection: 'row',
        gap: 14,
        paddingHorizontal: 22,
        paddingTop: 16,
        backgroundColor: '#000',
    },
    retakeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    retakeText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
    useButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 10,
        backgroundColor: '#16a34a',
    },
    useText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
});