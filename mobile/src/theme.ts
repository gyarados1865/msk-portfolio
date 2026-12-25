import { StyleSheet } from 'react-native'

export const color = {
  background: '#0b0d10',
  card: '#111518',
  line: '#2a3030',
  text: '#f5f7f2',
  muted: '#a0aaa4',
  accent: '#d6ff5f',
  danger: '#ff9c94',
}

export const shared = StyleSheet.create({
  heading: { color: color.text, fontSize: 26, fontWeight: '600' },
  subheading: { color: color.text, fontSize: 19, fontWeight: '600' },
  label: { color: color.muted, fontSize: 14, marginBottom: 6 },
  note: { color: color.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  body: { color: color.text, fontSize: 16, lineHeight: 23 },
  input: {
    color: color.text,
    backgroundColor: color.card,
    borderColor: color.line,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
})
