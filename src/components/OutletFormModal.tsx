import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from './CustomInput';
import CustomButton from './CustomButton';
import DropdownSelect from './DropdownSelect';
import useKeyboardHeight from '../hooks/useKeyboardHeight';
import { DISTRICTS, OUTLET_TYPES, Outlet, OutletInput, OutletType } from '../types/outlet';

interface OutletFormModalProps {
    visible: boolean;
    editingOutlet: Outlet | null;
    onClose: () => void;
    // true return karanawa success nam (modal eka close wenna)
    onSubmit: (data: OutletInput) => Promise<boolean>;
}

const districtOptions = DISTRICTS.map((d) => ({ label: d, value: d }));

export default function OutletFormModal({
    visible,
    editingOutlet,
    onClose,
    onSubmit,
}: OutletFormModalProps) {
    const keyboardHeight = useKeyboardHeight();

    const [outletName, setOutletName] = useState('');
    const [outletType, setOutletType] = useState<OutletType | ''>('');
    const [district, setDistrict] = useState('');
    const [address, setAddress] = useState('');
    const [saving, setSaving] = useState(false);

    // Modal eka open wenakota: edit nam outlet eke data fill karanawa, add nam clear karanawa
    useEffect(() => {
        if (!visible) return;

        if (editingOutlet) {
            setOutletName(editingOutlet.outletName);
            setOutletType(editingOutlet.outletType);
            setDistrict(editingOutlet.district);
            setAddress(editingOutlet.address);
        } else {
            setOutletName('');
            setOutletType('');
            setDistrict('');
            setAddress('');
        }
    }, [visible, editingOutlet]);

    async function handleSave() {
        if (!outletName.trim()) {
            Alert.alert('Error', 'Please Enter Outlet Name');
            return;
        }
        if (!outletType) {
            Alert.alert('Error', 'Please Select Outlet Type');
            return;
        }
        if (!district) {
            Alert.alert('Error', 'Please Select a District');
            return;
        }
        if (!address.trim()) {
            Alert.alert('Error', 'Please Enter Address');
            return;
        }

        setSaving(true);
        const success = await onSubmit({
            outletName: outletName.trim(),
            outletType,
            district,
            address: address.trim(),
        });
        setSaving(false);

        if (success) onClose();
    }

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>
                        {editingOutlet ? 'Edit Outlet' : 'Add Outlet'}
                    </Text>
                    <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="close" size={26} color="#fff" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={[styles.scroll, { paddingBottom: 30 + keyboardHeight }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <CustomInput
                        label="Outlet Name"
                        placeholder="e.g. Food City - Nugegoda"
                        value={outletName}
                        onChangeText={setOutletName}
                        icon="storefront-outline"
                        autoCapitalize="words"
                    />

                    <Text style={styles.label}>Outlet Type</Text>
                    <View style={styles.chipRow}>
                        {OUTLET_TYPES.map((type) => {
                            const selected = type.value === outletType;
                            return (
                                <TouchableOpacity
                                    key={type.value}
                                    style={[styles.chip, selected && styles.chipSelected]}
                                    onPress={() => setOutletType(type.value)}
                                >
                                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                                        {type.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <DropdownSelect
                        label="District"
                        placeholder="Select District"
                        options={districtOptions}
                        value={district}
                        onChange={setDistrict}
                        icon="location-outline"
                    />

                    <CustomInput
                        label="Address"
                        placeholder="e.g. High Level Road, Nugegoda"
                        value={address}
                        onChangeText={setAddress}
                        icon="map-outline"
                        autoCapitalize="words"
                    />

                    <View style={{ height: 6 }} />
                    <CustomButton
                        title={editingOutlet ? 'Update Outlet' : 'Add Outlet'}
                        onPress={handleSave}
                        loading={saving}
                    />
                </ScrollView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0fdf4',
    },
    header: {
        backgroundColor: '#16a34a',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
        paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 54) + 10,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    scroll: {
        padding: 22,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#fff',
    },
    chipSelected: {
        backgroundColor: '#16a34a',
        borderColor: '#16a34a',
    },
    chipText: {
        color: '#334155',
        fontSize: 14,
    },
    chipTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
});