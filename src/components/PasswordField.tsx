import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = Omit<TextInputProps, 'value' | 'onChangeText' | 'secureTextEntry'> & {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  visible: boolean;
  onToggleVisibility: () => void;
};

export function PasswordField({
  label,
  value,
  onChangeText,
  visible,
  onToggleVisibility,
  style,
  ...props
}: Props) {
  const generatedInputTestId =
    props.testID ||
    `input-${label
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')}`;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          {...props}
          testID={generatedInputTestId}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          style={[styles.input, style]}
        />
        <TouchableOpacity
          onPress={onToggleVisibility}
          style={styles.iconButton}
          testID={`${generatedInputTestId}-toggle-visibility`}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color="#f5f5f5"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 12,
  },
  label: {
    color: '#f5f5f5',
    fontWeight: '600',
    marginBottom: 6,
  },
  inputContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: '#2d2d44',
    color: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingRight: 48,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#3d3d5c',
  },
  iconButton: {
    position: 'absolute',
    right: 12,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
