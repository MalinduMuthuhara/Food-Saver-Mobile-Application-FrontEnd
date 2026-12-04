import React, { useState } from 'react'
import { View, Text, TextInput, StyleSheet, KeyboardTypeOptions, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface CustomInputProps {
    label: string
    placeholder: string
    value: string
    onChangeText: (text: string) => void
    secureTextEntry?: boolean
    keyboardType?: KeyboardTypeOptions
    icon?: keyof typeof Ionicons.glyphMap
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
}

export default function CustomInput({
    label,
    placeholder,
    value,
    onChangeText,
    secureTextEntry = false,
    keyboardType = 'default',
    icon,
    autoCapitalize = 'none',
}: CustomInputProps) {
    const [hidden, setHidden] = useState(secureTextEntry)

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.inputWrapper}>
                {icon && (
                    <Ionicons name={icon} size={20} color="#94a3b8" style={styles.leftIcon} />
                )}
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={hidden}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    autoCorrect={false}
                    placeholderTextColor="#94a3b8"
                />
                {secureTextEntry && (
                    <TouchableOpacity
                        onPress={() => setHidden(!hidden)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons
                            name={hidden ? 'eye-off-outline' : 'eye-outline'}
                            size={22}
                            color="#64748b"
                        />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    )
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
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        paddingHorizontal: 14,
    },
    leftIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 13,
        fontSize: 16,
        color: '#0f172a',
    },
})