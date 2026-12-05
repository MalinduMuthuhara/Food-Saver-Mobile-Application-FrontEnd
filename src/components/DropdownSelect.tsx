import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Option {
    label: string;
    value: string;
}

interface DropdownSelectProps {
    label: string;
    placeholder: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    icon?: keyof typeof Ionicons.glyphMap;
}

export default function DropdownSelect({
    label,
    placeholder,
    options,
    value,
    onChange,
    icon,
}: DropdownSelectProps) {
    const [open, setOpen] = useState(false);
    const selected = options.find((o) => o.value === value);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            <TouchableOpacity style={styles.field} onPress={() => setOpen(!open)} activeOpacity={0.7}>
                {icon && <Ionicons name={icon} size={20} color="#94a3b8" style={styles.leftIcon} />}
                <Text style={[styles.fieldText, !selected && styles.placeholder]} numberOfLines={1}>
                    {selected ? selected.label : placeholder}
                </Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color="#64748b" />
            </TouchableOpacity>

            {open && (
                <View style={styles.list}>
                    <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
                        {options.map((option) => {
                            const isSelected = option.value === value;
                            return (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[styles.option, isSelected && styles.optionSelected]}
                                    onPress={() => {
                                        onChange(option.value);
                                        setOpen(false);
                                    }}
                                >
                                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                                        {option.label}
                                    </Text>
                                    {isSelected && <Ionicons name="checkmark" size={18} color="#16a34a" />}
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 6,
    },
    field: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
    },
    leftIcon: {
        marginRight: 10,
    },
    fieldText: {
        flex: 1,
        fontSize: 16,
        color: '#0f172a',
    },
    placeholder: {
        color: '#94a3b8',
    },
    list: {
        maxHeight: 220,
        marginTop: 6,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        overflow: 'hidden',
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    optionSelected: {
        backgroundColor: '#f0fdf4',
    },
    optionText: {
        fontSize: 15,
        color: '#334155',
    },
    optionTextSelected: {
        color: '#16a34a',
        fontWeight: '600',
    },
});