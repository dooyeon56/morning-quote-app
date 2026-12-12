import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

const fontFamily = Platform.select({
  web: 'system-ui, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif',
  android: 'sans-serif',
});

const baseStyle: TextStyle = fontFamily ? { fontFamily } : {};

/** Keep each Korean word on one line. Breaks stay at spaces. */
function keepWordsTogether(value: string): string {
  return value
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) ? part : Array.from(part).join('\u2060')))
    .join('');
}

export function AppText({ children, style, ...rest }: TextProps) {
  const content =
    typeof children === 'string' && Platform.OS !== 'web'
      ? keepWordsTogether(children)
      : children;

  return (
    <Text {...rest} style={[baseStyle, style]}>
      {content}
    </Text>
  );
}
