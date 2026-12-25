import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { themed, useTheme } from './theme'

export function Button({
  title,
  onPress,
  kind = 'quiet',
  disabled = false,
  label,
}: {
  title: string
  onPress: () => void
  kind?: 'primary' | 'quiet' | 'danger'
  disabled?: boolean
  label?: string
}) {
  const { mode } = useTheme()
  const styles = sheet[mode]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' && styles.primary,
        kind === 'danger' && styles.danger,
        (pressed || disabled) && styles.dim,
      ]}
    >
      <Text style={[styles.buttonText, kind !== 'quiet' && styles.dark]}>
        {title}
      </Text>
    </Pressable>
  )
}

export function TextButton({
  title,
  label,
  onPress,
  danger = false,
  disabled = false,
}: {
  title: string
  label?: string
  onPress: () => void
  danger?: boolean
  disabled?: boolean
}) {
  const { mode, color } = useTheme()
  const styles = sheet[mode]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.textButton,
        (pressed || disabled) && styles.dim,
      ]}
    >
      <Text style={[styles.textButtonText, danger && { color: color.danger }]}>
        {title}
      </Text>
    </Pressable>
  )
}

export function Confirm({
  title,
  message,
  action,
  onConfirm,
  onCancel,
}: {
  title: string
  message: string
  action: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const { mode, shared } = useTheme()
  const styles = sheet[mode]
  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text style={shared.subheading}>{title}</Text>
          <Text style={[shared.note, styles.dialogText]}>{message}</Text>
          <View style={styles.row}>
            <Button title="Cancel" onPress={onCancel} />
            <Button title={action} kind="danger" onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  )
}

/** A dropdown that opens as a list from the bottom of the screen. */
export function Select({
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  label: string
  value: string
  placeholder: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const [open, setOpen] = useState(false)
  const current = options.find((option) => option.value === value)
  function choose(next: string) {
    onChange(next)
    setOpen(false)
  }
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? placeholder}`}
        style={[shared.input, styles.select]}
        onPress={() => setOpen(true)}
      >
        <Text
          numberOfLines={1}
          style={[shared.body, styles.grow, !current && styles.placeholder]}
        >
          {current?.label ?? placeholder}
        </Text>
        <Text style={styles.placeholder}>▾</Text>
      </Pressable>
      {open && (
        <Modal
          transparent
          animationType="slide"
          onRequestClose={() => setOpen(false)}
        >
          <Pressable
            accessibilityLabel="Close list"
            style={styles.grow}
            onPress={() => setOpen(false)}
          />
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            <Text style={[shared.subheading, styles.sheetTitle]}>{label}</Text>
            <ScrollView>
              {[{ value: '', label: 'None' }, ...options].map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: option.value === value }}
                  style={styles.option}
                  onPress={() => choose(option.value)}
                >
                  <Text
                    style={[
                      shared.body,
                      option.value === value && { color: color.accentText },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </>
  )
}

const sheet = themed((color) => ({
  button: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.strongLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: color.accent, borderColor: color.accent },
  danger: { backgroundColor: color.dangerFill, borderColor: color.dangerFill },
  dim: { opacity: 0.55 },
  buttonText: { color: color.text, fontSize: 16, fontWeight: '600' },
  dark: { color: color.onAccent },
  textButton: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  textButtonText: { color: color.accentText, fontSize: 15, fontWeight: '500' },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  dialog: {
    backgroundColor: color.card,
    borderColor: color.strongLine,
    borderWidth: 1,
    borderRadius: 12,
    padding: 22,
  },
  dialogText: { fontSize: 15, marginTop: 10, marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  select: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grow: { flex: 1 },
  placeholder: { color: color.muted },
  sheet: {
    maxHeight: '65%',
    backgroundColor: color.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderColor: color.strongLine,
    borderWidth: 1,
  },
  sheetTitle: { padding: 18 },
  option: {
    minHeight: 50,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderTopColor: color.line,
    borderTopWidth: 1,
  },
}))
